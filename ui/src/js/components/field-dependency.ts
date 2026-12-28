/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
import selectors from '../selectors';

// A form row that only applies while a switch or a checkbox is on (data-ps-data-controlled-by, that box's id): off, the
// row is disabled (data-ps-data-effect="disable", the default: a disabled field is not posted) or hidden ("hide").
// "hide-when-on" is the opposite: a row that applies until the box is ticked. The fields of a hidden row are still posted
const sync = (dependent: HTMLElement): void => {
  const controllerId = dependent.dataset.psDataControlledBy;
  const controller = controllerId ? document.getElementById(controllerId) : null;

  if (!(controller instanceof HTMLInputElement)) {
    return;
  }

  if (dependent.dataset.psDataEffect === 'hide' || dependent.dataset.psDataEffect === 'hide-when-on') {
    dependent.hidden = controller.checked === (dependent.dataset.psDataEffect === 'hide-when-on');

    return;
  }

  dependent
    .querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(selectors.formControls)
    .forEach((field) => {
      field.disabled = !controller.checked;
    });
};

const syncAll = (): void => {
  document.querySelectorAll<HTMLElement>(selectors.fieldDependent).forEach(sync);
};

export default function initFieldDependencies(): void {
  // Any change, not only the controller's: a multistore box that resets a switch to its shared value fires none on it
  document.addEventListener('change', syncAll);

  // The rows exist once the page is parsed; back to the page, the browser may restore a box changed before leaving
  document.addEventListener('DOMContentLoaded', () => syncAll());
  window.addEventListener('pageshow', () => syncAll());
}
