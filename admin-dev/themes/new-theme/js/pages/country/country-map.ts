/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

export default {
  // The old theme's Yes/No radios
  isZipCodeNeededSwitch: 'input[name="country[need_zip_code]"]',
  zipCodeFormatInput: '#country_zip_code_format',
  // The /ui kit's form (Country/Blocks/Ui/form.html.twig): its switch and the format field, by their hooks
  kit: {
    form: '[data-ps-ref="translatable"]',
    zipCodeSwitch: '[data-ps-action~="toggle-zip-code-format"]',
    zipCodeFormat: '[data-ps-ref="zip-code-format"]',
  },
};
