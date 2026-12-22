/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// The markup <twig:ui:JumpLink> renders (jump_link.html.twig) and its Twig call, for its story and the page examples
import arrowDownward from '../../icons/material-symbols/arrow-downward.svg?raw';
import { twigCall } from './twig-snippet';
import uiIcon from './ui-icon';

// JumpLink.php: target and label are required
export const JUMP_LINK_DEFAULTS = {};

// The markup of jump_link.html.twig: the list, then the link down to the block after it
export default function jumpLink({ target, label }, list) {
  return {
    html: `<div class="ps-jump-link">${list.html}<div class="ps-jump-link__bar"><a class="btn btn-primary btn-sm ps-button ps-jump-link__button" href="#${target}">${uiIcon(arrowDownward, { size: 'lg' })}<span class="ps-button__label">${label}</span></a></div></div>`,
    twig: twigCall('ui:JumpLink', { target, label }, JUMP_LINK_DEFAULTS, [list]),
  };
}
