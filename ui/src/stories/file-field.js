/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// The markup <twig:ui:FileField> renders (file_field.html.twig) around its input, and its Twig call, for its story
import { twigCall } from './twig-snippet';

// FileField.php defaults
export const FILE_FIELD_DEFAULTS = { image: null };

export default function fileField({ image = null }, input) {
  const imageHtml = image ? `<div class="ps-file-field__current"><span class="ps-file-field__frame"><img class="ps-file-field__image" src="${image}" alt=""></span><span class="ps-file-field__caption">Current image</span></div>` : '';

  return {
    html: `<div class="ps-file-field">${imageHtml}${input.html}</div>`,
    twig: twigCall('ui:FileField', { image }, FILE_FIELD_DEFAULTS, [input]),
  };
}
