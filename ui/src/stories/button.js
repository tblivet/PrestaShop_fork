/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// The markup <twig:ui:Button> renders (button.html.twig) and its Twig call, for its story and the page examples
import add from '../../icons/material-symbols/add.svg?raw';
import arrowForward from '../../icons/material-symbols/arrow-forward.svg?raw';
import close from '../../icons/material-symbols/close.svg?raw';
import deleteIcon from '../../icons/material-symbols/delete.svg?raw';
import download from '../../icons/material-symbols/download.svg?raw';
import { markup, twigCall } from './twig-snippet';
import uiIcon from './ui-icon';

// Some <twig:ui:Icon> names a button can show; any icon works (Content/Icons)
export const BUTTON_ICONS = { add, arrow_forward: arrowForward, close, delete: deleteIcon, download };

// Button.php defaults
export const BUTTON_DEFAULTS = { variant: 'primary', size: 'md', href: null, type: 'button', icon: null, iconPosition: 'start', loading: false, busyLabel: null, disabled: false, truncate: false };

export const BUTTON_VARIANTS = ['primary', 'secondary', 'outline-primary', 'outline-secondary', 'destructive', 'outline-destructive', 'link'];
export const BUTTON_SIZES = ['sm', 'md', 'lg'];

// What screen readers hear while the button is busy, without busyLabel ('Loading...'|trans({}, 'Admin.Global'))
const BUSY_LABEL = 'Loading...';

// The markup of button.html.twig for the given props and the Twig call that renders it; the label is the content block,
// other attributes (id, class, data-ps-*…) go on the button like in Twig
export default function button({ label, variant = 'primary', size = 'md', href = null, type = 'button', icon = null, iconPosition = 'start', loading = false, busyLabel = null, disabled = false, truncate = false, ...attributes }) {
  const busyText = busyLabel || BUSY_LABEL;
  const iconSvg = BUTTON_ICONS[icon] ?? null;
  const classes = ['btn', `btn-${variant}`];
  if (size !== 'md') classes.push(`btn-${size}`);
  classes.push('ps-button');
  if (truncate) classes.push('ps-button--truncate');
  let attrs;

  if (href === null) {
    attrs = { type, 'data-ps-data-busy-label': busyText, ...(disabled ? { disabled: '' } : {}), ...(loading ? { 'data-ps-state': 'loading', 'aria-disabled': 'true' } : {}) };
  } else if (disabled) {
    classes.push('disabled');
    attrs = { role: 'link', 'aria-disabled': 'true' };
  } else {
    attrs = { href };
  }

  if (attributes.class) classes.push(attributes.class);
  const all = { ...attrs, ...Object.fromEntries(Object.entries(attributes).filter(([name]) => name !== 'class')) };
  const html = Object.entries(all).map(([name, value]) => (value === '' ? ` ${name}` : ` ${name}="${value}"`)).join('');
  const tag = href === null ? 'button' : 'a';
  const iconHtml = iconSvg ? uiIcon(iconSvg, { size: 'lg' }) : '';
  const spinner = loading ? '<span class="spinner-border spinner-border-sm" aria-hidden="true" data-ps-ref="submit-spinner"></span>' : '';
  const status = loading ? `<span class="visually-hidden" data-ps-ref="busy-text">${busyText}</span>` : '';
  // Beside an icon, or when it may be cut, the label is its own box (button.html.twig)
  const text = (iconSvg || truncate) && label ? `<span class="ps-button__label">${label}</span>` : label;

  return {
    html: `<${tag} class="${classes.join(' ')}"${html}>${spinner}${iconPosition === 'start' ? iconHtml : ''}${text}${iconPosition === 'end' ? iconHtml : ''}${status}</${tag}>`,
    twig: twigCall('ui:Button', {
      variant, size, href: href ?? undefined, type: href === null ? type : undefined, icon: iconSvg ? icon : undefined, iconPosition: iconSvg ? iconPosition : undefined, loading, busyLabel: busyLabel || undefined, disabled, truncate, ...attributes,
    }, BUTTON_DEFAULTS, [markup(label)]),
  };
}
