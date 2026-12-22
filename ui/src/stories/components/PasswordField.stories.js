/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// Twig: <twig:ui:PasswordField> (src/PrestaShopBundle/Twig/Component/Ui/PasswordField.php) renders this markup, keep both in sync.
// The kit form theme (ui_kit_layout.html.twig, password_widget) renders every PasswordType through it.
import passwordField from '../password-field';
import { markup, withTwig } from '../twig-snippet';

// The markup around and inside password_field.html.twig, and the hand-written Twig call (the label and the error stay outside)
const field = ({ id, label = 'Password', invalid = false, message = '' }) => {
  const input = `<input type="password" id="${id}" class="form-control${invalid ? ' is-invalid' : ''}" autocomplete="current-password"${invalid ? ` aria-invalid="true" aria-describedby="${id}_error"` : ''}>`;
  const labelTag = `<label for="${id}" class="form-label">${label}</label>`;
  const error = invalid ? `<div id="${id}_error" class="invalid-feedback d-block"><span class="d-block">${message}</span></div>` : '';

  const group = passwordField({ inputId: id, label }, markup(input));

  return {
    html: `
  ${labelTag}
  ${group.html}
  ${error}`,
    twig: [labelTag, group.twig, error].filter(Boolean).join('\n'),
  };
};

export default {
  title: 'Components/PasswordField',
  parameters: {
    docs: {
      description: {
        component: [
          '**Twig usage**: nothing to write in a form, `{{ form_widget(form.password) }}` renders it through the kit form theme. By hand: `<twig:ui:PasswordField inputId="my_password"><input type="password" id="my_password" class="form-control"></twig:ui:PasswordField>`.',
          '**Props**: `inputId` (required): the id of the input given as content, which the button shows or hides. `label`: the field label, added to the button name ("Show password: New password") so two password fields have distinct buttons; the form theme passes it. Other attributes go on the input group.',
          '**Do**: let the form theme render it, so every password field behaves the same. **Don\'t**: write the input group and the button by hand, or put the error message inside the group (it follows the group).',
          '**States**: default, value shown (click the button: the icon follows `aria-pressed`), in error. Behaviour: `ui/src/js/components/password-toggle.ts`. The button is part of the field, not a generic icon button.',
        ].join('\n\n'),
      },
    },
  },
};

export const Default = {
  argTypes: { label: { control: 'text', description: 'Field label, in the button name; empty: "Show password"' } },
  args: { label: 'Password' },
  ...withTwig(({ label }) => field({ id: 'story_password', label })),
};

export const WithError = withTwig(() => field({ id: 'story_password_error', invalid: true, message: 'Use between 8 and 72 characters.' }));
