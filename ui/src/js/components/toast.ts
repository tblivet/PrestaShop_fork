/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
import type { Toast as ToastClass } from 'bootstrap';
import selectors from '../selectors';
import { announce } from './announcer';

// Shows a <twig:ui:Toast> in the page's <twig:ui:ToastStack> (toast_stack.html.twig, placed by the kit layouts): a copy
// of the stack's template of that type, the message in it, removed once hidden. Screen readers hear the message through
// the page's <twig:ui:Announcer>, so a toast is not a live region of its own: a danger one at once, the others politely.
// For the result of an action that does not reload the page; after a reload, a flash message says it. A toast closed
// while it has the focus (its close button, with the keyboard) hands it to the next toast, else back to where it was
// before the stack, else to the page's content.

export type ToastType = 'success' | 'info' | 'warning' | 'danger';

export interface ToastMessage {
  type?: ToastType;
  // Translated text
  message: string;
}

let Toast: typeof ToastClass | null = null;
// What had the focus before it went into the stack
let focusBefore: HTMLElement | null = null;

const templateOf = (stack: Element, type: ToastType): HTMLTemplateElement | undefined =>
  [...stack.querySelectorAll<HTMLTemplateElement>(selectors.toastTemplate)].find(
    (template) => template.dataset.psDataType === type
  );

const handFocusOn = (toast: HTMLElement, stack: Element): void => {
  const next = [...stack.querySelectorAll<HTMLElement>(selectors.toastClose)].find((close) => !toast.contains(close));
  const target =
    next ?? (focusBefore?.isConnected ? focusBefore : document.querySelector<HTMLElement>(selectors.mainContent));

  target?.focus();
};

export const showToast = ({ type = 'success', message }: ToastMessage): void => {
  announce(message, { urgent: type === 'danger' });

  const stack = document.querySelector(selectors.toastStack);
  // The same message shown already (switches flipped in a row): it stays the one toast, its time to hide starts again
  const same = stack
    ? [...stack.children].find(
        (shown): shown is HTMLElement =>
          shown instanceof HTMLElement &&
          !shown.matches(selectors.toastTemplate) &&
          shown.dataset.psDataType === type &&
          shown.querySelector(selectors.toastMessage)?.textContent === message
      )
    : undefined;

  if (same && Toast) {
    Toast.getOrCreateInstance(same).show();

    return;
  }
  const toast = stack && templateOf(stack, type)?.content.firstElementChild?.cloneNode(true);
  const text = toast instanceof HTMLElement ? toast.querySelector(selectors.toastMessage) : null;

  // A page without a kit layout: the message is still announced
  if (!stack || !Toast || !(toast instanceof HTMLElement) || !text) {
    return;
  }
  text.textContent = message;
  toast.dataset.psDataType = type;
  toast.addEventListener('hide.bs.toast', () => {
    if (toast.contains(document.activeElement)) {
      handFocusOn(toast, stack);
    }
  });
  toast.addEventListener('hidden.bs.toast', () => toast.remove());
  stack.append(toast);
  Toast.getOrCreateInstance(toast).show();
};

// For scripts outside the kit bundle (new-theme pages, modules):
// document.dispatchEvent(new CustomEvent('ps:toast', {detail: {type: 'success', message}}))
export default function initToasts(BootstrapToast: typeof ToastClass): void {
  Toast = BootstrapToast;
  document.addEventListener('focusin', (event) => {
    const into = event.target instanceof Element ? event.target.closest(selectors.toastStack) : null;
    const from = event.relatedTarget;

    if (into && from instanceof HTMLElement && !into.contains(from)) {
      focusBefore = from;
    }
  });
  document.addEventListener('ps:toast', (event) => {
    if (event instanceof CustomEvent && typeof event.detail?.message === 'string') {
      showToast(event.detail);
    }
  });
}
