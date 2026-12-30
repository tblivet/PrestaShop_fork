/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// The markup <twig:ui:MultistoreHeader> will render (multistore_header.html.twig) and its Twig call, for its story, the
// page playground and the side menu reminder. Design: the multistore design record (DECISIONS.md), the band joined
// above the page head, the switcher in an offcanvas on the end side.
import add from '../../icons/material-symbols/add-link.svg?raw';
import apps from '../../icons/material-symbols/apps.svg?raw';
import close from '../../icons/material-symbols/close.svg?raw';
import lock from '../../icons/material-symbols/lock.svg?raw';
import openInNew from '../../icons/material-symbols/open-in-new.svg?raw';
import palette from '../../icons/material-symbols/palette.svg?raw';
import searchOff from '../../icons/material-symbols/search-off.svg?raw';
import stacks from '../../icons/material-symbols/stacks.svg?raw';
import storefront from '../../icons/material-symbols/storefront.svg?raw';
import swapHoriz from '../../icons/material-symbols/swap-horiz.svg?raw';
import uiIcon from './ui-icon';
import emptyState from './empty-state';
import { twigCall } from './twig-snippet';

// MultistoreHeader.php defaults; context is required
export const MULTISTORE_HEADER_DEFAULTS = {
  name: '',
  color: null,
  colorUrl: null,
  viewUrl: null,
  lock: null,
  allShopsUrl: null,
  allShopsCurrent: false,
  groups: [],
  sideMenu: false,
  keptContext: null,
  sharedExceptMarked: false,
  sticky: false,
};

export const MULTISTORE_CONTEXTS = ['all', 'group', 'shop'];
export const MULTISTORE_LOCKS = ['page', 'all_shops', 'access'];

const ID = 'ps-multistore-switcher';
const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

const escape = (text) => String(text).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const validColor = (color) => (color && HEX.test(color) ? color : null);
const colorStyle = (color) => (validColor(color) ? ` style="--ps-multistore-color: ${validColor(color)}"` : '');

const ICON = { all: apps, group: stacks, shop: storefront };
const KIND = { all: 'All shops', group: 'Shop group', shop: 'Shop' };
const SCOPE = {
  all: 'Changes apply to all shops.',
  group: 'Changes apply to all shops in this group.',
  shop: 'Changes apply to this shop only.',
};

// sharedExceptMarked: what every shop shares, but for the settings marked for this shop or group (a country)
const SHARED_EXCEPT_MARKED = {
  group: 'Changes apply to all shops, except settings marked for this group.',
  shop: 'Changes apply to all shops, except settings marked for this shop.',
};
const LOCK = {
  page: 'Changes apply to all shops.',
  all_shops: 'This page always applies to all shops.',
  access: { group: 'You can only work in this group.', shop: 'You can only work in this shop.' },
};

const CURRENT = '<span class="badge ps-badge ps-badge--oceanblue">Current</span>';

// A shop's or group's icon in its colour, in place of the words "Shop" and "Shop group" (rowIcon in the template)
const rowIcon = (svg, color) => uiIcon(svg, {
  class: `ps-multistore-header__row-icon${validColor(color) ? ' ps-multistore-header__row-icon--color' : ''}`,
  ...(validColor(color) ? { style: `--ps-multistore-color: ${validColor(color)}` } : {}),
});

// The context in the band and in the side menu (contextLine in the template): one source, so the two never differ
const contextLine = ({ context, name = '', color = null }) => uiIcon(ICON[context], {
  size: 'lg',
  label: context === 'all' ? null : KIND[context],
  class: `ps-multistore-header__icon${context !== 'all' && validColor(color) ? ' ps-multistore-header__icon--color' : ''}`,
}) + (context === 'all'
  ? `<span class="ps-multistore-header__kind">${KIND.all}</span>`
  : `<span class="ps-multistore-header__name">${escape(name)}</span>`);

