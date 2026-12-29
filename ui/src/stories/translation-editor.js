/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// The markup <twig:ui:TranslationEditor> renders (translation_editor.html.twig) and its Twig call, for the
// TranslationEditor story, and the API its script asks (translation-editor.ts, run by the preview), faked.
import checkCircle from '../../icons/material-symbols/check-circle.svg?raw';
import chevronLeft from '../../icons/material-symbols/chevron-left.svg?raw';
import chevronRight from '../../icons/material-symbols/chevron-right.svg?raw';
import error from '../../icons/material-symbols/error.svg?raw';
import keyboardArrowDown from '../../icons/material-symbols/keyboard-arrow-down.svg?raw';
import refresh from '../../icons/material-symbols/refresh.svg?raw';
import searchOff from '../../icons/material-symbols/search-off.svg?raw';
import badge from './badge';
import button from './button';
import card from './card';
import check from './check';
import emptyState, { emptyStateButton } from './empty-state';
import iconButton from './icon-button';
import modal, { modalButton } from './modal';
import uiIcon from './ui-icon';
import { clusterClasses, stackClasses } from './layouts/layout-classes';
import { markup, twigCall } from './twig-snippet';

// TranslationEditor.php defaults; id, treeUrl and locale are required
export const TRANSLATION_EDITOR_DEFAULTS = { theme: null, readonly: false };

const escape = (text) => String(text).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const WORDS = {
  total: '%nb_translations% expressions',
  'total-one': '%nb_translation% expression',
  missing: '%d missing',
  'missing-one': '1 missing',
  results: '%d results match your query "%s".',
  'results-one': '%d result matches your query "%s".',
  'results-count': '%d results',
  'results-count-one': '1 result',
  'no-result': 'There are no results matching your query "%s".',
  'discard-title': 'Discard changes?',
  'discard-message': 'Your changes are not saved. They will be lost if you continue.',
  'discard-label': 'Discard changes',
  'leave-title': 'Leave this page?',
  'leave-message': 'Your changes are not saved. They will be lost if you leave.',
  'leave-label': 'Leave page',
  page: 'Page %current% of %total%',
  'invalid-page': 'Enter a page number from 1 to %last%',
  'load-failed': 'The translations did not load.',
  'signed-out': 'Your session has ended. Sign in again in another tab, then try again here.',
  unchanged: 'There are no changes to save.',
  saved: 'Successful update.',
  'not-saved': 'Some translations were not saved. Check the fields in error.',
  'partly-saved': 'Some translations were not saved. Try again.',
  'save-failed': 'The translations were not saved. Try again.',
  'reset-done': 'The default translation was restored.',
  'reset-removed': 'Your translation was removed. This text has no default translation.',
  'reset-failed': 'The default translation was not restored. Try again.',
};

const pageArrow = (step, label, icon) => {
  const parts = [uiIcon(icon, { flipRtl: true }), `<span class="visually-hidden">${label}</span>`];

  return `<button type="button" class="page-link ps-pagination__link" data-ps-action="translation-page" data-ps-data-step="${step}">${(step < 0 ? parts : parts.reverse()).join('')}</button>`;
};

// translation_editor_pages.html.twig, above and under the texts
const bar = (id) => `<div class="ps-translation-editor__bar" data-ps-ref="translation-bar" hidden>
  <p class="form-text ps-translation-editor__summary" data-ps-ref="translation-domain-summary"></p>
  <nav class="ps-pagination" aria-label="Pages of the translations" data-ps-ref="translation-pages" hidden>
      <div class="pagination">${pageArrow(-1, 'Previous', chevronLeft)}
        <div class="ps-pagination__jump ps-translation-editor__jump">
          <label class="ps-pagination__jump-field">Page <input class="form-control form-control-sm ps-pagination__jump-input" type="text" inputmode="numeric" autocomplete="off" data-ps-ref="translation-page-input"><span data-ps-target="translation-last-page" data-ps-data-text=" of %last%"></span></label>
          ${button({ label: 'Go', variant: 'secondary', size: 'sm', 'data-ps-action': 'translation-go' }).html}
          <span class="invalid-tooltip ps-pagination__error ps-translation-editor__page-error" id="${id}_error" data-ps-ref="translation-page-error" hidden></span>
        </div>${pageArrow(1, 'Next', chevronRight)}</div>
    </nav>
</div>`;

const count = '<span class="ps-translation-editor__name" data-ps-ref="translation-name"></span><span class="ps-translation-editor__count" data-ps-ref="translation-count"></span>';

