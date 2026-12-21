/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
import selectors from '../selectors';
import { announce } from './announcer';

// A form row whose select lists the choices of another field's value (a country's states): data-ps-ref="dependent-choices"
// on the row, data-ps-data-controlled-by the id of that field, data-ps-data-url the JSON list of the choices with
// {value} for its value, data-ps-data-value-key and data-ps-data-label-key the keys of each item,
// data-ps-data-error-message what to say when they cannot be loaded. The server renders the choices of the value it
// starts with, and the row hidden when there are none. When the value changes, the choices load again: meanwhile the
// select keeps only its empty first option (its placeholder) and is disabled, the row aria-busy; then the row is hidden
// while there are none. A failed load keeps the row shown, the select invalid with the message under it (read at once).
// A hidden row's select still posts its empty value.

type Item = Record<string, unknown>;

const loading = new WeakMap<HTMLElement, AbortController>();

const controllerOf = (row: HTMLElement): HTMLInputElement | HTMLSelectElement | null => {
  const controller = row.dataset.psDataControlledBy ? document.getElementById(row.dataset.psDataControlledBy) : null;

  return controller instanceof HTMLSelectElement || controller instanceof HTMLInputElement ? controller : null;
};

const fill = (select: HTMLSelectElement, items: Item[], valueKey: string, labelKey: string): void => {
  const placeholder = select.options[0]?.value === '' ? select.options[0] : null;

  select.replaceChildren(...(placeholder ? [placeholder] : []));
  items.forEach((item) => {
    select.append(new Option(String(item[labelKey] ?? ''), String(item[valueKey] ?? '')));
  });
  select.selectedIndex = 0;
};

// The message under the select, made once per row, as the kit theme's errors (invalid-feedback, described by it)
const setError = (row: HTMLElement, select: HTMLSelectElement, message: string | null): void => {
  let error = row.querySelector<HTMLElement>(selectors.dependentChoicesError);

  if (!message) {
    error?.remove();
    select.removeAttribute('aria-invalid');
    select.setAttribute('aria-describedby', (select.getAttribute('aria-describedby') ?? '').replace(`${select.id}_load_error`, '').trim());
    if (select.getAttribute('aria-describedby') === '') {
      select.removeAttribute('aria-describedby');
    }

    return;
  }
  if (!error) {
    error = document.createElement('div');
    error.id = `${select.id}_load_error`;
    error.className = 'invalid-feedback d-block';
    error.dataset.psRef = 'dependent-choices-error';
    select.after(error);
    select.setAttribute('aria-describedby', `${error.id} ${select.getAttribute('aria-describedby') ?? ''}`.trim());
  }
  error.textContent = message;
  select.setAttribute('aria-invalid', 'true');
  announce(message, { urgent: true });
};

const load = async (row: HTMLElement): Promise<void> => {
  const controller = controllerOf(row);
  const select = row.querySelector<HTMLSelectElement>(selectors.dependentChoicesField);

  if (!controller || !select) {
    return;
  }
  loading.get(row)?.abort();
  const value = controller.value;

  row.dataset.psDataLoadedFor = value;
  setError(row, select, null);
  // The choices of the other value are gone at once: none can be picked for this one
  fill(select, [], '', '');
  if (value === '') {
    row.hidden = true;

    return;
  }

  const abort = new AbortController();
  loading.set(row, abort);
  row.setAttribute('aria-busy', 'true');
  select.disabled = true;

  try {
    const url = (row.dataset.psDataUrl ?? '').replaceAll('{value}', encodeURIComponent(value));
    const response = await fetch(url, {
      headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
      signal: abort.signal,
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    // An expired session answers its sign-in page, which is no JSON: a failure too
    const items: unknown = await response.json();

    if (!Array.isArray(items)) {
      throw new Error('Not a list');
    }
    const list = items.filter((item): item is Item => typeof item === 'object' && item !== null);

    fill(select, list, row.dataset.psDataValueKey ?? 'value', row.dataset.psDataLabelKey ?? 'label');
    row.hidden = list.length === 0;
  } catch (error) {
    // Another value chosen meanwhile: its own load fills the select
    if (error instanceof DOMException && error.name === 'AbortError') {
      return;
    }
    row.hidden = false;
    setError(row, select, row.dataset.psDataErrorMessage ?? '');
  } finally {
    if (loading.get(row) === abort) {
      loading.delete(row);
      row.removeAttribute('aria-busy');
      select.disabled = false;
      // Its value may have changed with its choices: whoever follows the form looks again (form-changes.ts)
      select.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }
};

export default function initDependentChoices(): void {
  document.addEventListener('change', (event) => {
    document.querySelectorAll<HTMLElement>(selectors.dependentChoices).forEach((row) => {
      if (event.target === controllerOf(row)) {
        load(row);
      }
    });
  });

  // Back to the page, the browser may restore another value than the one the choices were rendered for
  window.addEventListener('pageshow', () => {
    document.querySelectorAll<HTMLElement>(selectors.dependentChoices).forEach((row) => {
      const controller = controllerOf(row);

      if (controller && row.dataset.psDataLoadedFor !== undefined && controller.value !== row.dataset.psDataLoadedFor) {
        load(row);
      }
    });
  });
}
