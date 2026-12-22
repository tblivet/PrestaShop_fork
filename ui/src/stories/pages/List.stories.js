/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// Page example: a list page, as Zones (Improve/International/Zone/index.html.twig).
import zoneGrid from '../fixtures/zone-grid-full.json';
import pageExample, { gridPanel, SHOP_CONTEXT } from '../page-example';

const HELP = 'https://help.prestashop-project.org/en/doc/AdminZones?version=9.3.0&country=en';

export default {
  title: 'Pages/List',
  parameters: {
    docs: {
      description: {
        component: [
          'A page whose content is one list: its items, a search per column, sorting, row and bulk actions, pagination. Applied by **Zones** (`Improve/International/Zone/index.html.twig`).',
          '**The template** ("Show code") extends the layout and includes `Common/Grid/Ui/grid_panel.html.twig` with the grid the controller presents. Never `Common/Grid/grid_panel.html.twig` or `<twig:ui:Grid>` directly: the `Ui/` include falls back to the old panel while the kit cannot render a column type of the grid, and a module may override the old one.',
          '**The page head** is built by the layout, not by the template: its title and sub-pages from the side menu (the group\'s name on a sub-page), its actions from `layoutHeaderToolbarBtn`, Help from `help_link`. The main action ("Add new …") comes first. The controller:\n\n```php\nreturn $this->render(\'@PrestaShop/Admin/Improve/International/Zone/index.html.twig\', [\n    \'zoneGrid\' => $this->presentGrid($zoneGrid),\n    \'enableSidebar\' => true,\n    \'help_link\' => $this->generateSidebarLink($request->attributes->get(\'_legacy_controller\')),\n    \'layoutHeaderToolbarBtn\' => [\n        \'add\' => [\n            \'href\' => $this->generateUrl(\'admin_zones_create\'),\n            \'desc\' => $this->trans(\'Add new zone\', [], \'Admin.International.Feature\'),\n            \'icon\' => \'add_circle_outline\',\n        ],\n    ],\n]);\n```',
          '**While the old theme stays** (PS_UI_KIT off), a page keeps its old markup and scripts in an `{% else %}` of `{% if ui_kit %}`, as Taxes does; the example shows the kit branch only.',
          '**Multistore**: a page whose items are shared by every shop says so in the template (`{% set multistoreShared = true %}`), and the band above the head tells it in a shop\'s context.',
          '**The grid** takes the whole width: a page holding a grid is not centred. Its empty state, filters with no result and its states are in Components/Grid.',
        ].join('\n\n'),
      },
    },
  },
};

export const Default = pageExample({
  head: {
    title: 'Locations',
    icon: 'location_on',
    pages: [
      { label: 'Zones', href: '#zones', current: true },
      { label: 'Countries', href: '#countries' },
      { label: 'States', href: '#states' },
    ],
    pagesLabel: 'Locations',
    actions: [{ label: 'Add new zone', icon: 'add', href: '#new-zone' }],
    help: HELP,
  },
  sets: ['{% set multistoreShared = true %}'],
  // In a shop's context: zones are shared by every shop, the band says so with its padlock
  multistore: { ...SHOP_CONTEXT, lock: 'page' },
  content: [gridPanel(zoneGrid)],
  fixtures: ['zone-grid-full'],
  current: 'Locations',
});
