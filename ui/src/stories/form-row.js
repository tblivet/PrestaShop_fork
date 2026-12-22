/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// The markup <twig:ui:FormRow> renders (form_row.html.twig) and its Twig call, for the Forms/FormRow story; the kit form
// theme renders every form_row with it (ui_kit_layout.html.twig)
import check from './check';
import { markup, twigCall } from './twig-snippet';

// FormRow.php defaults
export const FORM_ROW_DEFAULTS = { label: null, inputId: null, required: false, switch: false };

const escape = (text) => String(text).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// What the kit theme puts in a row's content block: Bootstrap's field, invalid-feedback errors right under it, then
// form-text help, linked to the field by aria-describedby in that order
export const textControl = ({
  id, name, value = '', help = null, error = null, required = false, unit = null, prependUnit = false,
}) => {
  const describedBy = [unit && `${id}_unit`, error && `${id}_error`, help && `${id}_help`].filter(Boolean).join(' ');
  const field = `<input type="text" id="${id}" name="${name}"${required ? ' required="required"' : ''}`
    + `${describedBy ? ` aria-describedby="${describedBy}"` : ''}${error ? ' aria-invalid="true"' : ''} class="form-control${error ? ' is-invalid' : ''}" value="${escape(value)}">`;
  // The unit option (UnitTypeExtension): Bootstrap's input group, the unit named in the field's description
  const unitHtml = unit ? `<span class="input-group-text" id="${id}_unit">${escape(unit)}</span>` : '';
  const input = unit ? `<div class="input-group">${prependUnit ? unitHtml : ''}${field}${prependUnit ? '' : unitHtml}</div>` : field;
  const helpHtml = help ? `<div id="${id}_help" class="form-text ps-form-row__help">${escape(help)}</div>` : '';
  const errorHtml = error ? `<div id="${id}_error" class="invalid-feedback d-block"><span class="d-block">${escape(error)}</span></div>` : '';

  return markup(`${input}${errorHtml}${helpHtml}`);
};

// What the kit theme's switch_widget renders for a SwitchType: a hidden off value, then the switch with the on value and
// its own label; its help under it
export const switchControl = ({
  id, name, label, checked = false, help = null, disabled = false,
}) => {
  const field = check({
    type: 'switch', label, id, name, value: '1', checked, disabled, ...(help ? { 'aria-describedby': `${id}_help` } : {}),
  });
  const helpHtml = help ? `<div id="${id}_help" class="form-text ps-form-row__help">${escape(help)}</div>` : '';

  return markup(`<input type="hidden" name="${name}" value="0"${disabled ? ' disabled' : ''}>${field.html}${helpHtml}`);
};

// A ChoiceType: Bootstrap's select; choices {label: value}, as in PHP
export const selectControl = ({
  id, name, choices, value = null, help = null,
}) => {
  const options = Object.entries(choices).map(([label, choice]) => `<option value="${escape(choice)}"${String(choice) === String(value) ? ' selected="selected"' : ''}>${escape(label)}</option>`).join('');
  const helpHtml = help ? `<div id="${id}_help" class="form-text ps-form-row__help">${escape(help)}</div>` : '';

  return markup(`<select id="${id}" name="${name}"${help ? ` aria-describedby="${id}_help"` : ''} class="form-select">${options}</select>${helpHtml}`);
};

/**
 * @param {object} props the props and attributes as in Twig: label, inputId, required; content the content block (a
 *   node or HTML)
 */
export default function formRow({
  label = null, inputId = null, required = false, switch: isSwitch = false, content = '', ...attributes
}) {
  const body = typeof content === 'string' ? markup(content) : content;
  const { class: extraClass, ...rest } = attributes;
  const classes = ['ps-form-row', isSwitch && 'ps-form-row--switch', extraClass].filter(Boolean).join(' ');
  const extra = Object.entries(rest).map(([name, value]) => ` ${name}="${escape(value)}"`).join('');
  const requiredHtml = required ? ' <span class="form-text ps-form-row__required" aria-hidden="true">Required</span>' : '';
  const labelHtml = label !== null && label !== ''
    ? `<label class="form-label ps-form-row__label" for="${inputId}" id="${inputId}_label">${escape(label)}${requiredHtml}</label>`
    : '';

  return {
    html: `<div class="${classes}"${extra}>${labelHtml}<div class="ps-form-row__control">${body.html}</div></div>`,
    twig: twigCall('ui:FormRow', {
      label: label === '' ? null : label, inputId, required, switch: isSwitch, class: extraClass, ...rest,
    }, FORM_ROW_DEFAULTS, [body]),
  };
}
