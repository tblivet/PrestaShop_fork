/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// The markup <twig:ui:MultistoreHeader> will render (multistore_header.html.twig) and its Twig call, for its story, the
// page playground and the side menu reminder. Design: the multistore design record (DECISIONS.md), the band joined
// above the page head, the switcher in an offcanvas on the end side.
import add from '../../icons/material-symbols/add-link.svg?raw';
import apps from '../../icons/material-symbols/apps.svg?raw';
import check from '../../icons/material-symbols/check.svg?raw';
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
};

export const MULTISTORE_CONTEXTS = ['all', 'group', 'shop'];
export const MULTISTORE_LOCKS = ['page', 'access'];

const ID = 'ps-multistore-switcher';
const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

const escape = (text) => String(text).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const validColor = (color) => (color && HEX.test(color) ? color : null);
const colorStyle = (color) => (validColor(color) ? ` style="--ps-multistore-color: ${validColor(color)}"` : '');

const KIND = { all: 'All shops', group: 'Shop group', shop: 'Shop' };
const ICON = { all: apps, group: stacks, shop: storefront };
const SCOPE = {
  all: 'Changes apply to all shops.',
  group: 'Changes apply to every shop in this group.',
  shop: 'Changes apply to this shop only.',
};
const LOCK = {
  page: 'This page applies to all shops: its settings are the same in every shop.',
  access: { group: 'You can only work in this group.', shop: 'You can only work in this shop.' },
};

const swatch = (color, extra = '') => `<span class="ps-multistore-header__swatch${validColor(color) ? '' : ' ps-multistore-header__swatch--none'}${extra}"${colorStyle(color)} aria-hidden="true"></span>`;

// What the band and the side menu reminder both say: one source, so the two never differ
export const contextLabel = ({ context, name = '' }) => (context === 'all'
  ? `<span class="ps-multistore-header__kind">${KIND.all}</span>`
  : `<span class="ps-multistore-header__kind">${KIND[context]}</span> <span class="ps-multistore-header__name">${escape(name)}</span>`);

const shopRow = (shop) => {
  const current = shop.current ? ' aria-current="true"' : '';
  const label = shop.url
    ? `<a class="ps-multistore-header__link" href="${shop.url}"${current} data-ps-action="multistore-switch">${escape(shop.name)}</a>`
    : `<span class="ps-multistore-header__label">${escape(shop.name)}</span>`;
  const badges = (shop.active === false ? '<span class="badge ps-badge ps-badge--secondary">Inactive</span>' : '')
    + (shop.url ? '' : '<span class="badge ps-badge ps-badge--warning">No URL</span>');
  const view = shop.viewUrl
    ? `<a class="ps-multistore-header__view" href="${shop.viewUrl}" target="_blank" rel="noopener noreferrer" aria-label="View ${escape(shop.name)} (opens in a new tab)">View</a>`
    : '';
  const setup = shop.setupUrl
    ? `<a class="icon-link ps-multistore-header__view" href="${shop.setupUrl}" aria-label="Configure the URL of ${escape(shop.name)}">${uiIcon(add, { size: 'lg' })}Configure URL</a>`
    : '';

  return `<li class="ps-multistore-header__entry" data-ps-ref="multistore-entry" data-ps-data-name="${escape(shop.name.toLowerCase())}">`
    + `${swatch(shop.color)}${label}${shop.current ? uiIcon(check, { class: 'ps-multistore-header__current' }) : ''}${badges}${view}${setup}</li>`;
};

const groupBlock = (group, index) => {
  const current = group.current ? ' aria-current="true"' : '';
  const title = group.url
    ? `<a class="ps-multistore-header__link" href="${group.url}" aria-label="${escape(group.name)}, shop group"${current} data-ps-action="multistore-switch">${escape(group.name)}</a>`
    : `<span class="ps-multistore-header__label">${escape(group.name)}</span>`;

  return `<li class="ps-multistore-header__group" data-ps-ref="multistore-group" data-ps-data-name="${escape(group.name.toLowerCase())}">`
    + `<h3 class="ps-multistore-header__group-title" id="${ID}-g${index + 1}">${swatch(group.color)}${uiIcon(stacks, { class: 'ps-multistore-header__row-icon' })}${title}${group.current ? uiIcon(check, { class: 'ps-multistore-header__current' }) : ''}</h3>`
    + `<ul class="ps-multistore-header__shops" aria-labelledby="${ID}-g${index + 1}">${group.shops.map(shopRow).join('')}</ul></li>`;
};

