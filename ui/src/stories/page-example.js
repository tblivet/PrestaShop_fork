/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// A page example (Storybook "Pages"): the page as the employee sees it (layout, page head, content) and the template a
// developer writes for it. "Show code" gives the whole template; StoryMarkupTest renders its content block with the
// story's fixtures and compares it with the components' markup, so an example cannot drift from the kit.
import { boLayout } from '../playground/layout/bo-layout';
import grid from './grid';
import { SEED_GROUPS } from './multistore-header';
import pageHead from './page-head';

const indent = (text) => text.split('\n').map((line) => (line ? `  ${line}` : line)).join('\n');

// <twig:ui:MultistoreHeader>'s props in a shop's context; a page adds what it says of its scope (lock, sharedExceptMarked)
export const SHOP_CONTEXT = {
  context: 'shop', name: 'UI seed shop 1', color: '#7a5af8', viewUrl: 'http://localhost:8001/ui-seed-1/', allShopsUrl: '?setShopContext=', groups: SEED_GROUPS({ current: 's-17' }),
};

// grid_panel.html.twig renders <twig:ui:Grid> when the kit renders every column type of the grid, the old panel otherwise
export const gridPanel = (fixture) => ({
  html: grid(fixture).html,
  twig: `{{ include('@PrestaShop/Admin/Common/Grid/Ui/grid_panel.html.twig', {grid: ${fixture.variable}}) }}`,
});

// The Twig as a page writes it, its words translated: domains {text: domain}, on props and on button labels
export const translated = (node, domains) => ({
  ...node,
  twig: Object.entries(domains).reduce((twig, [text, domain]) => {
    const call = `'${text.replace(/'/g, "\\'")}'|trans({}, '${domain}')`;

    return twig
      .replace(/ (title|description|label)="([^"]*)"/g, (match, prop, value) => (value === text ? ` :${prop}="${call}"` : match))
      .replaceAll(`>${text}</twig:ui:Button>`, `>{{ ${call} }}</twig:ui:Button>`);
  }, node.twig),
});

/**
 * @param {object} page
 * @param {object} page.head <twig:ui:PageHead>'s props, as the layout builds them from the controller and the menu
 * @param {string[]} page.sets the template's {% set %} lines before its content block
 * @param {Array<{html: string, twig: string, rendered?: string}>} page.content the blocks of the content, in order
 * @param {string[]} page.fixtures the fixtures (ui/src/stories/fixtures) the content reads
 * @param {object|null} page.multistore <twig:ui:MultistoreHeader>'s props, for a page seen in a shop's context
 * @param {boolean} page.fluid layoutFluid, the content across the whole area
 * @param {string} page.current the page's side menu entry, by its label
 */
export default function pageExample({
  head, sets = [], content, fixtures = [], multistore = null, fluid = false, current = 'Dashboard',
}) {
  const contentTwig = content.map((node) => node.twig).join('\n');
  const template = [
    "{% extends '@PrestaShop/Admin/layout.html.twig' %}",
    ...(sets.length ? ['', ...sets] : []),
    '',
    '{% block content %}',
    indent(contentTwig),
    '{% endblock %}',
  ].join('\n');

  return {
    render: () => boLayout(content.map((node) => node.html).join(''), {
      head: pageHead(head).html, multistore, fluid, current,
    }),
    parameters: {
      layout: 'fullscreen',
      docs: { story: { inline: false, height: '44rem' } },
      twig: () => template,
      twigParity: () => ({
        twig: contentTwig,
        html: content.map((node) => node.rendered ?? node.html).join(''),
        session: {},
        fixture: fixtures.map((name) => ({ name })),
      }),
    },
  };
}
