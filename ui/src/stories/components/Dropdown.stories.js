/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// https://getbootstrap.com/docs/5.3/components/dropdowns/
// Twig: <twig:ui:Dropdown> (src/PrestaShopBundle/Twig/Component/Ui/Dropdown.php) renders this markup, keep both in sync.
import contentCopy from '../../../icons/material-symbols/content-copy.svg?raw';
import deleteIcon from '../../../icons/material-symbols/delete.svg?raw';
import download from '../../../icons/material-symbols/download.svg?raw';
import edit from '../../../icons/material-symbols/edit.svg?raw';
import moreVert from '../../../icons/material-symbols/more-vert.svg?raw';
import print from '../../../icons/material-symbols/print.svg?raw';
import settings from '../../../icons/material-symbols/settings.svg?raw';
import visibility from '../../../icons/material-symbols/visibility.svg?raw';
import history from '../../../icons/material-symbols/history.svg?raw';
import dropdownNode from '../dropdown';
import { framedNodes, withTwig } from '../twig-snippet';
import { NONE, nullableSelect, withDefaults } from '../story-defaults';

const ICONS = { content_copy: contentCopy, delete: deleteIcon, download, edit, more_vert: moreVert, print, settings, visibility };
const TRIGGER_ICONS = { history, more_vert: moreVert, settings };

// Dropdown.php defaults; label and items are required
const DEFAULTS = { icon: null, variant: 'primary', size: 'md', align: 'start', direction: 'down', disabled: false, hideLabel: false };

const VARIANTS = ['primary', 'secondary', 'outline-primary', 'outline-secondary', 'destructive', 'outline-destructive', 'link'];

const ACTIONS = [
  { label: 'View', href: '#view', icon: 'visibility' },
  { label: 'Edit', href: '#edit', icon: 'edit' },
  { label: 'Duplicate', icon: 'content_copy', attr: { 'data-ps-action': 'duplicate' } },
  { type: 'divider' },
  { label: 'Delete', icon: 'delete', attr: { 'data-ps-action': 'delete' } },
];

const EXPORTS = [
  { label: 'Export to CSV', href: '#csv', icon: 'download' },
  { label: 'Print', icon: 'print', attr: { 'data-ps-action': 'print' } },
];

// The markup of dropdown.html.twig (../dropdown.js), with the icons of these stories
const dropdown = (props) => dropdownNode(props, { ...ICONS, ...TRIGGER_ICONS });

// Story chrome: room for the open menu
const room = (html, height = '16rem') => `<div style="min-height: ${height}">${html}</div>`;
const cell = (html, text) => `<div class="d-inline-block align-top me-4 mb-3">${html}<span class="d-block small text-body-secondary mt-1">${text}</span></div>`;

export default {
  title: 'Components/Dropdown',
  parameters: {
    docs: {
      description: {
        component: [
          '**Twig usage**: `<twig:ui:Dropdown label="{{ \'Export\'|trans({}, \'Admin.Actions\') }}" :items="[…]"/>`; icon only: `<twig:ui:Dropdown icon="more_vert" label="{{ \'More actions\'|trans({}, \'Admin.Actions\') }}" :items="[…]" align="end"/>`. A button that opens a menu of actions: a `<twig:ui:Button>` (with `icon`, a `<twig:ui:IconButton>`) and a `<twig:ui:DropdownMenu>`. Keyboard and positioning come from Bootstrap.',
          '**Props**: `label` (required: the trigger text, or its accessible name when it shows only an icon), `items` (required: the items of `<twig:ui:DropdownMenu>`, see Components/DropdownMenu), `icon` (default none; set: the trigger shows only this icon, square, no arrow), `variant` and `size` (as `<twig:ui:Button>`; default `primary`, `md`), `align` (`start`, `end`; default `start`), `direction` (`down`, `up`; default `down`: `up` near the bottom of the screen, the arrow points up), `disabled` (default `false`), `hideLabel` (default `false`; with `icon`: the trigger shows the icon and the label, the label visually hidden when the area around it, its nearest container, is under 24rem wide; it stays the trigger\'s name). Other attributes (`id`, `data-ps-*`) go on the wrapper.',
          '**Do**: a label that names the group ("Export", "More actions"), the icon-only trigger at the end of a row with `align="end"`, at most one dropdown per row. **Don\'t**: hide the page\'s main action in a menu, an icon-only trigger without a clear label, a dropdown to switch between pages (use tabs or links).',
          '**States**: text and icon-only triggers, the variants and sizes, opening up, disabled, long labels.',
        ].join('\n\n'),
      },
    },
  },
  argTypes: withDefaults({
    label: { control: 'text', description: 'Trigger text, or its accessible name (required)' },
    items: { control: 'object', description: 'Menu items, see Components/DropdownMenu (required)' },
    icon: nullableSelect(Object.keys(TRIGGER_ICONS), 'Icon-only trigger'),
    variant: { control: 'select', options: VARIANTS, description: 'As <twig:ui:Button>' },
    size: { control: 'select', options: ['sm', 'md', 'lg'], description: 'As <twig:ui:Button>' },
    align: { control: 'select', options: ['start', 'end'], description: 'The side the menu lines up with' },
    direction: { control: 'select', options: ['down', 'up'], description: 'Where the menu opens' },
    disabled: { control: 'boolean', description: 'Disabled trigger' },
    hideLabel: { control: 'boolean', description: 'With icon: the icon and the label, the label hidden in a narrow area' },
  }, DEFAULTS),
  args: { label: 'Actions', items: ACTIONS, ...DEFAULTS, icon: NONE },
};

