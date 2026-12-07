/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// https://getbootstrap.com/docs/5.3/components/navs-tabs/
// Twig: <twig:ui:Nav> (src/PrestaShopBundle/Twig/Component/Ui/Nav.php) renders this markup, keep both in sync.
// Twig: <twig:ui:NavPane> (src/PrestaShopBundle/Twig/Component/Ui/NavPane.php) renders the panes of the tab stories.
import error from '../../../icons/material-symbols/error.svg?raw';
import inventory2 from '../../../icons/material-symbols/inventory-2.svg?raw';
import localShipping from '../../../icons/material-symbols/local-shipping.svg?raw';
import receiptLong from '../../../icons/material-symbols/receipt-long.svg?raw';
import nav, { NAV_VARIANTS, navPane, navRefusal, resolvedItems } from '../nav';
import { joinNodes, withTwig } from '../twig-snippet';
import { NONE, nullableSelect, withDefaults } from '../story-defaults';

// Nav.php defaults, then NavPane.php's (active); items, nav and name are required
const DEFAULTS = { id: null, label: null, variant: 'underline', size: 'md', fill: false, justified: false, vertical: false, scroll: false, active: false };

const { active: paneDefault, ...NAV_ARGS } = DEFAULTS;

const ICONS = { error, inventory_2: inventory2, local_shipping: localShipping, receipt_long: receiptLong };

const TABS = [
  { label: 'Status', pane: 'status', active: true },
  { label: 'Documents', pane: 'documents' },
  { label: 'Carriers', pane: 'carriers' },
];

const LINKS = [
  { label: 'Attributes', href: '#attributes', active: true },
  { label: 'Features', href: '#features' },
  { label: 'Attribute groups', href: '#groups' },
];

const SAMPLES = {
  status: 'The order\'s status history, newest first.',
  documents: 'Invoices, delivery slips and credit slips of this order.',
  carriers: 'The carrier chosen, its tracking number and the shipping cost.',
  orders: 'The customer\'s orders.',
  products: 'The products of this order.',
  shipping: 'Where and how it ships.',
};

// The panes of a nav's tabs, in Bootstrap's .tab-content (folder tabs: on their panel, .ps-nav__panel), each
// <twig:ui:NavPane>; text alone, so each pane takes the focus after the tab list
const panes = (navId, items, variant) => {
  const nodes = resolvedItems(items).map((item) => navPane({ nav: navId, name: item.pane, active: Boolean(item.active), tabindex: '0', content: `<p>${SAMPLES[item.pane] ?? `The ${item.label} pane.`}</p>` }));
  const wrapper = `<div class="tab-content${variant === 'tabs' ? ' ps-nav__panel' : ''}">`;

  return {
    html: `${wrapper}${nodes.map((node) => node.html).join('')}</div>`,
    twig: `${wrapper}\n${nodes.map((node) => `  ${node.twig.split('\n').join('\n  ')}`).join('\n')}\n</div>`,
  };
};

// Nav.php refuses these props: the controls say so instead of drawing a nav Twig never renders
const checked = (build) => (args) => {
  const refusal = navRefusal(args);

  return refusal
    ? { html: `<p class="text-danger">Twig refuses this: ${refusal}</p>`, rendered: '', twig: '' }
    : build(args);
};

const navWithPanes = checked((args) => joinNodes([nav(args, ICONS), panes(args.id, args.items, args.variant)]));
const navAlone = checked((args) => nav(args, ICONS));

// A nav of links needs its label: the link stories offer no "none"
const LINK_LABEL = { label: { control: 'select', options: ['Attributes & Features', 'Catalog'], description: 'Name of the navigation (required with links)' } };

// Story chrome: side by side (a vertical nav and its panes), or a narrow area
const sideBySide = (node, gap = '1.5rem') => ({ ...node, html: `<div style="display: grid; grid-template-columns: 12rem 1fr; gap: ${gap}; max-width: 40rem">${node.html}</div>`, rendered: node.rendered ?? node.html });
const narrow = (node) => ({ ...node, html: `<div style="max-width: 20rem">${node.html}</div>`, rendered: node.rendered ?? node.html });
const inTabContent = (node) => ({ ...node, html: `<div class="tab-content">${node.html}</div>`, rendered: node.rendered ?? node.html });

