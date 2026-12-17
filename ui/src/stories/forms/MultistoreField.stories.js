/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// Twig: <twig:ui:MultistoreField> (src/PrestaShopBundle/Twig/Component/Ui/MultistoreField.php) renders this markup,
// keep both in sync. The kit form theme places it around a setting that has its multistore_<field> sibling.
import multistoreField, { MULTISTORE_FIELD_CONTEXTS, MULTISTORE_FIELD_DEFAULTS, multistoreHintId } from '../multistore-field';
import check from '../check';
import formRow from '../form-row';
import { framedNodes, markup, withTwig } from '../twig-snippet';
import { NONE, nullableSelect, withDefaults } from '../story-defaults';

// A story that shows a fixed case: its controls would change nothing
const fixed = (story) => ({ controls: { disable: true }, docs: { description: { story } } });

const SETTING = 'Only offer countries your carriers deliver to';

// What the kit theme puts in the content block: the setting's own widget, its aria-describedby ending with the hint
const switchField = (fieldId, { checked = false } = {}) => {
  const name = `country_options[${fieldId.replace('country_options_', '')}]`;
  const box = check({
    type: 'switch', label: SETTING, id: fieldId, name, value: '1', checked, 'aria-describedby': multistoreHintId(fieldId),
  });

  return markup(`<input type="hidden" name="${name}" value="0">${box.html}`);
};

const textField = (fieldId, value) => markup(`<input type="text" id="${fieldId}" name="shop_preferences[${fieldId.replace('shop_preferences_', '')}]"`
  + ` aria-describedby="${multistoreHintId(fieldId)}" class="form-control" value="${value}">`);

const build = ({
  context, checked, sharedValue = null, fieldLabel = SETTING, fieldId = 'country_options_restrict_country_to_delivery', id = null, name = null,
}) => multistoreField({
  id: id || fieldId.replace('country_options_', 'country_options_multistore_'),
  name: name || `country_options[multistore_${fieldId.replace('country_options_', '')}]`,
  fieldId,
  fieldLabel,
  context,
  checked,
  sharedValue,
  content: switchField(fieldId, { checked }),
});

// Story chrome: a caption over each case
const captioned = (captions) => (html, index) => `<p class="small text-body-secondary" style="margin-block: ${index ? '1.5rem' : '0'} .5rem">${captions[index]}</p>${html}`;

export default {
  title: 'Forms/MultistoreField',
  parameters: {
    docs: {
      description: {
        component: [
          '**Twig usage**: placed by the kit form theme (`ui_kit_layout.html.twig`) around a multistore setting in a shop or group context: a page does not call it. `<twig:ui:MultistoreField id="…" name="…" fieldId="…" fieldLabel="…" context="shop">{{ form_widget(form) }}</twig:ui:MultistoreField>`.',
          '**Props**: `id` and `name` (required: the `multistore_<field>` checkbox\'s id and full name), `fieldId` (required: the field\'s id; the fieldset is `<fieldId>_multistore_control`, the hint `<fieldId>_multistore_hint`), `fieldLabel` (required: the setting\'s label, which ends the box\'s accessible name), `context` (required: `shop`, `group`), `checked` (default `false`: the context already has its own value), `sharedValue` (default `null`: the value the shop or group gets without its own, which the field shows when the box is unticked; the kit theme passes it from `MultistoreCheckboxEnabler`, as `1` or `0` for a switch). The content block is the field. Other attributes go on the root.',
          '**Behaviour** (`multistore-field.ts`): ticking the box enables the fieldset and says "You can now change this setting for this shop."; unticking disables it again and shows the shared value (`sharedValue`, else the value the page opened with), so the field shows what the shop gets on save: a disabled fieldset is not posted, its hidden off value included, so the shop goes back to the shared value when the form is saved. The hint follows: inherited, own, or going back to the shared value.',
          '**Do**: let the kit theme place it, so every multistore setting reads the same. **Don\'t**: a box without its visible label, or a field disabled with no hint saying where its value comes from.',
          '**States**: shop and group, inherited and own; after unticking an own value, the hint says it goes back to the shared value (tick and untick the box in Own value).',
        ].join('\n\n'),
      },
    },
  },
  argTypes: withDefaults({
    id: { control: 'text', type: { name: 'string', required: true }, description: 'The multistore_<field> checkbox\'s id' },
    name: { control: 'text', type: { name: 'string', required: true }, description: 'The multistore_<field> checkbox\'s full name' },
    fieldId: { control: 'text', type: { name: 'string', required: true }, description: 'The field\'s id: the fieldset\'s and the hint\'s ids derive from it' },
    context: { control: 'select', options: MULTISTORE_FIELD_CONTEXTS, type: { name: 'string', required: true }, description: 'The context the page edits' },
    checked: { control: 'boolean', description: 'The context already has its own value' },
    sharedValue: nullableSelect(['0', '1'], 'The shared value, shown again when the box is unticked; none keeps the value the page opened with'),
    fieldLabel: { control: 'text', type: { name: 'string', required: true }, description: 'The setting\'s label: ends the box\'s accessible name' },
  }, MULTISTORE_FIELD_DEFAULTS),
  args: {
    id: 'country_options_multistore_restrict_country_to_delivery',
    name: 'country_options[multistore_restrict_country_to_delivery]',
    fieldId: 'country_options_restrict_country_to_delivery',
    context: 'shop',
    fieldLabel: SETTING,
    ...MULTISTORE_FIELD_DEFAULTS,
    sharedValue: NONE,
  },
};

export const Default = withTwig((args) => build(args));

export const OwnValue = withTwig(() => build({ context: 'shop', checked: true, sharedValue: '0', fieldId: 'country_options_own' }), fixed('The shop already has its own value (on), the shared one is off: the field is enabled. Untick the box: the field is disabled again, shows the shared value (off) and the hint says the shop goes back to it when you save. Tick it again: the shop\'s own value (on) comes back.'));

export const Group = withTwig(() => framedNodes([
  build({ context: 'group', checked: false, fieldId: 'country_options_group_inherited' }),
  build({ context: 'group', checked: true, sharedValue: '0', fieldId: 'country_options_group_own' }),
], captioned(['Inherited', 'Own value'])), fixed('In a shop group context, the same words for the group.'));

// In its form row, as the kit theme renders a text setting
export const InFormRow = withTwig(() => {
  const fieldId = 'shop_preferences_shop_name';
  const field = multistoreField({
    id: 'shop_preferences_multistore_shop_name',
    name: 'shop_preferences[multistore_shop_name]',
    fieldId,
    fieldLabel: 'Shop name',
    context: 'shop',
    content: textField(fieldId, 'PrestaShop'),
  });
  const row = formRow({ label: 'Shop name', inputId: fieldId, content: field });

  return { ...row, rendered: field.html, twig: field.twig };
}, fixed('A text setting in its form row: the row\'s label names the field, the box comes first in its column.'));
