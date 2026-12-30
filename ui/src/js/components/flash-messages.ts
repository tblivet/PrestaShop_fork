/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
import selectors from '../selectors';

// "Show less" is at the end of a long list of messages (<twig:ui:FlashMessages>): folding it from there would leave the
// page far under the alert. The alert comes back in view first, then folds. The focus stays on the button.
export default function initFlashMessages(): void {
  document.addEventListener('hide.bs.collapse', ({ target }) => {
    if (!(target instanceof HTMLElement) || !target.matches(selectors.flashRest)) {
      return;
    }
    const alert = target.closest<HTMLElement>(selectors.flashAlert);

    if (!alert) {
      return;
    }
    // What the bars at the top of the page cover (_layout.scss)
    const covered = parseFloat(getComputedStyle(alert).scrollMarginBlockStart) || 0;

    if (alert.getBoundingClientRect().top < covered) {
      alert.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  });
}
