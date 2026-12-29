/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
import selectors from '../selectors';
import { setState } from './state';

// A rich text field (the kit theme's formatted_textarea_widget): data-ps-ref="rich-text" on the textarea, the TinyMCE the
// shop ships (data-ps-data-script) over it, loaded once. The textarea stays the field of the form: it follows the text and
// tells the page ("input"), so the count, the checks and the unsaved changes work as for any field. Until TinyMCE is
// there, or if it cannot load, the textarea is used as it is.
// - A text not changed keeps the exact value the page opened with: TinyMCE writes the same HTML differently.
// - A whole HTML document (an email) keeps its doctype, its head and its body tag, and gets no paragraph added.
// Modules set TinyMCE up as in the old theme: the "initTinyMCE" and "tinymceEditorSetup" events, defaultTinyMceConfig.

const PLUGINS = 'align colorpicker link image filemanager table media lists advlist code autoresize hr';
const TOOLBAR =
  'formatselect | bold italic underline strikethrough colorpicker | link blockquote align bullist numlist | table image media hr | code';
const MIN_HEIGHT = 200;
const MAX_HEIGHT = 480;

const isReadOnly = (textarea: HTMLTextAreaElement): boolean => textarea.readOnly || textarea.matches(':disabled');
const isDocument = (html: string): boolean => /<body[\s>]/i.test(html);

// Whether the last thing done was Tab, in the page or in an editor (a frame: the page does not hear its keys)
let isTabbing = false;
const watched = new WeakSet<Document>();

const watchTab = (target: Document): void => {
  if (watched.has(target)) {
    return;
  }
  watched.add(target);
  target.addEventListener('keydown', (event) => (isTabbing = event.key === 'Tab'), true);
  target.addEventListener('pointerdown', () => (isTabbing = false), true);
};

const toolbarKeys = (): string => (/Mac OS X/.test(navigator.userAgent) ? 'Option+F10' : 'Alt+F10');

// Tab does not go to the toolbar (TinyMCE): its shortcut shows when the text is reached with Tab, until the text changes
// or the toolbar has the focus. Hidden from screen readers, which have it in the name of the text
const showToolbarHelp = (editor: TinyMceEditor, message: string): void => {
  const container = editor.getContainer();
  const help = document.createElement('span');
  const hide = (): void => help.remove();

  help.className = 'ps-rich-text-help';
  help.setAttribute('aria-hidden', 'true');
  help.textContent = message;
  editor.on('focus', () => {
    if (isTabbing) {
      container.append(help);
    }
  });
  editor.on('blur input', hide);
  container.addEventListener('focusin', ({ target }) => {
    if (!(target instanceof HTMLIFrameElement)) {
      hide();
    }
  });
};

// The fields already set up: Storybook looks for them again at each story
const started = new WeakSet<HTMLTextAreaElement>();
const loading = new Map<string, Promise<void>>();

const load = (url: string): Promise<void> => {
  if (window.tinymce) {
    return Promise.resolve();
  }
  const pending =
    loading.get(url) ??
    new Promise<void>((resolve, reject) => {
      const script = document.createElement('script');

      // Where TinyMCE finds its plugins and its skin
      window.tinyMCEPreInit = { base: url.replace(/\/[^/]*$/, ''), suffix: '.min' };
      script.src = url;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error(`${url} cannot be loaded`));
      document.head.append(script);
    });

  loading.set(url, pending);

  return pending;
};

// The field follows the editor; back to the text it opened with, it is back to its exact value
const follow = (editor: TinyMceEditor, textarea: HTMLTextAreaElement): void => {
  const value = textarea.value;
  const opened = editor.getContent();

  const write = (): void => {
    const content = editor.getContent();
    const next = content === opened ? value : content;

    textarea.dataset.psDataLength = String(editor.getBody().textContent?.length ?? 0);
    if (next !== textarea.value) {
      textarea.value = next;
      textarea.dispatchEvent(new Event('input', { bubbles: true }));
    }
  };

  write();
  // The count started with the HTML (character-count.ts)
  textarea.dispatchEvent(new CustomEvent('ps:length-known', { bubbles: true }));
  editor.on('input change undo redo keyup setcontent', write);
};

