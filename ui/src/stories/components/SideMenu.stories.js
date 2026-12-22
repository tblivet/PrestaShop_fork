/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// Twig: <twig:ui:SideMenu> (src/PrestaShopBundle/Twig/Component/Ui/SideMenu.php) renders this markup, keep both in sync.
// Submenus use Bootstrap collapse, the drawer Bootstrap offcanvas-lg.
import sideMenu, { SECTIONS, SIDE_MENU_DEFAULTS as DEFAULTS, withCurrent } from '../side-menu';
import { framedNodes, withTwig } from '../twig-snippet';
import { withDefaults } from '../story-defaults';

// Story chrome: the menu takes the height of its container, like the page column
const column = (html) => `<div class="d-flex" style="height: 34rem">${html}</div>`;

export default {
  title: 'Components/SideMenu',
  parameters: {
    docs: {
      description: {
        component: [
          '**Twig usage**: `<twig:ui:SideMenu :sections="this.sections">{{ renderhook(\'displayAdminNavBarBeforeEnd\') }}</twig:ui:SideMenu>`. The back office main menu: rendered once by the page shell (`NavBar` builds the sections from the tabs), never by a page.',
          '**Props**: `sections` (required: a list of `{title, items}`; `title` is optional, a section without one has no heading. Each item is `{label, href, icon, current}` or, with a submenu, `{label, icon, children: [{label, href, current}]}`: a parent opens its submenu and has no `href` of its own), `label` (default "Main menu": the name of the navigation for screen readers), `shopUrl` (default none: View my shop, pinned under the menu, opens the shop in a new tab and says so, its icon after the label\'s last word so a long translation keeps the row), `version` (default none: the PrestaShop version, "PrestaShop" in small muted text and the number in an `oceanblue` badge, under View my shop; both centred under a line); the menu scrolls under them and fades just above. `icon` is a [Material Symbols](https://fonts.google.com/icons) name; none, or a name with no SVG file (tab icons come from modules), shows `extension`; the old names `assessment` and `payment` show `analytics` and `credit_card`. `current` marks the page shown (`aria-current="page"`); the submenu holding it starts open. `badge` (optional, on an item without children or a sub-item, never on a parent): `{label, logo}`, a short tag after the label ("New"), with the PrestaShop mark when `logo` is `true`. Content: what modules add at the end of the menu (the `displayAdminNavBarBeforeEnd` hook). Other attributes (`id`, default `ps-side-menu`) go on the `<nav>`; the header\'s menu button opens the drawer by this id.',
          '**Do**: one item per page or group of pages, with the name the page has in its title; a submenu when a group has several pages. **Don\'t**: a second menu in a page (use tabs), an item that runs an action, a submenu inside a submenu.',
          '**States**: current page, current page inside a submenu (open), badges, long labels, unknown icon, drawer below md. Collapsed to icons only comes later.',
        ].join('\n\n'),
      },
    },
  },
  argTypes: withDefaults({
    sections: { control: 'object', description: 'Sections of items (required)' },
    label: { control: 'text', description: 'Accessible name of the navigation' },
    shopUrl: { control: 'text', description: 'View my shop, pinned under the menu' },
    version: { control: 'text', description: 'PrestaShop version, pinned under the menu' },
  }, DEFAULTS),
  args: { sections: withCurrent(SECTIONS, 'Dashboard'), ...DEFAULTS, shopUrl: '#store', version: '9.3.0' },
};

export const Default = withTwig(
  ({ label, ...args }) => framedNodes([sideMenu({ ...args, label: label || null })], column),
);

export const CurrentInSubmenu = withTwig(
  () => framedNodes([sideMenu({ sections: withCurrent(SECTIONS, 'Invoices') })], column),
  { docs: { description: { story: 'The submenu holding the current page starts open, and its parent reads as current. Activating a parent opens or closes its submenu (`aria-expanded`).' } } },
);

export const Badges = withTwig(
  () => framedNodes([sideMenu({
    sections: [{
      title: 'Sell',
      items: [
        {
          label: 'Orders',
          icon: 'shopping_basket',
          children: [
            { label: 'Orders', href: '#orders' },
            { label: 'Invoices', href: '#invoices', current: true, badge: { label: 'New', logo: true } },
            { label: 'Credit slips', href: '#credit-slips' },
          ],
        },
        { label: 'Marketing', href: '#marketing', icon: 'campaign', badge: { label: 'New' } },
        { label: 'Modules', href: '#modules', icon: 'extension', badge: { label: 'Plus', logo: true } },
      ],
    }, {
      title: 'Long content',
      items: [
        { label: 'Kundenservice und Kundenanfragen verwalten', href: '#customer-service', icon: 'group', badge: { label: 'Neu', logo: true } },
        { label: 'Marketing', href: '#marketing-long', icon: 'campaign', badge: { label: 'Neue Funktion verfügbar', logo: true } },
        { label: 'Rücksendungen und Gutschriften verwalten', href: '#returns', icon: 'store', badge: { label: 'Jetzt kostenlos testen' } },
      ],
    }],
  })], column),
  { docs: { description: { story: 'A badge flags a page after its label, never a parent with a submenu (it would not say which page, and it would crowd the arrow): "New" for a page just added, with the PrestaShop mark for a PrestaShop feature or offer. Keep it to one short word; the label says what the page is. A long label wraps beside the badge; a badge takes at most half the row and a longer one is cut (screen readers still read it whole). Not used by the core menu yet.' } } },
);

export const LongLabels = withTwig(
  () => framedNodes([sideMenu({
    sections: [
      { items: [{ label: 'Übersicht', href: '#dashboard', icon: 'home', current: true }] },
      {
        title: 'Verkaufen und Kundenbeziehungen verwalten',
        items: [
          {
            label: 'Bestellungen und Rechnungen',
            icon: 'shopping_basket',
            children: [
              { label: 'Rücksendungen und Gutschriften verwalten', href: '#credit-slips' },
              { label: 'Lieferscheine', href: '#delivery-slips' },
            ],
          },
          { label: 'Kundenservice und Kundenanfragen', href: '#customer-service', icon: 'group' },
        ],
      },
    ],
  })], column),
  { docs: { description: { story: 'Long labels (here in German) wrap under their first line; the icon and the arrow stay on that line.' } } },
);

export const UnknownIcon = withTwig(
  () => framedNodes([sideMenu({
    sections: [{
      title: 'Modules',
      items: [
        { label: 'Icon from a module', href: '#module-a', icon: 'icon_from_an_old_module' },
        { label: 'No icon', href: '#module-b' },
      ],
    }],
  })], column),
  { docs: { description: { story: 'A module tab with no icon, or a name no SVG file matches, shows `extension` instead of failing the page.' } } },
);

export const Drawer = withTwig(
  () => framedNodes(
    [sideMenu({ sections: withCurrent(SECTIONS, 'Dashboard'), id: 'story-drawer-menu' })],
    (html) => '<button type="button" class="btn btn-secondary d-md-none mb-3" data-bs-toggle="offcanvas" data-bs-target="#story-drawer-menu" aria-controls="story-drawer-menu">Open the menu</button>'
      + `<p class="small text-body-secondary d-none d-md-block">Resize below 768px: the menu becomes a drawer.</p>${column(html)}`,
  ),
  { docs: { description: { story: 'Below md the menu is a drawer, opened by the header\'s menu button (here a stand-in) and closed with `Escape` or a click outside.' } } },
);
