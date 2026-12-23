/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// The markup <twig:ui:CheckGroup> renders (check_group.html.twig) and its Twig call, for the Forms/CheckGroup story
import check from './check';
import { twigCall } from './twig-snippet';

// CheckGroup.php defaults; legend is required
export const CHECK_GROUP_DEFAULTS = { required: false, selectAll: false, id: null };

const escape = (text) => String(text).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * @param {object} props as in Twig: legend, required, selectAll (with an id); checks the content, nodes built by ./check.js; other attributes
 *   (id, aria-describedby) go on the fieldset
 */
export default function checkGroup({
  legend, required = false, selectAll = false, checks, ...attributes
}) {
  const extra = Object.entries(attributes).map(([name, value]) => ` ${name}="${escape(value)}"`).join('');
  const requiredHtml = required ? ' <span class="form-text ps-check-group__required">Required</span>' : '';

  const checksHtml = checks.map((node) => node.html).join('');
  const all = selectAll ? check({ id: `${attributes.id}_all`, label: 'Select all', 'data-ps-action': 'check-all' }).html : '';
  const content = selectAll
    ? `<div class="ps-check-group__head">${all}<span class="form-text ps-check-group__count" data-ps-ref="check-all-count" aria-hidden="true"></span></div><div class="ps-check-group__list">${checksHtml}</div>`
    : checksHtml;

  return {
    html: `<fieldset class="ps-check-group"${extra}${selectAll ? ' data-ps-ref="check-all-group"' : ''}><legend class="form-label ps-check-group__legend">${escape(legend)}${requiredHtml}</legend>${content}</fieldset>`,
    twig: twigCall('ui:CheckGroup', {
      legend, required, selectAll, ...attributes,
    }, CHECK_GROUP_DEFAULTS, checks),
  };
}
