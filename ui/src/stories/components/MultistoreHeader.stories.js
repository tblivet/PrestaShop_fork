/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// Twig: <twig:ui:MultistoreHeader> (src/PrestaShopBundle/Twig/Component/Ui/MultistoreHeader.php, to build) will render
// this markup; keep both in sync. A mockup for now: the switcher's filter has no script yet.
import multistoreHeader, {
  MULTISTORE_CONTEXTS, MULTISTORE_HEADER_DEFAULTS, MULTISTORE_LOCKS, SEED_GROUPS, sideMenuContextNode,
} from '../multistore-header';
import { withTwig } from '../twig-snippet';
import { NONE, nullableSelect, withDefaults } from '../story-defaults';

// Story chrome: the band in a content area's width, as on a page
const inPage = (node) => ({
  ...node,
  html: `<div class="bg-body-tertiary" style="padding-inline: 1.5rem; overflow: hidden">${node.html}</div>`,
  rendered: node.html,
});

const render = (args) => inPage(multistoreHeader({
  ...args,
  color: args.color || null,
  lock: args.lock === NONE ? null : args.lock,
}));

// Many shops: the list scrolls under the filter, which stays on screen
const manyGroups = [
  ...SEED_GROUPS({ current: 's-17' }),
  {
    name: 'Europe',
    color: '#2e90fa',
    url: '?setShopContext=g-3',
    current: false,
    shops: ['Berlin', 'Bruxelles', 'Lisboa', 'Lyon', 'Madrid', 'Milano', 'Paris', 'Roma', 'Wien'].map((city, index) => ({
      name: `Shop ${city}`, color: ['#ee46bc', '#12b76a', null, '#f79009'][index % 4], url: `?setShopContext=s-${30 + index}`, current: false, viewUrl: '#',
    })),
  },
  {
    name: 'Outlet',
    color: null,
    url: '?setShopContext=g-4',
    current: false,
    shops: [
      { name: 'Outlet closed for the winter', color: '#98a2b3', url: '?setShopContext=s-50', current: false, active: false, viewUrl: '#' },
      { name: 'Outlet new', color: null, url: null, current: false, setupUrl: '#set-up-url' },
    ],
  },
];

const LONG = 'Boutique officielle des Ateliers Réunis de la Haute-Provence et des Alpes du Sud, Collection Printemps';

export default {
  title: 'Components/MultistoreHeader',
  parameters: {
    docs: {
      description: {
        component: [
          '**Twig usage**: the shop context the page edits, when multistore is on. The kit toolbar renders it above `<twig:ui:PageHead>` from the current context: a page does not call it itself.',
          '```twig\n<twig:ui:MultistoreHeader context="shop" name="UI seed shop 1" color="#7a5af8" viewUrl="…" allShopsUrl="…" :groups="groups"/>\n```',
          '**Props**: `context` (required: `all`, `group`, `shop`), `name` (the group or shop), `color` (a hex color, anything else counts as none), `colorUrl` (no color yet and the employee may set one: "Set a color"), `viewUrl` (shop context: View my shop), `lock` (`page`: the page applies to all shops; `access`: nothing else to switch to; either one: no Change, no switcher), `allShopsUrl` and `allShopsCurrent` (the All shops row), `groups` (each `{name, color, url, current, shops}`, each shop `{name, color, url, current, active, viewUrl, setupUrl}`). `sideMenu` (only the context\'s line, for the side menu\'s footer). Block `actions`: more actions before View my shop (the product page\'s Select stores).',
          '**Look**: a band joined above the page head. It names the context in words, its color only a stripe on top and a bordered square: text never sits on the color, so a white one or none reads the same. The side menu repeats it in a plain line above its View my shop (from `lg`, where the menu stays on screen), which opens the context\'s shop.',
          '**Behaviour**: Change opens the switcher, Bootstrap\'s offcanvas on the end side (as Help): a filter (to come, `multistore-header.ts`), then every group and its shops, sorted by name, the current one marked. A row is a link: the page reloads in that context.',
          '**Do**: let the toolbar render it on every kit page. **Don\'t**: a second one on a page; the color behind text.',
        ].join('\n\n'),
      },
    },
  },
  argTypes: withDefaults({
    context: { control: 'inline-radio', options: MULTISTORE_CONTEXTS, type: { name: 'string', required: true }, description: 'The context the page edits' },
    name: { control: 'text', description: 'The group or shop' },
    color: { control: 'color', description: 'Its color (hex); anything else is none' },
    colorUrl: { control: 'text', description: 'No color and the employee may set one: Set a color' },
    viewUrl: { control: 'text', description: 'Shop context: View my shop' },
    lock: nullableSelect(MULTISTORE_LOCKS, 'Why the context cannot change'),
    allShopsUrl: { control: 'text', description: 'The All shops row; none hides it' },
    allShopsCurrent: { control: 'boolean', description: 'All shops is the context' },
    groups: { control: 'object', description: 'The groups and their shops' },
    sideMenu: { control: 'boolean', description: 'Only the context\'s line, for the side menu\'s footer' },
  }, MULTISTORE_HEADER_DEFAULTS),
  args: {
    ...MULTISTORE_HEADER_DEFAULTS,
    context: 'shop',
    name: 'UI seed shop 1',
    color: '#7a5af8',
    viewUrl: 'http://localhost:8001/ui-seed-1/',
    lock: NONE,
    allShopsUrl: '?setShopContext=',
    groups: SEED_GROUPS({ current: 's-17' }),
  },
};