// The current row is not a link (it would reload the same context): its badge says it
const currentAttrs = (current, block) => (current ? [` ${block}--current`, ' data-ps-target="multistore-current"'] : ['', '']);

const shopRow = (shop) => {
  const [modifier, target] = currentAttrs(shop.current, 'ps-multistore-header__entry');
  const label = shop.url && !shop.current
    ? `<a class="ps-multistore-header__link" href="${shop.url}" data-ps-action="multistore-switch">${escape(shop.name)}</a>`
    : `<span class="ps-multistore-header__label${shop.current ? ' ps-multistore-header__label--current' : ''}">${escape(shop.name)}</span>`;
  const badges = (shop.active === false ? '<span class="badge ps-badge ps-badge--secondary">Inactive</span>' : '')
    + (shop.url ? '' : '<span class="badge ps-badge ps-badge--warning">No URL</span>');
  const view = shop.viewUrl
    ? `<a class="ps-multistore-header__view" href="${shop.viewUrl}" target="_blank" rel="noopener noreferrer" aria-label="View ${escape(shop.name)} (opens in a new tab)">View</a>`
    : '';
  const setup = shop.setupUrl
    ? `<a class="icon-link ps-multistore-header__view" href="${shop.setupUrl}" aria-label="Configure the URL of ${escape(shop.name)}">${uiIcon(add, { size: 'lg' })}Configure URL</a>`
    : '';

  return `<li class="ps-multistore-header__entry${modifier}" data-ps-ref="multistore-entry" data-ps-data-name="${escape(shop.name.toLowerCase())}"${target}>`
    + `${rowIcon(storefront, shop.color)}${label}${shop.current ? CURRENT : ''}${badges}${view}${setup}</li>`;
};

const groupBlock = (group, index) => {
  const [modifier, target] = currentAttrs(group.current, 'ps-multistore-header__group-title');
  const title = group.url && !group.current
    ? `<a class="ps-multistore-header__link" href="${group.url}" aria-label="${escape(group.name)}, shop group" data-ps-action="multistore-switch">${escape(group.name)}</a>`
    : `<span class="ps-multistore-header__label${group.current ? ' ps-multistore-header__label--current' : ''}">${escape(group.name)}</span>`;

  return `<li class="ps-multistore-header__group" data-ps-ref="multistore-group" data-ps-data-name="${escape(group.name.toLowerCase())}">`
    + `<h3 class="ps-multistore-header__group-title${modifier}" id="${ID}-g${index + 1}"${target}>${rowIcon(stacks, group.color)}${title}${group.current ? CURRENT : ''}</h3>`
    + `<ul class="ps-multistore-header__shops" aria-labelledby="${ID}-g${index + 1}">${group.shops.map(shopRow).join('')}</ul></li>`;
};

