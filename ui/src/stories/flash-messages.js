/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// The markup <twig:ui:FlashMessages> renders (flash_messages.html.twig) for the messages of the session, and its Twig call,
// for its story and the page examples
import alert from './alert';
import button from './button';
import { twigCall } from './twig-snippet';

// FlashMessages.php defaults (no type given: all of them)
export const FLASH_MESSAGES_DEFAULTS = { types: [], dismissible: true };

// FlashMessages::TYPES: flash bag type => alert, in display order
const TYPES = {
  error: ['danger', 'cancel'],
  failure: ['danger', 'cancel'],
  success: ['success', 'check_circle'],
  warning: ['warning', 'warning'],
  info: ['info', 'info'],
};

// A message of each type
export const FLASH_SAMPLES = {
  error: ['The email address or password is incorrect.'],
  failure: ['We couldn\'t send the reset link. Try again later.'],
  success: ['Your password has been changed. You can now sign in.'],
  warning: ['SSL is on, but your IP address is allowed to sign in without it, for maintenance or local access.'],
  info: ['<strong>Check your inbox.</strong><br/>If an account exists for this email address, you\'ll receive a link to reset your password.'],
};

// FlashMessages::MAX_MESSAGES and FIRST_MESSAGES
const MAX_MESSAGES = 5;
const FIRST_MESSAGES = 3;

const print = (messages) => messages.map((message) => `<div class="ps-flash-messages__message">${message}</div>`).join('');

// The messages of a type: past five, the first three and a button that shows the others
const content = (type, messages) => {
  if (messages.length <= MAX_MESSAGES) {
    return print(messages);
  }
  const id = `flash-messages-rest-${type}`;
  const toggle = button({
    label: `<span class="ps-flash-messages__more">Show ${messages.length - FIRST_MESSAGES} more</span><span class="ps-flash-messages__less">Show less</span>`,
    variant: 'outline-primary',
    size: 'sm',
    class: 'ps-flash-messages__toggle',
    'data-bs-toggle': 'collapse',
    'data-bs-target': `#${id}`,
    'aria-controls': id,
    'aria-expanded': 'false',
  }).html;

  return `${print(messages.slice(0, FIRST_MESSAGES))}<div class="ps-flash-messages__rest" aria-live="off"><div class="collapse" id="${id}" data-ps-ref="flash-rest">${print(messages.slice(FIRST_MESSAGES))}</div>${toggle}</div>`;
};

/**
 * @param {object} props types and dismissible as in Twig; flashes the session's messages, {type: [messages]}
 */
export default function flashMessages({ types = [], dismissible = true, flashes }) {
  const printed = Object.keys(TYPES).filter((type) => flashes[type] && (types.length === 0 || types.includes(type)));
  const alerts = printed.map((type) => {
    const [alertType, icon] = TYPES[type];

    return alert({
      type: alertType, icon, dismissible, 'data-ps-ref': 'flash-alert', content: content(type, flashes[type]),
    }).html;
  });

  return {
    html: alerts.length > 0 ? `<div class="ps-flash-messages" data-ps-ref="flash-messages">${alerts.join('')}</div>` : '',
    twig: twigCall('ui:FlashMessages', { types, dismissible }, FLASH_MESSAGES_DEFAULTS),
    session: { flashes },
  };
}
