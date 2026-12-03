/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// Twig: <twig:ui:Layout:Tiles> (src/PrestaShopBundle/Twig/Component/Ui/Layout/Tiles.php) renders this markup, keep both in sync.
import { GAPS, TILES_COLUMNS, tilesClasses } from './layout-classes';
import { markup, twigCall, withTwig } from '../twig-snippet';
import { withDefaults } from '../story-defaults';

const card = (title, lines = 2) => [
  '<div class="card">',
  '  <div class="card-body">',
  `    <h2 class="h6">${title}</h2>`,
  ...Array.from({ length: lines }, () => '    <p class="mb-1 text-body-secondary">Content line</p>'),
  '  </div>',
  '</div>',
].join('\n');

// Tiles.php defaults (columns as text: the control's options)
const DEFAULTS = { columns: '3', gap: 'md', as: 'div' };

export default {
  title: 'Layouts/Tiles',
  parameters: {
    docs: {
      description: {
        component: [
          '**Twig usage**: equal columns for repeated items (cards, KPIs, logo blocks): one per line in a narrow area, more as it widens. The items are the direct children of its grid (`ps-tiles__items`), inside the block (`ps-tiles`) whose width sets the columns (a container query), so the same tiles fit a full-width page, a section of a card or a side column. Renders its own BEM classes (`layout/_tiles.scss`): the block, then one modifier per prop away from its default (`ps-tiles--gap-lg`; `ps-tiles--{columns}` is always there); its direct children lose their block margins, so a `p` or a heading needs no `mb-0`.',
          '```twig\n<twig:ui:Layout:Tiles columns="3" as="ul">\n  {% for theme in themes %}\n    <li><div class="card">…</div></li>\n  {% endfor %}\n</twig:ui:Layout:Tiles>\n```',
          '**Props**: `columns` (`2`, `3`, `4`, `6`: items per line at full width; default `3`), `gap` (`none`, `xs`, `sm`, `md`, `lg`, `xl`: the same scale as every layout; default `md`), `as` (`div`, `section`, `ul`, `ol`; default `div`; with a list, write each item as an `<li>`). Other attributes (`id`, `class`, `data-ps-*`, `aria-*`) go on its items element (`ps-tiles__items`, the grid: a list\'s `aria-label` names the list); the block around it is the area whose width sets the steps.',
          '**Steps** (built in, no breakpoint prop, on the width of the area the tiles get): `2` → 1, then 2 from 30rem; `3` → 1, then 3 from 45rem; `4` → 1, 2 from 30rem, 4 from 60rem; `6` → 2, 3 from 30rem, 6 from 60rem (small items). A tile keeps about 15rem (a small one 10rem). Items in a line share its height, so cards line up.',
          '**Tuning on one page**: the steps follow the area the tiles get, a side column or a modal included. When a page needs another count, it adds its own class and sets `--ps-tiles-columns`, the number of tiles per line, which wins over the steps; no other override. A need that comes back on a second page goes into Tiles.',
          '```twig\n<twig:ui:Layout:Tiles columns="4" class="ps-dashboard__zones">…</twig:ui:Layout:Tiles>\n```',
          '```scss\n@container ps-tiles (min-width: 60rem) {\n  .ps-dashboard__zones { --ps-tiles-columns: 3; }\n}\n```',
          '**Do**: dashboard zones, KPI rows, card groups, logo or theme cards; a list (`as="ul"`) when the items are a list. **Don\'t**: use it for a main + side split (the page or the layout that needs it places that with the Bootstrap grid), give items `col-*` or widths, put a single item in it, or put it in a row that takes the size of its content (a `<twig:ui:Layout:Cluster>`, a Bootstrap `col-auto`): its steps follow the width it gets, and gets none there (it takes a line of its own in a Cluster, and stays empty in a `col-auto`).',
          '**States**: each column count, as a list, uneven content (the items of a line keep the same height), a long unbreakable word, a page class setting `--ps-tiles-columns`.',
        ].join('\n\n'),
      },
    },
  },
  argTypes: withDefaults({
    columns: { control: 'select', options: TILES_COLUMNS, description: 'Items per line at full width' },
    gap: { control: 'select', options: Object.keys(GAPS), description: 'Space between items, across and down' },
    as: { control: 'select', options: ['div', 'section', 'ul', 'ol'], description: 'Element of the tiles' },
  }, DEFAULTS),
  args: DEFAULTS,
};

// The markup of tiles.html.twig; in Twig the caller writes the <li> of a list
const tiles = ({ as = 'div', extraClass = '', ...props }, items) => {
  const list = as === 'ul' || as === 'ol';
  const nodes = items
    .map((item) => markup(item))
    .map((node) => (list ? { html: `<li>${node.html}</li>`, twig: `<li>\n${node.twig.replace(/^/gm, '  ')}\n</li>` } : node));

  return {
    html: `<div class="${tilesClasses({ ...props, as })}"><${as} class="ps-tiles__items${extraClass ? ` ${extraClass}` : ''}">${nodes.map((node) => node.html).join('')}</${as}></div>`,
    twig: twigCall('ui:Layout:Tiles', { ...props, as, class: extraClass }, DEFAULTS, nodes),
  };
};

const cards = (count) => Array.from({ length: count }, (_, i) => card(`Card ${i + 1}`));

export const Default = withTwig((args) => tiles(args, cards(6)));

export const ColumnCounts = {
  parameters: { docs: { description: { story: 'Narrow the viewport to see each count step down.' } } },
  ...withTwig(() => {
    const grids = TILES_COLUMNS.map((columns) => ({ columns, node: tiles({ columns }, cards(Number(columns))) }));

    return {
      html: grids.map(({ columns, node }) => `
        <p class="small text-body-secondary mt-3 mb-1">columns="${columns}"</p>
        ${node.html}`).join(''),
      twig: grids.map(({ node }) => node.twig).join('\n\n'),
      rendered: grids.map(({ node }) => node.html).join(''),
    };
  }),
};

export const AsList = {
  args: { columns: '4', as: 'ul' },
  ...withTwig((args) => tiles(args, cards(4))),
};

export const UnevenContent = withTwig((args) => tiles(args, [card('Short', 1), card('Long', 6), card('Medium', 3), card('Reinitialisationdumotdepassedelaboutique', 1)]));

export const PageTuning = {
  parameters: { docs: { description: { story: 'A page class sets `--ps-tiles-columns` in a container query on the tiles: 4 tiles become 3 when the area is 60rem wide or more (here inline, on a page it lives in the page SCSS).' } } },
  ...withTwig(() => {
    const node = tiles({ columns: '4', extraClass: 'ps-story-tuned' }, cards(6));

    return {
      html: `<style>@container ps-tiles (min-width: 60rem) { .ps-story-tuned { --ps-tiles-columns: 3; } }</style>${node.html}`,
      rendered: node.html,
      twig: `{# The page SCSS: @container ps-tiles (min-width: 60rem) { .ps-story-tuned { --ps-tiles-columns: 3; } } #}\n${node.twig}`,
    };
  }),
};
