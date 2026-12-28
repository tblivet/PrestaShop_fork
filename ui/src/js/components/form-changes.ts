/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
import selectors from '../selectors';
import { announce, unannounce } from './announcer';
import { setState } from './state';

// <form data-ps-action="track-changes"> (<twig:ui:Form>, trackChanges on): compared with what the page opened with, the
// form says when a change is not saved. Its cards' action bars show the status of its <template> (an orange line,
// "Unsaved changes", said once), gone again when the form is back as it was. While a change is not saved, leaving the
// page asks first: a link of the page through the page's confirm dialog (confirm-dialog.ts), reloading, going back or
// closing the tab through the browser's own dialog (its text cannot be changed). Each form is its own: only the cards of
// the form changed say it, and sending one form still asks for a change of another left unsaved. A form
// with no submit button is not tracked. A script that writes a field without an event (the address format builder's
// hidden field) is caught by looking again after each click, key or drop in the form. What the page opened with is
// read just before the employee first acts on the page (a pointer, a key), so what the page's scripts set up
// on load (a field enabled, a hidden field written) is part of it, whatever their order. A form the server refused
// (data-ps-data-unsaved) opens with changes not saved. The employee who chooses to stay in the browser's dialog gets the
// page back as it was: "ps:leave-cancelled" tells the scripts that had locked a form or a grid being sent.

type Tracked = { form: HTMLFormElement; initial: string | null; unsaved: boolean; dirty: boolean; own?: OwnForm };

// A form that a script fills and saves itself, without a new page (trackOwnForm)
export interface OwnForm {
  // Whether a change of it is not saved
  isDirty: () => boolean;
  // Asks before a link of the page is followed, in place of the page's confirm dialog
  askToLeave: (href: string) => void;
}

const tracked = new Map<HTMLFormElement, Tracked>();
// Leaving through the confirm dialog: the browser's dialog does not ask again
let leaving = false;
// The form being sent: its own changes are on their way
let sending: HTMLFormElement | null = null;

const snapshot = (form: HTMLFormElement): string =>
  JSON.stringify([...new FormData(form).entries()].map(([name, value]) => [name, typeof value === 'string' ? value : value.name]));

const hasSave = (form: HTMLFormElement): boolean =>
  form.querySelector('[type="submit"]') !== null || (form.id !== '' && document.querySelector(`[type="submit"][form="${form.id}"]`) !== null);

const statusesOf = (form: HTMLFormElement): HTMLElement[] => {
  const template = form.querySelector<HTMLTemplateElement>(selectors.formChangesTemplate);

  if (!template) {
    return [];
  }

  // One status per action bar of the cards it holds
  return [...form.querySelectorAll<HTMLElement>(selectors.cardFooter)].map((footer) => {
    const placed = footer.querySelector<HTMLElement>(selectors.formChangesStatus);

    if (placed) {
      return placed;
    }
    const status = template.content.firstElementChild?.cloneNode(true) as HTMLElement;

    footer.prepend(status);

    return status;
  });
};

// What its cards show, and the words of their status
const show = (entry: Tracked, dirty: boolean): string => {
  const statuses = statusesOf(entry.form);

  entry.dirty = dirty;
  setState(entry.form, 'changed', dirty);
  statuses.forEach((status) => {
    status.hidden = !dirty;
  });

  return statuses[0]?.textContent?.trim() ?? '';
};

const update = (entry: Tracked): void => {
  if (!entry.own && entry.initial === null) {
    return;
  }
  const dirty = entry.own ? entry.own.isDirty() : entry.unsaved || snapshot(entry.form) !== entry.initial;

  if (dirty === entry.dirty) {
    return;
  }
  const words = show(entry, dirty);

  if (dirty) {
    announce(words, { after: true });
  } else {
    unannounce(words);
  }
};

// A form gone from the page (a story shown before) no longer counts, nor the one being sent
const anyDirty = (): Tracked | undefined =>
  [...tracked.values()].find((entry) => entry.dirty && entry.form.isConnected && entry.form !== sending);

const track = (form: HTMLFormElement): void => {
  if (tracked.has(form) || !hasSave(form)) {
    return;
  }
  const entry = { form, initial: null, unsaved: form.dataset.psDataUnsaved !== undefined, dirty: false };

  tracked.set(form, entry);
  if (entry.unsaved) {
    show(entry, true);
  }
};

// Follows a form that knows its own changes; the function returned looks at them again, once they are saved or replaced
export const trackOwnForm = (form: HTMLFormElement, own: OwnForm): (() => void) => {
  const entry: Tracked = { form, initial: null, unsaved: false, dirty: false, own };

  tracked.set(form, entry);

  return () => update(entry);
};

