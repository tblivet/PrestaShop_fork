/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// The back office side menu as the page shell renders it (Component/Layout/Ui/nav_bar.html.twig): <twig:ui:SideMenu>
// with the menu of a fresh shop, View my shop and the version. Built from the component's builder, so it follows it.
import sideMenu, { withCurrent } from '../../../stories/side-menu';

const page = (label) => ({ label, href: `#${label.toLowerCase().replace(/[^a-z]+/g, '-')}` });

// The core menu (AdminTab), as a fresh 9.x shop lists it
export const BO_MENU = [
  { items: [{ ...page('Dashboard'), icon: 'home' }] },
  {
    title: 'Sell',
    items: [
      { label: 'Orders', icon: 'shopping_basket', children: ['Orders', 'Invoices', 'Credit Slips', 'Delivery Slips', 'Shopping Carts'].map(page) },
      { label: 'Catalog', icon: 'store', children: ['Products', 'Categories', 'Monitoring', 'Attributes & Features', 'Brands & Suppliers', 'Files', 'Discounts', 'Stock'].map(page) },
      { label: 'Customers', icon: 'group', children: ['Customers', 'Addresses', 'Outstanding'].map(page) },
      { label: 'Customer Service', icon: 'support_agent', children: ['Customer Service', 'Order Messages', 'Merchandise Returns'].map(page) },
      { ...page('Stats'), icon: 'monitoring' },
    ],
  },
  {
    title: 'Improve',
    items: [
      { label: 'Modules', icon: 'extension', children: ['Module Manager'].map(page) },
      { label: 'Design', icon: 'palette', children: ['Theme & Logo', 'Email Theme', 'Pages', 'Positions', 'Image Settings', 'Link List', 'Checkout'].map(page) },
      { label: 'Shipping', icon: 'local_shipping', children: ['Carriers', 'Preferences'].map(page) },
      { label: 'Payment', icon: 'payments', children: ['Payment Methods', 'Preferences'].map(page) },
      { label: 'International', icon: 'public', children: ['Localization', 'Locations', 'Taxes', 'Translations'].map(page) },
    ],
  },
  {
    title: 'Configure',
    items: [
      { label: 'Shop Parameters', icon: 'settings', children: ['General', 'Order Settings', 'Product Settings', 'Customer Settings', 'Contact', 'Traffic & SEO', 'Search'].map(page) },
      { label: 'Advanced Parameters', icon: 'tune', children: ['Information', 'Performance', 'Administration', 'E-mail', 'Import', 'Team', 'Database', 'Logs', 'Webservice', 'Extra Properties', 'Admin API', 'Multistore', 'New & Experimental Features', 'Security'].map(page) },
    ],
  },
];

/**
 * @param {object} options current: the page shown, by its menu label (its submenu opens); shop: what the page shell
 *   puts in place of View my shop (the multistore context, multistore-header.js sideMenuContext)
 */
export default function boSideMenu({ current = 'Dashboard', shop = null } = {}) {
  return sideMenu({
    sections: withCurrent(BO_MENU, current),
    shopUrl: '#view-my-shop',
    version: '9.3.0',
    shop,
    class: 'd-print-none',
  }).html;
}
