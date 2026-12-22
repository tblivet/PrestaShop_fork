/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
import selectors from '../selectors';

// Tells screen readers what changed, without moving the focus, through the page's <twig:ui:Announcer> (announcer.html.twig,
// placed by the kit layouts): a polite status, for progress and results, or, urgent, an alert read at once, for an error.
// A blocking error is a visible danger alert as well.

export interface AnnounceOptions {
  // An error: read at once, interrupting what the screen reader says
  urgent?: boolean;
  // Said after a message set just before (what the same act changed), which it would otherwise replace
  after?: boolean;
}

// A message set less than this ago may not have been read yet
const JUST_SAID = 1000;
let saidAt = 0;

const regions = (): Element => {
  let element = document.querySelector(selectors.announcer);

  // A page without a kit layout: regions added now may miss this first message, the next ones are announced
  if (!element) {
    element = document.createElement('div');
    element.className = 'visually-hidden';
    element.setAttribute('data-ps-target', 'announcer');
    element.innerHTML =
      '<div role="status" aria-atomic="true" data-ps-ref="announcer-status"></div>' +
      '<div role="alert" aria-atomic="true" data-ps-ref="announcer-alert"></div>';
    document.body.append(element);
  }

  return element;
};

/**
 * @param {string} message translated text, read once
 */
export const announce = (message: string, { urgent = false, after = false }: AnnounceOptions = {}): void => {
  const element = regions().querySelector(urgent ? selectors.announcerAlert : selectors.announcerStatus);

  if (!element) {
    return;
  }
  if (after && !urgent && Date.now() - saidAt < JUST_SAID) {
    requestAnimationFrame(() => {
      element.textContent = `${element.textContent} ${message}`.trim();
    });

    return;
  }
  if (!urgent) {
    saidAt = Date.now();
  }
  // Emptied, then filled on the next frame: the same message twice in a row is read again
  element.textContent = '';
  requestAnimationFrame(() => {
    element.textContent = message;
  });
};

// A status no longer true: a screen reader that goes through the page does not find it
export const unannounce = (message: string): void => {
  const element = document.querySelector(selectors.announcerStatus);

  if (element && message !== '' && element.textContent?.includes(message)) {
    element.textContent = element.textContent.replace(message, '').trim();
  }
};

// For scripts outside the kit bundle (new-theme pages, modules):
// document.dispatchEvent(new CustomEvent('ps:announce', {detail: {message, urgent}}))
export default function initAnnouncer(): void {
  document.addEventListener('ps:announce', (event) => {
    if (event instanceof CustomEvent && typeof event.detail?.message === 'string') {
      announce(event.detail.message, { urgent: event.detail.urgent === true });
    }
  });
}
