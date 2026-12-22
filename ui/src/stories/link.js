/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// The markup <twig:ui:Link> renders (link.html.twig) and its Twig call, for its story and the page examples
import arrowBack from '../../icons/material-symbols/arrow-back.svg?raw';
import arrowForward from '../../icons/material-symbols/arrow-forward.svg?raw';
import download from '../../icons/material-symbols/download.svg?raw';
import openInNew from '../../icons/material-symbols/open-in-new.svg?raw';
import { markup, twigCall } from './twig-snippet';
import uiIcon from './ui-icon';

// Some <twig:ui:Icon> names a link can show; any icon works (Content/Icons)
export const LINK_ICONS = { arrow_forward: arrowForward, download, open_in_new: openInNew };

// Link.php defaults; href is required
export const LINK_DEFAULTS = { icon: null, iconPosition: 'start', back: false, external: false };

// The markup of link.html.twig for the given props and the Twig call that renders it; the text is the content block,
// other attributes (class, id, data-ps-*…) go on the link like in Twig
export default function link({ label, href = '#', icon = null, iconPosition = 'start', back = false, external = false, ...attributes }) {
  const svg = back ? arrowBack : (LINK_ICONS[icon] ?? null);
  const atStart = back || iconPosition === 'start';
  const classes = [];
  if (svg) classes.push('icon-link', 'icon-link-hover', ...(atStart ? ['icon-link-hover-start'] : []));
  if (attributes.class) classes.push(attributes.class);
  const extra = Object.entries(attributes).filter(([name]) => name !== 'class').map(([name, value]) => ` ${name}="${value}"`).join('');
  const iconHtml = svg ? uiIcon(svg, { size: 'lg', flipRtl: back }) : '';
  const hidden = external ? '<span class="visually-hidden"> (opens in a new tab)</span>' : '';

  return {
    html: `<a href="${href}"${classes.length ? ` class="${classes.join(' ')}"` : ''}${external ? ' target="_blank" rel="noopener noreferrer"' : ''}${extra}>${atStart ? iconHtml : ''}${label}${hidden}${atStart ? '' : iconHtml}</a>`,
    twig: twigCall('ui:Link', {
      href, icon: svg && !back ? icon : undefined, iconPosition: svg && !back ? iconPosition : undefined, back, external, ...attributes,
    }, LINK_DEFAULTS, [markup(label)]),
  };
}
