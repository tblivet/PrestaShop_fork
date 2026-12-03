/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
import FormFieldToggler, {ToggleType} from '@components/form/form-field-toggler';
import CountryMap from '@pages/country/country-map';

// The postal code format can be changed only while a postal code is asked for
export default class ZipCodeManager {
  constructor() {
    if (!this.initKitToggler()) {
      this.initZipCodeToggler();
    }
  }

  // The kit's switch: the field's disabled attribute only, its look follows it (no class toggled)
  private initKitToggler(): boolean {
    const toggle = document.querySelector<HTMLInputElement>(CountryMap.kit.zipCodeSwitch);
    const field = document.querySelector<HTMLInputElement>(CountryMap.kit.zipCodeFormat);

    if (!toggle || !field) {
      return false;
    }
    const update = (): void => {
      field.toggleAttribute('disabled', !toggle.checked);
    };

    toggle.addEventListener('change', update);
    update();

    return true;
  }

  private initZipCodeToggler(): void {
    new FormFieldToggler({
      disablingInputSelector: CountryMap.isZipCodeNeededSwitch,
      targetSelector: CountryMap.zipCodeFormatInput,
      toggleType: ToggleType.availability,
    });
  }
}
