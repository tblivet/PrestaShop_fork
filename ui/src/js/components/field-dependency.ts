/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
import selectors from '../selectors';

// A form row that only applies while a switch or a checkbox is on (data-ps-data-controlled-by, that box's id): off, the
// row is disabled (data-ps-data-effect="disable", the default: a disabled field is not posted) or hidden ("hide").
// "hide-when-on" is the opposite: a row that applies until the box is ticked. The fields of a hidden row are still posted.
// A row that depends on the value of a list has data-ps-data-when instead, "{list id}={value}", several separated by
// spaces: it shows while one of them holds, else it is hidden and its fields are not posted. A list in a hidden row has
// no value, so a row can follow another one placed before it
const holds = (condition: string): boolean => {
  const separator = condition.indexOf('=');
  const list = document.getElementById(condition.slice(0, separator));

  return (
    list instanceof HTMLSelectElement &&
    !list.closest(selectors.notApplicable) &&
    list.value === condition.slice(separator + 1)
  );
};

const setDisabled = (dependent: HTMLElement, disabled: boolean): void => {
  dependent
    .querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(selectors.formControls)
    .forEach((field) => {
      field.disabled = disabled;
    });
};

const sync = (dependent: HTMLElement): void => {
  if (dependent.dataset.psDataWhen) {
    dependent.hidden = !dependent.dataset.psDataWhen.split(' ').some(holds);
    setDisabled(dependent, dependent.hidden);

    return;
  }

  const controllerId = dependent.dataset.psDataControlledBy;
  const controller = controllerId ? document.getElementById(controllerId) : null;

  if (!(controller instanceof HTMLInputElement)) {
    return;
  }

  if (dependent.dataset.psDataEffect === 'hide' || dependent.dataset.psDataEffect === 'hide-when-on') {
    dependent.hidden = controller.checked === (dependent.dataset.psDataEffect === 'hide-when-on');

    return;
  }

  setDisabled(dependent, !controller.checked);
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
