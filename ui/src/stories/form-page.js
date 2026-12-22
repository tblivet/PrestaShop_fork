/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// A kit form page's content (DECISIONS.md #54), for the page examples: <twig:ui:Form> around one
// <twig:ui:Card layout="sections">, each field of the form fixture placed with form_row() in a section, the fields left
// (a module's) in card_section_rest.html.twig, Save in the card's action bar.
import card, { cardFooterButtons } from './card';
import cardSection from './card-section';
import formRow, { selectControl, switchControl, textControl } from './form-row';
import { stackClasses } from './layouts/layout-classes';
import uiForm from './ui-form';

const indent = (text) => text.split('\n').map((line) => (line ? `  ${line}` : line)).join('\n');

const join = (nodes) => ({ html: nodes.map((node) => node.html).join(''), twig: nodes.map((node) => node.twig).join('\n') });

// What the kit form theme renders for form_row(form.field)
const fieldRow = (fixture, fieldName) => {
  const { type, options = {} } = fixture.fields.find((field) => field.name === fieldName);
  const value = fixture.data[fieldName];
  const control = { id: `${fixture.name}_${fieldName}`, name: `${fixture.name}[${fieldName}]`, help: options.help };
  const required = options.required ?? true;
  const twig = `{{ form_row(${fixture.variable}.${fieldName}) }}`;

  if (type === 'switch') {
    return { html: formRow({ switch: true, content: switchControl({ ...control, label: options.label, checked: value === true }) }).html, twig };
  }
  const content = type === 'choice'
    ? selectControl({ ...control, choices: options.choices, value })
    : textControl({ ...control, value, required });

  return { html: formRow({ label: options.label, inputId: control.id, required, content }).html, twig };
};

/**
 * @param {object} page fixture (a form fixture); id, route, action of the form; cardId; sections [{id, title,
 *   description, fields}]; buttons the action bar's nodes, the main one last
 */
export default function formPage({
  fixture, id, route = null, action = null, cardId, sections, buttons,
}) {
  const content = join([
    ...sections.map(({ fields, ...section }) => cardSection({ ...section, content: join(fields.map((name) => fieldRow(fixture, name))) })),
    { html: '', twig: `{{ include('@PrestaShop/Admin/Component/Ui/card_section_rest.html.twig', {form: ${fixture.variable}, id: '${cardId}-more'}) }}` },
  ]);
  const box = card({ id: cardId, layout: 'sections', content, footer: cardFooterButtons(buttons) });

  return uiForm({ fixture, id, route, action }, {
    html: `<div class="${stackClasses({})}">${box.html}</div>`,
    twig: `<twig:ui:Layout:Stack>\n  {{ form_errors(${fixture.variable}) }}\n${indent(box.twig)}\n</twig:ui:Layout:Stack>`,
  });
}
