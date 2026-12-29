/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

// The page is at least as wide as one of Bootstrap's breakpoints, as media-breakpoint-up() in the styles
export const isFrom = (breakpoint: 'sm' | 'md' | 'lg' | 'xl' | 'xxl'): boolean => {
  const width = getComputedStyle(document.documentElement).getPropertyValue(`--psk-breakpoint-${breakpoint}`).trim();

  return window.matchMedia(`(min-width: ${width})`).matches;
};
