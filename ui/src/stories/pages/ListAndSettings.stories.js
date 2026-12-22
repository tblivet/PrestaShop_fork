/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// Page example: a list then its settings, as Countries (Improve/International/Country/index.html.twig).
import countryGrid from '../fixtures/country-grid-full.json';
import jumpLink from '../jump-link';
import pageExample, { gridPanel, SHOP_CONTEXT, translated } from '../page-example';
import settingsCard from '../settings-card';

const HELP = 'https://help.prestashop-project.org/en/doc/AdminCountries?version=9.3.0&country=en';

const DOMAINS = {
  'Country options': 'Admin.International.Feature',
  'Which countries your customers can choose when they enter an address.': 'Admin.International.Help',
  Save: 'Admin.Actions',
};

export default {
  title: 'Pages/List and settings',
  parameters: {
    docs: {
      description: {
        component: [
          'A list, then the settings that go with it. Applied by **Countries** (`Improve/International/Country/index.html.twig`) and **Taxes** (`Improve/International/Tax/index.html.twig`).',
          '**The list** is wrapped in `<twig:ui:JumpLink>`: its link floats at the bottom of the view while the settings are below it, so a long list does not hide them. `label` is the title of the block it leads to, `target` its `{id}_title`. Two lists in a row: wrap each one that something follows (see Components/JumpLink).',
          '**The settings** are a `<twig:ui:Form>` around one card, with their own Save. In a page, they go in a partial of their own (`Blocks/Ui/options.html.twig`), which also handles an employee who may not save them: see Pages/Settings.',
          '**The controller** gives the grid and the form\'s view, the form sent to a route of its own:\n\n```php\nreturn $this->render(\'@PrestaShop/Admin/Improve/International/Country/index.html.twig\', [\n    \'countryGrid\' => $this->presentGrid($countryGrid),\n    \'countryOptionsForm\' => $countryOptionsFormHandler->getForm()->createView(),\n    \'enableSidebar\' => true,\n    \'help_link\' => $this->generateSidebarLink($request->attributes->get(\'_legacy_controller\')),\n    \'layoutHeaderToolbarBtn\' => $this->getCountryToolbarButtons(),\n]);\n```',
          '**Multistore**: a page that mixes what every shop shares and settings of the shop says so with `{% set multistoreSharedExceptMarked = true %}`.',
          '**After Save** of the settings: the same page, with a flash message on top.',
          '**While the old theme stays**, and for a form the kit cannot render whole (a field a module adds), the settings keep their old markup: `{% if ui_kit and ui_kit_renders_form(countryOptionsForm) %}…{% else %}…{% endif %}` around the jump link and the card, as Countries does.',
          'Not shown: the "Change zone" bulk action of Countries, which needs its own modal. For the list and the page head, see Pages/List.',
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
      { label: 'Zones', href: '#zones' },
      { label: 'Countries', href: '#countries', current: true },
      { label: 'States', href: '#states' },
    ],
    pagesLabel: 'Locations',
    actions: [{ label: 'Add new country', icon: 'add', href: '#new-country' }],
    help: HELP,
  },
  sets: ['{% set multistoreSharedExceptMarked = true %}'],
  multistore: { ...SHOP_CONTEXT, sharedExceptMarked: true },
  content: [
    jumpLink({ target: 'country-options_title', label: 'Country options' }, gridPanel(countryGrid)),
    settingsCard(),
  ].map((node) => translated(node, DOMAINS)),
  fixtures: ['country-grid-full', 'settings-form'],
  current: 'Locations',
});
