/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// What changing a list means, shown under it before saving: ui/src/js/components/change-warning.ts. Not a Twig component:
// a page puts a hidden <twig:ui:Alert> with the hooks after the field's row
import alert from '../alert';
import formRow, { selectControl } from '../form-row';

const row = (id) => formRow({
  label: 'Default currency',
  inputId: id,
  content: selectControl({ id, name: `form[${id}]`, choices: { Euro: 1, 'US Dollar': 2 }, value: 1, help: 'The default currency used in your shop.' }),
}).html;

const warning = (id, hidden) => alert({
  type: 'warning',
  content: '<p>Your prices are not converted: after this change, you need to update the price of each product and combination. Turn on maintenance mode first.</p>',
  'data-ps-ref': 'change-warning',
  'data-ps-data-for': id,
  ...(hidden ? { hidden: 'hidden' } : {}),
}).html;

export default {
  title: 'Forms/ChangeWarning',
  parameters: {
    docs: {
      description: {
        component: [
          '**Twig usage**: after the row of the list, in the same stack, `{{ form_row(form.default_currency) }}<twig:ui:Alert type="warning" hidden data-ps-ref="change-warning" :data-ps-data-for="form.default_currency.vars.id"><p>{{ \'Your prices are not converted…\'|trans({}, \'Admin.International.Notification\') }}</p></twig:ui:Alert>`.',
          '**Hooks**: `data-ps-ref="change-warning"` on the alert, rendered `hidden`; `data-ps-data-for`: the id of the `<select>` it is about.',
          '**Behaviour** (`change-warning.ts`): shown while the value is not the one the page opened with, and said once to screen readers; hidden again when the value is back. It replaces a browser `alert()`: the employee reads it before saving, and nothing blocks.',
          '**Do**: say what the change does not do, and what to do about it. **Don\'t**: use it for a choice with no consequence (the field\'s help), or for one that cannot be undone (a confirm dialog).',
        ].join('\n\n'),
      },
    },
  },
};

export const Default = {
  render: () => `<form class="ps-stack" onsubmit="return false">${row('change_warning_currency')}${warning('change_warning_currency', true)}</form>`,
  parameters: { docs: { description: { story: 'Choose another currency: the warning shows. Choose Euro again: it goes.' } } },
};