const panel = ({ allShopsUrl, allShopsCurrent, groups }) => {
  const total = groups.reduce((n, group) => n + 1 + group.shops.length, 0);
  const [modifier, target] = currentAttrs(allShopsCurrent, 'ps-multistore-header__entry');
  const allIcon = uiIcon(apps, { class: 'ps-multistore-header__row-icon' });
  const all = allShopsUrl
    ? `<li class="ps-multistore-header__entry${modifier}" data-ps-ref="multistore-entry" data-ps-data-name="all shops"${target}>`
      + (allShopsCurrent
        ? `<span class="ps-multistore-header__label ps-multistore-header__label--current">${allIcon}All shops</span>${CURRENT}`
        : `<a class="ps-multistore-header__link" href="${allShopsUrl}" data-ps-action="multistore-switch">${allIcon}All shops</a>`)
      + '</li>'
    : '';

  return `<div class="offcanvas offcanvas-end ps-multistore-header__panel" id="${ID}" tabindex="-1" aria-labelledby="${ID}-title" aria-describedby="${ID}-intro" data-ps-ref="multistore-switcher">`
    + `<div class="offcanvas-header ps-multistore-header__panel-header"><h2 class="offcanvas-title ps-multistore-header__panel-title" id="${ID}-title">Change shop context</h2>`
    + '<button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="Close"></button></div>'
    + '<div class="ps-multistore-header__filter" role="search">'
    + `<p class="ps-multistore-header__intro" id="${ID}-intro">The page reloads for the shop or group you choose.</p>`
    + `<label class="form-label" for="${ID}-filter">Filter by shop or group name</label>`
    + `<input type="search" class="form-control" id="${ID}-filter" autocomplete="off" aria-describedby="${ID}-count" data-ps-action="multistore-filter">`
    + `<p class="ps-multistore-header__count" id="${ID}-count" data-ps-target="multistore-count" data-ps-data-count="%shown% of %total% shown" data-ps-data-total="%total% shops and groups" data-ps-data-empty="No shop or group matches your search.">${total} shops and groups</p></div>`
    + `<nav class="offcanvas-body ps-multistore-header__body" aria-labelledby="${ID}-title" data-ps-target="multistore-list">`
    + `<ul class="ps-multistore-header__list">${all}${groups.map(groupBlock).join('')}</ul>`
    + `<div class="ps-multistore-header__empty" data-ps-ref="multistore-empty" hidden>${emptyState({
      title: 'No shop or group matches your search.',
      icon: 'search_off',
      size: 'sm',
      headingLevel: 3,
      actions: [{ html: `<button class="btn btn-secondary btn-sm ps-button" type="button" data-ps-data-busy-label="Loading..." data-ps-action="multistore-filter-clear">${uiIcon(close, { size: 'lg' })}<span class="ps-button__label">Clear search</span></button>` }],
    }, { search_off: searchOff }).html}</div>`
    + '</nav></div>';
};

export default function multistoreHeader(props) {
  const p = { ...MULTISTORE_HEADER_DEFAULTS, ...props };
  const { context, name, color, colorUrl, lock: locked } = p;
  const modifiers = [`ps-multistore-header--${context}`, locked && 'ps-multistore-header--locked', p.sticky && 'ps-multistore-header--sticky'].filter(Boolean).join(' ');
  const setColor = colorUrl && !validColor(color) && context !== 'all'
    ? `<a class="icon-link ps-multistore-header__set-color" href="${colorUrl}" aria-label="Set a color for ${escape(name)}">${uiIcon(palette, { size: 'lg' })}Set a color</a>`
    : '';
  // Change and the switcher: not where another context would change nothing, or when there is none
  const switchable = !['all_shops', 'access'].includes(locked);
  const change = !switchable
    ? ''
    : `<button class="btn btn-secondary btn-sm ps-button" type="button" data-ps-data-busy-label="Loading..." aria-label="Change shop context" data-bs-toggle="offcanvas" data-bs-target="#${ID}" aria-controls="${ID}" aria-haspopup="dialog" aria-describedby="ps-multistore-header-scope">`
      + `${uiIcon(swapHoriz, { size: 'lg' })}<span class="ps-button__label">Change</span></button>`;
  const lockText = {
    page: LOCK.page,
    all_shops: `${LOCK.all_shops}${p.keptContext ? ` The other pages stay on ${escape(p.keptContext)}.` : ''}`,
    access: LOCK.access[context] ?? LOCK.access.shop,
  }[locked];
  const scope = lockText
    ? `<p class="ps-multistore-header__lock"${switchable ? ' id="ps-multistore-header-scope"' : ''}>${uiIcon(lock, { size: 'lg', class: 'ps-multistore-header__lock-icon' })}<span class="ps-multistore-header__lock-text">${lockText}</span></p>`
    : `<p class="ps-multistore-header__scope" id="ps-multistore-header-scope">${p.sharedExceptMarked && context !== 'all' ? SHARED_EXCEPT_MARKED[context] : SCOPE[context]}</p>`;
  const actions = change ? `<div class="ps-multistore-header__actions">${change}</div>` : '';

  const html = `<section class="ps-multistore-header ${modifiers}" aria-label="Shop context"${colorStyle(context === 'all' ? null : color)} data-ps-ref="multistore-header"${p.sticky ? ' data-ps-action="sticky-state" data-ps-data-sticky="top"' : ''}>`
    + '<div class="ps-multistore-header__summary">'
    + `<p class="ps-multistore-header__context">${contextLine(p)}</p>`
    + `${scope}${setColor}</div>${actions}</section>`
    + (switchable ? panel(p) : '');

  const twigProps = { context, ...Object.fromEntries(Object.entries(p).filter(([key]) => key !== 'context')) };

  return { html, twig: twigCall('ui:MultistoreHeader', twigProps, MULTISTORE_HEADER_DEFAULTS) };
}

