/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

// data-ps-state holds one or several states, separated by spaces: scripts that share an element (a form changed, then
// sent; a bar stuck) each turn their own on or off and leave the others

const statesOf = (element: Element): string[] => (element.getAttribute('data-ps-state') ?? '').split(' ').filter(Boolean);

export const hasState = (element: Element, state: string): boolean => statesOf(element).includes(state);

export const setState = (element: Element, state: string, on: boolean): void => {
  const states = statesOf(element).filter((other) => other !== state);

  if (on) {
    states.push(state);
  }
  if (states.length > 0) {
    element.setAttribute('data-ps-state', states.join(' '));
  } else {
    element.removeAttribute('data-ps-state');
  }
};
