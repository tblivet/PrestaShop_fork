/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// A form row that applies only while a switch is on: ui/src/js/components/field-dependency.ts. Not a Twig component:
// a page puts the hooks on the row with form_row(…, {row_attr: {…}}), which the kit theme passes to <twig:ui:FormRow>
import check from '../check';
import formRow, { switchControl } from '../form-row';

const switchRow = (props) => formRow({ switch: true, content: switchControl(props) }).html;

const selectRow = ({
  id, label, options, attributes = {},
}) => formRow({
  label,
  inputId: id,
  content: `<select id="${id}" name="form[${id}]" class="form-select">${options.map((option) => `<option>${option}</option>`).join('')}</select>`,
  ...attributes,
}).html;

const stack = (rows) => `<form class="ps-stack" onsubmit="return false">${rows.join('')}</form>`;

export default {
  title: 'Forms/FieldDependency',
  parameters: {
    docs: {
      description: {
        component: [
          '**Twig usage**: on the row of the field that depends on a switch or a checkbox, `{{ form_row(form.display_tax_in_cart, {row_attr: {\'data-ps-ref\': \'field-dependent\', \'data-ps-data-controlled-by\': form.enable_tax.vars.id}}) }}`. Add `\'data-ps-data-effect\': \'hide\'` to hide the row instead of disabling it, or `\'hide-when-on\'` for a row that applies until the box is ticked, and render it `hidden` when it starts so, so it does not show then disappear.',
          '**Hooks**: `data-ps-ref="field-dependent"` on the row; `data-ps-data-controlled-by`: the id of the switch or checkbox it follows; `data-ps-data-effect`: `disable` (default), `hide` or `hide-when-on`.',
          '**Behaviour** (`field-dependency.ts`): while the box is off, the row\'s fields are disabled (a disabled field is not posted) or the row is hidden. It follows every change on the page, a multistore box that resets the switch included, and the page coming back from the history.',
          '**Do**: disable a setting that still means something but has no effect now (display tax in the cart while tax is off); hide one that only exists with the other (the ecotax rule while there is no ecotax). Say it in the help when the reason is not obvious. **Don\'t**: chain a dependent row on another dependent row, or hide a field that holds an error.',
        ].join('\n\n'),
      },
    },
  },
};

export const Disable = {
  render: () => stack([
    switchRow({ id: 'enable_tax', name: 'form[enable_tax]', label: 'Enable tax', checked: true }),
    formRow({
      switch: true,
      content: switchControl({ id: 'display_tax_in_cart', name: 'form[display_tax_in_cart]', label: 'Display tax in the shopping cart' }),
      'data-ps-ref': 'field-dependent',
      'data-ps-data-controlled-by': 'enable_tax',
    }).html,
  ]),
  parameters: { docs: { description: { story: 'Turn "Enable tax" off: "Display tax in the shopping cart" is disabled.' } } },
};

export const Hide = {
  render: () => stack([
    switchRow({ id: 'use_eco_tax', name: 'form[use_eco_tax]', label: 'Use ecotax' }),
    selectRow({
      id: 'eco_tax_rule_group',
      label: 'Ecotax',
      options: ['FR Taux standard (20%)', 'FR Taux réduit (10%)'],
      attributes: {
        'data-ps-ref': 'field-dependent', 'data-ps-data-controlled-by': 'use_eco_tax', 'data-ps-data-effect': 'hide', hidden: 'hidden',
      },
    }),
  ]),
  parameters: { docs: { description: { story: 'Turn "Use ecotax" on: the "Ecotax" row shows. It is rendered hidden while the box starts off.' } } },
};

export const HideWhenOn = {
  render: () => stack([
    selectRow({
      id: 'selected_iso_code',
      label: 'Currency',
      options: ['Choose a currency', 'US Dollar (USD)', 'Yen (JPY)'],
      attributes: {
        'data-ps-ref': 'field-dependent', 'data-ps-data-controlled-by': 'unofficial', 'data-ps-data-effect': 'hide-when-on',
      },
    }),
    formRow({ switch: true, content: check({ id: 'unofficial', name: 'form[unofficial]', label: 'My currency is not in the list' }).html }).html,
    formRow({
      label: 'ISO code',
      inputId: 'iso_code',
      content: '<input type="text" id="iso_code" name="form[iso_code]" class="form-control">',
      'data-ps-ref': 'field-dependent',
      'data-ps-data-controlled-by': 'unofficial',
      'data-ps-data-effect': 'hide',
      hidden: 'hidden',
    }).html,
  ]),
  parameters: { docs: { description: { story: 'Tick "My currency is not in the list": the list gives way to the "ISO code" field.' } } },
};
