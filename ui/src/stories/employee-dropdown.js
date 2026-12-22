/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// The markup of Component/Layout/Ui/employee_dropdown.html.twig (the page shell's EmployeeDropdown, last in the
// header), keep both in sync. Not checked by StoryMarkupTest: it reads the signed-in employee.
import keyboardArrowDown from '../../icons/material-symbols/keyboard-arrow-down.svg?raw';
import logout from '../../icons/material-symbols/logout.svg?raw';
import person from '../../icons/material-symbols/person.svg?raw';
import dropdownMenu from './dropdown-menu';
import uiIcon from './ui-icon';

const ICONS = { logout, person };

/**
 * @param {object} employee firstName, lastName, avatar (its picture URL); moduleItems: the entries modules add after
 *   Your profile (EmployeeDropdown::getModuleItems())
 */
export default function employeeDropdown({ firstName, lastName = '', avatar, moduleItems = [] }) {
  // The bar shows the first name and the last name's initial ("Marc B.")
  const shortName = lastName ? `${firstName} ${lastName[0].toUpperCase()}.` : firstName;
  const items = [
    { type: 'heading', label: `${firstName} ${lastName}`.trim() },
    { label: 'Your profile', href: '#your-profile', icon: 'person' },
    ...moduleItems,
    { type: 'divider' },
    { label: 'Sign out', href: '#sign-out', icon: 'logout' },
  ];

  return {
    html: '<div class="dropdown ps-employee-dropdown" id="header-employee-container">'
      + '<button type="button" class="ps-header-action" data-bs-toggle="dropdown" aria-expanded="false">'
      + `<img class="ps-employee-dropdown__avatar" src="${avatar}" alt="" width="24" height="24">`
      + `<span class="ps-header-action__label">${shortName}</span>${uiIcon(keyboardArrowDown, { class: 'ps-header-action__arrow' })}</button>`
      + `${dropdownMenu({ items, align: 'end' }, ICONS)}</div>`,
    twig: "{{ component('EmployeeDropdown') }}",
  };
}
