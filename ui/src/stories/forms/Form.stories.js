/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// Twig: <twig:ui:Form> (src/PrestaShopBundle/Twig/Component/Ui/Form.php) renders this markup, keep both in sync; its
// form view is the settings-form fixture (ui/src/stories/fixtures/settings-form.json, built by FormFixture.php).
import countryOptions from '../fixtures/settings-form.json';
import orderOptions from '../fixtures/settings-form-order.json';
import card, { cardButton, cardFooterButtons } from '../card';
import cardSection from '../card-section';
import formRow, { switchControl } from '../form-row';
import { stackClasses } from '../layouts/layout-classes';
import { withTwig } from '../twig-snippet';
import { withDefaults } from '../story-defaults';

// Form.php defaults; form is required
const DEFAULTS = { route: null, routeParams: [], trackChanges: true };

// trackChanges: what the leave dialog says, and the status its action bar shows while a change is not saved
const LEAVE = ' data-ps-data-leave-title="Leave this page?" data-ps-data-leave-message="Your changes are not saved. They will be lost if you leave." data-ps-data-leave-label="Leave page"';
const statusTemplate = '<template data-ps-ref="form-changes-template"><p class="ps-form-changes" data-ps-ref="form-changes-status" hidden>Unsaved changes</p></template>';