// Dropdown.php refuses hideLabel without an icon: the controls say so instead of drawing a trigger Twig never renders
export const Default = withTwig((args) => (args.hideLabel && !args.icon
  ? { html: '<p class="text-danger">Twig refuses this: <code>hideLabel</code> needs an <code>icon</code>.</p>', rendered: '', twig: '' }
  : framedNodes([dropdown(args)], (html) => room(html))));

export const IconOnly = withTwig(() => framedNodes(
  [dropdown({ label: 'More actions', icon: 'more_vert', items: ACTIONS, variant: 'link', align: 'end' })],
  (html) => room(`<div class="d-flex justify-content-end">${html}</div>`),
), { docs: { description: { story: 'At the end of a row (a grid line, a card header): a kebab named "More actions" for screen readers, the menu aligned to the end.' } } });

export const Variants = withTwig(() => framedNodes(
  [
    dropdown({ label: 'Export', items: EXPORTS, variant: 'secondary' }),
    dropdown({ label: 'Export', items: EXPORTS, variant: 'outline-secondary', size: 'sm' }),
    dropdown({ label: 'Settings', icon: 'settings', items: EXPORTS, variant: 'outline-secondary' }),
  ],
  (html, index) => cell(html, ['variant="secondary"', 'variant="outline-secondary" size="sm"', 'icon="settings"'][index]),
), { docs: { description: { story: 'The trigger takes the variants and sizes of `<twig:ui:Button>`.' } } });

export const DirectionUp = withTwig(() => framedNodes(
  [dropdown({ label: 'Export', items: EXPORTS, direction: 'up' })],
  (html) => `<div style="padding-top: 8rem">${html}</div>`,
), { docs: { description: { story: 'Near the bottom of the screen (a sticky footer bar), the menu opens up and the arrow points up.' } } });

export const Disabled = withTwig(() => framedNodes(
  [dropdown({ label: 'Bulk actions', items: EXPORTS, variant: 'outline-secondary', disabled: true })],
  (html) => html,
), { docs: { description: { story: 'Off until it can act, e.g. bulk actions until a row is selected. Say why next to it when it is not obvious.' } } });

export const LongLabels = withTwig(() => framedNodes(
  [dropdown({
    label: 'Weitere Aktionen für die ausgewählten Bestellungen',
    items: [
      { label: 'Bestellungen mit allen Rechnungen und Lieferscheinen exportieren', href: '#export', icon: 'download' },
      { label: 'Produktdatenblattvorschauanzeige', href: '#preview', icon: 'visibility' },
    ],
  })],
  (html) => room(`<div style="inline-size: 14rem">${html}</div>`, '14rem'),
), { docs: { description: { story: 'A long trigger label wraps when its area is too narrow for it (14rem here), like any button; long items wrap in a menu at most 20rem wide.' } } });

// Story chrome: a container as wide as asked, as a card or a builder is
const container = (html, width) => `<div style="container-type: inline-size; width: ${width}">${html}</div>`;

export const IconAndLabel = withTwig(() => framedNodes(
  [
    dropdown({ label: 'Reset', icon: 'history', hideLabel: true, items: EXPORTS, variant: 'outline-secondary', size: 'sm', align: 'end' }),
    dropdown({ label: 'Reset', icon: 'history', hideLabel: true, items: EXPORTS, variant: 'outline-secondary', size: 'sm', align: 'end' }),
  ],
  (html, index) => room(container(html, ['30rem', '20rem'][index]), '10rem'),
), { docs: { description: { story: '`icon` with `hideLabel`: the icon and the label in an area of 24rem or more (30rem here), the icon alone in a narrower one (20rem); the label stays the trigger\'s name.' } } });