export default {
  title: 'Components/Navs and tabs',
  parameters: {
    docs: {
      description: {
        component: [
          '**Twig usage**: links to other pages, `<twig:ui:Nav label="…" :items="links"/>`, each link `{label, href, active}`. Tabs that show a pane of the same page, `<twig:ui:Nav id="order-tabs" variant="tabs" :items="tabs"/>`, each tab `{label, pane, active}`, then their panes in `<div class="tab-content">`, each `<twig:ui:NavPane nav="order-tabs" name="status">…</twig:ui:NavPane>`. "Show code" on each story gives the whole call. One component for Bootstrap\'s navs and tabs: the items decide. Items with `href` are links (a `<nav>` named by `label`, the current page `aria-current="page"`); items with `pane` are tabs (a `tablist`, buttons with `aria-controls` and `aria-selected`, Bootstrap\'s tab plugin and its arrow keys; with no active tab, the first one that can be chosen is). The ids of the tabs and of their panes are made from the nav\'s `id` (`{id}-{pane}-tab`, `{id}-{pane}`), so two sets never clash.',
          '**Props** of `<twig:ui:Nav>`: `items` (required: each `{label, href, active, disabled, icon, badge, attr}` for a link, `pane` instead of `href` for a tab; `badge` takes `<twig:ui:Badge>`\'s `variant`, `counter`, `pill`, its `label` and, for a counter, a `description` read by screen readers instead; `attr` goes on the link or tab, `data-ps-*` included), `id` (required with tabs), `label` (required with links: the navigation\'s name; optional with tabs: the tab list\'s), `variant` (`tabs`, `pills`, `underline`; default `underline`, the back office\'s look for sub-pages and tabs), `size` (`sm`, `md`; default `md`), `fill` and `justified` (the items share the width; default `false`, one or the other), `vertical` (one under the other; default `false`), `scroll` (one row that scrolls sideways, its edges fading; default `false`, not with `vertical`; folder tabs in a row always scroll, as wrapped they would join the chosen tab to the row under it). Other attributes go on the nav. A caller tunes the underline\'s gap with `--ps-nav-gap`. `tabs` are folder tabs (body-coloured, a grey hover, the chosen one white and bold, joined to the panel right under them: the `.tab-content` with `ps-nav__panel`; vertical, the panel beside them); a caller drops the chosen look with `--ps-nav-tabs-active-bg`, `-border-color`, `-weight` (no tab looks chosen, e.g. while a search shows every pane). **Props** of `<twig:ui:NavPane>`: `nav` (required: the nav\'s id), `name` (required: its tab\'s `pane`), `active` (default `false`: the pane of the active item). Its content is the pane\'s; other attributes (`class`, `data-ps-*`, `tabindex="0"` for a pane with nothing to focus) go on it.',
          '**Do**: links to change page (sub-pages of a menu entry), tabs to show part of the same page without leaving it; a short noun per item; a counter with its words (`description`: "2 required fields missing"); `scroll` when the items may not fit on a phone. **Don\'t**: tabs that load another page (make them links), links that only show a part of the page (make them tabs), a nav of one item, an error shown by colour alone (a badge with words), a hand-written `ul.nav` in a page.',
          '**States**: underline tabs with their panes (default), tabs, pills, links with the current page, filled and justified, vertical, icons and counters, one scrolling row, long translations, disabled items, and one pane alone.',
        ].join('\n\n'),
      },
    },
  },
  argTypes: withDefaults({
    items: { control: 'object', description: 'Links (href) or tabs (pane), see the docs (required)' },
    id: { control: 'text', description: 'The nav\'s id, the prefix of its tabs\' and panes\' ids (required with tabs)' },
    label: nullableSelect(['Order', 'Attributes & Features'], 'Name of the navigation (links) or of the tab list'),
    variant: { control: 'select', options: NAV_VARIANTS, description: 'Bootstrap\'s look' },
    size: { control: 'select', options: ['sm', 'md'], description: 'Text size' },
    fill: { control: 'boolean', description: 'The items share the width, each as wide as its text' },
    justified: { control: 'boolean', description: 'The items share the width equally' },
    vertical: { control: 'boolean', description: 'One item under the other' },
    scroll: { control: 'boolean', description: 'One row scrolling sideways' },
  }, DEFAULTS),
  args: { ...NAV_ARGS, label: NONE, id: 'story-nav', items: TABS },
};

export const Default = withTwig(navWithPanes, {
  docs: { description: { story: 'Underline tabs and their panes: a click or the arrow keys show a pane of the same page.' } },
});

export const Tabs = {
  ...withTwig(navWithPanes, { docs: { description: { story: 'Bootstrap\'s tabs, on the panes they show.' } } }),
  args: { id: 'story-nav-tabs', variant: 'tabs', label: 'Order' },
};

export const Pills = {
  ...withTwig(navWithPanes, { docs: { description: { story: 'Pills: filled when active (`data-bs-toggle="pill"`).' } } }),
  args: { id: 'story-nav-pills', variant: 'pills' },
};

