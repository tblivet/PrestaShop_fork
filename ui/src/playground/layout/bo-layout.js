/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// Generic BO page shell — full-width header, sidebar menu, scrollable content section.
// Compose a page story with: boLayout(contentHtml, { head: pageHeadHtml, fluid: false, bare: false, multistore: null })
// The page head spans the content area; the page under it is centred (75rem) unless fluid: true or it holds a grid.
// bare: true (layoutBare) leaves the page its content edge to edge, with no room around or between its blocks.
// multistore: <twig:ui:MultistoreHeader>'s props (stories/multistore-header.js): its band joined above the page head,
// its reminder above the side menu's View my shop, which opens the context's shop.
import headerHtml from './header/header.js';
import sidebarHtml from './sidebar/sidebar.js';
import multistoreHeader, { sideMenuContext } from '../../stories/multistore-header';

const withContext = (sidebar, multistore) => {
  if (!multistore) {
    return sidebar;
  }
  const viewUrl = multistore.viewUrl ?? '#';

  return sidebar
    .replace('<div class="ps-side-menu__footer">', `<div class="ps-side-menu__footer">${sideMenuContext(multistore)}`)
    .replace(/(<div class="ps-side-menu__footer">[\s\S]*?<a class="ps-side-menu__link" href=")#(")/, `$1${viewUrl}$2`);
};

export const boLayout = (content, { head = '', fluid = false, bare = false, multistore = null } = {}) => {
  const top = multistore ? `<div class="ps-layout__head">${multistoreHeader(multistore).html}${head}</div>` : head;

  return `
  <a class="btn btn-primary visually-hidden-focusable ps-layout__skip-link" href="#main-content">Skip to main content</a>
  <div class="ps-layout">
    <div class="ps-layout__header">${headerHtml}</div>
    <div class="ps-layout__sidebar">${withContext(sidebarHtml, multistore)}</div>
    <main id="main-content" class="ps-layout__content" tabindex="-1">
      <div class="ps-layout__container${bare ? ' ps-layout__container--bare' : fluid ? ' ps-layout__container--fluid' : ''}">${top}<div class="ps-layout__page">${content}</div></div>
    </main>
  </div>
`;
};
