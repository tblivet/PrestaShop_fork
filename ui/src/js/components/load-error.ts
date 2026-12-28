/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
import { announce } from './announcer';

// The message under a select whose value could not load what depends on it, made once per select, as the kit theme's
// errors (invalid-feedback, described by it), and read at once; null takes it away
export const setLoadError = (select: HTMLSelectElement, message: string | null): void => {
  const id = `${select.id}_load_error`;
  const describedBy = (select.getAttribute('aria-describedby') ?? '').split(' ').filter((part) => part && part !== id);
  let error = document.getElementById(id);

  if (!message) {
    if (!error) {
      return;
    }
    error.remove();
    select.removeAttribute('aria-invalid');
  } else {
    if (!error) {
      error = document.createElement('div');
      error.id = id;
      error.className = 'invalid-feedback d-block';
      select.after(error);
    }
    error.textContent = message;
    select.setAttribute('aria-invalid', 'true');
    describedBy.unshift(id);
    announce(message, { urgent: true });
  }

  if (describedBy.length > 0) {
    select.setAttribute('aria-describedby', describedBy.join(' '));
  } else {
    select.removeAttribute('aria-describedby');
  }
};
