/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
import selectors from '../selectors';
import { setState } from './state';

// <footer data-ps-action="sticky-state" data-ps-data-sticky="bottom">: an element that sticks to an edge of what scrolls
// (position: sticky in its CSS) says in data-ps-state ("stuck") when it is stuck there, so its CSS can lift it over what
// scrolls under it (the card's action bar: a shadow). An empty line is set beside it, after it for the bottom edge,
// before it for the top: it leaves the view on that edge while the element sticks. Kept beside the other states of
// data-ps-state.

type Edge = 'bottom' | 'top';

const sentinels = new WeakMap<Element, Element>();

// The bars at the bottom of a block (a card's action bar), stuck or at rest at the end of the page, say how tall they are
// while in view, --ps-sticky-bottom on the page's root, for what floats over that edge outside the box that scrolls (the
// toasts)
const inView = new Set<Element>();
const bottoms = new IntersectionObserver((entries) => {
  entries.forEach(({ target, isIntersecting }) => (isIntersecting ? inView.add(target) : inView.delete(target)));
  const heights = [...inView].filter((bar) => bar.isConnected).map((bar) => bar.getBoundingClientRect().height);

  document.documentElement.style.setProperty('--ps-sticky-bottom', `${Math.max(0, ...heights)}px`);
});

const observer = new IntersectionObserver((entries) =>
  entries.forEach((entry) => {
    const element = sentinels.get(entry.target);

    if (!element) {
      return;
    }
    const edge = (element instanceof HTMLElement && element.dataset.psDataSticky === 'top' ? 'top' : 'bottom') as Edge;
    const bounds = entry.rootBounds ?? { top: 0, bottom: window.innerHeight };
    // Out of view past the edge the element sticks to: it is stuck. Out of view on the other side: its block has gone
    const past =
      edge === 'bottom' ? entry.boundingClientRect.top >= bounds.bottom : entry.boundingClientRect.bottom <= bounds.top;

    setState(element, 'stuck', !entry.isIntersecting && past);
  })
);

// Its block grows or shrinks (content shown later, an address builder, an error): the line may now be out of view without
// ever crossing the edge, so it is looked at again (observed anew, it is reported at once)
const resized = new ResizeObserver((entries) =>
  entries.forEach((entry) => {
    [...entry.target.children]
      .filter((child) => child.matches(selectors.stickyState))
      .forEach((element) => {
        const sentinel = sentinels.get(element);

        if (sentinel) {
          observer.unobserve(sentinel);
          observer.observe(sentinel);
        }
      });
  })
);

const watch = (root: Node): void => {
  const elements: Element[] = root instanceof Element && root.matches(selectors.stickyState) ? [root] : [];

  elements.push(
    ...(root instanceof Element || root instanceof Document || root instanceof DocumentFragment
      ? root.querySelectorAll(selectors.stickyState)
      : [])
  );
  elements
    .filter((element) => !sentinels.has(element) && element.parentElement)
    .forEach((element) => {
      const sentinel = document.createElement('div');

      sentinel.className = 'ps-sticky-sentinel';
      sentinel.setAttribute('aria-hidden', 'true');
      if (element instanceof HTMLElement && element.dataset.psDataSticky === 'top') {
        element.before(sentinel);
      } else {
        element.after(sentinel);
        bottoms.observe(element);
      }
      sentinels.set(sentinel, element);
      sentinels.set(element, sentinel);
      observer.observe(sentinel);
      resized.observe(element.parentElement as Element);
    });
};

export default function initStickyState(): void {
  watch(document);
  // Added later (a modal, a refreshed block, a story): watched too
  new MutationObserver((records) => records.forEach((record) => record.addedNodes.forEach(watch))).observe(
    document.body,
    { childList: true, subtree: true }
  );
}
