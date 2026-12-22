/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// The markup <twig:ui:Header> renders (header.html.twig) and its Twig call, for the Header story and the page shell of
// the playground and page examples (playground/layout/bo-layout.js).
import bookmarkAdd from '../../icons/material-symbols/bookmark-add.svg?raw';
import bookmarks from '../../icons/material-symbols/bookmarks.svg?raw';
import bugReport from '../../icons/material-symbols/bug-report.svg?raw';
import build from '../../icons/material-symbols/build.svg?raw';
import menu from '../../icons/material-symbols/menu.svg?raw';
import pMonogram from '../../icons/brand/p-monogram.svg?raw';
import settings from '../../icons/material-symbols/settings.svg?raw';
import warning from '../../icons/material-symbols/warning.svg?raw';
import headerAction from './header-action';
import headerSearch, { SEARCH_ICONS, SEARCH_TYPES } from './header-search';
import uiIcon from './ui-icon';
import { markup, twigCall } from './twig-snippet';

const ICONS = { bookmark_add: bookmarkAdd, bookmarks, bug_report: bugReport, build, settings, warning };

// Header.php defaults; homeUrl and logo are required
export const HEADER_DEFAULTS = { menuId: 'ps-side-menu' };

// The <twig:ui:HeaderSearch> props
export const SEARCH = { action: '#search', types: SEARCH_TYPES };

// The page shell's actions (Component/Layout/Ui/header.html.twig), icon only: the shop state when a mode is on, the
// quick access (Component/Layout/Ui/quick_access.html.twig)
export const SHOP_STATE = {
  label: 'Shop state',
  icon: 'warning',
  warning: true,
  iconOnly: true,
  items: [
    { label: 'Debug mode', href: '#performance', icon: 'bug_report' },
    { type: 'text', label: 'All PHP errors and messages are shown. Turn debug mode off when you no longer need it.' },
    { type: 'divider' },
    { label: 'Maintenance mode', href: '#maintenance', icon: 'build' },
    { type: 'text', label: 'Your shop is closed to visitors and customers. Turn maintenance mode off when you are ready.' },
  ],
};

export const QUICK_ACCESS = {
  label: 'Quick access',
  icon: 'bookmarks',
  iconOnly: true,
  items: [
    { label: 'Orders', href: '#orders' },
    { label: 'New product', href: '#new-product' },
    { type: 'divider' },
    { label: 'Add this page to quick access', icon: 'bookmark_add' },
    { label: 'Manage quick access', href: '#quick-access', icon: 'settings' },
  ],
};

// A <twig:block> of the Header and its content
const block = (name, nodes) => markup(`<twig:block name="${name}">\n${nodes.map((node) => node.twig.split('\n').map((line) => `  ${line}`).join('\n')).join('\n')}\n</twig:block>`);

// The markup of header.html.twig around its blocks: a <twig:ui:HeaderSearch> in search (props), in actions
// <twig:ui:HeaderAction> props or nodes ({html, twig}) of the page shell's own entries (notifications, employee menu)
export default function header({ homeUrl = '#home', logo = '/prestashop.svg', menuId = 'ps-side-menu', search = SEARCH, actions = [] }) {
  const searchNode = headerSearch(search, SEARCH_ICONS);
  const actionNodes = actions.map((action) => (typeof action.html === 'string' ? action : headerAction(action, ICONS)));
  const blocks = [
    block('search', [searchNode]),
    ...(actionNodes.length ? [block('actions', actionNodes)] : []),
  ];

  return {
    html: '<header class="ps-header d-print-none">'
      + `<button type="button" class="ps-header__menu-toggle" data-bs-toggle="offcanvas" data-bs-target="#${menuId}" aria-controls="${menuId}" aria-label="Open the menu">${uiIcon(menu, { size: 'xl' })}</button>`
      + `<a class="ps-header__brand" href="${homeUrl}">${uiIcon(pMonogram, { label: 'PrestaShop', size: 'xl', class: 'ps-header__monogram' })}<img class="ps-header__logo" src="${logo}" alt="PrestaShop" width="130" height="14"></a>`
      + searchNode.html
      + `<div id="header_infos" class="ps-header__actions">${actionNodes.map((node) => node.html).join('')}</div>`
      + '</header>',
    twig: twigCall('ui:Header', { homeUrl, logo, menuId }, HEADER_DEFAULTS, blocks),
  };
}
