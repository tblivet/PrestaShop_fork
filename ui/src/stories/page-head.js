/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// The markup <twig:ui:PageHead> renders (page_head.html.twig) and its Twig call, for the PageHead story and the
// playground pages. Its icons: the names the stories use, Help and the "More actions" menu.
import add from '../../icons/material-symbols/add.svg?raw';
import anchor from '../../icons/material-symbols/anchor.svg?raw';
import arrowBack from '../../icons/material-symbols/arrow-back.svg?raw';
import contactMail from '../../icons/material-symbols/contact-mail.svg?raw';
import download from '../../icons/material-symbols/download.svg?raw';
import home from '../../icons/material-symbols/home.svg?raw';
import inventory2 from '../../icons/material-symbols/inventory-2.svg?raw';
import locationOn from '../../icons/material-symbols/location-on.svg?raw';
import moreVert from '../../icons/material-symbols/more-vert.svg?raw';
import openInNew from '../../icons/material-symbols/open-in-new.svg?raw';
import questionMark from '../../icons/material-symbols/question-mark.svg?raw';
import refresh from '../../icons/material-symbols/refresh.svg?raw';
import settings from '../../icons/material-symbols/settings.svg?raw';
import translate from '../../icons/material-symbols/translate.svg?raw';
import style from '../../icons/material-symbols/style.svg?raw';
import upload from '../../icons/material-symbols/upload.svg?raw';
import dropdownMenu from './dropdown-menu';
import badge from './badge';
import helpPanel from './help-panel';
import navNode from './nav';
import uiIcon from './ui-icon';
import { twigCall } from './twig-snippet';

// PageHead.php defaults; title is required
export const PAGE_HEAD_DEFAULTS = { icon: null, pages: [], pagesLabel: null, actions: [], help: null, status: null };

export const PAGE_HEAD_ICONS = {
  add, anchor, arrow_back: arrowBack, contact_mail: contactMail, download, home, inventory_2: inventory2, location_on: locationOn, more_vert: moreVert, open_in_new: openInNew, question_mark: questionMark, refresh, settings, style, translate, upload,
};

// The story imports only the icons above: another name a control is given shows an empty icon instead of failing
const MISSING = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -960 960 960"></svg>';
const ICONS = new Proxy(PAGE_HEAD_ICONS, { get: (icons, name) => icons[name] ?? MISSING });

const NEW_TAB = '(opens in a new tab)';
// Help opens the documentation in <twig:ui:HelpPanel>
const HELP_PANEL = { 'data-bs-toggle': 'offcanvas', 'data-bs-target': '#ps-help-panel', 'aria-controls': 'ps-help-panel' };
const BUSY_LABEL = 'Loading...';

const html = (attributes) => Object.entries(attributes).map(([name, value]) => (value === true ? ` ${name}` : ` ${name}="${value}"`)).join('');

// A page action: a small <twig:ui:Button> with its icon, a link when it has an href
const actionButton = ({ label, icon, href = null, external = false, disabled = false, attr = {} }, variant) => {
  const { class: extraClass, ...rest } = attr;
  const classes = ['btn', `btn-${variant}`, 'btn-sm', 'ps-button', extraClass].filter(Boolean);
  let own;

  if (href === null) {
    own = { type: 'button', 'data-ps-data-busy-label': BUSY_LABEL, ...(disabled ? { disabled: true } : {}) };
  } else if (disabled) {
    classes.push('disabled');
    own = { role: 'link', 'aria-disabled': 'true' };
  } else {
    own = { href };
  }

  const tag = href === null ? 'button' : 'a';
  const newTab = external ? { target: '_blank', rel: 'noopener noreferrer' } : {};
  const hidden = external ? `<span class="visually-hidden"> ${NEW_TAB}</span>` : '';

  return `<${tag} class="${classes.join(' ')}"${html({ ...own, ...newTab, ...rest })}>${uiIcon(ICONS[icon], { size: 'lg' })}<span class="ps-button__label">${label}${hidden}</span></${tag}>`;
};

/**
 * @param {object} props the props as in Twig: title, icon, pages [{label, href, current}], pagesLabel,
 *   actions [{label, icon, href, external, disabled, attr}] (the main one first), help (a URL), status (an edit page's
 *   item as saved: true Enabled, false Disabled)
 */
export default function pageHead({ title, icon = null, pages = [], pagesLabel = null, actions = [], help = null, status = null }) {
  const iconHtml = icon ? uiIcon(ICONS[icon], { class: 'ps-page-head__icon' }) : '';
  // <twig:ui:Nav size="sm" scroll>, the sub-pages' links
  const nav = pages.length === 0 ? '' : navNode({ items: pages.map((page) => ({ label: page.label, href: page.href, active: Boolean(page.current) })), label: pagesLabel, size: 'sm', scroll: true, class: 'ps-page-head__pages' }).html;
  const items = [
    ...actions.map(({ label, icon: name, href = null, external = false, disabled = false, attr = {} }) => ({
      label, icon: name, href, external, disabled, attr: Object.fromEntries(Object.entries(attr).filter(([attribute]) => attribute !== 'id')),
    })),
    ...(help ? [...(actions.length ? [{ type: 'divider' }] : []), { type: 'button', label: 'Help', icon: 'question_mark', attr: HELP_PANEL }] : []),
  ];
  const buttons = actions.map((action, index) => `<span class="${index === 0 ? 'ps-page-head__main-action' : 'ps-page-head__extra'}">${actionButton(action, index === 0 ? 'primary' : 'secondary')}</span>`).join('');
  const helpButton = help ? `<span class="ps-page-head__extra" data-ps-action="tooltip" data-bs-title="Help" data-bs-placement="bottom"><button class="btn btn-secondary btn-sm ps-button ps-icon-button" type="button" data-ps-data-busy-label="${BUSY_LABEL}" aria-label="Help"${html(HELP_PANEL)}>${uiIcon(ICONS.question_mark, { size: 'lg' })}</button></span>` : '';
  const menu = items.length === 0 ? '' : `<div class="dropdown ps-page-head__more"><button class="btn btn-secondary btn-sm ps-button ps-icon-button" type="button" data-ps-data-busy-label="${BUSY_LABEL}" aria-label="More actions" data-bs-toggle="dropdown" aria-expanded="false">${uiIcon(ICONS.more_vert, { size: 'lg' })}</button>${dropdownMenu({ items, align: 'end' }, ICONS)}</div>`;
  const actionsHtml = items.length === 0 ? '' : `<div class="ps-page-head__actions">${buttons}${helpButton}${menu}</div>`;
  // An edit page's status as saved, after the name in one run of text
  const statusBadge = status ? badge({ label: 'Enabled', variant: 'success' }) : badge({ label: 'Disabled', variant: 'secondary' });
  const titleHtml = status === null ? title : `<span class="ps-page-head__text"><span class="ps-page-head__name">${title}</span> <span class="ps-page-head__status">${statusBadge.html}</span></span>`;

  return {
    html: `<header class="ps-page-head${pages.length ? ' ps-page-head--with-pages' : ''}"><h1 class="ps-page-head__title">${iconHtml}${titleHtml}</h1>${nav}${actionsHtml}</header>${help ? helpPanel({ url: help }).html : ''}`,
    twig: twigCall('ui:PageHead', { title, icon, pages, pagesLabel, actions, help, status }, PAGE_HEAD_DEFAULTS),
  };
}
