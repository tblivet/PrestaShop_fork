/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
import type { Modal as BootstrapModal } from 'bootstrap';
import selectors from '../selectors';
import { announce } from './announcer';
import { isFrom } from './breakpoint';
import { setButtonBusy } from './busy-button';
import { trackOwnForm } from './form-changes';
import { setState } from './state';
import { showToast } from './toast';

// A <twig:ui:TranslationEditor> (translation_editor.html.twig): draws the tree of the domains and the translations of
// the domain chosen from its templates, 20 a page, and saves the ones changed through the translations API. A field
// shows the shop's own translation, else the one of the language pack; Restore default goes back to the pack's, at once, and so
// does a field emptied, on save. Every word searched must match. Leaving translations not saved (another domain, page
// or search, a link of the page) asks first, as every form of the kit; the form's changes are followed by
// form-changes.ts. An answer that comes after another request started is dropped.

interface DomainNode {
  name: string;
  full_name: string;
  domain_catalog_link: string;
  total_translations: number;
  total_missing_translations: number;
  children: DomainNode[] | Record<string, DomainNode>;
}

interface Translation {
  default: string;
  // The language pack's
  project: string | null;
  // The shop's own
  user: string | null;
  tree_domain: string[];
}

interface Tree {
  data: { tree: Pick<DomainNode, 'total_translations' | 'total_missing_translations' | 'children'> };
}

interface Catalogue {
  data: { info: { edit_url: string; reset_url: string }; data: Record<string, Translation> };
}

interface Row {
  translation: Translation;
  field: HTMLElement;
  input: HTMLTextAreaElement;
}

type View = 'loading' | 'error' | 'empty' | 'complete' | 'catalogue';

const PER_PAGE = 20;

const childrenOf = (node: Pick<DomainNode, 'children'>): DomainNode[] => Object.values(node.children ?? {});

const shownText = ({ user, project }: Translation): string => (user || project || '').replace(/\r\n?/g, '\n');

const firstDomain = (nodes: DomainNode[], isWanted: (node: DomainNode) => boolean): DomainNode | undefined => {
  const node = nodes.find(isWanted);

  return node && childrenOf(node).length > 0 ? firstDomain(childrenOf(node), isWanted) : node;
};

const findDomain = (nodes: DomainNode[], name: string): DomainNode | undefined => {
  for (const node of nodes) {
    const found = node.full_name === name && childrenOf(node).length === 0 ? node : findDomain(childrenOf(node), name);

    if (found) {
      return found;
    }
  }

  return undefined;
};

// The names of a domain and of those it is in, the first one first
const namesOf = (nodes: DomainNode[], name: string): string[] => {
  for (const node of nodes) {
    const children = childrenOf(node);
    const below = namesOf(children, name);

    if (below.length > 0 || (children.length === 0 && node.full_name === name)) {
      return [node.name, ...below];
    }
  }

  return [];
};

// The API answered with the sign-in page
class SignedOutError extends Error {}

const fetchJson = async <T>(url: string | URL, init?: RequestInit): Promise<{ json: T; headers: Headers }> => {
  const response = await fetch(url, init);

  if (response.redirected) {
    throw new SignedOutError();
  }
  if (!response.ok) {
    throw new Error(`${response.status} ${response.statusText}`);
  }

  return { json: (await response.json()) as T, headers: response.headers };
};

interface Pager {
  bar: HTMLElement;
  total: HTMLElement;
  nav: HTMLElement;
  input: HTMLInputElement;
  last: HTMLElement;
  error: HTMLElement;
}

