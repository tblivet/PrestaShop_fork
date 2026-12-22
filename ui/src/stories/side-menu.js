/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// The markup <twig:ui:SideMenu> renders (side_menu.html.twig) and its Twig call, for the SideMenu story and the page
// shell of the playground and page examples (playground/layout/bo-layout.js).
import campaign from '../../icons/material-symbols/campaign.svg?raw';
import extension from '../../icons/material-symbols/extension.svg?raw';
import group from '../../icons/material-symbols/group.svg?raw';
import home from '../../icons/material-symbols/home.svg?raw';
import keyboardArrowDown from '../../icons/material-symbols/keyboard-arrow-down.svg?raw';
import localShipping from '../../icons/material-symbols/local-shipping.svg?raw';
import monitoring from '../../icons/material-symbols/monitoring.svg?raw';
import palette from '../../icons/material-symbols/palette.svg?raw';
import payments from '../../icons/material-symbols/payments.svg?raw';
import publicIcon from '../../icons/material-symbols/public.svg?raw';
import settings from '../../icons/material-symbols/settings.svg?raw';
import shoppingBasket from '../../icons/material-symbols/shopping-basket.svg?raw';
import store from '../../icons/material-symbols/store.svg?raw';
import supportAgent from '../../icons/material-symbols/support-agent.svg?raw';
import tune from '../../icons/material-symbols/tune.svg?raw';
import openInNew from '../../icons/material-symbols/open-in-new.svg?raw';
import pMonogram from '../../icons/brand/p-monogram.svg?raw';
import storefront from '../../icons/material-symbols/storefront.svg?raw';
import uiIcon from './ui-icon';
import { twigCall } from './twig-snippet';

const ICONS = {
  campaign, extension, group, home, local_shipping: localShipping, monitoring, palette, payments, public: publicIcon, settings, shopping_basket: shoppingBasket, store, support_agent: supportAgent, tune,
};

// SideMenu.php defaults; sections is required
export const SIDE_MENU_DEFAULTS = { label: null, shopUrl: null, version: null };

// A shortened back office menu: a section without a title (Dashboard), then titled sections
export const SECTIONS = [
  { items: [{ label: 'Dashboard', href: '#dashboard', icon: 'home' }] },
  {
    title: 'Sell',
    items: [
      {
        label: 'Orders',
        icon: 'shopping_basket',
        children: [
          { label: 'Orders', href: '#orders' },
          { label: 'Invoices', href: '#invoices' },
          { label: 'Credit slips', href: '#credit-slips' },
        ],
      },
      { label: 'Catalog', href: '#catalog', icon: 'store' },
      { label: 'Customers', href: '#customers', icon: 'group' },
    ],
  },
  {
    title: 'Improve',
    items: [
      { label: 'Modules', href: '#modules', icon: 'extension' },
      { label: 'Design', href: '#design', icon: 'palette' },
      { label: 'Marketing', href: '#marketing', icon: 'campaign' },
    ],
  },
  {
    title: 'Configure',
    items: [
      { label: 'Shop parameters', href: '#shop-parameters', icon: 'settings' },
      { label: 'Advanced parameters', href: '#advanced-parameters', icon: 'tune' },
    ],
  },
];

// The sections with one page marked current, as a page passes them
export const withCurrent = (sections, current) => sections.map((section) => ({
  ...section,
  items: section.items.map((item) => (item.children
    ? { ...item, children: item.children.map((child) => (child.label === current && child.href ? { ...child, current: true } : child)) }
    : (item.label === current ? { ...item, current: true } : item))),
}));

const iconOf = (name) => ICONS[name] ?? extension;
const currentAttr = (current) => (current ? ' aria-current="page"' : '');
const badge = (tag) => (tag
  ? `<span class="ps-side-menu__badge">${tag.logo ? uiIcon(pMonogram, { class: 'ps-side-menu__badge-logo' }) : ''}<span class="ps-side-menu__badge-label">${tag.label}</span></span>`
  : '');