// The editor is a frame: its label, its error and the focus do not reach it by themselves
const connect = (editor: TinyMceEditor, textarea: HTMLTextAreaElement): void => {
  const label = textarea.labels[0];
  const body = editor.getBody();
  const name = label?.textContent?.trim();

  const help = isReadOnly(textarea) ? '' : (textarea.dataset.psDataToolbarHelp ?? '').replace('%keys%', toolbarKeys());

  watchTab(body.ownerDocument);
  if (help) {
    showToolbarHelp(editor, help);
  }
  if (name) {
    body.setAttribute('aria-label', help ? `${name}. ${help}` : name);
    editor.getContainer().querySelector('iframe')?.setAttribute('title', name);
  }
  // The language of the text, for a screen reader's voice
  if (textarea.lang) {
    body.setAttribute('lang', textarea.lang);
  }
  // TinyMCE names the box of a button, not the button in it
  editor.getContainer().querySelectorAll(selectors.richTextButton).forEach((box) => {
    box.querySelectorAll('button').forEach((button) => button.setAttribute('aria-label', box.getAttribute('aria-label') ?? ''));
  });
  label?.addEventListener('click', () => editor.focus());
  // The page gives the focus to the first field in error: here, to its editor
  textarea.focus = () => editor.focus();

  const showInvalid = (): void => {
    const invalid = textarea.getAttribute('aria-invalid');

    [body, editor.getContainer()].forEach((element) => {
      if (invalid) {
        element.setAttribute('aria-invalid', invalid);
      } else {
        element.removeAttribute('aria-invalid');
      }
    });
  };

  showInvalid();
  new MutationObserver(showInvalid).observe(textarea, { attributeFilter: ['aria-invalid'] });
  // What happens in the frame is not seen by the page (form-changes.ts)
  editor.on('focus', () => {
    setState(editor.getContainer(), 'focused', true);
    textarea.dispatchEvent(new CustomEvent('ps:edit-start', { bubbles: true }));
  });
  editor.on('blur', () => setState(editor.getContainer(), 'focused', false));
  // Its windows put Ok first: Cancel comes first in the kit's modals, for the keyboard too
  editor.on('OpenWindow', () => {
    document.querySelectorAll(selectors.richTextWindowAccept).forEach((accept) => accept.parentElement?.append(accept));
  });
};

const start = (textarea: HTMLTextAreaElement): void => {
  const { psDataFilemanager: filemanager, psDataFilemanagerTitle: filemanagerTitle, psDataScript: script } = textarea.dataset;
  // The version of the shop's files, for the plugins and languages TinyMCE loads by itself
  const version = script?.split('?')[1];
  const language = window.iso_user;
  const emitter = window.prestashop?.component?.EventEmitter;
  const whole = isDocument(textarea.value);
  const readOnly = isReadOnly(textarea);
  const plugins = filemanager ? PLUGINS : PLUGINS.replace(' filemanager', '');

  const config: TinyMceConfig = {
    target: textarea,
    plugins: whole ? `${plugins} fullpage` : plugins,
    toolbar: readOnly ? false : TOOLBAR,
    readonly: readOnly,
    ...(whole && { forced_root_block: false, verify_html: false, allow_unsafe_link_target: true }),
    ...(language && language !== 'en' && { language }),
    ...(filemanager && {
      external_filemanager_path: filemanager,
      filemanager_title: filemanagerTitle,
      external_plugins: { filemanager: `${filemanager}plugin.min.js` },
    }),
    ...(version && { cache_suffix: `?${version}` }),
    skin: 'prestashop',
    directionality: document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr',
    browser_spellcheck: true,
    menubar: false,
    statusbar: false,
    autoresize_min_height: MIN_HEIGHT,
    autoresize_max_height: MAX_HEIGHT,
    autoresize_bottom_margin: 16,
    // The HTML as it was written
    allow_conditional_comments: true,
    convert_urls: false,
    relative_urls: false,
    entity_encoding: 'raw',
    extended_valid_elements: 'em[class|name|id],@[role|data-*|aria-*]',
    valid_children: '+*[*]',
    valid_elements: '*[*]',
    rel_list: [{ title: 'nofollow', value: 'nofollow' }],
    // The field follows the text itself (follow): TinyMCE does not rewrite it when the form is sent or the page left
    add_form_submit_trigger: false,
    add_unload_trigger: false,
    submit_patch: false,
    init_instance_callback: (editor: TinyMceEditor) => {
      follow(editor, textarea);
      connect(editor, textarea);
    },
    setup: (editor: TinyMceEditor) => emitter?.emit('tinymceEditorSetup', { editor }),
    ...window.defaultTinyMceConfig,
  };

  emitter?.emit('initTinyMCE', { config });
  window.tinymce?.init(config);
};

export default function initRichText(root: ParentNode = document): void {
  watchTab(document);
  root.querySelectorAll<HTMLTextAreaElement>(selectors.richText).forEach((textarea) => {
    if (started.has(textarea)) {
      return;
    }
    started.add(textarea);
    load(textarea.dataset.psDataScript ?? '')
      .then(() => start(textarea))
      .catch((error: Error) => console.error(error.message));
  });
}
