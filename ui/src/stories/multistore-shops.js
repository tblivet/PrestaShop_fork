/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// The markup <twig:ui:MultistoreShops> renders (multistore_shops.html.twig) and its Twig call, for the
// Components/MultistoreShops story and the FormRow stories of a multistore setting
import storefront from '../../icons/material-symbols/storefront.svg?raw';
import info from '../../icons/material-symbols/info.svg?raw';
import dropdown from './dropdown';
import uiIcon from './ui-icon';
import { twigCall } from './twig-snippet';

// MultistoreShops.php: groups is required
export const MULTISTORE_SHOPS_DEFAULTS = {};

const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

// MultistoreShops::getLabel(): says when a shop is inactive or has no URL
const labelOf = (shop) => {
  if (shop.active === false) {
    return shop.url ? `${shop.name} (inactive)` : `${shop.name} (inactive, no URL)`;
  }

  return shop.url ? shop.name : `${shop.name} (no URL)`;
};
const byName = (a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase());

// The menu items MultistoreShops::getItems() gives: a heading per group, then its shops sorted by name
const items = (groups) => groups.flatMap((group) => [
  { type: 'heading', label: group.name },
  ...[...group.shops].sort(byName).map((shop) => {
    const label = labelOf(shop);

    return shop.url
      ? {
        type: 'link',
        label,
        href: shop.url,
        icon: 'storefront',
        attr: { class: 'ps-multistore-shops__item', ...(HEX.test(shop.color ?? '') ? { style: `--ps-multistore-color: ${shop.color}` } : {}) },
      }
      : { type: 'text', label };
  }),
]);

/**
 * @param {object} props as in Twig: groups, each {name, shops: [{name, color, url, active}]}, the shops that override
 *   the setting
 */
// MultistoreShops::INLINE_MAX: past it, their count and a menu
const INLINE_MAX = 3;

/**
 * @param {object} props as in Twig: groups, each {name, shops: [{name, color, url, active}]}, the shops that override
 *   the setting
 */
export default function multistoreShops({ groups }) {
  const shown = groups.filter((group) => group.shops.length > 0).sort(byName);
  const shops = shown.flatMap((group) => [...group.shops].sort(byName));
  const twig = twigCall('ui:MultistoreShops', { groups }, MULTISTORE_SHOPS_DEFAULTS);

  if (shops.length === 0) {
    return { html: '', twig };
  }
  const icon = uiIcon(info, { size: 'lg', class: 'ps-multistore-shops__icon' });
  let body;
  if (shops.length <= INLINE_MAX) {
    const links = shops.map((shop) => {
      const label = labelOf(shop);

      return shop.url ? `<a href="${shop.url}" class="ps-multistore-shops__shop">${label}</a>` : label;
    }).join(', ');
    body = `<p class="ps-multistore-shops__text">Saving does not change this setting for: ${links}</p>`;
  } else {
    body = `<p class="ps-multistore-shops__text">Saving does not change this setting for ${shops.length} shops.</p>`
      + dropdown({ label: 'Show the shops', items: items(shown), variant: 'link', size: 'sm', class: 'ps-multistore-shops__menu' }, { storefront }).html;
  }

  return { html: `<div class="form-text ps-multistore-shops">${icon}${body}</div>`, twig };
}
