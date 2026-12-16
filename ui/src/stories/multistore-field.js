/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// The markup <twig:ui:MultistoreField> renders (multistore_field.html.twig) and its Twig call, for the
// Forms/MultistoreField story and the FormRow stories of a multistore setting
import check from './check';
import { twigCall } from './twig-snippet';

// MultistoreField.php defaults; id, name, fieldId, fieldLabel and context are required
export const MULTISTORE_FIELD_DEFAULTS = { checked: false, sharedValue: null };

export const MULTISTORE_FIELD_CONTEXTS = ['shop', 'group'];

const escape = (text) => String(text).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const WORDS = {
  shop: {
    label: 'Use a different value for this shop',
    inherited: 'This shop uses the value shared by its group or by all shops.',
    own: 'This shop has its own value.',
    reverting: 'This shop goes back to the shared value when you save.',
    ownAnnouncement: 'You can now change this setting for this shop.',
  },
  group: {
    label: 'Use a different value for this group',
    inherited: 'This group uses the value shared by all shops.',
    own: 'This group has its own value.',
    reverting: 'This group goes back to the shared value when you save.',
    ownAnnouncement: 'You can now change this setting for this group.',
  },
};

// The hint's id: the kit theme adds it to the field's aria-describedby
export const multistoreHintId = (fieldId) => `${fieldId}_multistore_hint`;

/**
 * @param {object} props the props and attributes as in Twig: id, name, fieldId, fieldLabel, context, checked, sharedValue;
 *   content
 *   the content block (the field, a {html, twig} node); other attributes go on the root
 */
export default function multistoreField({
  id, name, fieldId, fieldLabel, context, checked = false, sharedValue = null, content, ...attributes
}) {
  const words = WORDS[context];
  const state = checked ? 'own' : 'inherited';
  const controlId = `${fieldId}_multistore_control`;
  const hintId = multistoreHintId(fieldId);
  const box = check({
    id,
    name,
    value: '1',
    checked,
    label: words.label,
    'aria-label': `${words.label}: ${fieldLabel}`,
    'aria-describedby': hintId,
    'aria-controls': controlId,
    'data-ps-action': 'multistore-override',
  });
  const extra = Object.entries(attributes).map(([attribute, value]) => ` ${attribute}="${escape(value)}"`).join('');
  const hints = ['inherited', 'own', 'reverting']
    .map((hint) => `<span data-ps-ref="multistore-field-hint" data-ps-data-state="${hint}"${hint === state ? '' : ' hidden'}>${words[hint]}</span>`)
    .join('');

  return {
    html: `<div class="ps-multistore-field" data-ps-ref="multistore-field" data-ps-state="${state}" data-ps-data-initial="${state}"`
      + ` data-ps-data-own-announcement="${words.ownAnnouncement}"${sharedValue === null ? '' : ` data-ps-data-shared="${escape(sharedValue)}"`}${extra}>`
      + `<div class="ps-multistore-field__toggle">${box.html}<p class="form-text ps-multistore-field__hint" id="${hintId}">${hints}</p></div>`
      + `<fieldset class="ps-multistore-field__control" id="${controlId}" data-ps-ref="multistore-field-control"${checked ? '' : ' disabled'}>${content.html}</fieldset></div>`,
    twig: twigCall('ui:MultistoreField', {
      id, name, fieldId, fieldLabel, context, checked, sharedValue, ...attributes,
    }, MULTISTORE_FIELD_DEFAULTS, [content]),
  };
}