const item = (entry, id) => {
  const icon = uiIcon(iconOf(entry.icon), { size: 'lg', class: 'ps-side-menu__icon' });
  const label = `<span class="ps-side-menu__label">${entry.label}</span>`;

  if (!entry.children) {
    return `<li class="ps-side-menu__item"><a class="ps-side-menu__link" href="${entry.href}"${currentAttr(entry.current)}>${icon}${label}${badge(entry.badge)}</a></li>`;
  }

  const open = entry.children.some((child) => child.current);
  const children = entry.children
    .map((child) => `<li><a class="ps-side-menu__sublink" href="${child.href}"${currentAttr(child.current)}><span class="ps-side-menu__label">${child.label}</span>${badge(child.badge)}</a></li>`)
    .join('');

  return `<li class="ps-side-menu__item">`
    + `<button type="button" class="ps-side-menu__link ps-side-menu__link--parent" data-bs-toggle="collapse" data-bs-target="#${id}" aria-controls="${id}" aria-expanded="${open}">`
    + `${icon}${label}${uiIcon(keyboardArrowDown, { size: 'lg', class: 'ps-side-menu__chevron' })}</button>`
    + `<div class="collapse${open ? ' show' : ''}" id="${id}"><ul class="ps-side-menu__submenu">${children}</ul></div>`
    + '</li>';
};

// The pinned footer: View my shop (or what the shop block puts in its place), then the version
const footer = (shopUrl, version, shopBlock) => {
  if (!shopUrl && !version) {
    return '';
  }
  const shop = shopBlock ?? (shopUrl
    ? `<a class="ps-side-menu__link" href="${shopUrl}" target="_blank" rel="noopener noreferrer" aria-label="View my shop (opens in a new tab)">${uiIcon(storefront, { size: 'lg', class: 'ps-side-menu__icon' })}`
      + `<span class="ps-side-menu__label">View my shop</span>${uiIcon(openInNew, { size: 'sm', class: 'ps-side-menu__external' })}</a>`
    : '');
  const versionHtml = version ? `<p class="ps-side-menu__version">PrestaShop <span class="badge ps-badge ps-badge--oceanblue">${version}</span></p>` : '';

  return `<div class="ps-side-menu__footer">${shop}${versionHtml}</div>`;
};

// The markup of side_menu.html.twig and the Twig call that renders it; other attributes (id, class…) go on the <nav>.
// shop: the markup of its shop block, as the page shell puts the multistore context there (nav_bar.html.twig)
export default function sideMenu({ sections, label = null, shopUrl = null, version = null, shop = null, ...attributes }) {
  const id = attributes.id ?? 'ps-side-menu';
  const extra = Object.entries(attributes)
    .filter(([name]) => name !== 'id' && name !== 'class')
    .map(([name, value]) => ` ${name}="${value}"`)
    .join('');
  const body = sections.map((section, sectionIndex) => '<div class="ps-side-menu__section">'
    + `${section.title ? `<h2 class="ps-side-menu__heading">${section.title}</h2>` : ''}`
    + `<ul class="ps-side-menu__list">${section.items.map((entry, index) => item(entry, `${id}-submenu-${sectionIndex}-${index}`)).join('')}</ul>`
    + '</div>').join('');
  const classes = ['ps-side-menu', 'offcanvas-lg', 'offcanvas-start', ...(attributes.class ? [attributes.class] : [])].join(' ');

  return {
    html: `<nav id="${id}" class="${classes}" tabindex="-1" aria-label="${label ?? 'Main menu'}"${extra}><div class="ps-side-menu__body ps-scroll-fade ps-scroll-fade--y" data-ps-action="scroll-fade">${body}</div>${footer(shopUrl, version, shop)}</nav>`,
    twig: twigCall('ui:SideMenu', { sections, label, shopUrl, version, ...attributes }, SIDE_MENU_DEFAULTS),
  };
}
