/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
import selectors from '../selectors';

// A translatable field of the kit form theme (translatable_widget): one input per language, one shown. Picking a language in
// its menu shows that language in every translatable field of the form, so the employee translates the whole form at once,
// and saves it as the employee's form language when the button says where (as the old theme's TranslatableInput).
export default function initTranslatableFields(): void {
  document.addEventListener('click', (event) => {
    const item =
      event.target instanceof Element ? event.target.closest<HTMLElement>(selectors.translatableLocale) : null;
    const locale = item?.dataset.psDataLocale;
    const field = item?.closest(selectors.translatable);

    if (!item || !locale || !field) {
      return;
    }

    const scope = field.closest('form') ?? document;

    scope.querySelectorAll(selectors.translatable).forEach((group) => {
      const inputs = [...group.querySelectorAll<HTMLElement>(selectors.translatableInput)];

      if (!inputs.some((input) => input.dataset.psDataLocale === locale)) {
        return;
      }

      inputs.forEach((input) => input.toggleAttribute('hidden', input.dataset.psDataLocale !== locale));

      const current = group.querySelector(selectors.translatableCurrent);

      if (current) {
        current.textContent = locale.toUpperCase();
      }

      group.querySelectorAll<HTMLElement>(selectors.translatableLocale).forEach((option) => {
        if (option.dataset.psDataLocale === locale) {
          option.setAttribute('aria-current', 'true');
        } else {
          option.removeAttribute('aria-current');
        }
      });
    });

    // For what follows the language shown (character-count.ts)
    scope.dispatchEvent(new CustomEvent('ps:translatable-shown', { bubbles: true, detail: { locale } }));

    [...field.querySelectorAll<HTMLElement>(selectors.translatableInput)]
      .find((input) => input.dataset.psDataLocale === locale)
      ?.focus();

    const saveUrl = field.querySelector<HTMLElement>(selectors.changeLanguageUrl)?.dataset.psDataChangeLanguageUrl;

    if (saveUrl) {
      fetch(saveUrl, { method: 'POST', body: new URLSearchParams({ language_iso_code: locale }) }).catch(
        () => undefined
      );
    }
  });
}
