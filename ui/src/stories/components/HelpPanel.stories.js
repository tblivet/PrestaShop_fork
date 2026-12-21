/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// Twig: <twig:ui:HelpPanel> (src/PrestaShopBundle/Twig/Component/Ui/HelpPanel.php) renders this markup, keep both in sync.
import questionMark from '../../../icons/material-symbols/question-mark.svg?raw';
import helpPanel, { HELP_PANEL_DEFAULTS } from '../help-panel';
import uiIcon from '../ui-icon';
import { withTwig } from '../twig-snippet';
import { withDefaults } from '../story-defaults';

// Toolbar::getKitHelp(): a page's documentation, as the Countries page gives it
const URL = 'https://help.prestashop-project.org/en/doc/AdminCountries?version=9.3.0&country=en';

// Story chrome: shown open in a frame of a page's height, the documentation loaded, so the docs page shows it too
const inPlace = (node) => ({
  ...node,
  html: `<div class="bg-body-tertiary" style="block-size: 36rem; display: flex; justify-content: flex-end">${node.html
    .replace('class="offcanvas offcanvas-end ps-help-panel"', 'class="offcanvas offcanvas-end ps-help-panel show position-static"')
    .replace('data-ps-target="help-panel-frame">', `data-ps-target="help-panel-frame" src="${URL}">`)}</div>`,
  rendered: node.html,
});

// The real behaviour: Help opens it over the story, dimmed by its backdrop
const withHelpButton = (node) => ({
  ...node,
  html: `<button type="button" class="btn btn-secondary btn-sm ps-button ps-icon-button" aria-label="Help" data-bs-toggle="offcanvas" data-bs-target="#ps-help-panel" aria-controls="ps-help-panel">${uiIcon(questionMark, { size: 'lg' })}</button>`
    + `<p>The page is dimmed under the panel; a click on it closes the panel.</p>${node.html}`,
  rendered: node.html,
});

export default {
  title: 'Components/HelpPanel',
  parameters: {
    docs: {
      description: {
        component: [
          '**Twig usage**: the documentation of a page, beside it. `<twig:ui:PageHead help="…">` renders it with its Help button: a page does not call it itself.',
          '```twig\n<twig:ui:HelpPanel url="{{ helpUrl }}"/>\n<twig:ui:IconButton icon="question_mark" label="Help" data-bs-toggle="offcanvas" data-bs-target="#ps-help-panel" aria-controls="ps-help-panel"/>\n```',
          '**Props**: `url` (required: the documentation page), `id` (default `ps-help-panel`: what the button\'s `data-bs-target` names). Other attributes go on the panel.',
          '**Behaviour**: Bootstrap\'s [offcanvas](https://getbootstrap.com/docs/5.3/components/offcanvas/) on the end side with its backdrop: over the page, which keeps its width, dimmed; a click on the backdrop closes it. No body scrolling: a kit page scrolls its content area, not the document, so the wheel would stop on the backdrop anyway. 28rem wide, the whole screen on a phone. The documentation loads the first time it opens (`help-panel.ts`); "Open in a new tab" opens it there instead, when the help site is slow or a page is easier to read whole. The focus stays in it while it is open; Escape, the close button or the backdrop closes it (Escape not from inside the documentation: a frame from another site keeps its keys, Shift+Tab goes back to the close button) and the focus goes back to Help (to "More actions" when it was opened from that menu).',
          '**Do**: one per page, for its documentation. **Don\'t**: a form or an action of the page in it; a page of the back office in its frame (a link goes there).',
        ].join('\n\n'),
      },
    },
  },
  argTypes: withDefaults({
    url: { control: 'text', type: { name: 'string', required: true }, description: 'The documentation page' },
    id: { control: 'text', description: 'Its id, what the button\'s data-bs-target names' },
  }, HELP_PANEL_DEFAULTS),
  args: { ...HELP_PANEL_DEFAULTS, url: URL },
};

export const Default = withTwig((args) => inPlace(helpPanel(args)));

export const OverThePage = {
  ...withTwig((args) => withHelpButton(helpPanel(args)), {
    docs: { description: { story: 'Help opens it over the page, dimmed by the backdrop; a click beside it closes it. Not on the docs page, where it would cover it.' } },
  }),
  tags: ['!autodocs'],
};
