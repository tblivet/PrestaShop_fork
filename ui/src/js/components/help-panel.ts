/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
import selectors from '../selectors';

const isShown = (element: Element): boolean => element.getClientRects().length > 0;

// <twig:ui:HelpPanel> (help_panel.html.twig): the documentation loads the first time the panel opens, not with every
// page. Closed, the focus goes back to what opened it, as Bootstrap does; from the phone's
// "More actions" menu, now hidden with its item, to the menu's toggle instead of the page's start.
export default function initHelpPanel(): void {
  const openers = new WeakMap<Element, HTMLElement>();

  document.addEventListener('show.bs.offcanvas', (event) => {
    const panel =
      event.target instanceof HTMLElement && event.target.matches(selectors.helpPanel) ? event.target : null;

    if (!panel) {
      return;
    }
    const frame = panel.querySelector<HTMLIFrameElement>(selectors.helpPanelFrame);

    if (frame && !frame.getAttribute('src')) {
      frame.src = String(panel.dataset.psDataUrl);
    }
    const { relatedTarget } = event as Event & { relatedTarget?: unknown };

    if (relatedTarget instanceof HTMLElement) {
      openers.set(panel, relatedTarget);
    }
  });

  document.addEventListener('hidden.bs.offcanvas', (event) => {
    const panel = event.target instanceof Element && event.target.matches(selectors.helpPanel) ? event.target : null;
    const opener = panel ? openers.get(panel) : undefined;

    if (!opener || isShown(opener)) {
      return;
    }
    opener
      .closest(selectors.dropdownMenu)
      ?.parentElement?.querySelector<HTMLElement>(selectors.dropdownToggle)
      ?.focus();
  });
}
