/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// The markup <twig:ui:IconButton> renders (icon_button.html.twig) and its Twig call, for its story and the page examples
import add from '../../icons/material-symbols/add.svg?raw';
import collapseAll from '../../icons/material-symbols/collapse-all.svg?raw';
import deleteIcon from '../../icons/material-symbols/delete.svg?raw';
import edit from '../../icons/material-symbols/edit.svg?raw';
import expandAll from '../../icons/material-symbols/expand-all.svg?raw';
import moreVert from '../../icons/material-symbols/more-vert.svg?raw';
import refresh from '../../icons/material-symbols/refresh.svg?raw';
import github from '../../icons/brand/github.svg?raw';
import facebook from '../../icons/brand/facebook.svg?raw';
import twitterX from '../../icons/brand/twitter-x.svg?raw';
import { twigCall } from './twig-snippet';
import uiIcon from './ui-icon';

// Some <twig:ui:Icon> names an icon button can show; any icon works (Content/Icons)
export const ICON_BUTTON_ICONS = { add, collapse_all: collapseAll, delete: deleteIcon, edit, expand_all: expandAll, more_vert: moreVert, refresh, 'brand:facebook': facebook, 'brand:github': github, 'brand:twitter-x': twitterX };

// IconButton.php defaults; icon and label are required
export const ICON_BUTTON_DEFAULTS = { tooltip: false, tooltipPlacement: 'top', variant: 'primary', size: 'md', href: null, type: 'button', loading: false, busyLabel: null, disabled: false };

export const ICON_BUTTON_VARIANTS = ['primary', 'secondary', 'outline-primary', 'outline-secondary', 'destructive', 'outline-destructive', 'link'];
export const ICON_BUTTON_SIZES = ['sm', 'md', 'lg'];

// The markup of icon_button.html.twig (a <twig:ui:Button> holding only the icon) and the Twig call that renders it;
// other attributes (id, class, data-ps-*…) go on the button like in Twig
const BS_PLACEMENTS = { start: 'left', end: 'right' };

export default function iconButton({ icon, label, tooltip = false, tooltipPlacement = 'top', variant = 'primary', size = 'md', href = null, type = 'button', loading = false, busyLabel = null, disabled = false, ...attributes }) {
  const busyText = busyLabel || 'Loading...';
  const classes = ['btn', `btn-${variant}`, ...(size !== 'md' ? [`btn-${size}`] : []), 'ps-button', 'ps-icon-button', ...(attributes.class ? [attributes.class] : [])];
  let attrs;

  if (href === null) {
    attrs = { type, 'data-ps-data-busy-label': busyText, ...(disabled ? { disabled: '' } : {}), ...(loading ? { 'data-ps-state': 'loading', 'aria-disabled': 'true' } : {}) };
  } else if (disabled) {
    classes.push('disabled');
    attrs = { role: 'link', 'aria-disabled': 'true' };
  } else {
    attrs = { href };
  }

  const all = {
    ...attrs,
    'aria-label': label,
    ...(tooltip ? { 'data-bs-toggle': 'tooltip', 'data-bs-title': label } : {}),
    ...(tooltip && tooltipPlacement !== 'top' ? { 'data-bs-placement': BS_PLACEMENTS[tooltipPlacement] ?? tooltipPlacement } : {}),
    ...Object.fromEntries(Object.entries(attributes).filter(([name]) => name !== 'class')),
  };
  const html = Object.entries(all).map(([name, value]) => (value === '' ? ` ${name}` : ` ${name}="${value}"`)).join('');
  const tag = href === null ? 'button' : 'a';
  const spinner = loading ? '<span class="spinner-border spinner-border-sm" aria-hidden="true" data-ps-ref="submit-spinner"></span>' : '';
  // Rendered by <twig:ui:Button>: a status for screen readers while busy
  const status = loading ? `<span class="visually-hidden" data-ps-ref="busy-text">${busyText}</span>` : '';

  return {
    html: `<${tag} class="${classes.join(' ')}"${html}>${spinner}${uiIcon(ICON_BUTTON_ICONS[icon], { size: 'lg' })}${status}</${tag}>`,
    twig: twigCall('ui:IconButton', {
      icon, label, tooltip, tooltipPlacement: tooltip ? tooltipPlacement : undefined, variant, size, href: href ?? undefined, type: href === null ? type : undefined, loading, busyLabel: busyLabel || undefined, disabled, ...attributes,
    }, ICON_BUTTON_DEFAULTS),
  };
}
