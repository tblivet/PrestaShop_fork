/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// Twig: <twig:ui:ShopTree> (src/PrestaShopBundle/Twig/Component/Ui/ShopTree.php) renders this markup, keep both in sync.
// The kit form theme renders a ShopChoiceTreeType with it (shop_choice_tree_widget).
import shopTree, { SHOP_TREE_DEFAULTS } from '../shop-tree';
import { withTwig } from '../twig-snippet';
import { withDefaults } from '../story-defaults';

// A story that shows a fixed case: its controls would change nothing
const fixed = (story) => ({ controls: { disable: true }, docs: { description: { story } } });

const SEED = [
  {
    name: 'Default',
    shops: [
      { id: 1, name: 'PrestaShop', checked: true },
      { id: 17, name: 'UI seed shop 1', checked: true },
      { id: 18, name: 'UI seed shop 2', checked: false },
    ],
  },
  { name: 'UI seed group', shops: [{ id: 19, name: 'UI seed shop 3', checked: true }] },
];

const props = (groups, extra = {}) => ({
  id: 'country_shop_association', name: 'country[shop_association][]', legend: 'Shop association', groups, ...extra,
});

// "Some" has no attribute: shop-tree.ts sets it when the page loads; here once the story is in the page
const withSome = (story) => {
  requestAnimationFrame(() => document.dispatchEvent(new Event('DOMContentLoaded')));

  return story();
};

export default {
  title: 'Forms/ShopTree',
  decorators: [withSome],
  parameters: {
    docs: {
      description: {
        component: [
          '**Twig usage**: rendered by the kit form theme for a ShopChoiceTreeType (shop association), in a "Shops" section of the card (`card_section_rest`): a page does not call it. `<twig:ui:ShopTree id="country_shop_association" name="country[shop_association][]" legend="Shop association" :groups="groups"/>`.',
          '**Props**: `id` (required: the fieldset; each shop\'s box is `<id>_<shop id>`), `name` (required: posted once per ticked shop), `legend` (required: the field\'s label), `required` (default `false`: "Required" in the legend), `invalid` (default `false`: every box marked `aria-invalid`, so the page starts on the first one after a refused save; the kit theme sets it), `groups` (required: each `{name, shops}`, each shop `{id, name, checked, disabled, active}`, `active` `false` for a shop turned off: "(inactive)" after its name; a group with no shop is left out). Other attributes go on the root fieldset: `aria-describedby` for its errors and help (the kit theme passes it).',
          '**Behaviour** (`shop-tree.ts`): a group\'s box ticks or unticks its shops (a disabled one stays as it is); it is ticked when all are, shows "some" (mixed) when only part are, and its count follows. Each group folds with its chevron (Bootstrap\'s collapse): open on load when part of it is ticked. Only the shops are posted.',
          '**Do**: the shops by group, all of them. **Don\'t**: a tree without its legend, or a group box that posts a value.',
        ].join('\n\n'),
      },
    },
  },
  argTypes: withDefaults({
    id: { control: 'text', type: { name: 'string', required: true }, description: 'The fieldset\'s id' },
    name: { control: 'text', type: { name: 'string', required: true }, description: 'Posted once per ticked shop' },
    legend: { control: 'text', type: { name: 'string', required: true }, description: 'The field\'s label' },
    required: { control: 'boolean', description: '"Required" in the legend' },
    invalid: { control: 'boolean', description: 'In error: every box is marked' },
    groups: { control: 'object', type: { name: 'array', required: true }, description: 'The shops by group' },
  }, SHOP_TREE_DEFAULTS),
  args: { ...props(SEED), ...SHOP_TREE_DEFAULTS },
};

export const Default = withTwig((args) => shopTree(args));

const ticked = (checked) => SEED.map((group) => ({ ...group, shops: group.shops.map((shop) => ({ ...shop, checked })) }));

export const AllTicked = withTwig(() => shopTree(props(ticked(true), { id: 'shop_tree_all' })), fixed('Every shop ticked: each group\'s box is ticked.'));

export const NoneTicked = withTwig(() => shopTree(props(ticked(false), { id: 'shop_tree_none' })), fixed('No shop ticked yet.'));

export const DisabledShop = withTwig(() => shopTree(props([
  { name: 'Default', shops: [{ id: 1, name: 'PrestaShop', checked: true, disabled: true }, { id: 17, name: 'UI seed shop 1', checked: false }] },
  { name: 'Locked group', shops: [{ id: 2, name: 'Outlet', checked: true, disabled: true }] },
], { id: 'shop_tree_disabled' })), fixed('A shop that cannot be changed (disabled_values): the group\'s box leaves it as it is; a group whose shops all cannot be changed has its box disabled.'));

export const InactiveShop = withTwig(() => shopTree(props([
  { name: 'Default', shops: [{ id: 1, name: 'PrestaShop', checked: true }, { id: 17, name: 'UI seed shop 1', checked: false, active: false }] },
], { id: 'shop_tree_inactive' })), fixed('A shop turned off says so after its name: a new item leaves it unticked. It can still be ticked.'));

export const LongNames = withTwig(() => shopTree(props([
  { name: 'Boutiques de la région Provence-Alpes-Côte d\'Azur et de la Corse', shops: [{ id: 3, name: 'Boutique éphémère du marché de Noël de Strasbourg', checked: true }, { id: 4, name: 'Nice', checked: false }] },
], { id: 'shop_tree_long' })), fixed('A long group name and a long shop name wrap, the box and the chevron stay on the first line.'));

export const RequiredWithError = withTwig(() => {
  const tree = shopTree(props(ticked(false), {
    id: 'zone_shop_association', name: 'zone[shop_association][]', required: true, invalid: true, 'aria-describedby': 'zone_shop_association_error',
  }));
  const error = '<div id="zone_shop_association_error" class="invalid-feedback ps-form-row__error" style="display: block"><span class="ps-form-row__message">This value should not be blank.</span></div>';

  return { ...tree, html: `${tree.html}${error}`, rendered: tree.html };
}, fixed('A required tree with nothing ticked after saving: "Required" in the legend, the error under the tree, linked to it.'));

// A large network: Europe partly ticked (open on load), America all ticked and Asia none (folded)
const CITIES = {
  Europe: ['Amsterdam', 'Berlin', 'Bruxelles', 'Dublin', 'Lisboa', 'London', 'Lyon', 'Madrid', 'Milano', 'Paris', 'Roma', 'Wien'],
  America: ['Boston', 'Chicago', 'Los Angeles', 'Mexico', 'Montréal', 'New York', 'São Paulo', 'Toronto'],
  Asia: ['Bangkok', 'Seoul', 'Shanghai', 'Singapore', 'Tokyo', 'Taipei'],
};
export const ManyShops = withTwig(() => shopTree(props(Object.entries(CITIES).map(([region, cities], g) => ({
  name: region,
  shops: cities.map((city, index) => ({
    id: 100 + g * 20 + index, name: `Shop ${city}`, checked: region === 'America' || (region === 'Europe' && index % 3 !== 0),
  })),
})), { id: 'shop_tree_many' })), fixed('A large network: each group folds; one partly ticked is open on load, the others are folded with their count.'));
