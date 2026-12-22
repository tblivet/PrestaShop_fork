/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// The back office header as the page shell renders it (Component/Layout/Ui/header.html.twig): <twig:ui:Header> with
// the search, then the modules' box, the shop state (debug and maintenance on), the quick access, the notifications
// and the employee menu. Built from the components' builders, so it follows them.
import header, { QUICK_ACCESS, SHOP_STATE } from '../../../stories/header';
import employeeDropdown from '../../../stories/employee-dropdown';
import notificationsCenter from '../../../stories/notifications-center';
import { markup } from '../../../stories/twig-snippet';

// displayBackOfficeTop: the modules' box, first, empty here
const MODULES = markup('<div class="ps-header__modules header-list component" data-ps-ref="header-modules"></div>');

export default function boHeader() {
  return header({
    logo: '/prestashop.svg',
    actions: [
      MODULES,
      SHOP_STATE,
      QUICK_ACCESS,
      notificationsCenter(),
      employeeDropdown({ firstName: 'Marc', lastName: 'Beier', avatar: '/playground/avatar.svg' }),
    ],
  }).html;
}
