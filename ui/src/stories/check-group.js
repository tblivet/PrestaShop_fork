/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// The markup <twig:ui:CheckGroup> renders (check_group.html.twig) and its Twig call, for the Forms/CheckGroup story
import { twigCall } from './twig-snippet';

// CheckGroup.php defaults; legend is required
export const CHECK_GROUP_DEFAULTS = { required: false };

const escape = (text) => String(text).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * @param {object} props as in Twig: legend, required; checks the content, nodes built by ./check.js; other attributes
 *   (id, aria-describedby) go on the fieldset
 */
export default function checkGroup({
  legend, required = false, checks, ...attributes
}) {
  const extra = Object.entries(attributes).map(([name, value]) => ` ${name}="${escape(value)}"`).join('');
  const requiredHtml = required ? ' <span class="form-text ps-check-group__required">Required</span>' : '';

  return {
    html: `<fieldset class="ps-check-group"${extra}><legend class="form-label ps-check-group__legend">${escape(legend)}${requiredHtml}</legend>${checks.map((node) => node.html).join('')}</fieldset>`,
    twig: twigCall('ui:CheckGroup', { legend, required, ...attributes }, CHECK_GROUP_DEFAULTS, checks),
  };
}
