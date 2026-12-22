/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// The markup of Component/Layout/Ui/notifications_center.html.twig (the page shell's NotificationsCenter, in the
// header), keep both in sync. Not checked by StoryMarkupTest: it reads the shop's settings. notifications.ts fills the
// list from the back office, which Storybook has not: the panel shows what the script leaves when nothing is new (the
// list hidden, the empty state with the All filter's sentence, the panel focusable).
import chat from '../../icons/material-symbols/chat.svg?raw';
import group from '../../icons/material-symbols/group.svg?raw';
import notifications from '../../icons/material-symbols/notifications.svg?raw';
import notificationsOff from '../../icons/material-symbols/notifications-off.svg?raw';
import shoppingBasket from '../../icons/material-symbols/shopping-basket.svg?raw';
import badge from './badge';
import uiIcon from './ui-icon';

const ICONS = { chat, group, shopping_basket: shoppingBasket };

// The kinds the shop shows (PS_SHOW_NEW_ORDERS, _CUSTOMERS, _MESSAGES), as the template describes them
export const NOTIFICATION_KINDS = [
  { type: 'order', label: 'Orders', icon: 'shopping_basket', empty: 'No new orders.', tip: 'Check your <a href="#abandoned-carts">abandoned carts</a>: your next order may be waiting there.' },
  { type: 'customer', label: 'Customers', icon: 'group', empty: 'No new customers.', tip: 'Share your shop on social media to bring in new customers.' },
  { type: 'customer_message', label: 'Messages', icon: 'chat', empty: 'No new messages.', tip: 'Your customers have no questions for now.' },
];

const STATUSES = '{&quot;open&quot;:&quot;Opened&quot;,&quot;closed&quot;:&quot;Closed&quot;,&quot;pending1&quot;:&quot;Pending 1&quot;,&quot;pending2&quot;:&quot;Pending 2&quot;}';

const counter = (type) => badge({
  label: '0', variant: 'danger', counter: true, hidden: 'hidden', 'data-ps-ref': 'notifications-count', 'data-ps-data-type': type,
}).html;

export default function notificationsCenter({ kinds = NOTIFICATION_KINDS } = {}) {
  if (kinds.length === 0) {
    return { html: '', twig: "{{ component('NotificationsCenter') }}" };
  }
  const filters = kinds.map((kind) => `<button type="button" class="ps-notifications__filter" id="ps-notifications-filter-${kind.type}" role="tab" aria-selected="false" tabindex="-1" aria-controls="ps-notifications-panel" data-ps-action="filter-notifications" data-ps-data-type="${kind.type}" data-ps-data-label="${kind.label}" data-ps-data-empty="${kind.empty}">${kind.label}${counter(kind.type)}</button>`).join('');
  const icons = kinds.map((kind) => uiIcon(ICONS[kind.icon], { size: 'lg', class: 'ps-notifications__item-icon', 'data-ps-data-type': kind.type })).join('');
  const tips = kinds.filter((kind) => kind.tip).map((kind) => `<p class="ps-notifications__empty-tip" hidden data-ps-ref="notifications-empty-tip" data-ps-data-type="${kind.type}">${kind.tip}</p>`).join('');

  return {
    html: `<div class="dropdown ps-notifications" id="header-notifications-container" data-ps-ref="notifications" data-ps-data-url="#notifications" data-ps-data-ack-url="#notifications-ack" data-ps-data-registered="Registered on %date%" data-ps-data-statuses="${STATUSES}">`
      + '<button type="button" class="ps-header-action ps-header-action--icon-only ps-notifications__toggle" data-bs-toggle="dropdown" data-bs-auto-close="outside" aria-expanded="false" data-ps-ref="notifications-toggle">'
      + `${uiIcon(notifications, { size: 'xl', class: 'ps-header-action__icon' })}<span class="ps-header-action__label">Notifications</span>`
      + `${badge({ label: '0', variant: 'danger', counter: true, class: 'ps-notifications__total', hidden: 'hidden', 'data-ps-ref': 'notifications-total' }).html}</button>`
      + '<div class="dropdown-menu dropdown-menu-end ps-notifications__panel" popover="manual">'
      + '<div class="ps-notifications__filters ps-scroll-fade ps-scroll-fade--x" data-ps-action="scroll-fade" role="tablist" aria-label="Filter notifications">'
      + `<button type="button" class="ps-notifications__filter" id="ps-notifications-filter-all" role="tab" aria-selected="true" aria-controls="ps-notifications-panel" data-ps-action="filter-notifications" data-ps-data-type="" data-ps-data-empty="Nothing new for now.">All${counter('')}</button>`
      + `${filters}</div>`
      + `<template data-ps-ref="notifications-icons">${icons}</template>`
      + '<div id="ps-notifications-panel" role="tabpanel" aria-labelledby="ps-notifications-filter-all" data-ps-ref="notifications-panel" tabindex="0">'
      + '<div class="ps-notifications__list ps-scroll-fade ps-scroll-fade--y" data-ps-action="scroll-fade" data-ps-ref="notifications-list" hidden></div>'
      + `<div class="ps-notifications__empty" data-ps-ref="notifications-empty">${uiIcon(notificationsOff, { size: 'xxl', class: 'ps-notifications__empty-icon' })}<p class="ps-notifications__empty-title" data-ps-ref="notifications-empty-title">Nothing new for now.</p>${tips}</div>`
      + '</div></div></div>',
    twig: "{{ component('NotificationsCenter') }}",
  };
}
