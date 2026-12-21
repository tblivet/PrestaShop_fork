/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
import selectors from '../selectors';
import { setButtonBusy } from './busy-button';
import { hasState, setState } from './state';

// The button shown busy for each form sent: a menu's toggle is neither in the form nor tied to it by form=""
const shown = new WeakMap<HTMLFormElement, HTMLElement>();

const setBusy = (form: HTMLFormElement, button: HTMLElement | null, busy: boolean): void => {
  if (busy) {
    setState(form, 'loading', true);
    if (button) {
      shown.set(form, button);
      setButtonBusy(button, true);
    }

    return;
  }

  setState(form, 'loading', false);
  // Its buttons, inside it or outside it (form="", a modal's footer, a menu's toggle)
  [
    ...form.querySelectorAll<HTMLElement>(selectors.busyButton),
    ...(form.id ? document.querySelectorAll<HTMLElement>(`[form="${CSS.escape(form.id)}"]`) : []),
    ...[shown.get(form)].filter((busyButton): busyButton is HTMLElement => busyButton !== undefined),
  ]
    .filter((busyButton) => busyButton.matches(selectors.busyButton))
    .forEach((busyButton) => setButtonBusy(busyButton, false));
  shown.delete(form);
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

    if (hasState(form, 'loading')) {
      event.preventDefault();

      return;
    }

    if (!event.defaultPrevented) {
      const submitter = event.submitter ?? form.querySelector<HTMLElement>('[type="submit"]');
      const button = shownBusy(submitter);

      setBusy(form, button, true);
      // The menu closed with its item: the keyboard focus goes to its toggle, not to the page's start
      if (button && button !== submitter) {
        button.focus({ preventScroll: true });
      }
    }
  });

  const release = (): void =>
    document.querySelectorAll<HTMLFormElement>(selectors.submitOnce).forEach((form) => setBusy(form, null, false));

  // Back to the page from the browser history: the form is usable again
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
      release();
    }
  });
  // The employee chose to stay on the page (form-changes.ts): nothing was sent
  document.addEventListener('ps:leave-cancelled', release);
}