const panel = ({ allShopsUrl, allShopsCurrent, groups }) => {
  const total = (allShopsUrl ? 1 : 0) + groups.reduce((n, group) => n + (group.url ? 1 : 0) + group.shops.filter((shop) => shop.url).length, 0);
  const all = allShopsUrl
    ? `<li class="ps-multistore-header__entry" data-ps-ref="multistore-entry" data-ps-data-name="all shops">`
      + `<a class="ps-multistore-header__link" href="${allShopsUrl}"${allShopsCurrent ? ' aria-current="true"' : ''} data-ps-action="multistore-switch">${uiIcon(apps, { class: 'ps-multistore-header__row-icon' })}All shops</a>`
      + `${allShopsCurrent ? uiIcon(check, { class: 'ps-multistore-header__current' }) : ''}</li>`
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
      actions: [{ html: '<button class="btn btn-secondary btn-sm ps-button" type="button" data-ps-data-busy-label="Loading..." data-ps-action="multistore-filter-clear">Clear search</button>' }],
    }, { search_off: searchOff }).html}</div>`
    + '</nav></div>';
};

export default function multistoreHeader(props) {
  const p = { ...MULTISTORE_HEADER_DEFAULTS, ...props };
  const { context, name, color, colorUrl, viewUrl, lock: locked } = p;
  const modifiers = [`ps-multistore-header--${context}`, locked && 'ps-multistore-header--locked'].filter(Boolean).join(' ');
  const setColor = colorUrl && !validColor(color) && context !== 'all'
    ? `<a class="icon-link ps-multistore-header__set-color" href="${colorUrl}" aria-label="Set a color for ${escape(name)}">${uiIcon(palette, { size: 'lg' })}Set a color</a>`
    : '';
  const view = viewUrl
    ? `<a class="icon-link icon-link-hover ps-multistore-header__view-shop" href="${viewUrl}" target="_blank" rel="noopener noreferrer" aria-label="View my shop (opens in a new tab)">View my shop${uiIcon(openInNew, { size: 'lg' })}</a>`
    : '';
  const change = locked
    ? ''
    : `<button class="btn btn-secondary btn-sm ps-button" type="button" data-ps-data-busy-label="Loading..." aria-label="Change shop context" data-bs-toggle="offcanvas" data-bs-target="#${ID}" aria-controls="${ID}" aria-haspopup="dialog" aria-describedby="ps-multistore-header-scope">`
      + `${uiIcon(swapHoriz, { size: 'lg' })}<span class="ps-button__label">Change</span></button>`;
  const lockText = locked === 'page' ? LOCK.page : (locked === 'access' ? LOCK.access[context] ?? LOCK.access.shop : null);
  const scope = lockText
    ? `<p class="ps-multistore-header__lock">${uiIcon(lock, { class: 'ps-multistore-header__lock-icon' })}${lockText}</p>`
    : `<p class="ps-multistore-header__scope" id="ps-multistore-header-scope">${SCOPE[context]}</p>`;
  const actions = view || change ? `<div class="ps-multistore-header__actions">${view}${change}</div>` : '';

  const html = `<section class="ps-multistore-header ${modifiers}" aria-label="Shop context"${colorStyle(context === 'all' ? null : color)} data-ps-ref="multistore-header">`
    + '<div class="ps-multistore-header__summary">'
    + `<p class="ps-multistore-header__context">${context === 'all' ? '' : swatch(color)}${uiIcon(ICON[context], { class: 'ps-multistore-header__icon' })}${contextLabel(p)}</p>`
    + `${scope}${setColor}</div>${actions}</section>`
    + (locked ? '' : panel(p));

  const twigProps = { context, ...Object.fromEntries(Object.entries(p).filter(([key]) => key !== 'context')) };

  return { html, twig: twigCall('ui:MultistoreHeader', twigProps, MULTISTORE_HEADER_DEFAULTS) };
}

// The side menu's reminder (from lg up, where the menu stays on screen): a plain line, the band's words, above View my
// shop, which opens the context's shop; the band's Change switches
export const sideMenuContext = ({ context, name = '', color = null }) => `<p class="ps-side-menu__context">${context === 'all' ? '' : swatch(color)}`
  + `<span class="ps-side-menu__context-text">${contextLabel({ context, name })}</span></p>`;

export const sideMenuContextNode = (props) => ({
  html: sideMenuContext(props),
  twig: twigCall('ui:MultistoreHeader', { context: props.context, name: props.name, color: props.color, sideMenu: true }, MULTISTORE_HEADER_DEFAULTS),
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