/**
 * @param {object} props the props and attributes as in Twig: id, treeUrl, locale, theme, readonly
 */
export default function translationEditor({
  id, treeUrl, locale, theme = null, readonly = false, ...attributes
}) {
  const words = Object.entries(WORDS).map(([name, value]) => ` data-ps-data-${name}="${escape(value)}"`).join('');
  const link = (label, icon, action) => iconButton({ label, icon, variant: 'link', tooltip: true, 'data-ps-action': action, hidden: '' }).html;
  const onlyMissing = check({
    label: 'Show only missing', id: `${id}_only_missing`, disabled: true, 'data-ps-action': 'translation-only-missing',
  });

  const searchCard = card({
    id: `${id}_search`,
    title: 'Search translations',
    class: 'ps-translation-editor__search',
    content: `<form role="search" data-ps-action="translation-search">
      <div class="input-group">
        <input type="search" class="form-control" aria-labelledby="${id}_search_title" placeholder="e.g. &quot;Order confirmation&quot;" autocomplete="off" data-ps-ref="translation-search-input">
        ${button({ label: 'Search', type: 'submit' }).html}
      </div>
      <div class="ps-translation-editor__results" data-ps-ref="translation-results" hidden>
        <ul class="${clusterClasses({ as: 'ul' })} ps-translation-editor__terms" aria-label="Words searched" data-ps-target="translation-terms"></ul>
        <p class="form-text ps-translation-editor__results-text" data-ps-target="translation-results-text"></p>
      </div>
    </form>`,
  });

  const domains = card({
    id: `${id}_domains`,
    title: 'Categories',
    actions: markup(`${link('Expand all', 'expand_all', 'translation-expand')}${link('Collapse all', 'collapse_all', 'translation-collapse')}`),
    class: 'ps-translation-editor__domains',
    content: `<div class="${stackClasses({ gap: 'sm' })}">
        <p class="form-text ps-translation-editor__summary" data-ps-target="translation-summary"></p>
        ${onlyMissing.html}
      </div>
      <ul class="ps-translation-editor__tree ps-translation-editor__tree--root ps-scroll-fade ps-scroll-fade--y" data-ps-action="scroll-fade" data-ps-target="translation-tree"></ul>`,
  });

  const loadError = emptyState({
    size: 'sm',
    icon: 'error',
    title: 'The translations did not load.',
    message: `<span data-ps-target="translation-load-error-text" hidden>${WORDS['signed-out']}</span>`,
    actions: [{ html: emptyStateButton({ label: 'Try again', variant: 'outline-secondary', icon: ['refresh', refresh] }).html.replace('>', ' data-ps-action="translation-retry">') }],
  }, { error });

  const none = emptyState({
    size: 'sm',
    icon: 'search_off',
    title: 'No translations found',
    message: '<span data-ps-ref="translation-state-text" data-ps-target="translation-none-text"></span>',
    actions: [button({ label: 'Clear search', size: 'sm', icon: 'close', 'data-ps-action': 'translation-clear-search', hidden: '' })],
  }, { search_off: searchOff });

  const complete = emptyState({
    size: 'sm',
    icon: 'check_circle',
    title: 'No missing translations',
    message: '<span data-ps-ref="translation-state-text">Uncheck &quot;Show only missing&quot; to see all the translations.</span>',
  }, { check_circle: checkCircle });

  const catalogue = card({
    id: `${id}_translations`,
    title: 'Translations',
    titleBlock: markup('<span class="ps-translation-editor__title" tabindex="-1" data-ps-ref="translation-title">Translations</span>'),
    content: `${bar(`${id}_pages_top`)}
      <div class="ps-translation-editor__loading" data-ps-ref="translation-loading"><span class="visually-hidden">Loading...</span><div class="placeholder-wave ps-translation-editor__shape" aria-hidden="true">${'<span class="ps-translation-editor__skeleton-field"><span class="placeholder ps-translation-editor__skeleton-label"></span><span class="placeholder ps-translation-editor__skeleton-input"></span></span>'.repeat(8)}</div></div>
      <div class="ps-translation-editor__error" data-ps-ref="translation-load-error" hidden>${loadError.html}</div>
      <div class="ps-translation-editor__none" data-ps-ref="translation-none" hidden>${none.html}</div>
      <div class="ps-translation-editor__none" data-ps-ref="translation-complete" hidden>${complete.html}</div>
      <div class="ps-translation-editor__catalogue" data-ps-ref="translation-catalogue" hidden>
        ${readonly ? '<p class="ps-card__note">You don\'t have permission to modify translations.</p>' : ''}
        <div class="ps-translation-editor__fields" data-ps-target="translation-fields"></div>
        ${bar(`${id}_pages_bottom`)}
      </div>`,
    footer: readonly ? null : {
      html: `<div class="${clusterClasses({ justify: 'end' })}">${button({ label: 'Save', type: 'submit', 'data-ps-ref': 'translation-save' }).html}</div>`,
      twig: '',
    },
  });

  const leave = modal({
    id: `${id}_leave`,
    title: 'Discard changes?',
    'data-ps-ref': 'translation-leave',
    body: markup('<p data-ps-ref="translation-leave-message">Your changes are not saved. They will be lost if you continue.</p>'),
    footer: [
      modalButton({ label: 'Cancel', variant: 'link', 'data-bs-dismiss': 'modal', 'data-ps-ref': 'translation-leave-cancel' }),
      modalButton({ label: '<span data-ps-ref="translation-leave-label">Discard changes</span>', variant: 'destructive', 'data-ps-action': 'translation-leave-accept' }),
    ],
  });

  const html = `<div class="ps-translation-editor" id="${escape(id)}" data-ps-ref="translation-editor" data-ps-data-tree-url="${escape(treeUrl)}" data-ps-data-locale="${escape(locale)}" data-ps-data-theme="${escape(theme ?? '')}"${words}>
  ${searchCard.html}
  <div class="ps-translation-editor__columns">
    ${domains.html}
    <form class="ps-translation-editor__form" novalidate data-ps-ref="translation-form">
      <template data-ps-ref="form-changes-template"><p class="ps-form-changes" data-ps-ref="form-changes-status" hidden>Unsaved changes</p></template>
      ${catalogue.html}
    </form>
  </div>
  ${leave.html}
  <template data-ps-ref="translation-separator-template">
    <span class="ps-translation-editor__separator">${uiIcon(chevronRight, { flipRtl: true, class: 'ps-translation-editor__separator-icon' })}<span class="visually-hidden">, </span></span>
  </template>
  <template data-ps-ref="translation-summary-missing-template"><span class="ps-translation-editor__summary-missing"></span></template>
  <template data-ps-ref="translation-summary-skeleton">
    <span class="placeholder-wave" aria-hidden="true"><span class="placeholder ps-translation-editor__summary-skeleton"></span></span>
  </template>
  <template data-ps-ref="translation-tree-skeleton">
    <li class="placeholder-wave" aria-hidden="true">${'<span class="ps-translation-editor__skeleton"><span class="placeholder"></span></span>'.repeat(8)}</li>
  </template>
  <template data-ps-ref="translation-term-template">
    <li>${button({ label: '<span data-ps-ref="translation-term"></span><span class="visually-hidden">Remove</span>', variant: 'outline-secondary', size: 'sm', icon: 'close', iconPosition: 'end', truncate: true, 'data-ps-action': 'translation-remove-term' }).html}</li>
  </template>
  <template data-ps-ref="translation-group-template">
    <li>
      <button type="button" class="ps-translation-editor__domain" aria-expanded="false" data-bs-toggle="collapse" data-ps-ref="translation-node">${uiIcon(keyboardArrowDown, { class: 'ps-translation-editor__chevron' })}${count}</button>
      <ul class="collapse ps-translation-editor__tree" data-ps-target="translation-children"></ul>
    </li>
  </template>
  <template data-ps-ref="translation-domain-template">
    <li><button type="button" class="ps-translation-editor__domain" data-ps-ref="translation-node" data-ps-action="translation-domain">${count}</button></li>
  </template>
  <template data-ps-ref="translation-field-template">
    <div class="ps-translation-editor__field" data-ps-ref="translation-field">
      <div class="ps-translation-editor__source">
        <label class="form-label ps-translation-editor__label" lang="en" data-ps-ref="translation-label"></label>
        ${badge({ label: 'Missing', variant: 'warning', class: 'ps-translation-editor__missing', 'data-ps-ref': 'translation-missing' }).html.replace('>', ' hidden>')}
      </div>
      <textarea class="form-control" rows="2" lang="${escape(locale)}" data-ps-ref="translation-input"${readonly ? ' readonly' : ''}></textarea>
      ${readonly ? '' : button({ label: 'Restore default', variant: 'link', size: 'sm', class: 'ps-translation-editor__reset', 'data-ps-action': 'translation-reset', hidden: '' }).html}
      <div class="invalid-feedback" data-ps-ref="translation-field-error" hidden>Keep the codes of the original text, such as %d or %s. Scripts are not allowed.</div>
    </div>
  </template>
</div>`;

  return {
    html,
    twig: twigCall('ui:TranslationEditor', { id, treeUrl, locale, theme, readonly, ...attributes }, TRANSLATION_EDITOR_DEFAULTS),
  };
}

