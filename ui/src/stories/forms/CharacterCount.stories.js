/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// The character count under a field: the kit theme's character_count block, for a TextWithLengthCounterType (a limit)
// or a TextWithRecommendedLengthType (a length advised), updated by ui/src/js/components/character-count.ts. Not a Twig
// component: the form type turns it on
import dropdownMenu from '../dropdown-menu';
import formRow from '../form-row';

const escape = (text) => String(text).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const MESSAGE = 'Characters left: %count%.';

// What character_count renders: a limit, or a length advised
const count = ({
  id, fieldIds, value, limit = null, recommended = null,
}) => {
  const { length } = value;

  if (limit) {
    return `<div class="form-text ps-character-count" id="${id}" data-ps-ref="character-count" data-ps-data-for="${fieldIds}" data-ps-data-message="${MESSAGE}"${length >= limit ? ' data-ps-state="full"' : ''}>`
      + `<span aria-hidden="true" data-ps-target="character-count-shown">${length}/${limit}</span>`
      + `<span class="visually-hidden" data-ps-target="character-count-left">${MESSAGE.replace('%count%', Math.max(limit - length, 0))}</span></div>`;
  }

  return `<div class="form-text ps-character-count" id="${id}" data-ps-ref="character-count" data-ps-data-for="${fieldIds}" data-ps-data-recommended="${recommended}"${length > recommended ? ' data-ps-state="over"' : ''}>`
    + `<span data-ps-target="character-count-current">${length}</span> of ${recommended} characters used (recommended)</div>`;
};

const input = ({
  id, value, maxLength, describedBy, textarea = false, extra = '',
}) => {
  const attributes = `id="${id}" name="form[${id}]"${maxLength ? ` maxlength="${maxLength}"` : ''} aria-describedby="${describedBy}" class="form-control"${extra}`;

  return textarea ? `<textarea ${attributes}>${escape(value)}</textarea>` : `<input type="text" ${attributes} value="${escape(value)}">`;
};

const helpHtml = (id, help) => (help ? `<div id="${id}_help" class="form-text ps-form-row__help">${escape(help)}</div>` : '');

// counted_widget: the field, then its count
const countedField = ({
  id, label, value = '', limit = null, recommended = null, maxLength = limit, help = null, textarea = false,
}) => {
  const describedBy = [`${id}_count`, help && `${id}_help`].filter(Boolean).join(' ');

  return formRow({
    label,
    inputId: id,
    content: `${input({
      id, value, maxLength, describedBy, textarea,
    })}${count({
      id: `${id}_count`, fieldIds: id, value, limit, recommended,
    })}${helpHtml(id, help)}`,
  }).html;
};

const LANGUAGES = [['en', 'English (English)'], ['fr', 'Français (French)']];

// translatable_widget with counted languages: one input per language, one count of the language shown
const translatableField = ({
  id, label, values, recommended, maxLength, help = null, textarea = false,
}) => {
  const describedBy = [`${id}_count`, help && `${id}_help`].filter(Boolean).join(' ');
  const inputs = LANGUAGES.map(([iso], index) => input({
    id: `${id}_${index + 1}`,
    value: values[iso],
    maxLength,
    describedBy,
    textarea,
    extra: ` aria-labelledby="${id}_1_label ${id}_locale" data-ps-ref="translatable-input" data-ps-data-locale="${iso}"${index ? ' hidden="hidden"' : ''}`,
  })).join('');
  const menu = dropdownMenu({
    align: 'end',
    items: LANGUAGES.map(([iso, name], index) => ({
      label: name, active: index === 0, attr: { 'data-ps-action': 'translatable-locale', 'data-ps-data-locale': iso },
    })),
  });
  const group = `<div class="input-group ps-translatable" data-ps-ref="translatable">${inputs}`
    + `<button type="button" class="btn btn-outline-secondary" id="${id}_locale" data-bs-toggle="dropdown" aria-expanded="false"><span class="visually-hidden">Language: </span><span class="ps-translatable__current" data-ps-ref="translatable-current">EN</span></button>${menu}</div>`;

  return formRow({
    label,
    inputId: `${id}_1`,
    content: `${group}${count({
      id: `${id}_count`, fieldIds: LANGUAGES.map((language, index) => `${id}_${index + 1}`).join(' '), value: values.en, recommended,
    })}${helpHtml(id, help)}`,
  }).html;
};

