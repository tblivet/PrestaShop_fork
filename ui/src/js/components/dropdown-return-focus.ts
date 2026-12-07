/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

import selectors from '../selectors';

// Bootstrap gives the focus back to the toggle on Escape only: a menu closed by choosing one of its items leaves the
// focus on that hidden item, so it drops to <body> and the next Tab starts over at the top of the page (WCAG 2.4.3).

// Bootstrap's hidden.bs.dropdown carries the click that closed the menu, if any
type DropdownHiddenEvent = Event & { clickEvent?: MouseEvent };

export default function initDropdownReturnFocus(): void {
  document.addEventListener('hidden.bs.dropdown', (event) => {
    const toggle = event.target;

    if (!(toggle instanceof HTMLElement)) {
      return;
    }

    const menu = toggle.parentElement?.querySelector(selectors.dropdownMenuOfToggle);
    const click = (event as DropdownHiddenEvent).clickEvent;
    const chosen = click?.target instanceof Node && menu?.contains(click.target);

    if (chosen || (document.activeElement && menu?.contains(document.activeElement))) {
      toggle.focus();
    }
  });
}
