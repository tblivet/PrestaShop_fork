/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// The markup <twig:ui:CardSection> renders (card_section.html.twig) and its Twig call, for the CardSection story
import { markup, twigCall } from './twig-snippet';

// CardSection.php defaults (title is required)
export const CARD_SECTION_DEFAULTS = { description: null, headingLevel: 2 };

export const CARD_SECTION_HEADING_LEVELS = [2, 3, 4, 5];

const escape = (text) => String(text).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * @param {object} props the props and attributes as in Twig: title, description, headingLevel, id…; content is the
 *   content block (a node or HTML)
 */
export default function cardSection({
  title, description = null, headingLevel = 2, content = '', ...attributes
}) {
  const body = typeof content === 'string' ? markup(content) : content;
  const { id, class: extraClass, ...rest } = attributes;
  const classes = ['ps-card-section', extraClass].filter(Boolean).join(' ');
  // attributes.defaults(): its own attributes first, then the caller's in their order
  const extra = [['id', id], ...Object.entries(rest)]
    .filter(([, value]) => value !== undefined && value !== null)
    .map(([name, value]) => ` ${name}="${escape(value)}"`).join('');
  const labelledBy = id ? ` aria-labelledby="${id}_title"` : '';
  const titleId = id ? ` id="${id}_title"` : '';
  const text = description === null || description.trim() === '' ? '' : `<p class="ps-card-section__description">${escape(description)}</p>`;

  return {
    html: `<section class="${classes}"${labelledBy}${extra}><header class="ps-card-section__header"><div class="ps-card-section__intro">`
      + `<h${headingLevel}${titleId} class="ps-card-section__title">${escape(title)}</h${headingLevel}>${text}</div></header>`
      + `<div class="ps-card-section__content ps-stack">${body.html}</div></section>`,
    twig: twigCall('ui:CardSection', {
      id, title, description, headingLevel, class: extraClass, ...rest,
    }, CARD_SECTION_DEFAULTS, body.twig ? [body] : []),
  };
}
