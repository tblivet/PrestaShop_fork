/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// Twig: <twig:ui:JumpLink> (src/PrestaShopBundle/Twig/Component/Ui/JumpLink.php) renders this markup, keep both in sync.
import arrowDownward from '../../../icons/material-symbols/arrow-downward.svg?raw';
import countryGrid from '../fixtures/country-grid.json';
import zoneGrid from '../fixtures/zone-grid.json';
import grid from '../grid';
import settingsCard from '../settings-card';
import uiIcon from '../ui-icon';
import { twigCall, withTwig } from '../twig-snippet';
import { withDefaults } from '../story-defaults';

// JumpLink.php: target and label are required
const DEFAULTS = {};

// The markup of jump_link.html.twig: the list, then the link down to the block after it
const jumpLink = ({ target, label }, list) => ({
  html: `<div class="ps-jump-link">${list.html}<div class="ps-jump-link__bar"><a class="btn btn-primary btn-sm ps-button ps-jump-link__button" href="#${target}">${uiIcon(arrowDownward, { size: 'lg' })}<span class="ps-button__label">${label}</span></a></div></div>`,
  twig: twigCall('ui:JumpLink', { target, label }, DEFAULTS, [list]),
});

// Story chrome: the blocks in an area that scrolls as the layout's content, short enough for the list to overflow it
const area = (html) => `<div class="ps-layout__content" style="height: 24rem"><div class="ps-layout__body">${html}</div></div>`;

// A page's blocks, one after the other: the markup, the Twig a page writes, and the fixtures it reads
const page = (nodes, fixtures) => ({
  html: area(nodes.map((node) => node.html).join('')),
  twig: nodes.map((node) => node.twig).join('\n'),
  rendered: nodes.map((node) => node.html).join(''),
  fixture: fixtures.map((name) => ({ name })),
});

// Countries: its list, then its settings card
const render = (args) => page([
  jumpLink(args, grid(countryGrid)),
  settingsCard(),
], ['country-grid', 'settings-form']);

export default {
  title: 'Components/JumpLink',
  parameters: {
    docs: {
      description: {
        component: [
          '**Twig usage**: `<twig:ui:JumpLink target="tax-options_title" :label="\'Tax options\'|trans({}, \'Admin.International.Feature\')">…the list…</twig:ui:JumpLink>`: a list page wraps a list that another block follows (its settings, another list). After the list, a link down to that block: it floats at the bottom of the view while the list is in view and its own place below it, so a long list does not hide what follows; then it rests under the list. A sticky element stays within its parent: with several lists in a row, each wrapped, only the one in view has its link afloat. Pure CSS (`position: sticky`). Reached, the target lands under the bars stuck to the top, as anything a link or the focus reaches in the page (`.ps-layout__content [id]`: `scroll-margin`).',
          '**Props**: `target` (required: the id it takes the page to, the first block\'s title, e.g. a `<twig:ui:CardSection>`\'s `{id}_title`), `label` (required: that block\'s title, what the employee reads there: "Tax options", "Country options", or another list\'s name). Other attributes go on its line.',
          '**Do**: wrap each list another block follows, the link named as that block. **Don\'t**: wrap settings or form sections (they follow one another and are seen), or a list nothing follows.',
        ].join('\n\n'),
      },
    },
  },
  argTypes: withDefaults({
    target: { control: 'text', description: 'The id it takes the page to' },
    label: { control: 'text', description: 'The title of the block it leads to' },
  }, DEFAULTS),
  args: { target: 'country-options_title', label: 'Country options' },
};

export const Default = withTwig(render, {
  docs: { description: { story: 'A list then its settings: scroll the area, the link floats at its bottom while the list is in view, then rests under it.' } },
});

// Zones then Countries, then the country settings: each list wrapped with the link to what follows it
export const SeveralLists = withTwig(() => page([
  jumpLink({ target: 'country_grid_results', label: 'Countries' }, grid(zoneGrid)),
  jumpLink({ target: 'country-options_title', label: 'Country options' }, grid(countryGrid)),
  settingsCard(),
], ['zone-grid', 'country-grid', 'settings-form']), {
  docs: { description: { story: 'Two lists then settings (as Order statuses, Brands or Catalog monitoring): while the first list is in view its link to the second floats, then the second one\'s to the settings. A link to a list lands on its title.' } },
});
