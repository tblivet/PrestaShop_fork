/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// The markup <twig:ui:PasswordField> renders (password_field.html.twig) around its input, and its Twig call, for its story
// and the page examples
import visibility from '../../icons/material-symbols/visibility.svg?raw';
import visibilityOff from '../../icons/material-symbols/visibility-off.svg?raw';
import { twigCall } from './twig-snippet';
import uiIcon from './ui-icon';

export default function passwordField({ inputId, label }, input) {
  return {
    html: `<div class="ps-password-field input-group has-validation">
    ${input.html}
    <button class="ps-password-field__toggle btn btn-primary d-inline-flex align-items-center justify-content-center" type="button" aria-label="${label ? `Show password: ${label}` : 'Show password'}" aria-controls="${inputId}" aria-pressed="false" data-ps-action="toggle-password">
      ${uiIcon(visibility, { size: 'xl', class: 'ps-password-field__icon' })}
      ${uiIcon(visibilityOff, { size: 'xl', class: 'ps-password-field__icon ps-password-field__icon--shown' })}
    </button>
  </div>`,
    twig: twigCall('ui:PasswordField', { inputId, label }, {}, [input]),
  };
}