// The links that leave the page: not to this page's parts, not opening elsewhere, not with a key that opens a new tab
const leavingLink = (event: MouseEvent): HTMLAnchorElement | null => {
  const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null;

  if (
    !link ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    link.hasAttribute('download') ||
    (link.target && link.target !== '_self') ||
    link.matches('[data-bs-toggle]') ||
    link.hasAttribute('data-ps-confirm')
  ) {
    return null;
  }
  const url = new URL(link.href, window.location.href);

  // A mail or phone link, a script: the page stays
  if (!['http:', 'https:'].includes(url.protocol)) {
    return null;
  }
  if (url.origin === window.location.origin && url.pathname === window.location.pathname && url.search === window.location.search) {
    return null;
  }

  return link;
};

// The tracked forms of a part of the page (a story), from what they show now
export const trackForms = (root: ParentNode = document): void => {
  root.querySelectorAll<HTMLFormElement>(selectors.trackChanges).forEach(track);
};

export default function initFormChanges(): void {
  trackForms();

  // The start, read before the first act of the employee changes anything
  const start = (): void => {
    tracked.forEach((entry) => {
      if (entry.initial === null && entry.form.isConnected) {
        entry.initial = snapshot(entry.form);
      }
    });
  };

  // A pointer or a key, never a focus: a script may focus a field on load (the keyboard's Tab comes before its focus)
  // (a rich text field says it itself, what happens in its frame is not seen here: rich-text.ts)
  ['pointerdown', 'keydown', 'ps:edit-start'].forEach((type) => document.addEventListener(type, start, true));

  let pending = 0;
  const lookAgain = (event: Event): void => {
    const form = event.target instanceof Element ? event.target.closest<HTMLFormElement>('form') : null;
    const entry = form ? tracked.get(form) : undefined;

    if (!entry) {
      return;
    }
    cancelAnimationFrame(pending);
    pending = requestAnimationFrame(() => update(entry));
  };

  ['input', 'change', 'click', 'keyup', 'drop'].forEach((type) => document.addEventListener(type, lookAgain, true));

  // Sending the form is not leaving it: after the page's own checks (an invalid form is not sent)
  window.addEventListener('submit', (event) => {
    if (!event.defaultPrevented && event.target instanceof HTMLFormElement && tracked.has(event.target)) {
      sending = event.target;
    }
  });

  // A link of the page: asked through the confirm dialog, before it listens (on document)
  let asked: HTMLAnchorElement | null = null;

  window.addEventListener(
    'click',
    (event) => {
      const entry = anyDirty();
      const link = entry ? leavingLink(event) : null;

      if (!entry || !link) {
        return;
      }
      if (entry.own) {
        event.preventDefault();
        event.stopImmediatePropagation();
        entry.own.askToLeave(link.href);

        return;
      }
      const { psDataLeaveTitle = '', psDataLeaveMessage = '', psDataLeaveLabel = '' } = entry.form.dataset;

      link.setAttribute('data-ps-confirm', psDataLeaveMessage);
      link.setAttribute('data-ps-data-confirm-title', psDataLeaveTitle);
      link.setAttribute('data-ps-data-confirm-label', psDataLeaveLabel);
      link.setAttribute('data-ps-data-confirm-variant', 'danger');
      asked = link;
    },
    true
  );

  document.addEventListener(
    'click',
    (event) => {
      if (asked && event.target instanceof Element && event.target.closest(selectors.confirmAccept)) {
        leaving = true;
      }
    },
    true
  );

  // The dialog closed: the link asks again only while a change is not saved
  document.addEventListener('hidden.bs.modal', () => {
    if (!asked) {
      return;
    }
    ['data-ps-confirm', 'data-ps-data-confirm-title', 'data-ps-data-confirm-label', 'data-ps-data-confirm-variant'].forEach(
      (name) => asked?.removeAttribute(name)
    );
    asked = null;
  });

  window.addEventListener('beforeunload', (event) => {
    const asks = !leaving && anyDirty() !== undefined;

    if (asks) {
      event.preventDefault();
    }
    // Runs once the dialog is answered, if the page is still there: the employee stayed, or the link was a download. It
    // also runs while a slow server prepares the next page: what was locked can be used again for that moment
    window.setTimeout(() => {
      leaving = false;
      if (asks) {
        sending = null;
        document.dispatchEvent(new CustomEvent('ps:leave-cancelled'));
      }
    });
  });

  // Back to the page from the browser's cache: what the form sent shows is saved, the others are as they were left
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
      leaving = false;

      const sent = sending ? tracked.get(sending) : undefined;

      if (sent) {
        sent.initial = snapshot(sent.form);
        sent.unsaved = false;
      }
      sending = null;
      tracked.forEach((entry) => update(entry));
    }
  });
}
