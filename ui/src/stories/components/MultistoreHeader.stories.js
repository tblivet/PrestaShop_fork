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

// Story chrome: the band in a content area, as on a page
const inPage = (node) => ({
  ...node,
  html: `<div class="ps-layout__content"><div class="ps-layout__head">${node.html}</div></div>`,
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
      { name: 'Outlet closed for the winter', color: '#98a2b3', url: '?setShopContext=s-50', current: false, active: false, viewUrl: null },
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
          '```twig\n<twig:ui:MultistoreHeader context="shop" name="UI seed shop 1" color="#7a5af8" allShopsUrl="…" :groups="groups"/>\n```',
          '**Props**: `context` (required: `all`, `group`, `shop`), `name` (the group or shop), `color` (a hex color, anything else counts as none), `colorUrl` (no color yet and the employee may set one: "Set a color"), `viewUrl` (with `sideMenu`: the shop its View my shop link opens), `lock` (`page`: in a shop or group context, changes on the page still apply to all shops, Change stays; `all_shops`: the page forces All shops, as Languages, no Change since it would change nothing there; `access`: nothing else to switch to, no Change), `keptContext` (with `all_shops`: the shop or group chosen before, that the other pages stay on), `allShopsUrl` and `allShopsCurrent` (the All shops row), `groups` (each `{name, color, url, current, shops}`, each shop `{name, color, url, current, active, viewUrl, setupUrl}`: `setupUrl` leads a shop with no URL to its URL settings). `sharedExceptMarked` (the page edits what every shop shares but for the settings marked for this shop, as a country and its Shops section or options: the scope sentence says so in a shop or group context). `sideMenu` (the side menu\'s footer in place of View my shop: in a shop context the shop\'s link, otherwise the context\'s line then View my shop). `sticky` (the layout\'s band: it sticks to the top of the page\'s scrolling area, the same as in place, so its scope stays in view when a save is made at the end of a long page). Block `actions`: more actions before Change (the product page\'s Select shops).',
          '**Look**: a band joined above the page head: the context\'s icon (storefront, stacks; its accessible name says "Shop" or "Shop group") in its color, its lightness capped so a light one stays visible, then its name and the scope sentence. The color is also a stripe on top, never behind text. One action, Change. The side menu\'s footer shows the same line in place of View my shop (from `lg`, where the menu stays on screen); in a shop context, one link with the shop\'s name that opens it.',
          '**Behaviour**: Change opens the switcher, Bootstrap\'s offcanvas on the end side (as Help): a filter on every word of a name, then every group and its shops, sorted by name. A row is a link: the page reloads in that context. The current row is not a link: the headings\' mark and a Current badge say it.',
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
    viewUrl: { control: 'text', description: 'With sideMenu: the shop its View my shop link opens' },
    lock: nullableSelect(MULTISTORE_LOCKS, 'page: changes on the page apply to all shops, Change stays; all_shops: the page forces All shops; access: nothing else to switch to'),
    allShopsUrl: { control: 'text', description: 'The All shops row; none hides it' },
    allShopsCurrent: { control: 'boolean', description: 'All shops is the context' },
    groups: { control: 'object', description: 'The groups and their shops' },
    sideMenu: { control: 'boolean', description: 'Only the context\'s line, for the side menu\'s footer' },
    keptContext: { control: 'text', description: 'With the all_shops lock: the shop or group the other pages stay on' },
    sharedExceptMarked: { control: 'boolean', description: 'What every shop shares, but for the settings marked for this shop (a country): the scope sentence says so' },
    sticky: { control: 'boolean', description: 'The layout\'s band: sticks to the top of the scrolling page' },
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

export const LockedPage = withTwig(render, { docs: { description: { story: 'A page whose changes apply to all shops while a shop is chosen: a sentence says so. The shop stays the context, so Change stays. With All shops chosen, there is no lock.' } } });
LockedPage.args = { lock: 'page' };

export const LockedAllShops = withTwig(render, { docs: { description: { story: 'A page that forces All shops, as Languages, opened from a shop: the other pages stay on it. No Change, it would change nothing here.' } } });
LockedAllShops.args = { context: 'all', name: '', color: null, viewUrl: null, lock: 'all_shops', keptContext: 'UI seed shop 1' };

export const LockedAllShopsLongName = withTwig(render);
LockedAllShopsLongName.args = { ...LockedAllShops.args, keptContext: LONG };

export const LockedAccess = withTwig(render, { docs: { description: { story: 'An employee who works in one shop only.' } } });
LockedAccess.args = { lock: 'access' };

export const LockedAccessGroup = withTwig(render, { docs: { description: { story: 'An employee who works in one group only.' } } });
LockedAccessGroup.args = { context: 'group', name: 'UI seed group', color: '#344054', viewUrl: null, lock: 'access' };

export const SharedExceptMarked = withTwig(render, { docs: { description: { story: 'A country or zone: shared by every shop, but for its Shops section and the options marked for this shop.' } } });
SharedExceptMarked.args = { sharedExceptMarked: true };

// The band in a content area that scrolls, as the layout's: it stays at the top, whole
const LONG_PAGE = Array.from({ length: 24 }, (_, index) => `<p>Page content, line ${index + 1}.</p>`).join('');
export const Sticky = withTwig((args) => {
  const node = render(args);

  return { ...node, html: `<div class="ps-layout__content" style="height: 22rem">${node.rendered}<div class="ps-layout__body">${LONG_PAGE}</div></div>` };
}, { docs: { description: { story: 'As on every page: scroll the area, the band stays at its top, the same as in place.' } } });
Sticky.args = { sticky: true, sharedExceptMarked: true };

export const LongName = withTwig(render);
LongName.args = { name: LONG, color: '#ee46bc' };

export const ManyShops = withTwig(render, { docs: { description: { story: 'Inactive shops are listed with a badge and no View link (their front office sends visitors to the default shop); a shop with no URL cannot be chosen yet and leads to its URL settings.' } } });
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

// sideMenu: the side menu's footer in place of View my shop: the shop's link in a shop context, otherwise the context's line then View my shop
export const SideMenuLine = withTwig((args) => {
  const node = sideMenuContextNode({ context: args.context, name: args.name, color: args.color || null, viewUrl: args.viewUrl || null });

  return { ...node, html: `<div class="ps-side-menu" style="block-size: auto"><div class="ps-side-menu__footer">${node.html}</div></div>`, rendered: node.html };
}, { docs: { description: { story: 'With `sideMenu`: the side menu\'s footer in place of View my shop, from `lg` up. In a shop context, one link: the shop\'s icon and name, which opens it; otherwise the band\'s context line, then View my shop (`viewUrl`).' } } });
