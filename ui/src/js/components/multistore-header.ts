/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
import selectors from '../selectors';
import { announce } from './announcer';

// Accents and case left out: "lyon" finds "Lyón"
const normalize = (text: string): string => text.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase();

// <twig:ui:MultistoreHeader>'s switcher (multistore_header.html.twig), Bootstrap's offcanvas: opened, the focus goes
// to the filter and the current row comes into view. The filter hides the rows that do not match (a group that
// matches keeps all its shops, a shop that matches keeps its group), updates the count and announces it; with nothing
// left, the empty state. Closed, the filter is emptied. A switch link keeps the page's #hash (an open tab).
export default function initMultistoreHeader(): void {
  let timer: number | undefined;

  // <twig:ui:MultistoreNotice preset="single-shop-only">: "Choose a shop" opens the switcher, so only when the band has one
  document.addEventListener('DOMContentLoaded', () => {
    if (document.querySelector(selectors.multistoreSwitcher)) {
      document.querySelectorAll<HTMLElement>(selectors.multistoreNoticeSwitch).forEach((button) => {
        button.hidden = false;
      });
    }
  });

  const filter = (panel: HTMLElement, announceIt: boolean): void => {
    const field = panel.querySelector<HTMLInputElement>(selectors.multistoreFilter);
    // Every word typed, in any order: "seed 3" finds "UI seed shop 3"
    const words = normalize(field?.value ?? '')
      .split(/\s+/)
      .filter(Boolean);
    const query = words.join(' ');
    // Shown again first: what the last filter hid around the rows must not count
    const list = panel.querySelector<HTMLElement>(`${selectors.multistoreList} > ul`);

    if (list) {
      list.hidden = false;
    }
    const matches = (row: HTMLElement): boolean => {
      const name = normalize(row.dataset.psDataName ?? '');

      return words.every((word) => name.includes(word));
    };

    panel.querySelectorAll<HTMLElement>(selectors.multistoreEntry).forEach((entry) => {
      const group = entry.closest<HTMLElement>(selectors.multistoreGroup);
      entry.hidden = !matches(entry) && !(group && matches(group));
    });
    panel.querySelectorAll<HTMLElement>(selectors.multistoreGroup).forEach((group) => {
      group.hidden = !matches(group) && !group.querySelector(`${selectors.multistoreEntry}:not([hidden])`);
    });

    const visible = (element: Element): boolean => !element.closest('[hidden]');
    // The groups and their shops, as "%total% shops and groups" counts them on load (MultistoreHeader::getRowCount()):
    // the current row and a shop with no URL count, All shops does not
    const rows = [...panel.querySelectorAll<HTMLElement>(selectors.multistoreGroup)].flatMap((group) => [
      group,
      ...group.querySelectorAll<HTMLElement>(selectors.multistoreEntry),
    ]);
    const total = rows.length;
    const shown = rows.filter(visible).length;
    const nothing = ![...panel.querySelectorAll(`${selectors.multistoreEntry}, ${selectors.multistoreGroup}`)].some(
      visible
    );
    const count = panel.querySelector<HTMLElement>(selectors.multistoreCount);
    const empty = panel.querySelector<HTMLElement>(selectors.multistoreEmpty);

    if (empty) {
      empty.hidden = !nothing;
    }
    if (list) {
      list.hidden = nothing;
    }
    if (count) {
      count.textContent = (query ? (count.dataset.psDataCount ?? '') : (count.dataset.psDataTotal ?? ''))
        .replace('%shown%', String(shown))
        .replace('%total%', String(total));
    }
    if (announceIt) {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        announce((nothing ? count?.dataset.psDataEmpty : count?.textContent) ?? '');
      }, 400);
    }
  };

  const panelOf = (target: EventTarget | null): HTMLElement | null =>
    target instanceof Element ? target.closest<HTMLElement>(selectors.multistoreSwitcher) : null;

  document.addEventListener('input', (event) => {
    const panel = panelOf(event.target);

    if (panel && event.target instanceof Element && event.target.matches(selectors.multistoreFilter)) {
      filter(panel, true);
    }
  });

  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    const panel = panelOf(target);

    if (!panel || !target) {
      return;
    }
    if (target.closest(selectors.multistoreFilterClear)) {
      const field = panel.querySelector<HTMLInputElement>(selectors.multistoreFilter);

      if (field) {
        field.value = '';
        filter(panel, true);
        field.focus();
      }
      return;
    }
    const link = target.closest<HTMLAnchorElement>(selectors.multistoreSwitch);

    if (link && window.location.hash) {
      link.hash = window.location.hash;
    }
  });

  document.addEventListener('shown.bs.offcanvas', (event) => {
    const panel =
      event.target instanceof HTMLElement && event.target.matches(selectors.multistoreSwitcher) ? event.target : null;

    if (!panel) {
      return;
    }
    panel.querySelector<HTMLElement>(selectors.multistoreCurrent)?.scrollIntoView({ block: 'nearest' });
    panel.querySelector<HTMLInputElement>(selectors.multistoreFilter)?.focus();
  });

  document.addEventListener('hidden.bs.offcanvas', (event) => {
    const panel =
      event.target instanceof HTMLElement && event.target.matches(selectors.multistoreSwitcher) ? event.target : null;
    const field = panel?.querySelector<HTMLInputElement>(selectors.multistoreFilter);

    if (panel && field && field.value) {
      field.value = '';
      filter(panel, false);
    }
  });
}
