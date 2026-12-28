/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
import type { Modal } from 'bootstrap';

// A modal opened from a menu item (a list action, a bulk action): when it closes, Bootstrap gives focus back to the
// item, but the item went away with its closed menu, so focus fell to the page. It goes back to the menu's toggle.
const toggleOf = (trigger: EventTarget | null | undefined): HTMLElement | null => {
  const menu = trigger instanceof Element ? trigger.closest('.dropdown-menu') : null;

  return menu?.parentElement?.querySelector<HTMLElement>(':scope > [data-bs-toggle="dropdown"]') ?? null;
};

// A modal a script opens (show() with no trigger): Bootstrap gives the focus back to nothing. It goes back to the element
// that had it, before the listeners of the modal's owner run, so they can still move it.
const openers = new WeakMap<EventTarget, HTMLElement>();

export default function initModalReturnFocus(): void {
  let toggle: HTMLElement | null = null;

  document.addEventListener('show.bs.modal', (event) => {
    const { activeElement } = document;

    if (event.target && !(event as Modal.Event).relatedTarget && activeElement instanceof HTMLElement && activeElement !== document.body) {
      openers.set(event.target, activeElement);
    }
  });
  document.addEventListener(
    'hidden.bs.modal',
    ({ target }) => {
      const opener = target && openers.get(target);

      if (target && opener) {
        openers.delete(target);
        opener.focus();
      }
    },
    { capture: true }
  );

  document.addEventListener('show.bs.modal', (event) => {
    toggle = toggleOf((event as Modal.Event).relatedTarget);
  });
  document.addEventListener('hidden.bs.modal', () => {
    if (toggle?.isConnected && toggle.getClientRects().length > 0) {
      toggle.focus();
    }
    toggle = null;
  });
}
