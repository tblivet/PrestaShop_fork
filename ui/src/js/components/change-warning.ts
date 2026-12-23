/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
import selectors from '../selectors';
import { announce } from './announcer';

// <twig:ui:Alert hidden data-ps-ref="change-warning" data-ps-data-for="<select id>">: what changing a list means, shown
// while its value is not the one the page opened with, so it is read before saving. Hidden again when the value is back.
const sync = (warning: HTMLElement, say: boolean): void => {
  const field = document.getElementById(warning.dataset.psDataFor ?? '');

  if (!(field instanceof HTMLSelectElement)) {
    return;
  }
  const changed = [...field.options].some((option) => option.selected !== option.defaultSelected);

  if (warning.hidden !== changed) {
    return;
  }
  warning.hidden = !changed;
  if (changed && say) {
    // A live region that was hidden is not read when it shows
    announce(warning.textContent?.trim().replace(/\s+/g, ' ') ?? '');
  }
};

const syncAll = (say = false): void => {
  document.querySelectorAll<HTMLElement>(selectors.changeWarning).forEach((warning) => sync(warning, say));
};

export default function initChangeWarnings(): void {
  document.addEventListener('change', () => syncAll(true));

  // Back to the page, the browser may restore a value changed before leaving
  window.addEventListener('pageshow', () => syncAll());
}
