/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// The markup <twig:ui:Card> renders (card.html.twig) and its Twig call, for the Card story and the stories that place
// content in a card (a settings form)
import { clusterClasses } from './layouts/layout-classes';
import { markup, twigCall } from './twig-snippet';

// Card.php defaults
export const CARD_DEFAULTS = {
  title: null, description: null, headingLevel: 2, layout: 'header',
};

export const CARD_LAYOUTS = ['header', 'sections', 'outside'];

export const CARD_HEADING_LEVELS = [2, 3, 4, 5];

const escape = (text) => String(text).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// A <twig:ui:Button> in a card's footer or header
export const cardButton = ({ label, variant = 'primary', type = 'button', attributes = {} }) => {
  const extra = Object.entries(attributes).map(([name, value]) => ` ${name}="${escape(value)}"`).join('');
  const props = `${variant === 'primary' ? '' : ` variant="${variant}"`}${type === 'button' ? '' : ` type="${type}"`}`
    + Object.entries(attributes).map(([name, value]) => ` ${name}="${value}"`).join('');

  return {
    html: `<button class="btn btn-${variant} ps-button" type="${type}" data-ps-data-busy-label="Loading..."${extra}>${label}</button>`,
    twig: `<twig:ui:Button${props}>${label}</twig:ui:Button>`,
  };
};

// The footer's buttons at its end, in a <twig:ui:Layout:Cluster justify="end">
export const cardFooterButtons = (buttons) => ({
  html: `<div class="${clusterClasses({ justify: 'end' })}">${buttons.map((button) => button.html).join('')}</div>`,
  twig: `<twig:ui:Layout:Cluster justify="end">\n${buttons.map((button) => `  ${button.twig}`).join('\n')}\n</twig:ui:Layout:Cluster>`,
});

/**
 * @param {object} props the props and attributes as in Twig: title, headingLevel, id…; content is the content block
 *   (a node or HTML), titleBlock, actions and footer the nodes of those blocks
 */
export default function card({
  title = null, description = null, headingLevel = 2, layout = 'header', content = '', titleBlock = null, actions = null, footer = null, ...attributes
}) {
  const body = typeof content === 'string' ? markup(content) : content;
  const { id, class: extraClass, ...rest } = attributes;
  const outside = layout === 'outside';
  const classes = [outside ? null : 'card', 'ps-card', layout === 'header' ? null : `ps-card--${layout}`, extraClass].filter(Boolean).join(' ');
  // attributes.defaults(): its own attributes first, then the caller's in their order
  const extra = [
    ['id', id],
    ...Object.entries(rest),
  ].filter(([, value]) => value !== undefined && value !== null).map(([name, value]) => ` ${name}="${escape(value)}"`).join('');
  const labelledBy = id && title !== null ? ` aria-labelledby="${id}_title"` : '';
  const titleId = id ? ` id="${id}_title"` : '';
  const actionsHtml = actions ? `<div class="ps-card__actions">${actions.html}</div>` : '';
  const footerHtml = footer ? `<footer class="card-footer ps-card__footer" data-ps-ref="card-action-bar" data-ps-action="sticky-state" data-ps-data-sticky="bottom">${footer.html}</footer>` : '';
  const children = [];

  if (body.twig) {
    children.push(body);
  }
  if (titleBlock) {
    children.push({ twig: `<twig:block name="title">${titleBlock.twig}</twig:block>` });
  }
  if (actions) {
    children.push({ twig: `<twig:block name="actions">\n  ${actions.twig.replace(/\n/g, '\n  ')}\n</twig:block>` });
  }
  if (footer) {
    children.push({ twig: `<twig:block name="footer">\n  ${footer.twig.replace(/\n/g, '\n  ')}\n</twig:block>` });
  }

  // Without a title, a plain box with no header
  const element = title === null ? 'div' : 'section';
  const text = description === null || description.trim() === '' ? '' : `<p class="ps-card__description">${escape(description)}</p>`;
  const header = title === null ? '' : `<header class="${outside ? '' : 'card-header '}ps-card__header">`
    + `<h${headingLevel}${titleId} class="ps-card__title">${titleBlock ? titleBlock.html : escape(title)}</h${headingLevel}>${text}${actionsHtml}</header>`;
  const box = `<div class="card-body ps-card__body">${body.html}</div>${footerHtml}`;

  return {
    html: `<${element} class="${classes}"${labelledBy}${extra}>`
      + `${header}${outside ? `<div class="card ps-card__box">${box}</div>` : box}</${element}>`,
    twig: twigCall('ui:Card', {
      id, title, description, headingLevel, layout, class: extraClass, ...rest,
    }, CARD_DEFAULTS, children),
  };
}
