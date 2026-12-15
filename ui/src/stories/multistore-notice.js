/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// The markup <twig:ui:MultistoreNotice> renders (multistore_notice.html.twig) and its Twig call, for the
// Components/MultistoreNotice story
import alert from './alert';
import { twigCall } from './twig-snippet';

// MultistoreNotice.php: preset is required
export const MULTISTORE_NOTICE_DEFAULTS = {};

export const MULTISTORE_NOTICE_PRESETS = ['single-shop-only'];

/**
 * @param {object} props as in Twig: preset; other attributes go on the alert
 * @param {boolean} withSwitcher story only: the page has the band's switcher, so "Choose a shop" shows
 */
export default function multistoreNotice({ preset, ...attributes }, { withSwitcher = false } = {}) {
  const content = '<div class="ps-stack ps-stack--gap-sm ps-stack--align-start">'
    + '<p>This page works on one shop at a time. Choose a shop to work on it.</p>'
    + '<button class="btn btn-secondary btn-sm ps-button" type="button" data-ps-data-busy-label="Loading..." data-bs-toggle="offcanvas"'
    + ` data-bs-target="#ps-multistore-switcher" aria-controls="ps-multistore-switcher" aria-haspopup="dialog" data-ps-ref="multistore-notice-switch"${withSwitcher ? '' : ' hidden'}>Choose a shop</button></div>`;
  const node = alert({ type: 'warning', content, ...attributes });

  return { html: node.html, twig: twigCall('ui:MultistoreNotice', { preset, ...attributes }, MULTISTORE_NOTICE_DEFAULTS) };
}
