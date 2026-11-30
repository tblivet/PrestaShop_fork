/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// Twig: <twig:ui:Announcer> (src/PrestaShopBundle/Twig/Component/Ui/Announcer.php) renders this markup, keep both in sync.
import { announce } from '../../js/components/announcer';
import announcer from '../announcer';
import { withTwig } from '../twig-snippet';
import { stackClasses } from '../layouts/layout-classes';

// Story chrome: buttons that call announce(), and what the region last said, since it is hidden. The page's own region
// is the one the preview keeps (.storybook/preview.js), as the layouts do: the story shows its markup, not a second one.
const demo = (messages) => {
  const root = document.createElement('div');
  const heard = document.createElement('p');

  root.className = stackClasses({ align: 'start' });
  heard.className = 'text-body-secondary';
  heard.textContent = 'Screen readers hear: (nothing yet)';
  root.append(...messages.map(({ message, urgent = false }) => {
    const button = document.createElement('button');

    button.type = 'button';
    button.className = 'btn btn-outline-primary';
    button.textContent = `Announce "${message}"${urgent ? ' (urgent)' : ''}`;
    button.addEventListener('click', () => {
      announce(message, { urgent });
      heard.textContent = `Screen readers hear${urgent ? ' at once' : ''}: ${message}`;
    });

    return button;
  }), heard);

  return root;
};

export default {
  title: 'Components/Announcer',
  parameters: {
    docs: {
      description: {
        component: [
          '**Twig usage**: `<twig:ui:Announcer/>`, placed once by the kit layouts (the back office shell and the sign-in pages), never by a page or a component. It holds the page\'s two live regions: a polite status (`role="status"`) and an alert for errors (`role="alert"`, read at once). Hidden, empty until a script writes in them, and in the page from the start, so screen readers announce what is written in them.',
          '**JS**: `import { announce } from \'./announcer\'` then `announce(message)` in the kit scripts (`ui/src/js/components/announcer.ts`), `announce(message, {urgent: true})` for an error (a danger toast does it); from a script outside the kit bundle (a new-theme page, a module): `document.dispatchEvent(new CustomEvent(\'ps:announce\', {detail: {message, urgent}}))`. The message is translated text, said once; the same message twice in a row is said again.',
          '**Props**: none. Other attributes (`id`, `data-*`) go on the outer `<div>`.',
          '**Do**: say the result of an action that changes the page without moving the focus ("This page is now in your quick access."), a progress ("Loading..." when a script makes a button busy, `busy-button.ts`), a count after filtering; urgent, only an error the person must hear now (a save that failed). **Don\'t**: urgent for a success or a progress, it interrupts; another live region for the same purpose, a blocking error (show a danger `<twig:ui:Alert>`, `role="alert"`), a message that is also shown and read where the focus goes, a stream of messages while typing (debounce).',
          '**States**: the regions, empty; the demo writes in the regions of the page, the ones Storybook keeps like the layouts do.',
        ].join('\n\n'),
      },
    },
  },
};

export const Default = withTwig(() => announcer(), {
  docs: { description: { story: 'The markup: hidden, so the canvas is empty. Turn on a screen reader and use the Announce story to hear it.' } },
});

// "Show code" gives the region the buttons write in; the canvas, the demo
export const Announce = {
  ...withTwig(() => announcer(), {
    docs: { description: { story: 'Each button calls `announce()`, the last one urgent; the line below repeats, visibly, what screen readers hear. Pressing the same button twice says it twice.' } },
  }),
  render: () => demo([
    { message: 'This page is now in your quick access.' },
    { message: 'Loading...' },
    { message: 'Could not update the status. Try again.', urgent: true },
  ]),
};