// What the kit theme's form_widget(form) gives: the rows in a stack; read-only, in a disabled fieldset
const rows = (fixture, readOnly) => {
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

// Countries' options by default; the order options are a second form of the same page (TwoForms)
const COUNTRY = {
  fixture: countryOptions, fixtureName: 'settings-form', formId: 'configuration_country_options_form', route: 'admin_countries_save_options', action: '/improve/international/countries/options', sectionId: 'country-options', title: 'Country options', description: 'Which countries your customers can choose when they enter an address.', saveId: 'save-country-options-button',
};
const ORDER = {
  fixture: orderOptions, fixtureName: 'settings-form-order', formId: 'order_options_form', route: null, action: null, sectionId: 'order-options', title: 'Order options', description: 'How customers check out.', saveId: 'save-order-options-button',
};

const settingsCard = ({ readOnly = false, trackChanges = true, of = COUNTRY } = {}) => {
  const { fixture } = of;
  const footer = readOnly
    ? { html: '<p class="ps-card__note">You can view these settings but not change them.</p>', twig: '<p class="ps-card__note">{{ \'You can view these settings but not change them.\'|trans({}, \'Admin.Notifications.Info\') }}</p>' }
    : cardFooterButtons([cardButton({ label: 'Save', type: 'submit', attributes: { id: of.saveId } })]);
  const content = {
    html: rows(fixture, readOnly),
    twig: `{{ form_widget(${fixture.variable}${readOnly ? ', {ps_read_only: true}' : ''}) }}`,
  };
  const inner = card({
    layout: 'sections',
    content: cardSection({
      id: of.sectionId,
      title: of.title,
      description: of.description,
      content,
    }),
    footer,
  });
  const form = {
    html: `<form name="${fixture.name}" method="post"${of.action ? ` action="${of.action}"` : ''} id="${of.formId}" data-ps-action="submit-once${trackChanges ? ' track-changes' : ''} validate"${trackChanges ? LEAVE : ''} novalidate="novalidate">${trackChanges ? statusTemplate : ''}${inner.html}</form>`,
    twig: `<twig:ui:Form :form="${fixture.variable}"${of.route ? ` route="${of.route}"` : ''} id="${of.formId}"${trackChanges ? '' : ' :trackChanges="false"'}>\n  ${inner.twig.replace(/\n/g, '\n  ')}\n</twig:ui:Form>`,
  };

  return { ...form, fixture: { name: of.fixtureName } };
};

export default {
  title: 'Forms/Form',
  // Read only here: the form view is the fixture's, the route Countries' options
  argTypes: withDefaults({
    form: { control: false, type: { name: 'other', value: 'FormView', required: true }, description: 'The form view' },
    route: { control: false, description: 'The route it is sent to; none: the page\'s own URL (an add or edit page)' },
    routeParams: { control: false, description: 'The route\'s parameters' },
    trackChanges: { control: false, description: 'Its changes not saved yet show in its action bar, and leaving the page asks first' },
  }, DEFAULTS),
  parameters: {
    docs: {
      description: {
        component: [
          '**Twig usage**: `<twig:ui:Form :form="countryOptionsForm" route="admin_countries_save_options" id="configuration_country_options_form"><twig:ui:Card layout="sections"><twig:ui:CardSection id="country-options" title="…" description="…">{{ form_widget(countryOptionsForm, {ps_read_only: not canSave}) }}</twig:ui:CardSection><twig:block name="footer">…Save…</twig:block></twig:ui:Card></twig:ui:Form>`. A kit page\'s form: the `<form>` of a Symfony form view in the kit theme, sent once (`submit-once`) to its route, or to the page\'s own URL without one, its fields checked by the kit (`validate`); the token and any field not rendered at its end.',
          '**Behaviour**: its changes are tracked (`form-changes.ts`), compared with what the page opened with: while one is not saved, its card\'s action bar gets an orange line down its start edge and "Unsaved changes" at its start (the line alone on a phone, the words for screen readers) (said once), gone when the form is back as it was. A form the server refused opens with it. Leaving the page then asks first: a link of the page through the page\'s confirm dialog (Leave page, in red), reloading, going back or closing the tab through the browser\'s own dialog. Sending the form leaves freely.',
          '**Props**: `form` (required: the form view), `route` (default none: the route it is sent to; without it, the page\'s own URL, as an add or edit page posts back to itself), `routeParams` (default `{}`), `trackChanges` (default `true`: off only for a form with nothing to lose). Other attributes (`id`, `data-ps-*`) go on the `<form>`. Content: a `<twig:ui:Card layout="sections">` (DECISIONS.md #54): a settings form in one `<twig:ui:CardSection>` (its title and description in the tinted column), its rows by `form_widget(form)`; an edit form places its fields in several sections with `form_row()`. Save in the card\'s action bar.',
          '**Rendering**: `ui_kit_renders_form(form)` says whether the kit theme renders every field (`Form::FIELD_TYPES`: text, number, list, translatable, email, password, switch…; a page adds the types its own form theme renders: `ui_kit_renders_form(form, [\'address_format_builder\'])`; no multistore control, no row alert or external link yet): a page renders a form this way only then, and keeps its old markup otherwise. `form_widget(form, {ps_read_only: true})` puts the rows in a disabled fieldset: an employee who may not save them reads the values, nothing is sent; the card\'s footer says it instead of Save (`is_route_granted(route)`).',
          '**Do**: one form per settings card, Save in its action bar. **Don\'t**: a form around several cards that are saved apart, a Save the employee may not use.',
          '**States**: a settings card (change the switch: the action bar says the change is not saved; change it back: it goes); read only; changes not tracked; two forms on one page (each says its own changes; sending one still asks for the other\'s).',
        ].join('\n\n'),
      },
    },
  },
};

export const SettingsCard = withTwig(() => settingsCard(), { docs: { description: { story: 'Countries\' options: a switch with its help, Save in the footer.' } } });

export const ReadOnly = withTwig(() => settingsCard({ readOnly: true }), { docs: { description: { story: 'An employee who may not save: the values in a disabled fieldset, a line in the footer instead of Save.' } } });

export const NotTracked = withTwig(() => settingsCard({ trackChanges: false }), { docs: { description: { story: 'trackChanges off: no status, leaving never asks.' } } });

export const TwoForms = withTwig(() => {
  const nodes = [settingsCard(), settingsCard({ of: ORDER })];

  return {
    html: `<div class="${stackClasses({})}">${nodes.map((node) => node.html).join('')}</div>`,
    rendered: nodes.map((node) => node.html).join(''),
    twig: nodes.map((node) => node.twig).join('\n\n'),
    fixture: nodes.map((node) => node.fixture),
  };
}, { docs: { description: { story: 'Two forms on one page, each with its Save: a change shows in its own card only. Sending one while the other has a change not saved: the browser asks before the page reloads.' } } });