export default {
  title: 'Forms/CharacterCount',
  parameters: {
    docs: {
      description: {
        component: [
          '**Twig usage**: nothing to call, the form type turns it on and the kit form theme renders it. A limit: `->add(\'description\', TextWithLengthCounterType::class, [\'max_length\' => 100, \'input\' => \'text\'])` (`input`: `text` or `textarea`), with the same limit in a Length constraint. A length advised: `TextWithRecommendedLengthType` (`recommended_length`, `input_type`: `text` or `textarea`), the field may go over it up to its `maxlength` (`attr`). Either as the `type` of a `TranslatableType`: one count, of the language shown. A `maxlength` alone shows no count.',
          '**Markup**: under the field (under a translatable field\'s group), `div.form-text.ps-character-count#{id}_count` with `data-ps-ref="character-count"` and `data-ps-data-for` the ids of the fields it counts, in their `aria-describedby`. A limit: "6/100" hidden from screen readers, and the hidden "Characters left: 94." (`data-ps-data-message`). A length advised (`data-ps-data-recommended`): "6 of 70 characters used (recommended)", read as it is.',
          '**Behaviour** (`character-count.ts`): the count follows the user\'s typing and the language shown. At a limit, `data-ps-state="full"` and the body colour: the browser refuses more, nothing is wrong; from a fifth of it left, what is left is announced politely once the user pauses. Past a length advised, `data-ps-state="over"` in the warning colour, announced the same way: allowed, but the text may be cut where it is shown.',
          '**Do**: a limit for a text the server limits (a column size); a length advised for a text shown elsewhere, cut past a length (a meta title or description in search results). **Don\'t**: count a code of a few characters (an ISO code): its size says it already.',
        ].join('\n\n'),
      },
    },
  },
};

export const Limit = {
  render: () => countedField({
    id: 'description', label: 'Description', value: 'France', limit: 100, help: 'Shown on invoices.',
  }),
  parameters: { docs: { description: { story: 'TextWithLengthCounterType, a text field limited to 100 characters. Type in it: the count follows; from 20 characters left, what is left is announced.' } } },
};

export const LimitTextArea = {
  render: () => countedField({
    id: 'message', label: 'Message', value: 'Your order has been shipped.', limit: 1200, textarea: true,
  }),
  parameters: { docs: { description: { story: 'TextWithLengthCounterType with `input: textarea`, limited to 1200 characters (an order message).' } } },
};

export const AtTheLimit = {
  render: () => countedField({
    id: 'full', label: 'Description', value: 'A description at its limit', limit: 26,
  }),
  parameters: { docs: { description: { story: 'At the limit: the count stands out in the body colour, the field takes no more.' } } },
};

export const LengthAdvised = {
  render: () => countedField({
    id: 'meta_title', label: 'Meta title', value: 'Summer collection', recommended: 70, maxLength: 255, help: 'Shown as the title of the page in search results.',
  }),
  parameters: { docs: { description: { story: 'TextWithRecommendedLengthType: 70 characters advised, 255 allowed. Type past 70: the count turns to a warning and is announced.' } } },
};

export const PastTheLengthAdvised = {
  render: () => countedField({
    id: 'meta_description', label: 'Meta description', value: 'Light cotton shirts, linen trousers and straw hats for the hottest days of the year, delivered in two days.', recommended: 70, maxLength: 512, textarea: true,
  }),
  parameters: { docs: { description: { story: 'Past the length advised, in a text area: a warning, the text is still allowed.' } } },
};

export const Translatable = {
  render: () => translatableField({
    id: 'meta_description_tr',
    label: 'Meta description',
    values: { en: 'Light cotton shirts for summer.', fr: 'Chemises légères en coton pour l\'été, pantalons en lin et chapeaux de paille.' },
    recommended: 70,
    maxLength: 512,
    textarea: true,
    help: 'Shown under the title of the page in search results.',
  }),
  parameters: { docs: { description: { story: 'A TranslatableType of TextWithRecommendedLengthType: one count, of the language shown. Choose French in the language menu: the count follows, past the length advised.' } } },
};
