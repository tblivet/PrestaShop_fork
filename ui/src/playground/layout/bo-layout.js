/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// Generic BO page shell — full-width header, sidebar menu, scrollable content section.
// Compose a page story with: boLayout(contentHtml, { head: pageHeadHtml, fluid: false, bare: false, multistore: null,
// current: 'Dashboard' }). The header and the side menu come from the components' builders (header/, sidebar/);
// current is the page's side menu entry, by its label.
// The head (the page head, the multistore band above it) spans the content area, outside the page's container;
// the page under it is centred (75rem) unless fluid: true or it holds a grid.
// bare: true (layoutBare) leaves the page its content edge to edge, with no room around or between its blocks.
// multistore: <twig:ui:MultistoreHeader>'s props (stories/multistore-header.js): its band joined above the page head,
// its context in the side menu in place of View my shop, which opens the context's shop.
import boHeader from './header/header.js';
import boSideMenu from './sidebar/sidebar.js';
import confirmDialog from '../../stories/confirm-dialog';
import multistoreHeader, { sideMenuContext } from '../../stories/multistore-header';

export const boLayout = (content, {
  head = '', fluid = false, bare = false, multistore = null, current = 'Dashboard',
} = {}) => {
  // The band before the head, as toolbar.html.twig, so it sticks to the top of the content while it scrolls
  const band = multistore ? multistoreHeader({ sticky: true, ...multistore }).html : '';
  const top = band + (head ? `<div class="ps-layout__head">${head}</div>` : '');

  return `
  <a class="btn btn-primary visually-hidden-focusable ps-layout__skip-link" href="#main-content">Skip to main content</a>
  <div class="ps-layout">
    <div class="ps-layout__header">${boHeader()}</div>
    <div class="ps-layout__sidebar">${boSideMenu({ current, shop: multistore ? sideMenuContext({ ...multistore, viewUrl: multistore.viewUrl ?? '#' }) : null })}</div>
    <main id="main-content" class="ps-layout__content" tabindex="-1">
      ${top}<div class="ps-layout__body${bare ? ' ps-layout__body--bare' : fluid ? ' ps-layout__body--fluid' : ''}">${content}</div>
    </main>
  </div>
  ${confirmDialog().html}
`;
};
