/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// The markup <twig:ui:Nav> and <twig:ui:NavPane> render (nav.html.twig, nav_pane.html.twig) and their Twig calls, for
// the Nav story and the stories that show a nav (PageHead, AddressFormatBuilder). icons maps an item's icon name to its
// SVG file, imported with ?raw from ui/icons.
import uiIcon from './ui-icon';
import { markup, twigCall } from './twig-snippet';

// Nav.php defaults; items are required
export const NAV_DEFAULTS = { id: null, label: null, variant: 'underline', size: 'md', fill: false, justified: false, vertical: false, scroll: false };

// NavPane.php defaults; nav and name are required
export const NAV_PANE_DEFAULTS = { active: false };

// Nav::VARIANTS
export const NAV_VARIANTS = ['pills', 'tabs', 'underline'];

const escape = (text) => String(text).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const attributes = (attr = {}) => Object.entries(attr)
  .filter(([name]) => name !== 'class')
  .map(([name, value]) => (value === true ? ` ${name}` : ` ${name}="${escape(value)}"`))
  .join('');

// <twig:ui:Badge> with the item's badge props; a description: the number for the eyes, words for screen readers
const badgeHtml = ({ label = '', description = null, variant = 'primary', counter = false, pill = false, attr = {} }) => {
  const classes = ['badge', 'ps-badge', `ps-badge--${variant}`, pill && 'ps-badge--pill', counter && 'ps-badge--counter', attr.class].filter(Boolean).join(' ');
  const content = description === null
    ? label
    : `<span aria-hidden="true" data-ps-ref="nav-badge-label">${label}</span><span class="visually-hidden" data-ps-ref="nav-badge-description">${description}</span>`;

  return `<span class="${classes}"${attributes(attr)}>${content}</span>`;
};

/**
 * Why Nav.php refuses these props, or null
 */
export function navRefusal({ items = [], id = null, label = null, fill = false, justified = false, vertical = false, scroll = false }) {
  const tabs = items.some((item) => item.pane);

  if (items.length === 0) {
    return 'A nav needs items.';
  }
  if (tabs && items.some((item) => !item.pane)) {
    return 'A nav holds links (href) or tabs (pane), not both.';
  }
  if (items.filter((item) => item.active).length > 1) {
    return 'One item at most is active.';
  }
  if (items.some((item) => item.active && item.disabled)) {
    return 'The active item cannot be disabled.';
  }
  if (tabs && !id) {
    return 'Tabs need the nav\'s id: their ids and their panes\' are made from it.';
  }
  if (!tabs && (label === null || String(label).trim() === '')) {
    return 'A nav of links needs a label, the name of the navigation.';
  }
  if (fill && justified) {
    return 'A nav is filled or justified, not both.';
  }
  if (scroll && vertical) {
    return 'A vertical nav does not scroll sideways.';
  }

  return null;
}

/**
 * The items as Nav.php resolves them: with tabs, the first one that can be chosen is active when none is
 */
export function resolvedItems(items) {
  if (!items.some((item) => item.pane) || items.some((item) => item.active)) {
    return items;
  }
  const first = items.findIndex((item) => !item.disabled);

  return items.map((item, index) => (index === first ? { ...item, active: true } : item));
}

/**
 * @param {object} props the props and attributes as in Twig
 * @param {object} icons icon name => SVG file
 */
export default function nav({
  items,
  id = null,
  label = null,
  variant = 'underline',
  size = 'md',
  fill = false,
  justified = false,
  vertical = false,
  scroll = false,
  ...rest
}, icons = {}) {
  const tabs = items.some((item) => item.pane);
  // As Nav.php: wrapped folder tabs would join the chosen tab to the row under it, so they scroll
  const scrolls = scroll || (variant === 'tabs' && !vertical);
  const classes = ['ps-nav', variant === 'tabs' && 'ps-nav--tabs', size !== 'md' && `ps-nav--${size}`, fill && 'ps-nav--fill', justified && 'ps-nav--justified', vertical && 'ps-nav--vertical', scrolls && 'ps-nav--scroll ps-scroll-fade ps-scroll-fade--x', rest.class].filter(Boolean).join(' ');
  const root = `${id ? ` id="${id}"` : ''}${scrolls ? ' data-ps-action="scroll-fade"' : ''}${tabs ? '' : ` aria-label="${escape(label)}"`}${attributes(rest)}`;
  const list = ['nav', 'ps-nav__list', `nav-${variant}`, fill && 'nav-fill', justified && 'nav-justified'].filter(Boolean).join(' ');
  const listAttributes = tabs ? ` role="tablist"${label ? ` aria-label="${escape(label)}"` : ''}${vertical ? ' aria-orientation="vertical"' : ''}` : '';

  const entries = resolvedItems(items).map((item) => {
    const attr = item.attr ?? {};
    const linkClasses = ['nav-link', 'ps-nav__link', item.active && 'active', item.disabled && !tabs && 'disabled', attr.class].filter(Boolean).join(' ');
    const inside = `${item.icon ? uiIcon(icons[item.icon]) : ''}${item.label}${item.badge ? badgeHtml(item.badge) : ''}`;

    if (tabs) {
      const pane = `${id}-${item.pane}`;

      return `<li class="nav-item" role="presentation"><button type="button" class="${linkClasses}" id="${pane}-tab" data-bs-toggle="${variant === 'pills' ? 'pill' : 'tab'}" data-bs-target="#${pane}" role="tab" aria-controls="${pane}" aria-selected="${item.active ? 'true' : 'false'}"${item.disabled ? ' disabled' : ''}${attributes(attr)}>${inside}</button></li>`;
    }

    const target = item.disabled ? ' role="link" aria-disabled="true"' : ` href="${escape(item.href)}"`;

    return `<li class="nav-item"><a class="${linkClasses}"${target}${item.active ? ' aria-current="page"' : ''}${attributes(attr)}>${inside}</a></li>`;
  }).join('');

  const tag = tabs ? 'div' : 'nav';

  return {
    html: `<${tag} class="${classes}"${root}><ul class="${list}"${listAttributes}>${entries}</ul></${tag}>`,
    twig: twigCall('ui:Nav', { id, items, label, variant, size, fill, justified, vertical, scroll, ...rest }, NAV_DEFAULTS),
  };
}

/**
 * @param {object} props nav, name, active and attributes as in Twig; content is the pane's content (HTML)
 */
export function navPane({ nav: navId, name, active = false, content = '', ...rest }) {
  const classes = ['tab-pane', active && 'active', rest.class].filter(Boolean).join(' ');

  return {
    html: `<div class="${classes}" id="${navId}-${name}" role="tabpanel" aria-labelledby="${navId}-${name}-tab"${attributes(rest)}>${content}</div>`,
    twig: twigCall('ui:NavPane', { nav: navId, name, active, ...rest }, NAV_PANE_DEFAULTS, content ? [markup(content)] : []),
  };
}
