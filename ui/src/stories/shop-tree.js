/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// The markup <twig:ui:ShopTree> renders (shop_tree.html.twig) and its Twig call, for the Forms/ShopTree story
import keyboardArrowDown from '../../icons/material-symbols/keyboard-arrow-down.svg?raw';
import storefront from '../../icons/material-symbols/storefront.svg?raw';
import check from './check';
import uiIcon from './ui-icon';
import { twigCall } from './twig-snippet';

// ShopTree.php defaults; id, name, legend and groups are required
export const SHOP_TREE_DEFAULTS = { required: false, invalid: false };

const escape = (text) => String(text).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * @param {object} props as in Twig: id, name, legend, required, groups (each {name, shops: [{id, name, checked,
 *   disabled}]}); other attributes (aria-describedby) go on the root fieldset
 */
export default function shopTree({
  id, name, legend, required = false, invalid = false, groups, ...attributes
}) {
  const shown = groups.filter((group) => group.shops.length > 0);
  const extra = Object.entries(attributes).map(([attribute, value]) => ` ${attribute}="${escape(value)}"`).join('');
  const invalidAttribute = invalid ? { 'aria-invalid': 'true' } : {};
  const groupsHtml = shown.map((group, index) => {
    const groupId = `${id}_g${index + 1}`;
    const enabled = group.shops.filter((shop) => !shop.disabled);
    const ticked = enabled.filter((shop) => shop.checked).length;
    // Folded unless part of it is ticked
    const open = ticked > 0 && ticked < enabled.length;
    const toggle = `<button class="btn btn-link btn-sm ps-button ps-icon-button ps-shop-tree__toggle" type="button" data-ps-data-busy-label="Loading..." aria-label="Shops in ${escape(group.name)}"`
      + ` data-bs-toggle="collapse" data-bs-target="#${groupId}_shops" aria-controls="${groupId}_shops" aria-expanded="${open}">${uiIcon(keyboardArrowDown, { size: 'lg' })}</button>`;
    const all = check({
      id: groupId,
      label: group.name,
      checked: enabled.length > 0 && ticked === enabled.length,
      disabled: enabled.length === 0,
      'aria-label': `All shops in ${group.name}`,
      'data-ps-action': 'check-all',
      'aria-controls': `${groupId}_shops`,
      ...invalidAttribute,
    });
    const count = `${group.shops.filter((shop) => shop.checked).length}/${group.shops.length}`;
    const shops = group.shops.map((shop) => `<li>${check({
      id: `${id}_${shop.id}`, name, value: String(shop.id), label: shop.active === false ? `${shop.name} (inactive)` : shop.name, checked: !!shop.checked, disabled: !!shop.disabled, ...invalidAttribute,
    }).html}</li>`).join('');

    return `<fieldset class="ps-shop-tree__group" data-ps-ref="check-all-group"><legend class="visually-hidden">${escape(group.name)}</legend>`
      + `<div class="ps-shop-tree__group-head">${all.html}<span class="form-text ps-shop-tree__count" data-ps-ref="check-all-count" aria-hidden="true">${count}</span>${toggle}</div>`
      + `<ul class="collapse ps-shop-tree__shops${open ? ' show' : ''}" id="${groupId}_shops">${shops}</ul></fieldset>`;
  }).join('');
  const requiredHtml = required ? ' <span class="form-text ps-shop-tree__required">Required</span>' : '';

  return {
    html: `<fieldset class="ps-shop-tree" id="${id}" data-ps-ref="shop-tree"${extra}>`
      + `<legend class="form-label ps-shop-tree__legend">${uiIcon(storefront, { class: 'ps-shop-tree__legend-icon' })}${escape(legend)}${requiredHtml}</legend>${groupsHtml}</fieldset>`,
    twig: twigCall('ui:ShopTree', {
      id, name, legend, required, invalid, groups, ...attributes,
    }, SHOP_TREE_DEFAULTS),
  };
}
