/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// Page example: a settings page, as Preferences (Configure/ShopParameters/preferences.html.twig).
import { cardButton } from '../card';
import generalForm from '../fixtures/preferences-form.json';
import formPage from '../form-page';
import pageExample, { translated } from '../page-example';

const HELP = 'https://help.prestashop-project.org/en/doc/AdminPreferences?version=9.3.0&country=en';

const SECTIONS = [
  {
    id: 'preferences-security', title: 'Security', description: "Secure connections, protection of your shop's forms, and the HTML allowed in text fields.", fields: ['enable_ssl', 'enable_token', 'allow_html_iframes', 'use_htmlpurifier'],
  },
  {
    id: 'preferences-pricing', title: 'Pricing', description: 'How prices are rounded, on each product and on the order total.', fields: ['price_round_mode', 'price_round_type'],
  },
  {
    id: 'preferences-catalog', title: 'Catalog', description: 'What customers can browse in your shop besides products.', fields: ['display_suppliers', 'display_manufacturers', 'display_best_sellers'],
  },
  {
    id: 'preferences-back-office', title: 'Back office', description: 'What the back office pages show.', fields: ['display_backoffice_kpis'],
  },
  {
    id: 'preferences-multistore', title: 'Multistore', description: 'Run several shops from this back office.', fields: ['multishop_feature_active'],
  },
];

const DOMAINS = {
  Security: 'Admin.Navigation.Menu',
  Pricing: 'Admin.Catalog.Feature',
  Catalog: 'Admin.Global',
  'Back office': 'Admin.International.Feature',
  Multistore: 'Admin.Global',
  ...Object.fromEntries(SECTIONS.map(({ description }) => [description, 'Admin.Shopparameters.Help'])),
  Save: 'Admin.Actions',
};

export default {
  title: 'Pages/Settings',
  parameters: {
    docs: {
      description: {
        component: [
          'A page of settings, without a list. Applied by **Preferences** (`Configure/ShopParameters/preferences.html.twig`, its form in `Blocks/Ui/preferences_form.html.twig`).',
          '**One form, one card, one Save**: the settings by subject, each in a described section. A page with several forms has one card per form, each with its own Save.',
          '**No Cancel**: there is no list to go back to. Save stays in view at the bottom, with "Unsaved changes" once something changed.',
          '**An employee who may not save** still reads the settings, disabled, and the bar says why instead of Save:\n\n```twig\n{%- set canSave = is_route_granted(\'admin_preferences_save\') -%}\n…\n{{ form_row(generalForm.enable_token, {ps_read_only: not canSave}) }}\n…\n<twig:block name="footer">\n  {%- if canSave -%}\n    …Save…\n  {%- else -%}\n    <p class="ps-card__note">{{ \'You can view these settings but not change them.\'|trans({}, \'Admin.Notifications.Info\') }}</p>\n  {%- endif -%}\n</twig:block>\n```',
          '**A field the form type adds only in some cases** (Enable SSL, on a secure connection) goes inside `{% if generalForm.enable_ssl is defined %}…{% endif %}`.',
          '**The controller** gives the form\'s view, sent to a route of its own:\n\n```php\nreturn $this->render(\'@PrestaShop/Admin/Configure/ShopParameters/preferences.html.twig\', [\n    \'generalForm\' => $form->createView(),\n    \'layoutTitle\' => $this->trans(\'Preferences\', [], \'Admin.Navigation.Menu\'),\n    \'enableSidebar\' => true,\n    \'help_link\' => $this->generateSidebarLink(\'AdminPreferences\'),\n]);\n```',
          '**Multistore**: nothing to set when the settings are the shop\'s own.',
          '**While the old theme stays**, and for a form the kit cannot render whole (a field a module adds), the page keeps its old markup: `{% if ui_kit and ui_kit_renders_form(generalForm) %}…{% else %}…{% endif %}`.',
          '**After Save**: the same page, with a flash message on top.',
        ].join('\n\n'),
      },
    },
  },
};

export const Default = pageExample({
  head: {
    title: 'General',
    icon: 'settings',
    pages: [{ label: 'General', href: '#general', current: true }, { label: 'Maintenance', href: '#maintenance' }],
    pagesLabel: 'General',
    help: HELP,
  },
  content: [translated(formPage({
    fixture: generalForm,
    id: 'configuration_form',
    route: 'admin_preferences_save',
    action: '/configure/shop/preferences/preferences',
    cardId: 'preferences',
    sections: SECTIONS,
    buttons: [cardButton({ label: 'Save', type: 'submit', attributes: { id: 'form-preferences-save-button' } })],
  }), DOMAINS)],
  fixtures: ['preferences-form'],
  current: 'General',
});
