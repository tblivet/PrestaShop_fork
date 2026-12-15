/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
import selectors from '../selectors';

const shopsOf = (group: Element): HTMLInputElement[] =>
  [...group.querySelectorAll<HTMLInputElement>(selectors.shopTreeShop)].filter((shop) => !shop.disabled);

// A group's box: ticked when all its shops are, "some" (indeterminate, read as mixed) when only part are; its count
// says how many of the group's shops are ticked
const syncGroup = (group: Element): void => {
  const all = group.querySelector<HTMLInputElement>(selectors.shopTreeAll);
  const count = group.querySelector<HTMLElement>(selectors.shopTreeCount);
  const shops = shopsOf(group);
  const ticked = shops.filter((shop) => shop.checked).length;
  const every = [...group.querySelectorAll<HTMLInputElement>(selectors.shopTreeShop)];

  if (count) {
    count.textContent = `${every.filter((shop) => shop.checked).length}/${every.length}`;
  }

  if (!all) {
    return;
  }
  all.checked = shops.length > 0 && ticked === shops.length;
  all.indeterminate = ticked > 0 && ticked < shops.length;
};

const syncAll = (): void => {
  document.querySelectorAll(selectors.shopTreeGroup).forEach(syncGroup);
};

// <twig:ui:ShopTree>: "All shops in this group" ticks or unticks the group's shops (a disabled one stays as it is), and
// follows them
export default function initShopTrees(): void {
  document.addEventListener('change', (event) => {
    const box = event.target instanceof HTMLInputElement ? event.target : null;
    const group = box?.closest(selectors.shopTreeGroup);

    if (!box || !group) {
      return;
    }

    if (box.matches(selectors.shopTreeAll)) {
      shopsOf(group).forEach((shop) => {
        shop.checked = box.checked;
      });
    }
    syncGroup(group);
  });

  // "Some" has no attribute: set on load, and again when the browser restores the boxes on Back
  document.addEventListener('DOMContentLoaded', syncAll);
  window.addEventListener('pageshow', syncAll);
}
