/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// Twig: <twig:ui:MultistoreShops> (src/PrestaShopBundle/Twig/Component/Ui/MultistoreShops.php) renders this markup,
// keep both in sync. The kit branch of Component/MultiShop/dropdown.html.twig renders it under a multistore setting.
import multistoreShops, { MULTISTORE_SHOPS_DEFAULTS } from '../multistore-shops';
import { withTwig } from '../twig-snippet';
import { withDefaults } from '../story-defaults';

// A story that shows a fixed case: its controls would change nothing
const fixed = (story) => ({ controls: { disable: true }, docs: { description: { story } } });

const SEED = [
  { name: 'Default', shops: [{ name: 'UI seed shop 2', color: '#f79009', url: '?setShopContext=s-18', active: true }] },
  { name: 'UI seed group', shops: [{ name: 'UI seed shop 3', color: '#12b76a', url: '?setShopContext=s-19', active: true }] },
];

// Story chrome: the room a menu needs to open under its button
const room = (node) => ({ ...node, html: `<div style="min-block-size: 16rem">${node.html}</div>`, rendered: node.html });

export default {
  title: 'Components/MultistoreShops',
  parameters: {
    docs: {
      description: {
        component: [
          '**Twig usage**: rendered under a multistore setting in a group or All shops context, by the kit branch of `Component/MultiShop/dropdown.html.twig` (MultistoreConfigurationDropdownRenderer): a page does not call it. `<twig:ui:MultistoreShops :groups="[{name: \'Default\', shops: [{name: \'UI seed shop 2\', color: \'#f79009\', url: \'…\', active: true}]}]"/>`.',
          '**Props**: `groups` (required: each `{name, shops}`, each shop `{name, color, url, active}`: the shops that override the setting, `color` and `url` default none, `active` defaults `true`; a group with none is left out; an empty URL counts as none). Groups and shops are sorted by name; a colour that is not hex counts as none.',
          '**Look**: a quiet line under the setting\'s help, set apart from it, an info icon first: "Saving does not change this setting for: UI seed shop 2, UI seed shop 3", each shop a link to its context (a shop without a URL says so and is text, an inactive one says so). Past 3 shops, their count and "Show the shops", a `<twig:ui:Dropdown>` listing them by group, each shop\'s icon in its colour. Nothing renders when no shop has its own value.',
          '**Do**: let the kit theme place it under the setting. **Don\'t**: list every shop: only the ones with their own value; a button that reads like a filter.',
        ].join('\n\n'),
      },
    },
  },
  argTypes: withDefaults({
    groups: { control: 'object', type: { name: 'array', required: true }, description: 'The shops that override the setting, by group' },
  }, MULTISTORE_SHOPS_DEFAULTS),
  args: { groups: SEED },
};

export const Default = withTwig((args) => multistoreShops(args));

export const OneShop = withTwig(() => multistoreShops({ groups: [SEED[0]] }), fixed('One shop: its name, a link to its context.'));

export const ManyShops = withTwig(() => room(multistoreShops({
  groups: [
    {
      name: 'Europe',
      shops: [
        ...['Berlin', 'Lisboa', 'Madrid', 'Paris'].map((city, index) => ({ name: `Shop ${city}`, color: ['#ee46bc', '#12b76a', '#f79009', '#2e90fa'][index], url: `?setShopContext=s-${30 + index}`, active: true })),
        { name: 'Shop Wien', color: null, url: null, active: false },
        { name: 'Boutique éphémère du marché de Noël de Strasbourg', color: '#7a5af8', url: '?setShopContext=s-40', active: true },
      ],
    },
    SEED[1],
  ],
})), fixed('More than 3 shops: their count, and "Show the shops" lists them by group; a shop that cannot be opened is text ("(inactive, no URL)"), a long name wraps.'));

export const EdgeCases = withTwig(() => (multistoreShops({
  groups: [
    {
      name: 'Europe',
      shops: [
        { name: 'Shop Paris', color: 'red', url: '?setShopContext=s-31', active: true },
        { name: 'Outlet closed for the winter', color: '#98a2b3', url: '?setShopContext=s-50', active: false },
        { name: 'Outlet new', color: '#ee46bc', url: null, active: true },
      ],
    },
    { name: 'Empty group', shops: [] },
  ],
})), fixed('An inactive shop ("(inactive)"), a shop without a URL ("(no URL)", text: its context cannot be opened), a group with no shop (left out). Both at once ("(inactive, no URL)"): ManyShops.'));

export const NoShop = withTwig(() => multistoreShops({ groups: [{ name: 'Default', shops: [] }] }), fixed('No shop has its own value: nothing renders.'));