const start = (editor: HTMLElement, Modal: typeof BootstrapModal): void => {
  const part = <T extends HTMLElement = HTMLElement>(selector: string, root: ParentNode = editor): T => {
    const found = root.querySelector<T>(selector);

    if (!found) {
      throw new Error(`The translation editor misses ${selector}`);
    }

    return found;
  };
  const copy = (selector: string): HTMLElement =>
    part<HTMLTemplateElement>(selector).content.firstElementChild!.cloneNode(true) as HTMLElement;

  const words = editor.dataset;
  const form = part<HTMLFormElement>(selectors.translationForm);
  const searchInput = part<HTMLInputElement>(selectors.translationSearchInput);
  const leaveDialog = part(selectors.translationLeave);
  const expand = part(selectors.translationExpand);
  const collapse = part(selectors.translationCollapse);
  const onlyMissingBox = part<HTMLInputElement>(selectors.translationOnlyMissing);
  // The same totals and pages above and under the texts
  const pagers = Array.from(editor.querySelectorAll<HTMLElement>(selectors.translationBar), (bar): Pager => ({
    bar,
    total: part(selectors.translationDomainSummary, bar),
    nav: part(selectors.translationPages, bar),
    input: part<HTMLInputElement>(selectors.translationPageInput, bar),
    last: part(selectors.translationLastPage, bar),
    error: part(selectors.translationPageError, bar),
  }));
  const title = part(selectors.translationTitle);
  // Shown while there is no domain
  const defaultTitle = title.textContent ?? '';
  const save = editor.querySelector<HTMLElement>(selectors.translationSave);

  const terms: string[] = [];
  const opened = new Set<string>();
  let domains: DomainNode[] = [];
  let current: DomainNode | null = null;
  let onlyMissing = false;
  // The box as it was when the texts on screen came: with changes not saved, it filters the domains alone until the save
  let areRowsFiltered = false;
  let page = 1;
  let lastPage = 1;
  let rows: Row[] = [];
  // Those missing when they came
  let wasMissing: Row[] = [];
  let urls: Catalogue['data']['info'] | null = null;
  // The last request of each kind: an older answer is dropped
  let treeRequest = 0;
  let countsRequest = 0;
  let catalogueRequest = 0;
  let retry: () => void = () => undefined;
  // What the leave dialog goes on with
  let next: (() => void) | null = null;
  let isLeaving = false;
  // Saves and resets, one at a time: those on their way, and the last move asked meanwhile
  let turns: Promise<void> = Promise.resolve();
  let waiting = 0;
  let afterTurns: (() => void) | null = null;
  // The domain whose click opened the leave dialog: the tree may be drawn again under it
  let asker: string | undefined;

  const totalText = (total: number): string =>
    total === 1
      ? (words.psDataTotalOne ?? '').replace('%nb_translation%', String(total))
      : (words.psDataTotal ?? '').replace('%nb_translations%', String(total));
  const missingText = (missing: number): string => {
    if (missing === 0) {
      return '';
    }

    return missing === 1 ? (words.psDataMissingOne ?? '') : (words.psDataMissing ?? '').replace('%d', String(missing));
  };
  const summary = (node: Pick<DomainNode, 'total_translations' | 'total_missing_translations'>): string =>
    [totalText(node.total_translations), missingText(node.total_missing_translations)].filter(Boolean).join(', ');

  // What is missing in the colour of the Missing badge
  const drawSummary = (target: HTMLElement, node: Pick<DomainNode, 'total_translations' | 'total_missing_translations'>): void => {
    const missing = copy(selectors.translationSummaryMissingTemplate);

    missing.textContent = missingText(node.total_missing_translations);
    target.replaceChildren(totalText(node.total_translations), ...(missing.textContent ? [', ', missing] : []));
  };

  // Signed out, trying again changes nothing: say so. What is typed stays in the page
  const showFailure = (error: unknown, message = ''): void =>
    showToast({ type: 'danger', message: (error instanceof SignedOutError && words.psDataSignedOut) || message });

  // Only spaces: as empty, or the shop would show a blank
  const typedText = ({ input }: Row): string => (input.value.trim() === '' ? '' : input.value);
  const isChanged = (row: Row): boolean =>
    ![row.input.value, typedText(row)].includes(shownText(row.translation));
  const isMissing = ({ translation }: Row): boolean => shownText(translation) === '';
  const changedRows = (): Row[] => rows.filter(isChanged);

  // The bar stays while another page of the same domain loads, so it does not blink
  const show = (view: View, { keepBar = false } = {}): void => {
    part(selectors.translationLoading).hidden = view !== 'loading';
    part(selectors.translationLoadError).hidden = view !== 'error';
    part(selectors.translationNone).hidden = view !== 'empty';
    part(selectors.translationComplete).hidden = view !== 'complete';
    part(selectors.translationCatalogue).hidden = view !== 'catalogue';
    // Nothing to save; an employee who may only read has no bar
    form.querySelector(selectors.cardFooter)?.toggleAttribute('hidden', view !== 'catalogue' && !keepBar);
  };

  const ask = (goOn: () => void, { leavesPage = false } = {}): void => {
    // Nothing is lost yet: the question, if any, once the server has answered
    if (waiting > 0) {
      afterTurns = () => ask(goOn, { leavesPage });

      return;
    }
    if (changedRows().length === 0) {
      goOn();

      return;
    }
    next = goOn;
    asker = document.activeElement instanceof HTMLElement ? document.activeElement.dataset.psDataDomain : undefined;
    part(selectors.modalTitle, leaveDialog).textContent = (leavesPage ? words.psDataLeaveTitle : words.psDataDiscardTitle) ?? '';
    part(selectors.translationLeaveMessage).textContent = (leavesPage ? words.psDataLeaveMessage : words.psDataDiscardMessage) ?? '';
    part(selectors.translationLeaveLabel).textContent = (leavesPage ? words.psDataLeaveLabel : words.psDataDiscardLabel) ?? '';
    Modal.getOrCreateInstance(leaveDialog).show();
  };

  const refreshChanges = trackOwnForm(form, {
    isDirty: () => changedRows().length > 0,
    askToLeave: (href) => ask(() => window.location.assign(href), { leavesPage: true }),
  });

  const inTurn = (button: HTMLElement, request: () => Promise<void>): Promise<void> => {
    waiting += 1;
    setButtonBusy(button, true);
    turns = turns.then(request).finally(() => {
      waiting -= 1;
      setButtonBusy(button, false);
      if (waiting === 0) {
        const goOn = afterTurns;

        afterTurns = null;
        goOn?.();
      }
    });

    return turns;
  };

  // Its Restore default and its Missing badge: "quiet" keeps the place of the one not shown, so typing never moves a field
  const refreshRow = (row: Row): void => {
    const reset = row.field.querySelector<HTMLElement>(selectors.translationReset);

    if (reset) {
      reset.setAttribute('aria-describedby', part(selectors.translationLabel, row.field).id);
      reset.hidden = false;
      setState(reset, 'quiet', !row.translation.user && !isChanged(row));
    }
    const missing = part(selectors.translationMissing, row.field);
    const isTyped = typedText(row) !== '';

    missing.hidden = isTyped && !isMissing(row);
    setState(missing, 'quiet', isTyped && isMissing(row));
  };

  const setRowError = ({ field, input }: Row, invalid: boolean): void => {
    const error = part(selectors.translationFieldError, field);

    error.hidden = !invalid;
    if (invalid) {
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', error.id);
    } else {
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-describedby');
    }
  };

  const drawRow = (translation: Translation, index: number): Row => {
    const field = copy(selectors.translationFieldTemplate);
    const input = part<HTMLTextAreaElement>(selectors.translationInput, field);
    const label = part<HTMLLabelElement>(selectors.translationLabel, field);
    const row = { translation, field, input };

    input.id = `${editor.id}_translation_${index}`;
    label.htmlFor = input.id;
    label.id = `${input.id}_label`;
    label.textContent = translation.default;
    input.value = shownText(translation);
    part(selectors.translationFieldError, field).id = `${input.id}_error`;
    setRowError(row, false);
    refreshRow(row);

    return row;
  };

  const setPageError = ({ input, error }: Pager, invalid: boolean): void => {
    error.hidden = !invalid;
    error.textContent = (words.psDataInvalidPage ?? '').replace('%last%', String(lastPage));
    if (invalid) {
      input.setAttribute('aria-invalid', 'true');
      input.setAttribute('aria-describedby', error.id);
    } else {
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-describedby');
    }
  };

  // The page shown, in place of what was typed
  const resetPager = (pager: Pager): void => {
    pager.input.value = String(page);
    setPageError(pager, false);
  };

  // The domain and its totals, known from the tree before its texts come
  const drawHeading = (domain: DomainNode | null): void => {
    if (!domain) {
      title.textContent = defaultTitle;
      pagers.forEach(({ bar }) => {
        bar.hidden = true;
      });

      return;
    }
    title.replaceChildren(
      ...namesOf(domains, domain.full_name).flatMap((name, index) =>
        index === 0 ? [name] : [copy(selectors.translationSeparatorTemplate), name]
      )
    );
    pagers.forEach(({ total }) => drawSummary(total, domain));
  };

  const drawPages = (): void => {
    pagers.forEach((pager) => {
      pager.nav.hidden = lastPage <= 1;
      // Under the texts, the totals alone would only repeat those above
      pager.bar.hidden = lastPage <= 1 && part(selectors.translationCatalogue).contains(pager.bar);
      pager.last.textContent = (pager.last.dataset.psDataText ?? '').replace('%last%', String(lastPage));
      resetPager(pager);
    });
    editor.querySelectorAll<HTMLButtonElement>(selectors.translationPage).forEach((button) => {
      const target = page + Number(button.dataset.psDataStep);

      // aria-disabled, not disabled: the arrow just used keeps the focus on the last page
      button.setAttribute('aria-disabled', String(target < 1 || target > lastPage));
    });
  };

  // With missing translations only, when asked
  const holdsTexts = ({ total_translations: total, total_missing_translations: missing }: DomainNode): boolean =>
    (onlyMissing ? missing : total) > 0;

  // The domain on screen stays once its last missing translation is saved. Without a search or the box, the empty ones too
  const isShown = (node: DomainNode): boolean =>
    holdsTexts(node) ||
    (onlyMissing ? current !== null && findDomain([node], current.full_name) !== undefined : terms.length === 0);

  // Collapse all once every domain on screen is open, else Expand all; the one that comes takes the focus of the other
  const drawExpand = (): void => {
    const groupsOf = (nodes: DomainNode[]): string[] =>
      nodes
        .filter((node) => isShown(node) && childrenOf(node).length > 0)
        .flatMap((node) => [node.full_name, ...groupsOf(childrenOf(node))]);
    const groups = groupsOf(domains);
    const isAllOpen = groups.every((name) => opened.has(name));
    const isFocused = [expand, collapse].some((button) => button === document.activeElement);

    expand.hidden = groups.length === 0 || isAllOpen;
    collapse.hidden = groups.length === 0 || !isAllOpen;
    if (isFocused) {
      (isAllOpen ? collapse : expand).focus();
    }
  };

  const domainButton = (name: string | undefined): HTMLButtonElement | undefined =>
    [...part(selectors.translationTree).querySelectorAll<HTMLButtonElement>(selectors.translationNode)].find(({ dataset }) => name && dataset.psDataDomain === name);

  const drawTree = (): void => {
    let groups = 0;
    const draw = (nodes: DomainNode[]): HTMLElement[] =>
      nodes.filter(isShown).map((node) => {
        const children = childrenOf(node);
        const item = copy(children.length > 0 ? selectors.translationGroupTemplate : selectors.translationDomainTemplate);
        const button = part<HTMLButtonElement>(selectors.translationNode, item);

        part(selectors.translationName, item).textContent = node.name;
        part(selectors.translationCount, item).textContent = missingText(node.total_missing_translations);
        button.disabled = node.total_translations === 0;
        button.dataset.psDataDomain = node.full_name;

        if (children.length > 0) {
          const list = part(selectors.translationChildren, item);
          const isOpen = opened.has(node.full_name);

          groups += 1;
          list.id = `${editor.id}_group_${groups}`;
          list.dataset.psDataDomain = node.full_name;
          list.classList.toggle('show', isOpen);
          button.dataset.bsTarget = `#${list.id}`;
          button.setAttribute('aria-controls', list.id);
          button.setAttribute('aria-expanded', String(isOpen));
          list.append(...draw(children));
        } else if (node.full_name === current?.full_name) {
          button.setAttribute('aria-current', 'true');
        }

        return item;
      });
    onlyMissingBox.disabled = domains.length === 0;
    drawExpand();
    // Drawn again with the focus on one of its domains: it stays there
    const tree = part(selectors.translationTree);
    const focused = tree.contains(document.activeElement)
      ? (document.activeElement as HTMLElement).dataset.psDataDomain
      : undefined;

    tree.replaceChildren(...draw(domains));
    domainButton(focused)?.focus();
  };

  const openPathTo = (name: string, nodes = domains): boolean =>
    nodes.some((node) => {
      const children = childrenOf(node);

      if (children.length === 0) {
        return node.full_name === name;
      }
      const holds = openPathTo(name, children);

      if (holds) {
        opened.add(node.full_name);
      }

      return holds;
    });

  const openAll = (nodes = domains): void =>
    nodes.forEach((node) => {
      if (childrenOf(node).length > 0) {
        opened.add(node.full_name);
        openAll(childrenOf(node));
      }
    });

  const showNone = ({ focus = false } = {}): void => {
    const isComplete = onlyMissing && domains.some(({ total_translations: total }) => total > 0);
    const text = part(selectors.translationNoneText);

    text.textContent = terms.length > 0 ? (words.psDataNoResult ?? '').replace('%s', () => terms.join('" + "')) : '';
    text.hidden = terms.length === 0;
    part(selectors.translationClearSearch).hidden = terms.length === 0;
    show(isComplete ? 'complete' : 'empty');
    if (focus) {
      title.focus();
    }
    announce(
      Array.from(
        part(isComplete ? selectors.translationComplete : selectors.translationNone).querySelectorAll(selectors.translationStateText),
        ({ textContent }) => textContent?.trim()
      ).join('. '),
      { after: focus }
    );
  };

  const showLoadError = (error: unknown): void => {
    const text = part(selectors.translationLoadErrorText);

    text.hidden = !(error instanceof SignedOutError);
    show('error');
    announce([words.psDataLoadFailed, text.hidden ? '' : text.textContent].filter(Boolean).join(' '), { urgent: true });
  };

  const loadCatalogue = async ({ focus = false, keepBar = false } = {}): Promise<void> => {
    if (!current) {
      return;
    }
    catalogueRequest += 1;
    const request = catalogueRequest;
    const url = new URL(current.domain_catalog_link, window.location.href);

    drawHeading(current);
    lastPage = Math.max(1, Math.ceil((onlyMissing ? current.total_missing_translations : current.total_translations) / PER_PAGE));
    page = Math.min(page, lastPage);
    url.searchParams.set('page_size', String(PER_PAGE));
    url.searchParams.set('page_index', String(page));
    rows = [];
    wasMissing = [];
    areRowsFiltered = onlyMissing;
    refreshChanges();
    drawPages();
    show('loading', { keepBar });

    try {
      const { json, headers } = await fetchJson<Catalogue>(url);

      if (request !== catalogueRequest || !current) {
        return;
      }
      urls = json.data.info;
      // The missing ones come first: they fill the first pages, the last of which ends with others
      if (!onlyMissing) {
        lastPage = Math.max(1, Number(headers.get('Total-Pages')));
      }
      rows = Object.values(json.data.data)
        .filter((translation) => !onlyMissing || shownText(translation) === '')
        .map(drawRow);
      wasMissing = rows.filter(isMissing);
      part(selectors.translationFields).replaceChildren(...rows.map(({ field }) => field));
      drawPages();
      if (rows.length === 0) {
        showNone({ focus });

        return;
      }
      show('catalogue');
      if (focus) {
        title.focus({ preventScroll: true });
        title.scrollIntoView({ block: 'start' });
        if (lastPage > 1) {
          announce(
            (words.psDataPage ?? '').replace('%current%', String(page)).replace('%total%', String(lastPage)),
            { after: true }
          );
        }
      } else {
        announce(`${title.textContent}, ${summary(current)}`, { after: true });
      }
    } catch (error) {
      if (request === catalogueRequest) {
        retry = () => void loadCatalogue({ focus: true });
        showLoadError(error);
        // The arrow used is hidden with the page that did not come
        if (focus) {
          part(selectors.translationRetry).focus();
        }
      }
    }
  };

  const fetchTree = async (): Promise<Tree['data']['tree']> => {
    const url = new URL(words.psDataTreeUrl ?? '', window.location.href);

    terms.forEach((term) => url.searchParams.append('search[]', term));
    const { json } = await fetchJson<Tree>(url);

    return json.data.tree;
  };

  // At once, before the answer: the words searched, their results on the way, and the tree of the last search faded
  const drawSearch = (): void => {
    part(selectors.translationResults).hidden = terms.length === 0;
    part(selectors.translationResultsText).textContent = part(selectors.translationLoading).textContent?.trim() ?? '';
    part(selectors.translationTerms).replaceChildren(
      ...terms.map((term) => {
        const item = copy(selectors.translationTermTemplate);
        const label = part(selectors.translationTerm, item);

        label.textContent = term;
        label.title = term;

        return item;
      })
    );
  };

  // The tree of the last search stays, faded; without one, its shape
  const setTreeLoading = (loading: boolean): void => {
    const tree = part(selectors.translationTree);

    if (loading && domains.length === 0) {
      part(selectors.translationSummary).replaceChildren(copy(selectors.translationSummarySkeleton));
      tree.replaceChildren(copy(selectors.translationTreeSkeleton));
      onlyMissingBox.disabled = true;

      return;
    }

    onlyMissingBox.disabled = loading;
    [expand, collapse].forEach((button) => button.toggleAttribute('disabled', loading));
    setState(tree, 'loading', loading);
    tree.inert = loading;
  };

  const resultsSentence = (total: number): string =>
    ((total === 1 ? words.psDataResultsOne : words.psDataResults) ?? '')
      .replace('%d', String(total))
      .replace('%s', () => terms.join('" + "'));

  // How many beside the words searched; the whole sentence is for the screen readers
  const drawResults = (total: number): void => {
    const count = (total === 1 ? words.psDataResultsCountOne : words.psDataResultsCount) ?? '';

    part(selectors.translationResultsText).textContent = total === 0 ? '' : count.replace('%d', String(total));
  };

  const loadTree = async ({ focus = false } = {}): Promise<void> => {
    treeRequest += 1;
    const request = treeRequest;

    // The answer of a domain chosen before the search is no longer wanted
    catalogueRequest += 1;
    rows = [];
    areRowsFiltered = onlyMissing;
    refreshChanges();
    drawHeading(null);
    show('loading');
    drawSearch();
    setTreeLoading(true);

    try {
      const tree = await fetchTree();

      if (request !== treeRequest) {
        return;
      }
      setTreeLoading(false);
      domains = childrenOf(tree);
      drawSummary(part(selectors.translationSummary), tree);
      drawResults(tree.total_translations);
      current = firstDomain(domains, holdsTexts) ?? null;
      page = 1;
      opened.clear();

      if (!current) {
        drawTree();
        showNone({ focus });

        return;
      }
      if (terms.length > 0) {
        openAll();
      } else {
        openPathTo(current.full_name);
      }
      drawTree();
      if (terms.length > 0) {
        announce(resultsSentence(tree.total_translations));
      }
      await loadCatalogue({ focus });
    } catch (error) {
      if (request === treeRequest) {
        // The tree of the last search stays faded: it is not the one of the words shown
        if (domains.length === 0) {
          setTreeLoading(false);
          part(selectors.translationSummary).textContent = '';
          drawTree();
        }
        part(selectors.translationResultsText).textContent = '';
        retry = () => void loadTree({ focus: true });
        showLoadError(error);
        if (focus) {
          part(selectors.translationRetry).focus();
        }
      }
    }
  };

  // The counts after a save or a reset; when they do not come, the page keeps the old ones
  const refreshCounts = async (): Promise<void> => {
    countsRequest += 1;
    const [request, shownTree] = [countsRequest, treeRequest];

    try {
      const tree = await fetchTree();

      // A later save or a search has newer ones
      if (request !== countsRequest || shownTree !== treeRequest) {
        return;
      }
      domains = childrenOf(tree);
      drawSummary(part(selectors.translationSummary), tree);
      current = (current && findDomain(domains, current.full_name)) ?? current;
      drawTree();
      drawHeading(current);
    } catch {
      // The translations are saved: only the counts wait for the next request
    }
  };

  // At once, before the tree's own counts come
  const countMissing = (change: number): void => {
    if (current) {
      current.total_missing_translations += change;
    }
  };

  // The API's answer for each text: false when the server refuses it
  const send = async (url: string, sent: Row[], withText: boolean): Promise<Row[]> => {
    if (sent.length === 0) {
      return [];
    }
    const { json } = await fetchJson<Record<string, boolean>>(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        translations: sent.map(({ translation, input }) => ({
          default: translation.default,
          ...(withText ? { edited: input.value } : {}),
          domain: translation.tree_domain.join(''),
          locale: words.psDataLocale,
          theme: words.psDataTheme || null,
        })),
      }),
    });

    return sent.filter(({ translation }) => json[translation.default] !== true);
  };

  const saveChanges = async (): Promise<void> => {
    // No rows: the page is still loading
    if (!urls || !save || rows.length === 0) {
      return;
    }
    const { edit_url: editUrl, reset_url: resetUrl } = urls;
    let counts: Promise<void> | null = null;

    await inTurn(save, async () => {
      const changed = changedRows();

      if (changed.length === 0) {
        showToast({ type: 'info', message: words.psDataUnchanged ?? '' });
        counts = Promise.resolve();

        return;
      }
      const texts = new Map(changed.map((row) => [row, typedText(row)]));
      const edited = changed.filter((row) => texts.get(row) !== '');
      const emptied = changed.filter((row) => texts.get(row) === '');
      const missing = rows.filter(isMissing).length;
      let refused: Row[] = [];
      let isAnySaved = false;
      let failure: unknown = null;

      try {
        refused = await send(editUrl, edited, true);
        edited
          .filter((row) => !refused.includes(row))
          .forEach((row) => {
            row.translation.user = texts.get(row) ?? null;
            isAnySaved = true;
          });

        const failedResets = await send(resetUrl, emptied.filter(({ translation }) => translation.user), false);

        emptied
          .filter((row) => !failedResets.includes(row))
          .forEach((row) => {
            row.translation.user = null;
            isAnySaved = true;
            if (typedText(row) === '') {
              row.input.value = shownText(row.translation);
            }
          });
        refused = [...refused, ...failedResets];
      } catch (error) {
        failure = error;
      }
      changed.forEach((row) => {
        setRowError(row, refused.includes(row));
        refreshRow(row);
      });
      refreshChanges();
      if (isAnySaved) {
        countMissing(rows.filter(isMissing).length - missing);
        counts = refreshCounts();
      }

      if (failure) {
        showFailure(failure, isAnySaved ? words.psDataPartlySaved : words.psDataSaveFailed);
      } else if (refused.length > 0) {
        showToast({ type: 'danger', message: words.psDataNotSaved ?? '' });
        refused[0].input.focus();
      } else {
        showToast({ message: words.psDataSaved ?? '' });
      }
    });

    await counts;
    if (counts && areRowsFiltered !== onlyMissing && changedRows().length === 0) {
      void loadCatalogue({ keepBar: true });
    }
  };

  const restoreDefault = (row: Row, button: HTMLElement): void => {
    row.input.value = shownText(row.translation);
    setRowError(row, false);
    // Before the button hides with the focus on it; an employee who went on elsewhere stays there
    if (button === document.activeElement) {
      row.input.focus();
    }
    refreshRow(row);
    refreshChanges();
  };

  const resetRow = async (row: Row, button: HTMLElement): Promise<void> => {
    // Typed only, and not on its way to the server
    if (!urls || (!row.translation.user && waiting === 0)) {
      restoreDefault(row, button);

      return;
    }
    const { reset_url: resetUrl } = urls;

    // What is typed meanwhile would be lost
    row.input.readOnly = true;
    await inTurn(button, async () => {
      const missing = rows.filter(isMissing).length;

      try {
        if (row.translation.user) {
          if ((await send(resetUrl, [row], false)).length > 0) {
            throw new Error('Not reset');
          }
          row.translation.user = null;
          countMissing(rows.filter(isMissing).length - missing);
          showToast({ message: (isMissing(row) ? words.psDataResetRemoved : words.psDataResetDone) ?? '' });
          void refreshCounts();
        }
        restoreDefault(row, button);
      } catch (error) {
        showFailure(error, words.psDataResetFailed);
      } finally {
        row.input.readOnly = false;
      }
    });
    // The end of the busy state took "quiet" away
    refreshRow(row);
  };

  // The API puts the missing texts first: once some of this page are saved, the next ones move up to it
  const goToNextPage = (): void =>
    ask(() => {
      const missingToHere = (page - 1) * PER_PAGE + rows.filter(isMissing).length;
      const hasMovedUp =
        wasMissing.some((row) => !isMissing(row)) && (current?.total_missing_translations ?? 0) > missingToHere;

      page = hasMovedUp ? page : Math.min(page + 1, lastPage);
      void loadCatalogue({ focus: true, keepBar: true });
    });

  const goToPage = (target: number): void => {
    if (target !== page) {
      ask(() => {
        page = target;
        void loadCatalogue({ focus: true, keepBar: true });
      });
    }
  };

  // As the kit's pagination: a number out of the pages goes to the nearest one, anything else is refused
  const goToTypedPage = (pager: Pager): void => {
    const typed = Number.parseInt(pager.input.value.trim(), 10);

    resetPager(pager);
    if (Number.isNaN(typed)) {
      setPageError(pager, true);
      pager.input.select();
      announce(pager.error.textContent ?? '', { urgent: true });

      return;
    }
    goToPage(Math.min(Math.max(typed, 1), lastPage));
  };

  const rowOf = (element: Element): Row | undefined => {
    const field = element.closest(selectors.translationField);

    return rows.find((row) => row.field === field);
  };

  const search = (change: () => void): void =>
    ask(() => {
      change();
      void loadTree();
    });

  part<HTMLFormElement>(selectors.translationSearch).addEventListener('submit', (event) => {
    const term = searchInput.value.trim();

    event.preventDefault();
    if (term === '' || terms.includes(term)) {
      return;
    }
    search(() => {
      terms.push(term);
      searchInput.value = '';
    });
  });

  onlyMissingBox.addEventListener('change', () => {
    onlyMissing = onlyMissingBox.checked;
    if (changedRows().length > 0) {
      drawTree();

      return;
    }
    current = current && holdsTexts(current) ? current : (firstDomain(domains, holdsTexts) ?? null);
    page = 1;
    if (current) {
      openPathTo(current.full_name);
      drawTree();
      void loadCatalogue();
    } else {
      catalogueRequest += 1;
      rows = [];
      drawTree();
      drawHeading(null);
      showNone();
    }
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    void saveChanges();
  });

  pagers.forEach((pager) => {
    pager.input.addEventListener('input', () => setPageError(pager, false));
    // Enter goes to the page typed, it does not save
    pager.input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        goToTypedPage(pager);
      }
    });
  });

  form.addEventListener('input', (event) => {
    const row = event.target instanceof Element ? rowOf(event.target) : undefined;

    if (row) {
      setRowError(row, false);
      refreshRow(row);
    }
  });

  editor.addEventListener('click', (event) => {
    const button = event.target instanceof Element ? event.target.closest<HTMLElement>(selectors.translationAction) : null;

    if (!button || button.getAttribute('aria-disabled') === 'true') {
      return;
    }
    if (button.matches(selectors.translationDomain)) {
      const node = findDomain(domains, button.dataset.psDataDomain ?? '');

      if (node && node.full_name !== current?.full_name) {
        ask(() => {
          current = node;
          page = 1;
          drawTree();
          // Under the tree, not beside it (_translation-editor.scss): go to them
          void loadCatalogue({ focus: !isFrom('lg') });
        });
      }
    } else if (button.matches(selectors.translationPage)) {
      if (Number(button.dataset.psDataStep) > 0) {
        goToNextPage();
      } else {
        goToPage(page - 1);
      }
    } else if (button.matches(selectors.translationGo)) {
      const pager = pagers.find(({ nav }) => nav.contains(button));

      if (pager) {
        goToTypedPage(pager);
      }
    } else if (button === expand || button === collapse) {
      if (button === expand) {
        openAll();
      } else {
        opened.clear();
      }
      drawTree();
    } else if (button.matches(selectors.translationRemoveTerm)) {
      const term = button.querySelector(selectors.translationTerm)?.textContent ?? '';

      search(() => {
        terms.splice(terms.indexOf(term), 1);
        searchInput.focus();
      });
    } else if (button.matches(selectors.translationClearSearch)) {
      search(() => {
        terms.length = 0;
        searchInput.focus();
      });
    } else if (button.matches(selectors.translationReset)) {
      const row = rowOf(button);

      if (row) {
        void resetRow(row, button);
      }
    } else if (button.matches(selectors.translationRetry)) {
      retry();
    }
  });

  // Bootstrap's collapse opens and closes a group; the tree drawn again keeps it as it was
  const keepGroup = ({ target, type }: Event): void => {
    const name = target instanceof HTMLElement ? target.dataset.psDataDomain : undefined;

    if (name) {
      opened[type === 'show.bs.collapse' ? 'add' : 'delete'](name);
      drawExpand();
    }
  };

  part(selectors.translationTree).addEventListener('show.bs.collapse', keepGroup);
  part(selectors.translationTree).addEventListener('hide.bs.collapse', keepGroup);

  leaveDialog.addEventListener('click', ({ target }) => {
    if (target instanceof Element && target.closest(selectors.translationLeaveAccept)) {
      isLeaving = true;
      Modal.getOrCreateInstance(leaveDialog).hide();
    }
  });

  // Bootstrap ignores hide() while the dialog fades in: it closes once shown
  leaveDialog.addEventListener('shown.bs.modal', () => {
    if (isLeaving) {
      Modal.getOrCreateInstance(leaveDialog).hide();
    } else {
      part(selectors.translationLeaveCancel, leaveDialog).focus();
    }
  });

  // Goes on once the dialog has gone, the focus given back (modal-return-focus.ts)
  leaveDialog.addEventListener('hidden.bs.modal', () => {
    const goOn = isLeaving ? next : null;

    isLeaving = false;
    next = null;
    if (goOn) {
      rows.forEach((row) => {
        row.input.value = shownText(row.translation);
      });
      refreshChanges();
      goOn();
    }
    // After modal-return-focus.ts, whose button may be gone
    requestAnimationFrame(() => {
      if (document.activeElement === document.body) {
        (domainButton(asker) ?? title).focus();
      }
    });
  });

  void loadTree();
};

const started = new WeakSet<Element>();

export default function initTranslationEditors(Modal: typeof BootstrapModal, root: ParentNode = document): void {
  root.querySelectorAll<HTMLElement>(selectors.translationEditor).forEach((editor) => {
    if (!started.has(editor)) {
      started.add(editor);
      start(editor, Modal);
    }
  });
}
