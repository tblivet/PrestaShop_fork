/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

import ZipCodeManager from '@pages/country/components/zip-code-manager';
import FormSubmitButton from '@components/form-submit-button';
import CountryMap from '@pages/country/country-map';

const {$} = window;

$(() => {
  // On the /ui kit, its own scripts translate the fields and send the form once: only the old theme starts these. The
  // old theme's Vue address format builder is its own bundle (country_address_format_builder), loaded by its pages
  if (!document.querySelector(CountryMap.kit.form)) {
    window.prestashop.component.initComponents(
      [
        'TranslatableInput',
      ],
    );

    new FormSubmitButton();
  }
  new ZipCodeManager();
});
