/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// Twig: <twig:ui:FormRow> (src/PrestaShopBundle/Twig/Component/Ui/FormRow.php) renders this markup, keep both in sync;
// the kit form theme (ui_kit_layout.html.twig) renders every form_row with it.
import formRow, { FORM_ROW_DEFAULTS, switchControl, textControl } from '../form-row';
import { withTwig } from '../twig-snippet';
import { nullableSelect, withDefaults } from '../story-defaults';

// A story that shows a fixed case: its controls would change nothing
const fixed = (story) => ({ controls: { disable: true }, docs: { description: { story } } });

export default {
  title: 'Forms/FormRow',
  parameters: {
    docs: {
      description: {
        component: [
          '**Twig usage**: none in a page with a Symfony form: the kit theme renders every `form_row(field)` and `form_widget(form)` with it (`ui_kit_layout.html.twig`). A hand-built row: `<twig:ui:FormRow label="{{ \'Shop name\'|trans({}, \'Admin.Global\') }}" inputId="shop_name" required>{{ field, help, errors }}</twig:ui:FormRow>`. Bootstrap\'s form layout: the label above its field, then the errors, right under it, and the help.',
          '**Props**: `label` (default none: translated; none when the field carries its own label, a switch or a check), `inputId` (default none, required with a label: the field\'s id the label is for), `required` (default `false`: "Required" after the label, in words; the field\'s own `required` attribute tells screen readers), `switch` (default `false`: the field is a switch, its help starts under the switch\'s label; the kit theme sets it for a `SwitchType`, a hand-built row around a switch passes it). Content: the field, its errors (`invalid-feedback`, `id="{field id}_error"`) then its help (`form-text`, `id="{field id}_help"`), both linked to the field by `aria-describedby`, errors first. Other attributes go on the row (`row_attr`).',
          '**Layout**: one column on every screen, the field no wider than `$ps-form-row-control-max-width` (40rem) so a line stays readable; rows are spaced by the stack that holds them. A switch (PrestaShop\'s `SwitchType`): its label beside it, its help under it; a hidden off value before it posts "0" when it is off, as the old Yes/No radios did.',
          '**Do**: a label that names the value ("Shop name"), help that says what the setting changes, errors that say how to fix. **Don\'t**: a placeholder instead of a label, an asterisk alone for required, help that repeats the label.',
          '**States**: a text field with help, required, with an error, a switch with help, a long label.',
        ].join('\n\n'),
      },
    },
  },
  argTypes: withDefaults({
    label: nullableSelect(['Shop name', 'Nom de la boutique telle qu\'elle apparaît dans les e-mails et sur les factures'], 'Translated; none when the field carries its own label'),
    inputId: { control: 'text', description: 'The field\'s id, that the label is for' },
    required: { control: 'boolean', description: 'Says it in words after the label' },
    switch: { control: 'boolean', description: 'The field is a switch: its help starts under the switch\'s label' },
  }, FORM_ROW_DEFAULTS),
  args: { ...FORM_ROW_DEFAULTS, label: 'Shop name', inputId: 'shop_name' },
};

export const Default = withTwig((args) => formRow({
  ...args,
  content: textControl({
    id: args.inputId || 'shop_name', name: 'form[shop_name]', value: 'My shop', help: 'Shown in emails and on invoices.', required: args.required,
  }),
}), { docs: { description: { story: 'A text field, its label above it and its help under it.' } } });

export const Required = withTwig(() => formRow({
  label: 'Email', inputId: 'shop_email', required: true, content: textControl({ id: 'shop_email', name: 'form[shop_email]', required: true }),
}), fixed('"Required" after the label, in words.'));

export const WithError = withTwig(() => formRow({
  label: 'Shop name',
  inputId: 'shop_name_error',
  required: true,
  content: textControl({
    id: 'shop_name_error', name: 'form[shop_name]', help: 'Shown in emails and on invoices.', error: 'This field is required.', required: true,
  }),
}), fixed('The error under the help, both linked to the field; the field marked invalid.'));

export const Switch = withTwig(() => formRow({
  switch: true,
  content: switchControl({
    id: 'country-options_restrict_country_to_delivery',
    name: 'country-options[restrict_country_to_delivery]',
    label: 'Only offer countries your carriers deliver to',
    help: 'Customers see only countries covered by an active carrier in their address and at checkout.',
  }),
}), fixed('A SwitchType: no row label, the switch carries its own, beside it; its help under it. The hidden off value posts "0" when it is off.'));

export const LongLabel = withTwig(() => formRow({
  label: 'Nom de la boutique tel qu\'il apparaît dans les e-mails envoyés aux clients et sur les factures',
  inputId: 'shop_name_long',
  content: textControl({ id: 'shop_name_long', name: 'form[shop_name]', value: 'Maison Dupont et Fils' }),
}), fixed('A long translated label wraps above its field.'));

// A field with the unit option: the kit theme puts it in Bootstrap's input group (ui_kit_layout.html.twig,
// form_widget_with_unit), after the field, or before it with prepend_unit
export const WithUnit = withTwig(() => formRow({
  label: 'Rate',
  inputId: 'tax_rate',
  required: true,
  content: textControl({
    id: 'tax_rate', name: 'tax[rate]', value: '20', required: true, unit: '%', help: 'Up to 3 decimals, for example 19.6 or 13.925.',
  }),
}), { docs: { description: { story: 'A field with a unit (the `unit` option, `prepend_unit` to put it first): a Bootstrap input group, the unit named in the field\'s description so a screen reader says it.' } } });


export const WithUnitAndError = withTwig(() => formRow({
  label: 'Rate',
  inputId: 'tax_rate_invalid',
  required: true,
  content: textControl({
    id: 'tax_rate_invalid', name: 'tax[rate]', value: 'abc', required: true, unit: '%', error: 'Enter a number, for example 19.6.', help: 'Up to 3 decimals, for example 19.6 or 13.925.',
  }),
}), { docs: { description: { story: 'An error of a field with a unit: under the group, the field above its neighbours so its red edge shows.' } } });