// The side menu's footer in place of View my shop (from lg up, where the menu stays on screen): in a shop context one
// link, the shop's icon and name, which opens it; otherwise the band's context line, then View my shop
export const sideMenuContext = ({ context, name = '', color = null, viewUrl = null }) => {
  const style = colorStyle(context === 'all' ? null : color);
  const external = uiIcon(openInNew, { size: 'sm', class: 'ps-side-menu__external' });
  if (context === 'shop' && viewUrl) {
    return `<a class="ps-side-menu__link" href="${viewUrl}" target="_blank" rel="noopener noreferrer" aria-label="View ${escape(name)} (opens in a new tab)"${style}>`
      + uiIcon(storefront, { size: 'lg', class: `ps-side-menu__icon${validColor(color) ? ' ps-multistore-header__icon--color' : ''}` })
      + `<span class="ps-side-menu__label ps-multistore-header__name">${escape(name)}</span>${external}</a>`;
  }

  return `<p class="ps-side-menu__context"${style}>${contextLine({ context, name, color })}</p>`
    + (viewUrl
      ? `<a class="ps-side-menu__link" href="${viewUrl}" target="_blank" rel="noopener noreferrer" aria-label="View my shop (opens in a new tab)">`
        + `${uiIcon(storefront, { size: 'lg', class: 'ps-side-menu__icon' })}<span class="ps-side-menu__label">View my shop</span>${external}</a>`
      : '');
};

export const sideMenuContextNode = (props) => ({
  html: sideMenuContext(props),
  twig: twigCall('ui:MultistoreHeader', { context: props.context, name: props.name, color: props.color, viewUrl: props.viewUrl, sideMenu: true }, MULTISTORE_HEADER_DEFAULTS),
});

// The seeded shops (php ui/.ai/bin/seed.php up multistore --count=3): PrestaShop and two in Default, one in its own group
export const SEED_GROUPS = ({ current = 'all' } = {}) => [
  {
    name: 'Default',
    color: null,
    url: '?setShopContext=g-1',
    current: current === 'g-1',
    shops: [
      { name: 'PrestaShop', color: null, url: '?setShopContext=s-1', current: current === 's-1', viewUrl: 'http://localhost:8001/' },
      { name: 'UI seed shop 1', color: '#7a5af8', url: '?setShopContext=s-17', current: current === 's-17', viewUrl: 'http://localhost:8001/ui-seed-1/' },
      { name: 'UI seed shop 2', color: '#f79009', url: '?setShopContext=s-18', current: current === 's-18', viewUrl: 'http://localhost:8001/ui-seed-2/' },
    ],
  },
  {
    name: 'UI seed group',
    color: '#344054',
    url: '?setShopContext=g-2',
    current: current === 'g-2',
    shops: [
      { name: 'UI seed shop 3', color: '#12b76a', url: '?setShopContext=s-19', current: current === 's-19', viewUrl: 'http://localhost:8001/ui-seed-3/' },
    ],
  },
];
