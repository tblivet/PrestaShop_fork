/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// The markup <twig:ui:HelpPanel> renders (help_panel.html.twig) and its Twig call, for the HelpPanel story and the
// PageHead one, which renders it with Help
import openInNew from '../../icons/material-symbols/open-in-new.svg?raw';
import uiIcon from './ui-icon';
import { twigCall } from './twig-snippet';

// HelpPanel.php defaults; url is required
export const HELP_PANEL_DEFAULTS = { id: 'ps-help-panel' };

export default function helpPanel({ url, id = HELP_PANEL_DEFAULTS.id }) {
  return {
    html: `<div class="offcanvas offcanvas-end ps-help-panel" id="${id}" tabindex="-1" aria-labelledby="${id}-title" data-ps-ref="help-panel" data-ps-data-url="${url}">`
      + `<div class="offcanvas-header ps-help-panel__header"><h2 class="offcanvas-title ps-help-panel__title" id="${id}-title">Help</h2>`
      + `<a href="${url}" class="icon-link icon-link-hover ps-help-panel__new-tab" target="_blank" rel="noopener noreferrer">Open in a new tab${uiIcon(openInNew, { size: 'lg' })}</a>`
      + '<button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="Close"></button></div>'
      + '<div class="offcanvas-body ps-help-panel__body"><iframe class="ps-help-panel__frame" title="Documentation" data-ps-target="help-panel-frame"></iframe></div></div>',
    twig: twigCall('ui:HelpPanel', { url, id }, HELP_PANEL_DEFAULTS),
  };
}
