/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
import selectors from '../selectors';

const boxesOf = (group: Element): HTMLInputElement[] => [...group.querySelectorAll<HTMLInputElement>(selectors.checkAllBox)];

// The box of a group: ticked when all its boxes are, "some" (indeterminate, read as mixed) when only part are; the
// count says how many are ticked
const syncGroup = (group: Element): void => {
  const all = group.querySelector<HTMLInputElement>(selectors.checkAll);
  const count = group.querySelector<HTMLElement>(selectors.checkAllCount);
  const boxes = boxesOf(group);
  const enabled = boxes.filter((box) => !box.disabled);
  const ticked = enabled.filter((box) => box.checked).length;

  if (count) {
    count.textContent = `${boxes.filter((box) => box.checked).length}/${boxes.length}`;
  }

  if (!all) {
    return;
  }
  all.disabled = enabled.length === 0;
  all.checked = enabled.length > 0 && ticked === enabled.length;
  all.indeterminate = ticked > 0 && ticked < enabled.length;
};

// Storybook adds its stories after the page's load: it calls it itself
export const syncCheckAll = (): void => {
  document.querySelectorAll(selectors.checkAllGroup).forEach(syncGroup);
};

// A box that ticks or unticks the boxes of its group (a disabled one stays as it is), and follows them: the shops of a
// group in <twig:ui:ShopTree>, "Select all" in <twig:ui:CheckGroup selectAll>
export default function initCheckAll(): void {
  document.addEventListener('change', (event) => {
    const changed = event.target instanceof HTMLInputElement ? event.target : null;
    const group = changed?.closest(selectors.checkAllGroup);

    if (!changed || !group) {
      return;
    }

    if (changed.matches(selectors.checkAll)) {
      boxesOf(group).filter((box) => !box.disabled).forEach((box) => {
        box.checked = changed.checked;
      });
    }
    syncGroup(group);
  });

  // "Some" has no attribute: set on load, and again when the browser restores the boxes on Back
  document.addEventListener('DOMContentLoaded', syncCheckAll);
  window.addEventListener('pageshow', syncCheckAll);
}
