/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
import selectors from '../selectors';
import { setButtonBusy } from './busy-button';
import { reloadTo } from './load-focus';
import { showToast } from './toast';

// A <twig:ui:Grid>'s Clear filters (grid.html.twig): posts the reset (data-ps-data-url), as the old grids did, then goes
// to the list (data-ps-data-redirect) on its results summary (data-ps-data-fragment), which load-focus.ts focuses. The
// button stays busy meanwhile; if the reset fails, it is back as it was, keeps the focus, and a danger toast says so
// (data-ps-data-error).
export default function initGridFilters(): void {
  // Enter in a grid's form: the browser would send its first submit button, a bulk action (Enable selection) or a quick
  // filter's choice. In a filter field it sends Filter, wherever Filter is (in the filter row or over the table); on a
  // box (a row's selection, a status switch) it does nothing, as on any checkbox
  document.addEventListener('keydown', (event) => {
    const field =
      event.target instanceof HTMLInputElement && event.key === 'Enter' && !event.isComposing ? event.target : null;
    const form = field?.form;
    const filter = form
      ? Array.from(form.elements).find((element): element is HTMLButtonElement =>
          element.matches(selectors.gridApplyFilters)
        )
      : undefined;

    if (!field || !form || !filter) {
      return;
    }
    event.preventDefault();
    if (field.closest(selectors.gridFilterRow) && !['checkbox', 'radio'].includes(field.type)) {
      form.requestSubmit(filter);
    }
  });
  // Refresh list goes to the list's own URL on its results summary: the browser would only scroll there
  document.addEventListener('click', (event) => {
    const link =
      event.target instanceof Element ? event.target.closest<HTMLAnchorElement>(selectors.gridRefresh) : null;

    if (link && !event.defaultPrevented && event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey) {
      event.preventDefault();
      reloadTo(link.href);
    }
  });
  document.addEventListener('click', async (event) => {
    const button =
      event.target instanceof Element ? event.target.closest<HTMLElement>(selectors.gridResetFilters) : null;

    if (!button) {
      return;
    }

    event.preventDefault();
    setButtonBusy(button, true);

    try {
      const response = await fetch(String(button.dataset.psDataUrl), {
        method: 'POST',
        headers: { 'X-Requested-With': 'XMLHttpRequest' },
      });

      if (!response.ok) {
        throw new Error(String(response.status));
      }
      const redirect = new URL(String(button.dataset.psDataRedirect), window.location.href);

      redirect.hash = button.dataset.psDataFragment ?? '';
      // The list's own URL (no query string): going there would only scroll to the fragment
      if (redirect.href.split('#')[0] === window.location.href.split('#')[0]) {
        reloadTo(redirect.toString());
      } else {
        window.location.assign(redirect.toString());
      }
    } catch {
      setButtonBusy(button, false);
      button.focus();
      showToast({ type: 'danger', message: button.dataset.psDataError ?? '' });
    }
  });
}