// The faked API: Domain > Subdomain > [original, language pack's, shop's own]
const TEXTS = {
  Admin: {
    Actions: [
      ['Add new', 'Ajouter', null], ['Split shipment', null, null], ['Delete selected', 'Supprimer la sélection', 'Tout supprimer'],
      ...Array.from({ length: 24 }, (_, index) => [`Action ${index + 1}`, `Action ${index + 1} (fr)`, null]),
    ],
    Orderscustomers: {
      Feature: [['Order confirmation', 'Confirmation de commande', null], ['%d orders to ship', null, null]],
      Notification: [['The order was canceled.', 'La commande a été annulée.', null]],
    },
  },
  Shop: { Theme: { Checkout: [['Order confirmation', 'Votre commande est confirmée', null], ['Continue', 'Continuer', null]] } },
};

const PREFIX = '/story/translations';

const json = (data, headers = {}) => new Response(JSON.stringify(data), { headers: { 'Content-Type': 'application/json', ...headers } });

const matches = ([original, project, user], terms) => terms.every((term) => [original, user || project || ''].some((text) => text.toLowerCase().includes(term.toLowerCase())));

const node = (name, content, path, terms) => {
  const parts = [...path, name].filter(Boolean);
  const query = terms.map((term) => `search[]=${encodeURIComponent(term)}`).join('&');
  const own = Array.isArray(content) ? content.filter((text) => matches(text, terms)) : [];
  const children = Array.isArray(content) ? [] : Object.entries(content).map(([child, value]) => node(child, value, parts, terms)).filter((child) => child.total_translations > 0);
  const sum = (key) => children.reduce((total, child) => total + child[key], 0);

  return {
    name,
    full_name: parts.join(''),
    domain_catalog_link: `${PREFIX}/catalogue/${parts.join('.')}${query ? `?${query}` : ''}`,
    total_translations: own.length + sum('total_translations'),
    total_missing_translations: own.filter(([, project, user]) => !project && !user).length + sum('total_missing_translations'),
    children,
  };
};