export const Shop = withTwig(render);

export const ShopGroup = withTwig(render);
ShopGroup.args = { context: 'group', name: 'UI seed group', color: '#344054', viewUrl: null, groups: SEED_GROUPS({ current: 'g-2' }) };

export const AllShops = withTwig(render);
AllShops.args = { context: 'all', name: '', color: null, viewUrl: null, allShopsCurrent: true, groups: SEED_GROUPS() };

export const NoColor = withTwig(render, { docs: { description: { story: 'A dashed square, and Set a color when the employee may set one.' } } });
NoColor.args = { context: 'group', name: 'Default', color: null, viewUrl: null, colorUrl: '#set-color', groups: SEED_GROUPS({ current: 'g-1' }) };

export const WhiteColor = withTwig(render, { docs: { description: { story: 'The square keeps its border, the text its colour.' } } });
WhiteColor.args = { name: 'Snow', color: '#ffffff' };

export const LockedPage = withTwig(render, { docs: { description: { story: 'A page whose settings are the same in every shop: no Change, a sentence says why.' } } });
LockedPage.args = { context: 'all', name: '', color: null, viewUrl: null, lock: 'page' };

export const LockedAccess = withTwig(render, { docs: { description: { story: 'An employee who works in one shop only.' } } });
LockedAccess.args = { lock: 'access' };

export const LongName = withTwig(render);
LongName.args = { name: LONG, color: '#ee46bc' };

export const ManyShops = withTwig(render, { docs: { description: { story: 'Inactive shops are listed with a badge; a shop with no URL cannot be chosen yet and leads to its URL settings.' } } });
ManyShops.args = { groups: manyGroups };

// The switcher open, as Change opens it; not on the docs page, where it would cover it
export const SwitcherOpen = {
  ...withTwig(render),
  args: { groups: manyGroups },
  tags: ['!autodocs'],
  play: ({ canvasElement }) => {
    window.bootstrap.Offcanvas.getOrCreateInstance(canvasElement.querySelector('[data-ps-ref="multistore-switcher"]')).show();
  },
};

// sideMenu: only the context's line, for the side menu's footer (above View my shop, which opens the context's shop)
export const SideMenuLine = withTwig((args) => {
  const node = sideMenuContextNode({ context: args.context, name: args.name, color: args.color || null });

  return { ...node, html: `<div class="ps-side-menu" style="block-size: auto"><div class="ps-side-menu__footer">${node.html}</div></div>`, rendered: node.html };
}, { docs: { description: { story: 'With `sideMenu`: the band\'s words on one plain line, in the side menu\'s footer from `lg` up.' } } });
