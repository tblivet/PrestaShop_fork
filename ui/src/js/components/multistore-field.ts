/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
import selectors from '../selectors';
import { announce } from './announcer';

type State = 'inherited' | 'own' | 'reverting';

// The state a box gives its field: ticked, the shop's own value; unticked after having one, back to the shared value
// on save; otherwise as the page opened
const stateOf = (box: HTMLInputElement, initial: State): State => {
  if (box.checked) {
    return 'own';
  }

  return initial === 'own' ? 'reverting' : 'inherited';
};

// Unticked, the field shows again what the page opened with, not what was typed: it is not posted, so a value typed
// then left would read as applying when it does not
const resetToLoaded = (control: HTMLFieldSetElement): void => {
  control
    .querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(selectors.formControls)
    .forEach((field) => {
      if (field instanceof HTMLSelectElement) {
        [...field.options].forEach((option) => {
          option.selected = option.defaultSelected;
        });
      } else if (field instanceof HTMLInputElement && ['checkbox', 'radio'].includes(field.type)) {
        field.checked = field.defaultChecked;
      } else if (!(field instanceof HTMLInputElement && field.type === 'hidden')) {
        field.value = field.defaultValue;
      }
    });
};

// The fieldset follows its box, the hint its state; returns the state when it changed
const sync = (box: HTMLInputElement): State | null => {
  const field = box.closest<HTMLElement>(selectors.multistoreField);
  const control = field?.querySelector(selectors.multistoreFieldControl);

  if (!field || !(control instanceof HTMLFieldSetElement)) {
    return null;
  }

  const state = stateOf(box, field.dataset.psDataInitial === 'own' ? 'own' : 'inherited');
  const changed = field.dataset.psState !== state;

  control.disabled = !box.checked;
  if (!box.checked) {
    resetToLoaded(control);
  }
  field.dataset.psState = state;
  field.querySelectorAll<HTMLElement>(selectors.multistoreFieldHint).forEach((hint) => {
    hint.hidden = hint.dataset.psDataState !== state;
  });

  return changed ? state : null;
};

// <twig:ui:MultistoreField>: its box unlocks the field (a disabled fieldset is not posted, so the shop keeps the shared
// value) and says so once
export default function initMultistoreFields(): void {
  document.addEventListener('change', (event) => {
    const box =
      event.target instanceof HTMLInputElement && event.target.matches(selectors.multistoreOverride)
        ? event.target
        : null;
    const field = box?.closest<HTMLElement>(selectors.multistoreField);

    const state = box && field ? sync(box) : null;

    if (!box || !field || !state) {
      return;
    }
    // Unticked: the hint it now shows, so the announcement and the visible words are one string
    const hint = [...field.querySelectorAll<HTMLElement>(selectors.multistoreFieldHint)].find(
      (element) => element.dataset.psDataState === state
    );
    const message = box.checked ? field.dataset.psDataOwnAnnouncement : hint?.textContent;

    if (message) {
      announce(message);
    }
  });

  // Back to the page: the browser may restore a box ticked before leaving, the fieldset must follow it
  window.addEventListener('pageshow', () => {
    document.querySelectorAll<HTMLInputElement>(selectors.multistoreOverride).forEach((box) => sync(box));
  });
}