export const Links = {
  ...withTwig(navAlone, { docs: { description: { story: 'Links to the sibling sub-pages: a `<nav>` named by its label, the current page `aria-current="page"`, as the page head shows them.' } } }),
  argTypes: LINK_LABEL,
  args: { id: null, label: 'Attributes & Features', items: LINKS },
};

export const Fill = {
  ...withTwig(navAlone, { docs: { description: { story: 'Pills sharing the width, each as wide as its text.' } } }),
  argTypes: LINK_LABEL,
  args: { id: null, label: 'Attributes & Features', items: LINKS, variant: 'pills', fill: true },
};

export const Justified = {
  ...withTwig(navAlone, { docs: { description: { story: 'Tabs sharing the width equally.' } } }),
  argTypes: LINK_LABEL,
  args: { id: null, label: 'Attributes & Features', items: LINKS, variant: 'tabs', justified: true },
};

export const Vertical = {
  ...withTwig((args) => (navRefusal(args) ? navWithPanes(args) : sideBySide(navWithPanes(args), args.variant === 'tabs' ? '0' : '1.5rem')), { docs: { description: { story: 'One tab under the other, beside its panes (the page lays them out); the tab list says it is vertical. Folder tabs (`tabs`) open onto their panel, right beside them.' } } }),
  args: { id: 'story-nav-vertical', variant: 'pills', vertical: true },
};

export const IconsAndCounters = {
  ...withTwig(navWithPanes, { docs: { description: { story: 'An icon before the label, a counter after it: its number for the eyes, its words (`description`) for screen readers; an error is a badge with words, never a colour alone.' } } }),
  args: {
    id: 'story-nav-counters',
    variant: 'tabs',
    items: [
      { label: 'Orders', pane: 'orders', icon: 'receipt_long', active: true, badge: { label: '12', variant: 'secondary', pill: true } },
      { label: 'Products', pane: 'products', icon: 'inventory_2' },
      { label: 'Shipping', pane: 'shipping', icon: 'local_shipping', badge: { label: '2', description: '2 required fields missing', variant: 'warning', counter: true } },
    ],
  },
};

export const ScrollingRow = {
  ...withTwig((args) => (navRefusal(args) ? navAlone(args) : narrow(navAlone(args))), { docs: { description: { story: 'More links than room: one row that scrolls sideways, the edge that hides more fades (scroll-fade.ts); the keyboard scrolls it once focused.' } } }),
  argTypes: LINK_LABEL,
  args: {
    id: null,
    label: 'Catalog',
    scroll: true,
    size: 'sm',
    items: ['Products', 'Categories', 'Monitoring', 'Attributes & Features', 'Brands & Suppliers', 'Files', 'Discounts', 'Stock'].map((label, index) => ({ label, href: `#page-${index}`, active: index === 0 })),
  },
};

export const LongTranslation = {
  ...withTwig(navWithPanes, { docs: { description: { story: 'Long labels: folder tabs stay on one row that scrolls; underline tabs and pills wrap the row, unless `scroll`.' } } }),
  args: {
    id: 'story-nav-long',
    variant: 'tabs',
    items: [
      { label: 'Bestellstatusverlauf', pane: 'status', active: true },
      { label: 'Rechnungen und Lieferscheine', pane: 'documents' },
      { label: 'Versanddienstleister', pane: 'carriers' },
    ],
  },
};

export const DisabledItems = {
  ...withTwig(checked((args) => joinNodes([navWithPanes(args), nav({ label: 'Attributes & Features', items: [LINKS[0], { ...LINKS[1], disabled: true }, LINKS[2]] }, ICONS)])), {
    docs: { description: { story: 'A disabled tab (a disabled button) and a disabled link (no href, `aria-disabled`): seen, not reached. Say why next to it when it is not obvious.' } },
  }),
  args: { id: 'story-nav-disabled', variant: 'tabs', items: [TABS[0], { ...TABS[1], disabled: true }, TABS[2]] },
};

export const OnePane = {
  ...withTwig(({ nav: navId, name, active }) => inTabContent(navPane({ nav: navId, name, active, content: '<p>The pane\'s content.</p>' })), {
    docs: { description: { story: '`<twig:ui:NavPane>` alone, in Bootstrap\'s `.tab-content` as a page places it: its tab pane, named by its tab (`aria-labelledby`); `active` shows it first, an inactive pane is hidden until its tab is chosen.' } },
    // Its own props only: the Nav controls do not apply to a pane
    controls: { include: ['nav', 'name', 'active'] },
  }),
  argTypes: {
    nav: { control: 'text', description: 'The nav\'s id (required)' },
    name: { control: 'text', description: 'Its tab\'s pane (required)' },
    active: { control: 'boolean', description: 'Shown first', table: { defaultValue: { summary: String(paneDefault) } } },
  },
  args: { nav: 'story-nav-pane', name: 'status', active: true },
};
