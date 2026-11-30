/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
import selectors from '../selectors';
import { setButtonBusy } from './busy-button';

const setBusy = (form: HTMLFormElement, button: HTMLElement | null, busy: boolean): void => {
  if (busy) {
    form.setAttribute('data-ps-state', 'loading');
    if (button) {
      setButtonBusy(button, true);
    }

    return;
  }

  form.removeAttribute('data-ps-state');
  form.querySelectorAll<HTMLElement>(selectors.busyButton).forEach((busyButton) => setButtonBusy(busyButton, false));
};

// The button that shows the form is busy: the one clicked, or, for an item of a menu (a grid's bulk actions, a row's
// actions), the menu's toggle, since the menu closes
const shownBusy = (submitter: HTMLElement | null): HTMLElement | null => {
  const menu = submitter?.closest(selectors.dropdownMenu);

  return (menu && menu.parentElement?.querySelector<HTMLElement>(selectors.dropdownToggle)) || submitter;
};

// <form data-ps-action="submit-once">: once a submit goes through (no page script blocked it), its button shows it is busy and
// further submits are ignored, so a slow server does not get the form twice. Listening on document runs after the form's own
// checks, which block an invalid submit with preventDefault.
export default function initSubmitOnce(): void {
  document.addEventListener('submit', (event) => {
    const form = event.target;

    if (!(form instanceof HTMLFormElement) || !form.matches(selectors.submitOnce)) {
      return;
    }

    if (form.getAttribute('data-ps-state') === 'loading') {
      event.preventDefault();

      return;
    }

    if (!event.defaultPrevented) {
      setBusy(form, shownBusy(event.submitter ?? form.querySelector<HTMLElement>('[type="submit"]')), true);
    }
  });

  // Back to the page from the browser history: the form is usable again
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
      document.querySelectorAll<HTMLFormElement>(selectors.submitOnce).forEach((form) => setBusy(form, null, false));
    }
  });
}
