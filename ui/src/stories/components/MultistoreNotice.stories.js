/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// Twig: <twig:ui:MultistoreNotice> (src/PrestaShopBundle/Twig/Component/Ui/MultistoreNotice.php) renders this markup,
// keep both in sync.
import multistoreNotice, { MULTISTORE_NOTICE_DEFAULTS, MULTISTORE_NOTICE_PRESETS } from '../multistore-notice';
import { withTwig } from '../twig-snippet';
import { withDefaults } from '../story-defaults';

// A story that shows a fixed case: its controls would change nothing
const fixed = (story) => ({ controls: { disable: true }, docs: { description: { story } } });

export default {
  title: 'Components/MultistoreNotice',
  parameters: {
    docs: {
      description: {
        component: [
          '**Twig usage**: `{% if is_multistore_used() and not oneShop %}<twig:ui:MultistoreNotice preset="single-shop-only"/>{% endif %}`, above a page that works on one shop at a time. `is_multistore_used()` is true when several shops are in use; not `ps.isMultiShop`, true with a single shop. A page of what every shop shares (a state) has no notice: `{% set multistoreShared = true %}` at the top of its template, and the band says it applies to all shops.',
          '**Props**: `preset` (required: `single-shop-only`, a warning: the page works on one shop at a time, with "Choose a shop", which opens the band\'s switcher). The preset owns the words: a page passes none. Other attributes go on the alert.',
          '**Behaviour**: "Choose a shop" stays hidden until `multistore-header.ts` finds the band\'s switcher: an employee with nothing else to switch to has none.',
          '**Do**: the same notice on every page that needs one shop. **Don\'t**: a page\'s own sentence for this case, or a notice where the band already says the scope (a shared page, a page locked to All shops).',
        ].join('\n\n'),
      },
    },
  },
  argTypes: withDefaults({
    preset: { control: 'select', options: MULTISTORE_NOTICE_PRESETS, type: { name: 'string', required: true }, description: 'What the page\'s changes apply to' },
  }, MULTISTORE_NOTICE_DEFAULTS),
  args: { preset: 'single-shop-only' },
};

// Without the band's switcher (an employee locked to one shop): no button
export const Default = withTwig((args) => multistoreNotice(args));

// Twig renders the button hidden, multistore-header.ts shows it: the story shows it, the parity test compares the render
export const WithSwitcher = withTwig(() => ({
  ...multistoreNotice({ preset: 'single-shop-only' }, { withSwitcher: true }),
  rendered: multistoreNotice({ preset: 'single-shop-only' }).html,
}), fixed('A page that works on one shop at a time, on a page with the band\'s switcher: "Choose a shop" opens it.'));
