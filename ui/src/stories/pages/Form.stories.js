/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// Page example: an item's edit and add pages, as States (Improve/International/Locations/State/edit.html.twig).
import { cardButton } from '../card';
import stateForm from '../fixtures/state-form.json';
import formPage from '../form-page';
import pageExample, { SHOP_CONTEXT, translated } from '../page-example';

const HELP = 'https://help.prestashop-project.org/en/doc/AdminStates?version=9.3.0&country=en';

const DOMAINS = {
  General: 'Admin.Global',
  'Whether customers can choose the state, and how it is named in addresses and on invoices.': 'Admin.International.Help',
  Location: 'Admin.International.Feature',
  'The country the state is in, and its zone, which sets shipping costs and taxes.': 'Admin.International.Help',
  Cancel: 'Admin.Actions',
  Save: 'Admin.Actions',
};

const cancel = {
  html: '<a class="btn btn-secondary ps-button" href="/improve/international/states/">Cancel</a>',
  twig: '<twig:ui:Button variant="secondary" :href="path(\'admin_states_index\')">Cancel</twig:ui:Button>',
};

const form = (fixture) => translated(formPage({
  fixture,
  id: 'state-form',
  cardId: 'state',
  sections: [
    {
      id: 'state-general', title: 'General', description: 'Whether customers can choose the state, and how it is named in addresses and on invoices.', fields: ['active', 'name', 'iso_code'],
    },
    {
      id: 'state-location', title: 'Location', description: 'The country the state is in, and its zone, which sets shipping costs and taxes.', fields: ['id_country', 'id_zone'],
    },
  ],
  buttons: [cancel, cardButton({ label: 'Save', type: 'submit', attributes: { id: 'save-button' } })],
}), DOMAINS);

export default {
  title: 'Pages/Form',
  parameters: {
    docs: {
      description: {
        component: [
          'The page that adds or edits one item. Applied by **States** (`Improve/International/Locations/State/`), Zones, Countries and Taxes.',
          '**One card**, its fields in described sections: the status switch first, in General, then the fields by subject. Each field is placed with `form_row()`; `card_section_rest.html.twig` shows the ones left, that a module adds, under "Other settings", then the shops (multistore), always the last section. The form goes in a partial (`Blocks/Ui/form.html.twig`) that the edit and create pages share.',
          '**The action bar** holds Cancel (a link back to the list) then Save, without icons. It stays in view on a long form. `<twig:ui:Form>` follows the changes: "Unsaved changes" in the bar, and a question before leaving.',
          '**The page head** names the item alone (`layoutHeading`), with its status as saved (`layoutStatus`), and keeps the sub-pages of the list. The document title keeps the action (`layoutTitle`). The add page sets neither heading nor status, only its title. The controller of the edit page:\n\n```php\nreturn $this->render(\'@PrestaShop/Admin/Improve/International/Locations/State/edit.html.twig\', [\n    \'stateForm\' => $stateForm->createView(),\n    \'stateName\' => $editableState->getName(),\n    \'layoutStatus\' => $editableState->isEnabled(),\n    \'layoutTitle\' => $this->trans(\'Editing state %value%\', [\'%value%\' => $editableState->getName()], \'Admin.Navigation.Menu\'),\n    \'enableSidebar\' => true,\n    \'help_link\' => $this->generateSidebarLink($request->attributes->get(\'_legacy_controller\')),\n]);\n```',
          '**Multistore**: `{% set multistoreShared = true %}` when every shop shares the item, as a state; `{% set multistoreSharedExceptMarked = true %}` when it has a Shops section or settings marked for one shop, as a zone or a country; nothing when it is the shop\'s own.',
          '**While the old theme stays**, and for a form the kit cannot render whole (a field a module adds), the page keeps its old markup: `{% if ui_kit and ui_kit_renders_form(stateForm) %}…{% else %}…{% endif %}` around the include, as States does.',
          '**After Save**: back to the list, with a flash message on top. On an error, the form again: the error of a field under it, one of the whole form above the card (`form_errors`).',
        ].join('\n\n'),
      },
    },
  },
};

export const Edit = pageExample({
  head: {
    title: 'California',
    icon: 'location_on',
    status: true,
    pages: [
      { label: 'Zones', href: '#zones' },
      { label: 'Countries', href: '#countries' },
      { label: 'States', href: '#states', current: true },
    ],
    pagesLabel: 'Locations',
    help: HELP,
  },
  sets: ['{% set multistoreShared = true %}', '{% set layoutHeading = stateName %}'],
  multistore: { ...SHOP_CONTEXT, lock: 'page' },
  content: [form(stateForm)],
  fixtures: ['state-form'],
  current: 'Locations',
});
