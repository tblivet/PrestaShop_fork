/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// Twig: <twig:ui:IconButton> (src/PrestaShopBundle/Twig/Component/Ui/IconButton.php) renders this markup, keep both in sync.
import iconButton, {
  ICON_BUTTON_ICONS as ICONS, ICON_BUTTON_DEFAULTS as DEFAULTS, ICON_BUTTON_VARIANTS as VARIANTS, ICON_BUTTON_SIZES as SIZES,
} from '../icon-button';
import { framedNodes, withTwig } from '../twig-snippet';
import { withDefaults } from '../story-defaults';

const caption = (text) => `<span class="d-block small text-body-secondary mt-1">${text}</span>`;
const cell = (html, text) => `<div class="d-inline-block text-center me-3 mb-3 align-top">${html}${text ? caption(text) : ''}</div>`;

export default {
  title: 'Components/IconButton',
  parameters: {
    docs: {
      description: {
        component: [
          '**Twig usage**: `<twig:ui:IconButton icon="delete" label="{{ \'Delete\'|trans({}, \'Admin.Actions\') }}" variant="link" tooltip/>`. A `<twig:ui:Button>` that shows only its icon, square at every size.',
          '**Props**: `icon` (required: a [Material Symbols](https://fonts.google.com/icons) name, or `brand:…`, see Components/Icon), `label` (required: what the button does, its only name for screen readers, read as its `aria-label`), `tooltip` (default `false`: shows the label on hover and focus), `tooltipPlacement` (`top`, `bottom`, `start`, `end`; default `top`; only with `tooltip`: `start` and `end` follow the reading direction; Bootstrap moves it to the other side when there is no room), and the props of `<twig:ui:Button>`: `variant` (`primary`, `secondary`, `outline-primary`, `outline-secondary`, `destructive`, `outline-destructive`, `link`; default `primary`), `size` (`sm`, `md`, `lg`; default `md`), `href` (default none; set: an `<a>`), `type` (`button`, `submit`, `reset`; default `button`; not with `href`), `loading` (default `false`; not with `href`), `busyLabel` (default none: "Loading..."; what screen readers hear while busy, as on `<twig:ui:Button>`; not with `href`), `disabled` (default `false`). Other attributes (`id`, `aria-controls`, `aria-expanded`, `data-ps-*`, a `class`) go on the button.',
          '**Do**: an icon everybody reads the same way (edit, delete, refresh, more actions) in a row of many where text would not fit; a `label` that names the action ("Delete", not "Trash icon"); `tooltip` when sighted users may not know the icon. **Don\'t**: an icon button for the main action of a page (use `<twig:ui:Button>` with text), a label made of the icon\'s name, two icon buttons with the same label in one row without saying what each acts on ("Delete Summer sale").',
          '**States**: the variants, three sizes, with a tooltip, as a link, disabled and loading.',
        ].join('\n\n'),
      },
    },
  },
  argTypes: withDefaults({
    icon: { control: 'select', options: Object.keys(ICONS), description: '<twig:ui:Icon> name (required)' },
    label: { control: 'text', description: 'Accessible name, and tooltip text (required)' },
    tooltip: { control: 'boolean', description: 'Shows the label on hover and focus' },
    tooltipPlacement: { control: 'select', options: ['top', 'bottom', 'start', 'end'], description: 'Side of the tooltip (with tooltip)' },
    variant: { control: 'select', options: VARIANTS, description: 'As <twig:ui:Button>' },
    size: { control: 'select', options: SIZES, description: 'As <twig:ui:Button>' },
    href: { control: 'text', description: 'Set: renders an <a>' },
    type: { control: 'select', options: ['button', 'submit', 'reset'], description: 'Button type (not with href)' },
    loading: { control: 'boolean', description: 'Busy: spinner over the icon (not with href)' },
    busyLabel: { control: 'text', description: 'What screen readers hear while busy, default "Loading..." (not with href)', table: { type: { summary: 'string' } } },
    disabled: { control: 'boolean', description: 'Disabled; a link loses its href' },
  }, DEFAULTS),
  args: { icon: 'edit', label: 'Edit', ...DEFAULTS },
};

// A link has no busy label, as in Button.php
export const Default = withTwig(({ href, busyLabel, ...args }) => iconButton({ ...args, ...(href ? { href } : { busyLabel }) }));

export const Variants = withTwig(() => framedNodes(
  VARIANTS.map((variant) => iconButton({ icon: variant.includes('destructive') ? 'delete' : 'edit', label: variant.includes('destructive') ? 'Delete' : 'Edit', variant })),
  (html, index) => cell(html, VARIANTS[index]),
), { docs: { description: { story: '`link` for row actions and toolbars, where many icon buttons sit together; a filled or outlined variant when the button stands alone.' } } });

export const Sizes = withTwig(() => framedNodes(
  SIZES.map((size) => iconButton({ icon: 'more_vert', label: 'More actions', variant: 'outline-secondary', size })),
  (html, index) => cell(html, `size="${SIZES[index]}"`),
), { docs: { description: { story: 'Square at every size, the same height as a `<twig:ui:Button>` of that size, so both line up in a toolbar.' } } });

export const WithTooltip = withTwig(() => framedNodes(
  [
    iconButton({ icon: 'refresh', label: 'Refresh the list', variant: 'outline-secondary', tooltip: true }),
    iconButton({ icon: 'delete', label: 'Delete', variant: 'link', tooltip: true }),
  ],
  (html) => cell(html),
), { docs: { description: { story: 'Hover or focus a button: the tooltip shows its label. Screen readers read the label once, as the button\'s name (the tooltip is not linked to it a second time).' } } });

const PLACEMENTS = ['top', 'bottom', 'start', 'end'];

export const TooltipPlacements = withTwig(() => framedNodes(
  PLACEMENTS.map((tooltipPlacement) => iconButton({ icon: 'edit', label: `Edit (${tooltipPlacement})`, variant: 'outline-secondary', tooltip: true, tooltipPlacement })),
  (html, index) => `<div class="d-inline-block text-center mx-5 my-4 align-top">${html}${caption(`tooltipPlacement="${PLACEMENTS[index]}"`)}</div>`,
), { docs: { description: { story: '`tooltipPlacement`: `top` by default; `bottom` under a header or a toolbar at the top of the screen, `start` or `end` in a column of buttons. `start` and `end` follow the reading direction. When the side has no room, Bootstrap shows the tooltip on the other one.' } } });

export const AsLink = withTwig(() => framedNodes(
  [
    iconButton({ icon: 'add', label: 'Add new product', variant: 'primary', href: '#products/new' }),
    iconButton({ icon: 'brand:github', label: 'PrestaShop on GitHub', variant: 'link', href: 'https://github.com/PrestaShop/PrestaShop', class: 'link-secondary' }),
  ],
  (html) => cell(html),
), { docs: { description: { story: 'With `href` it is a link: it opens a page.' } } });

export const DisabledAndLoading = withTwig(() => framedNodes(
  [
    iconButton({ icon: 'delete', label: 'Delete', variant: 'outline-destructive', disabled: true }),
    iconButton({ icon: 'edit', label: 'Edit', href: '#edit', disabled: true }),
    iconButton({ icon: 'refresh', label: 'Refresh the list', variant: 'outline-secondary', loading: true }),
  ],
  (html, index) => cell(html, ['disabled', 'disabled link', 'loading'][index]),
), { docs: { description: { story: 'The same states as `<twig:ui:Button>`: a disabled link has no `href`, a busy button shows a spinner over its icon and keeps its size.' } } });
