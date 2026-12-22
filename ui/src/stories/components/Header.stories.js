/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// Twig: <twig:ui:Header> (src/PrestaShopBundle/Twig/Component/Ui/Header.php) renders this markup, keep both in sync.
// The search panel uses Bootstrap offcanvas-md, the side menu drawer offcanvas-lg, the search type menu Bootstrap dropdown.
import header, {
  HEADER_DEFAULTS as DEFAULTS, QUICK_ACCESS, SEARCH, SHOP_STATE,
} from '../header';
import { framedNodes, withTwig } from '../twig-snippet';
import { withDefaults } from '../story-defaults';

// Story chrome: room for the open menus
const room = (html) => `<div style="min-height: 16rem">${html}</div>`;

export default {
  title: 'Components/Header',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component: [
          '**Twig usage**: `<twig:ui:Header homeUrl="{{ ps.defaultTabLink }}" logo="{{ asset(\'prestashop.svg\', \'ui_kit\') }}"><twig:block name="search"><twig:ui:HeaderSearch …/></twig:block><twig:block name="actions"><twig:ui:HeaderAction …/></twig:block></twig:ui:Header>`. The top bar of every kit page, rendered once by the page shell (`Component/Layout/Ui/header.html.twig`, fed by the `Header` component), never by a page.',
          '**Props**: `homeUrl` (required: where the logo goes), `logo` (required: URL of the logo image, a dark logo shown white), `menuId` (default `ps-side-menu`: the `<twig:ui:SideMenu>` its menu button opens below md). Blocks: `search` (a `<twig:ui:HeaderSearch>`, see Components/HeaderSearch, on every back office page), `actions` (the header actions at the end of the bar, `<twig:ui:HeaderAction>`). Content outside these blocks is not shown. The version and View my shop are at the bottom of the side menu. Other attributes go on the `<header>`.',
          '**Do**: what is about the whole back office, icon only so the bar keeps its room at every width: the shop state first (amber, only when a mode is on), then the quick access; the page shell ends the `actions` block with the notifications and the employee menu, components of their own (`NotificationsCenter`, `EmployeeDropdown`), shown in the playground. **Don\'t**: page actions (they go in the page header), more than five actions.',
          '**States**: the bar, the shop state (debug and maintenance on), long labels. Below sm the PrestaShop mark replaces the logo. Below md (use the viewport toolbar): the menu button opens the side menu, the search button a panel sliding from the top, actions show their icon only.',
        ].join('\n\n'),
      },
    },
  },
  argTypes: withDefaults({
    homeUrl: { control: 'text', description: 'Where the logo goes (required)' },
    logo: { control: 'text', description: 'Logo image URL (required)' },
    menuId: { control: 'text', description: 'Id of the side menu it opens below md' },
    search: { control: 'object', description: 'Story only: the <twig:ui:HeaderSearch> props of the search block' },
  }, DEFAULTS),
  args: { homeUrl: '#home', logo: '/prestashop.svg', ...DEFAULTS, search: SEARCH },
};

export const Default = withTwig((args) => framedNodes([header({ ...args, actions: [QUICK_ACCESS] })], room));

export const ShopState = withTwig(() => framedNodes([header({ actions: [SHOP_STATE, QUICK_ACCESS] })], room), {
  docs: { description: { story: 'Debug or maintenance mode on: one amber square, first, on every page while a mode is on; its menu says what each mode means and links to where it is turned off.' } },
});

export const LongLabels = withTwig(() => framedNodes([header({
  search: { ...SEARCH, type: 2, types: [...SEARCH.types.slice(0, 2), { value: 2, label: 'Kunden nach Namen', placeholder: 'Vor- oder Nachname des Kunden', icon: 'group' }] },
  actions: [QUICK_ACCESS],
})], room), { docs: { description: { story: 'A German search type: the field shrinks first.' } } });