const find = (path) => path.reduce((content, part) => content[part], TEXTS);

const answer = (url, init) => {
  const terms = url.searchParams.getAll('search[]');

  if (url.pathname === `${PREFIX}/tree`) {
    return json({ data: { tree: node('', TEXTS, [], terms) } });
  }
  if (url.pathname.startsWith(`${PREFIX}/catalogue/`)) {
    const path = url.pathname.split('/').pop().split('.');
    const texts = find(path).filter((text) => matches(text, terms));
    const isMissing = ([, project, user]) => !project && !user;

    // As the server: the missing ones first
    texts.sort((a, b) => isMissing(b) - isMissing(a));
    const size = Number(url.searchParams.get('page_size'));
    const from = (Number(url.searchParams.get('page_index')) - 1) * size;

    return json({
      data: {
        info: { edit_url: `${PREFIX}/edit`, reset_url: `${PREFIX}/reset` },
        data: Object.fromEntries(texts.slice(from, from + size).map(([original, project, user]) => [original, { default: original, project, user, tree_domain: path }])),
      },
    }, { 'Total-Pages': String(Math.ceil(texts.length / size)) });
  }
  if (url.pathname === `${PREFIX}/edit` || url.pathname === `${PREFIX}/reset`) {
    // Nothing is kept; as the server, a text with other arguments than the original is refused
    const args = (text) => (text.match(/%[sd]/g) ?? []).length;

    return json(Object.fromEntries(JSON.parse(init.body).translations.map((text) => [text.default, text.edited === undefined || args(text.edited) === args(text.default)])));
  }

  return new Response('', { status: 500 });
};

export const fakeTranslationsApi = () => {
  if (window.fetch.isTranslationsFake) {
    return;
  }
  const realFetch = window.fetch.bind(window);
  const fake = (input, init) => {
    const url = new URL(String(input), window.location.href);

    return url.pathname.startsWith(PREFIX)
      ? new Promise((resolve) => { setTimeout(() => resolve(answer(url, init)), 300); })
      : realFetch(input, init);
  };
  fake.isTranslationsFake = true;
  window.fetch = fake;
};
