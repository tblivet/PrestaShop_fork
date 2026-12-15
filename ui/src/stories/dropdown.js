/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// The markup <twig:ui:Dropdown> renders (dropdown.html.twig) and its Twig call, for the Dropdown story and the stories
// that show a dropdown: a <twig:ui:Button> (or <twig:ui:IconButton> with icon alone) and a <twig:ui:DropdownMenu>.
// icons maps each icon name (trigger and items) to its SVG file, imported with ?raw from ui/icons.
import keyboardArrowDown from '../../icons/material-symbols/keyboard-arrow-down.svg?raw';
import keyboardArrowUp from '../../icons/material-symbols/keyboard-arrow-up.svg?raw';
import dropdownMenu from './dropdown-menu';
import uiIcon from './ui-icon';
import { twigCall } from './twig-snippet';

// Dropdown.php defaults; label and items are required
export const DROPDOWN_DEFAULTS = { icon: null, variant: 'primary', size: 'md', align: 'start', direction: 'down', disabled: false, hideLabel: false };

export default function dropdown({ label, items, icon = null, variant = 'primary', size = 'md', align = 'start', direction = 'down', disabled = false, hideLabel = false, ...attributes }, icons = {}) {
  // Dropdown.php: hideLabel needs an icon
  const withLabel = hideLabel && icon;
  const iconOnly = icon && !withLabel;
  const classes = ['btn', `btn-${variant}`, ...(size !== 'md' ? [`btn-${size}`] : []), 'ps-button', ...(iconOnly ? ['ps-icon-button'] : [])].join(' ');
  const toggle = `type="button" data-ps-data-busy-label="Loading..."${disabled ? ' disabled' : ''}${iconOnly ? ` aria-label="${label}"` : ''} data-bs-toggle="dropdown" aria-expanded="false"`;
  const arrow = uiIcon(direction === 'up' ? keyboardArrowUp : keyboardArrowDown, { size: 'lg' });
  let trigger = `<button class="${classes}" ${toggle}><span class="ps-button__label">${label}</span>${arrow}</button>`;

  if (withLabel) {
    trigger = `<button class="${classes}" ${toggle}>${uiIcon(icons[icon], { size: 'lg' })}<span class="ps-button__label"><span class="ps-dropdown__label">${label}</span></span></button>`;
  } else if (iconOnly) {
    trigger = `<button class="${classes}" ${toggle}>${uiIcon(icons[icon], { size: 'lg' })}</button>`;
  }
  const wrapperClasses = [direction === 'up' ? 'dropup' : 'dropdown', withLabel && 'ps-dropdown', attributes.class].filter(Boolean).join(' ');
  const extra = Object.entries(attributes).filter(([name]) => name !== 'class').map(([name, value]) => ` ${name}="${value}"`).join('');

  return {
    html: `<div class="${wrapperClasses}"${extra}>${trigger}${dropdownMenu({ items, align }, icons)}</div>`,
    twig: twigCall('ui:Dropdown', { label, items, icon, variant, size, align, direction, disabled, hideLabel, ...attributes }, DROPDOWN_DEFAULTS),
  };
}
