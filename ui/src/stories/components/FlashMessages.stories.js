/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
import messages, { FLASH_MESSAGES_DEFAULTS as DEFAULTS, FLASH_SAMPLES } from '../flash-messages';
import { withTwig } from '../twig-snippet';
import { withDefaults } from '../story-defaults';
// Twig: <twig:ui:FlashMessages> (src/PrestaShopBundle/Twig/Component/Ui/FlashMessages.php) renders this markup, keep both in sync.

// One message of every type in the flash bag: the types the call leaves out are not printed
const flashMessages = (props) => messages({ ...props, flashes: FLASH_SAMPLES });

export default {
  title: 'Components/FlashMessages',
  parameters: {
    docs: {
      description: {
        component: [
          '**Twig usage**: `<twig:ui:FlashMessages/>` prints the session\'s flash messages, one `<twig:ui:Alert>` per type with messages, in the order error, failure, success, warning, info. Reading a type empties it, so each message shows once; with no message it renders nothing.',
          '**Props**: `types` (flash types to print, default all), `dismissible` (default `true`). Other attributes go on the wrapper.',
          '**Do**: place it once per page, where the layout gives it a slot (under the page or form title). **Don\'t**: give it margins or read the flash bag yourself in a template; a second `<twig:ui:FlashMessages/>` on the same page prints nothing.',
          '**Many messages**: past five of one type, the first three show, then "Show 75 more" opens the others (Bootstrap\'s collapse). Put the message that sums up the others first.',
          '**States**: every type stacked in display order (spaced by the component), one type, a message with a list, many messages, not dismissible; the info message shows a first sentence in `<strong>`.',
        ].join('\n\n'),
      },
    },
  },
  argTypes: withDefaults({
    types: {
      control: 'check',
      options: Object.keys(FLASH_SAMPLES),
      description: 'Flash types to print (none checked: all of them)',
    },
    dismissible: { control: 'boolean' },
  }, DEFAULTS),
  args: DEFAULTS,
};

export const Default = withTwig((args) => flashMessages(args));

// Not allowed in a paragraph: each message has a box of its own
export const WithAList = withTwig(() => messages({
  flashes: { error: ['The pack was not imported:<ul><li>The file is empty.</li><li>The country is unknown.</li></ul>', 'Try again later.'] },
}), { parameters: { controls: { disable: true }, docs: { description: { story: 'Two messages of one type, the first with a list, as a module may send.' } } } });

// A summary, then a line per file: the copy of a language whose files are missing
const MANY_MESSAGES = [
  'A part of the data has been copied but some of the language files could not be found.',
  ...['account', 'bankwire', 'cheque', 'contact', 'credit_slip', 'order_conf', 'payment', 'refund', 'shipped', 'voucher']
    .map((name) => `Impossible to copy "/var/www/html/mails/fr/${name}.html" to "/var/www/html/mails/de/${name}.html".`),
];

export const ManyMessages = withTwig(() => messages({ flashes: { error: MANY_MESSAGES } }), {
  parameters: { controls: { disable: true }, docs: { description: { story: 'More than five messages of one type: the first three, and a button for the others.' } } },
});

export const OneType = {
  args: { types: ['error'] },
  ...withTwig((args) => flashMessages(args)),
};

export const NotDismissible = {
  args: { types: ['success'], dismissible: false },
  ...withTwig((args) => flashMessages(args)),
};
