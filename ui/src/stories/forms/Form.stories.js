/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// Twig: <twig:ui:Form> (src/PrestaShopBundle/Twig/Component/Ui/Form.php) renders this markup, keep both in sync; its
// form view is the settings-form fixture (ui/src/stories/fixtures/settings-form.json, built by FormFixture.php).
import fixture from '../fixtures/settings-form.json';
import card, { cardButton, cardFooterButtons } from '../card';
import cardSection from '../card-section';
import formRow, { switchControl } from '../form-row';
import { stackClasses } from '../layouts/layout-classes';
import { withTwig } from '../twig-snippet';
import { withDefaults } from '../story-defaults';

// Form.php defaults; form is required
const DEFAULTS = { route: null, routeParams: [] };

// What the kit theme's form_widget(form) gives: the rows in a stack; read-only, in a disabled fieldset
const rows = (readOnly) => {
  const html = fixture.fields.map((field) => formRow({
    switch: true,
    content: switchControl({
      id: `${fixture.name}_${field.name}`,
      name: `${fixture.name}[${field.name}]`,
      label: field.options.label,
      help: field.options.help,
      checked: fixture.data[field.name] === true,
    }),
  }).html).join('');
  const stack = `<div class="${stackClasses({})}">${html}</div>`;

  return readOnly ? `<fieldset class="ps-form-fields" disabled>${stack}</fieldset>` : stack;
};

const settingsCard = ({ readOnly = false } = {}) => {
  const footer = readOnly
    ? { html: '<p class="ps-card__note">You can view these settings but not change them.</p>', twig: '<p class="ps-card__note">{{ \'You can view these settings but not change them.\'|trans({}, \'Admin.Notifications.Info\') }}</p>' }
    : cardFooterButtons([cardButton({ label: 'Save', type: 'submit', attributes: { id: 'save-country-options-button' } })]);
  const content = {
    html: rows(readOnly),
    twig: `{{ form_widget(${fixture.variable}${readOnly ? ', {ps_read_only: true}' : ''}) }}`,
  };
  const inner = card({
    layout: 'sections',
    content: cardSection({
      id: 'country-options',
      title: 'Country options',
      description: 'Which countries your customers can choose when they enter an address.',
      content,
    }),
    footer,
  });
  const form = {
    html: `<form name="${fixture.name}" method="post" action="/improve/international/countries/options" id="configuration_country_options_form" data-ps-action="submit-once validate" novalidate="novalidate">${inner.html}</form>`,
    twig: `<twig:ui:Form :form="${fixture.variable}" route="admin_countries_save_options" id="configuration_country_options_form">\n  ${inner.twig.replace(/\n/g, '\n  ')}\n</twig:ui:Form>`,
  };

  return { ...form, fixture: { name: 'settings-form' } };
};

export default {
  title: 'Forms/Form',
  // Read only here: the form view is the fixture's, the route Countries' options
  argTypes: withDefaults({
    form: { control: false, type: { name: 'other', value: 'FormView', required: true }, description: 'The form view' },
    route: { control: false, description: 'The route it is sent to; none: the page\'s own URL (an add or edit page)' },
    routeParams: { control: false, description: 'The route\'s parameters' },
  }, DEFAULTS),
  parameters: {
    docs: {
      description: {
        component: [
          '**Twig usage**: `<twig:ui:Form :form="countryOptionsForm" route="admin_countries_save_options" id="configuration_country_options_form"><twig:ui:Card layout="sections"><twig:ui:CardSection id="country-options" title="…" description="…">{{ form_widget(countryOptionsForm, {ps_read_only: not canSave}) }}</twig:ui:CardSection><twig:block name="footer">…Save…</twig:block></twig:ui:Card></twig:ui:Form>`. A kit page\'s form: the `<form>` of a Symfony form view in the kit theme, sent once (`submit-once`) to its route, or to the page\'s own URL without one, its fields checked by the kit (`validate`); the token and any field not rendered at its end.',
          '**Props**: `form` (required: the form view), `route` (default none: the route it is sent to; without it, the page\'s own URL, as an add or edit page posts back to itself), `routeParams` (default `{}`). Other attributes (`id`, `data-ps-*`) go on the `<form>`. Content: a `<twig:ui:Card layout="sections">` (DECISIONS.md #54): a settings form in one `<twig:ui:CardSection>` (its title and description in the tinted column), its rows by `form_widget(form)`; an edit form places its fields in several sections with `form_row()`. Save in the card\'s action bar.',
          '**Rendering**: `ui_kit_renders_form(form)` says whether the kit theme renders every field (`Form::FIELD_TYPES`: text, number, list, translatable, email, password, switch…; a page adds the types its own form theme renders: `ui_kit_renders_form(form, [\'address_format_builder\'])`; no multistore control, no row alert or external link yet): a page renders a form this way only then, and keeps its old markup otherwise. `form_widget(form, {ps_read_only: true})` puts the rows in a disabled fieldset: an employee who may not save them reads the values, nothing is sent; the card\'s footer says it instead of Save (`is_route_granted(route)`).',
          '**Do**: one form per settings card, Save in its action bar. **Don\'t**: a form around several cards that are saved apart, a Save the employee may not use.',
          '**States**: a settings card; read only.',
        ].join('\n\n'),
      },
    },
  },
};

export const SettingsCard = withTwig(() => settingsCard(), { docs: { description: { story: 'Countries\' options: a switch with its help, Save in the footer.' } } });

export const ReadOnly = withTwig(() => settingsCard({ readOnly: true }), { docs: { description: { story: 'An employee who may not save: the values in a disabled fieldset, a line in the footer instead of Save.' } } });
