/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
import selectors from '../selectors';
import { announce } from './announcer';

// The character count under a field (the kit theme's character_count block, for a TextWithLengthCounterType or a
// TextWithRecommendedLengthType): data-ps-ref="character-count", data-ps-data-for the ids of the fields it counts (the
// languages of a translatable field: the one shown is counted). It follows the user's typing and the language shown.
// - A limit (the field's maxlength): "12/100", and for screen readers what is left (data-ps-data-message, %count%);
//   data-ps-state="full" at the limit. From a fifth of the limit left, what is left is announced once the user pauses.
// - A length advised (data-ps-data-recommended): "12 of 70 characters used (recommended)"; data-ps-state="over" past it,
//   announced once the user pauses.

// Announced from this share of the limit left
const NEAR_LIMIT = 0.2;
// The pause in typing before announcing, so every keystroke is not read
const ANNOUNCE_DELAY = 1000;

type CountedField = HTMLInputElement | HTMLTextAreaElement;

const pending = new WeakMap<HTMLElement, number>();

const isCounted = (element: unknown): element is CountedField =>
  element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement;

// The field the count is of: the one shown among its fields
const fieldOf = (counter: HTMLElement): CountedField | null => {
  const fields = (counter.dataset.psDataFor ?? '')
    .split(' ')
    .map((id) => document.getElementById(id))
    .filter(isCounted);

  return fields.find((field) => !field.hidden) ?? fields[0] ?? null;
};

// Updates the count; returns whether it should be announced
const update = (counter: HTMLElement, field: CountedField): boolean => {
  // A rich text field gives the length of its text, without its HTML (rich-text.ts)
  const length = Number(field.dataset.psDataLength ?? field.value.length);
  const recommended = Number(counter.dataset.psDataRecommended);
  let state: string | null;
  let near: boolean;

  if (recommended > 0) {
    const current = counter.querySelector(selectors.characterCountCurrent);

    if (current) {
      current.textContent = String(length);
    }
    state = length > recommended ? 'over' : null;
    near = state !== null;
  } else {
    const left = Math.max(field.maxLength - length, 0);
    const shown = counter.querySelector(selectors.characterCountShown);
    const hidden = counter.querySelector(selectors.characterCountLeft);

    if (shown) {
      shown.textContent = `${length}/${field.maxLength}`;
    }
    if (hidden) {
      hidden.textContent = (counter.dataset.psDataMessage ?? '').replace('%count%', String(left));
    }
    state = left === 0 ? 'full' : null;
    near = left <= field.maxLength * NEAR_LIMIT;
  }

  if (state) {
    counter.dataset.psState = state;
  } else {
    delete counter.dataset.psState;
  }

  return near;
};

const updateAll = (): void => {
  document.querySelectorAll<HTMLElement>(selectors.characterCount).forEach((counter) => {
    const field = fieldOf(counter);

    if (field) {
      update(counter, field);
    }
  });
};

export default function initCharacterCount(): void {
  document.addEventListener('input', (event) => {
    const field = event.target;

    if (!isCounted(field) || !field.id) {
      return;
    }

    const counter = document.querySelector<HTMLElement>(`${selectors.characterCount}[data-ps-data-for~="${CSS.escape(field.id)}"]`);

    if (!counter) {
      return;
    }

    window.clearTimeout(pending.get(counter));
    if (update(counter, field)) {
      pending.set(counter, window.setTimeout(() => {
        const hidden = counter.querySelector(selectors.characterCountLeft);

        announce((hidden ?? counter).textContent?.trim() ?? '');
      }, ANNOUNCE_DELAY));
    }
  });

  // Another language shown (translatable-field.ts)
  document.addEventListener('ps:translatable-shown', updateAll);
  // The length of a rich text field, once its editor is there (rich-text.ts)
  document.addEventListener('ps:length-known', updateAll);
  // The server counted characters, the browser counts UTF-16 units as maxlength does; a page back from the history may
  // have restored another value
  document.addEventListener('DOMContentLoaded', updateAll);
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
      updateAll();
    }
  });
}
