/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
import selectors from '../selectors';
import { announce } from './announcer';
import { setButtonBusy } from './busy-button';
import { setLoadError } from './load-error';
import { hasState } from './state';
import { showToast } from './toast';

// The currency form (Currency/Blocks/Ui/form.html.twig). On add, choosing a known currency fills the form with its name,
// symbol, exchange rate and decimals (data-ps-data-url, {value} for its ISO code). On edit, "Restore default settings"
// fills it the same way, and gives each language its default format. Each row to fill is data-ps-ref="currency-field"
// with the key of the data (data-ps-data-key). The values of the currency chosen before go at once, so they are never
// saved for another one; a failed load empties the choice and says so. On edit, the prices of the Format list
// (data-ps-data-price, ¤ for the symbol) follow the symbol typed in the same language.

type ReferenceData = Record<string, string | number | Record<string, string>>;
type Field = HTMLInputElement | HTMLSelectElement;

const SYMBOL_PLACE = '¤';

const loading = new WeakMap<HTMLFormElement, AbortController>();

const fieldsOf = (form: HTMLFormElement, key: string): Field[] => [
  ...form.querySelectorAll<Field>(
    `${selectors.currencyFields}[data-ps-data-key="${key}"] :is(input:not([type="hidden"]), select)`
  ),
];

// A translatable row has a field per language, currency[names][1]: its language's id
const languageOf = (field: Field): string => field.name.match(/\[(\d+)\]$/)?.[1] ?? '';

const showSymbol = (form: HTMLFormElement): void => {
  const symbols = fieldsOf(form, 'symbols');

  fieldsOf(form, 'formats').forEach((format) => {
    const symbol = symbols.find((field) => languageOf(field) === languageOf(format));

    if (!(format instanceof HTMLSelectElement) || !(symbol instanceof HTMLInputElement)) {
      return;
    }
    [...format.options].forEach((option) => {
      if (option.dataset.psDataPrice) {
        option.text = option.dataset.psDataPrice.replaceAll(SYMBOL_PLACE, symbol.value.trim() || symbol.placeholder);
      }
    });
  });
};

// Whoever follows the form looks again (form-changes.ts)
const changed = (form: HTMLFormElement): void => {
  showSymbol(form);
  form.dispatchEvent(new Event('change', { bubbles: true }));
};

const clear = (form: HTMLFormElement): void => {
  ['isoCode', 'names', 'symbols']
    .flatMap((key) => fieldsOf(form, key))
    .forEach((field) => {
      field.value = '';
    });
  // What the page opened with: a new currency's own default values
  ['exchangeRate', 'precision']
    .flatMap((key) => fieldsOf(form, key))
    .forEach((field) => {
      if (field instanceof HTMLInputElement) {
        field.value = field.defaultValue;
      }
    });
};

const fill = (form: HTMLFormElement, data: ReferenceData): void => {
  ['isoCode', 'names', 'symbols', 'exchangeRate', 'precision'].forEach((key) => {
    const value = data[key];

    fieldsOf(form, key).forEach((field) => {
      field.value = String((typeof value === 'object' ? value[languageOf(field)] : value) ?? '');
    });
  });
};

// null: another load took over
const load = async (form: HTMLFormElement, isoCode: string): Promise<ReferenceData | null> => {
  const abort = new AbortController();

  loading.get(form)?.abort();
  loading.set(form, abort);

  try {
    const response = await fetch((form.dataset.psDataUrl ?? '').replaceAll('{value}', encodeURIComponent(isoCode)), {
      headers: { Accept: 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
      signal: abort.signal,
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    // An expired session answers its sign-in page, which is no JSON: a failure too
    const data = (await response.json()) as ReferenceData;

    return abort.signal.aborted ? null : data;
  } catch (error) {
    if (abort.signal.aborted) {
      return null;
    }
    throw error;
  }
};

// Nothing is saved meanwhile: the fields are empty, about to be filled in
const setSaveBusy = (form: HTMLFormElement, busy: boolean): void => {
  const save = form.querySelector<HTMLElement>('[type="submit"]');

  if (save && hasState(save, 'loading') !== busy) {
    setButtonBusy(save, busy);
  }
};

const setLoading = (form: HTMLFormElement, on: boolean): void => {
  const status = form.querySelector<HTMLElement>(selectors.currencyLoading);
  const help = form.querySelector<HTMLElement>(selectors.currencyHelp);

  setSaveBusy(form, on);
  if (status && help) {
    status.hidden = !on;
    help.hidden = on;
    if (on) {
      announce(status.textContent.trim());
    }
  }
};

const choose = async (form: HTMLFormElement, choice: HTMLSelectElement): Promise<void> => {
  loading.get(form)?.abort();
  setLoadError(choice, null);
  clear(form);
  setLoading(form, choice.value !== '');

  if (choice.value === '') {
    changed(form);

    return;
  }

  try {
    const data = await load(form, choice.value);

    if (!data) {
      return;
    }
    fill(form, data);
    announce(form.dataset.psDataFilledMessage ?? '');
  } catch {
    choice.value = '';
    setLoadError(choice, form.dataset.psDataErrorMessage ?? '');
  }
  setLoading(form, false);
  changed(form);
};

const restore = async (form: HTMLFormElement, button: HTMLElement): Promise<void> => {
  setSaveBusy(form, true);
  setButtonBusy(button, true);

  try {
    const data = await load(form, fieldsOf(form, 'isoCode')[0]?.value ?? '');

    if (data) {
      fill(form, data);
      fieldsOf(form, 'formats').forEach((format) => {
        format.value = '';
      });
      changed(form);
      showToast({ type: 'info', message: form.dataset.psDataRestoredMessage ?? '' });
    }
  } catch {
    showToast({ type: 'danger', message: form.dataset.psDataErrorMessage ?? '' });
  } finally {
    setSaveBusy(form, false);
    setButtonBusy(button, false);
  }
};

export default function initCurrencyForm(): void {
  document.addEventListener('change', (event) => {
    const field = event.target;
    const form = field instanceof Element ? field.closest<HTMLFormElement>(selectors.currencyForm) : null;

    if (!form) {
      return;
    }
    if (field instanceof HTMLSelectElement && field.matches(selectors.currencyChoice)) {
      choose(form, field);
    }
    // Not a currency of the list: nothing of the one chosen before stays
    if (field instanceof HTMLInputElement && field.matches(selectors.currencyNotListed)) {
      const choice = form.querySelector<HTMLSelectElement>(selectors.currencyChoice);

      if (choice && choice.value !== '') {
        choice.value = '';
        choose(form, choice);
      } else if (choice) {
        setLoadError(choice, null);
      }
      if (!field.checked) {
        fieldsOf(form, 'isoCode').forEach((isoCode) => {
          isoCode.value = '';
        });
      }
    }
  });

  document.addEventListener('input', (event) => {
    const form = event.target instanceof Element ? event.target.closest<HTMLFormElement>(selectors.currencyForm) : null;

    if (form) {
      showSymbol(form);
    }
  });

  // Asked first by the page's confirm dialog, which clicks the button again
  document.addEventListener('click', (event) => {
    const button =
      event.target instanceof Element ? event.target.closest<HTMLElement>(selectors.currencyRestore) : null;
    const form = button?.closest<HTMLFormElement>(selectors.currencyForm);

    if (button && form) {
      restore(form, button);
    }
  });
}
