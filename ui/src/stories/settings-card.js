/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// A kit settings card: <twig:ui:Form> around a <twig:ui:Card layout="sections"> of one <twig:ui:CardSection>, its rows
// from a form fixture (ui/src/stories/fixtures/settings-form*.json, built by FormFixture.php). Used by the Form stories
// and by the stories that show one under a list (JumpLink).
import countryOptions from './fixtures/settings-form.json';
import orderOptions from './fixtures/settings-form-order.json';
import card, { cardButton, cardFooterButtons } from './card';
import cardSection from './card-section';
import formRow, { switchControl } from './form-row';
import { stackClasses } from './layouts/layout-classes';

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
export const COUNTRY = {
  fixture: countryOptions, fixtureName: 'settings-form', formId: 'configuration_country_options_form', route: 'admin_countries_save_options', action: '/improve/international/countries/options', sectionId: 'country-options', title: 'Country options', description: 'Which countries your customers can choose when they enter an address.', saveId: 'save-country-options-button',
};
export const ORDER = {
  fixture: orderOptions, fixtureName: 'settings-form-order', formId: 'order_options_form', route: null, action: null, sectionId: 'order-options', title: 'Order options', description: 'How customers check out.', saveId: 'save-order-options-button',
};

export default function settingsCard({ readOnly = false, trackChanges = true, of = COUNTRY } = {}) {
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
}
