/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// A rich text field: the kit theme's formatted_textarea_widget block, for a FormattedTextareaType, set up by
// ui/src/js/components/rich-text.ts. Not a Twig component: the form type turns it on
import formRow from '../form-row';

const escape = (text) => String(text).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const MESSAGE = 'Characters left: %count%.';

const richText = ({
  id, label, value = '', limit = null, error = null, disabled = false,
}) => {
  const describedBy = [limit && `${id}_count`, error && `${id}_error`].filter(Boolean).join(' ');
  const { length } = value.replace(/<[^>]*>/g, '');
  const count = limit
    ? `<div class="form-text ps-character-count" id="${id}_count" data-ps-ref="character-count" data-ps-data-for="${id}" data-ps-data-message="${MESSAGE}"><span aria-hidden="true" data-ps-target="character-count-shown">${length}/${limit}</span><span class="visually-hidden" data-ps-target="character-count-left">${MESSAGE.replace('%count%', limit - length)}</span></div>`
    : '';
  const errorHtml = error ? `<div id="${id}_error" class="invalid-feedback ps-form-row__error"><span class="ps-form-row__message">${error}</span></div>` : '';

  return formRow({
    label,
    inputId: id,
    content: `<textarea id="${id}" name="form[${id}]" class="form-control" data-ps-ref="rich-text" data-ps-data-script="/tiny_mce/tinymce.min.js" data-ps-data-toolbar-help="Press %keys% to reach the toolbar."${limit ? ` maxlength="${limit}"` : ''}${describedBy ? ` aria-describedby="${describedBy}"` : ''}${error ? ' aria-invalid="true"' : ''}${disabled ? ' disabled' : ''}>${escape(value)}</textarea>${count}${errorHtml}`,
  }).html;
};

const TEXT = '<h2>Delivery</h2><p>Orders placed before noon are shipped the <strong>same day</strong>.</p><ul><li>Home delivery</li><li>Pickup in store</li></ul>';
const EMAIL = '<!DOCTYPE html><html lang="en"><head><title>Order</title><style>.note { color: #5e5e5e; }</style></head><body style="background-color: #eee;"><table align="center" width="480" style="background-color: #fff;"><tbody><tr><td><p>Hello {firstname},</p><p class="note">Your order {order_name} is on its way.</p></td></tr></tbody></table></body></html>';

export default {
  title: 'Forms/RichText',
  parameters: {
    docs: {
      description: {
        component: [
          '**Twig usage**: nothing to call, the form type turns it on and the kit form theme renders it: `->add(\'description\', FormattedTextareaType::class, [\'limit\' => 21844])`. `autoload: false` leaves a plain text area. Not in a `TranslatableType` yet: such a form keeps its old page.',
          '**Markup**: the text area, the field of the form, with `data-ps-ref="rich-text"`, `data-ps-data-script` (TinyMCE\'s address) and `data-ps-data-filemanager` (the image picker\'s, none here). TinyMCE, the version the shop ships, comes over it.',
          '**Behaviour** (`rich-text.ts`): the text area follows the text, so the count, the checks and the unsaved changes work as for any field. A text not changed keeps the exact HTML it had. A whole HTML document (an email) keeps its head. If TinyMCE cannot load, the text area is used as it is.',
          '**Keyboard**: Alt+F10 (Option+F10 on a Mac) goes to the toolbar, the arrows move in it, Escape goes back to the text. The shortcut is in the name of the text for screen readers, and shows in a corner of the editor when Tab reaches it.',
          '**Count**: the text without its HTML, as the server counts it, for a limit of 21844 characters or less.',
          '**Modules**: the `initTinyMCE` and `tinymceEditorSetup` events and `defaultTinyMceConfig` work as in the old theme.',
          '**Do**: a text shown formatted to customers (a description, an email). **Don\'t**: a note or a message shown as plain text: a text area.',
        ].join('\n\n'),
      },
    },
  },
};

export const Default = {
  render: () => richText({ id: 'rich_text', label: 'Description', value: TEXT, limit: 21844 }),
};

export const Email = {
  render: () => richText({ id: 'rich_text_email', label: 'HTML content', value: EMAIL }),
  parameters: { docs: { description: { story: 'A whole HTML document: open Source code, its head is there.' } } },
};

export const WithError = {
  render: () => richText({ id: 'rich_text_error', label: 'Description', error: 'Enter a description.' }),
  parameters: { docs: { description: { story: 'Refused by the server: the editor has the error border and says it is invalid.' } } },
};

export const Disabled = {
  render: () => richText({ id: 'rich_text_disabled', label: 'Description', value: TEXT, disabled: true }),
  parameters: { docs: { description: { story: 'No toolbar, the text can be read.' } } },
};
