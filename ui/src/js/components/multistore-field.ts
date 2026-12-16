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

// Unticked, the field shows the value the shop or group gets on save: the shared one when the page gave it
// (data-ps-data-shared), else what the page opened with. Never what was typed: it is not posted
const resetToShared = (control: HTMLFieldSetElement, shared: string | undefined): void => {
  control
    .querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(selectors.formControls)
    .forEach((field) => {
      if (field instanceof HTMLSelectElement) {
        const options = [...field.options];
        const known = shared !== undefined && !field.multiple && options.some((option) => option.value === shared);

        options.forEach((option) => {
          option.selected = known ? option.value === shared : option.defaultSelected;
        });
      } else if (field instanceof HTMLInputElement && ['checkbox', 'radio'].includes(field.type)) {
        // A switch posts 1 when on, and the shared value of an off one is 0 or empty
        field.checked = shared === undefined ? field.defaultChecked : field.value === shared;
      } else if (!(field instanceof HTMLInputElement && field.type === 'hidden')) {
        field.value = shared ?? field.defaultValue;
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
    resetToShared(control, field.dataset.psDataShared);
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
