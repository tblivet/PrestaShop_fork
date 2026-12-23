/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// Twig: <twig:ui:FileField> (src/PrestaShopBundle/Twig/Component/Ui/FileField.php) renders this markup, keep both in
// sync. The kit form theme renders every FileType with it (file_widget).
import fileField, { FILE_FIELD_DEFAULTS } from '../file-field';
import formRow from '../form-row';
import { nullableSelect, withDefaults } from '../story-defaults';
import { markup, withTwig } from '../twig-snippet';

// A story that shows a fixed case: its controls would change nothing
const fixed = (story) => ({ controls: { disable: true }, docs: { description: { story } } });

const FLAG = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='11'%3E%3Cpath fill='%23fff' d='M0 0h16v11H0z'/%3E%3Cpath fill='%23002395' d='M0 0h5.3v11H0z'/%3E%3Cpath fill='%23ed2939' d='M10.7 0H16v11h-5.3z'/%3E%3C/svg%3E";
const PHOTO = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='250' height='250'%3E%3Cpath fill='%23ddd' d='M0 0h250v250H0z'/%3E%3C/svg%3E";

const LOGO = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='100'%3E%3Cpath fill='%23ccc' d='M0 0h400v100H0z'/%3E%3C/svg%3E";

const input = (id, extra = '') => markup(`<input type="file" id="${id}" name="${id}" accept="image/gif,image/jpeg,image/png" class="form-control"${extra}>`);

export default {
  title: 'Forms/FileField',
  parameters: {
    docs: {
      description: {
        component: [
          '**Twig usage**: rendered by the kit form theme for a `FileType`: `form_row(form.logo)`, with the image already saved `form_row(form.logo, {current_image: logoUrl})`. By hand: `<twig:ui:FileField :image="logoUrl"><input type="file" id="logo" class="form-control"></twig:ui:FileField>`.',
          '**Props**: `image` (default none: the URL of the image already saved, shown above the input). Content: the file input. Other attributes go on the block.',
          '**Do**: give the formats in the input\'s `accept` and in the help, and on an edit form say that leaving it empty keeps the image. **Don\'t**: a drop zone or a gallery: the product images have their own.',
          '**States**: empty, with the image it replaces, in error, disabled.',
        ].join('\n\n'),
      },
    },
  },
  argTypes: withDefaults({ image: nullableSelect({ flag: FLAG, photo: PHOTO, logo: LOGO }, 'The image already saved') }, FILE_FIELD_DEFAULTS),
  args: { image: 'none' },
};

export const Default = withTwig((args) => fileField(args, input('file_default')));

export const WithImage = withTwig(() => fileField({ image: FLAG }, input('file_flag')), fixed('A small image keeps its size, in a frame of 4rem.'));

export const WithLargeImage = withTwig(() => fileField({ image: PHOTO }, input('file_photo')), fixed('A large one is reduced to the frame.'));

export const WithWideImage = withTwig(() => fileField({ image: LOGO }, input('file_logo')), fixed('A wide logo widens the frame, up to 12rem.'));

export const WithError = withTwig(() => formRow({
  label: 'Flag',
  inputId: 'file_error',
  required: true,
  content: `${fileField({}, input('file_error', ' aria-invalid="true" aria-describedby="file_error_error"')).html}<div id="file_error_error" class="invalid-feedback ps-form-row__error"><span class="ps-form-row__message">Choose an image.</span></div>`,
}), fixed('In a form row, as the kit theme renders it: the error under the field, linked to it.'));

export const Disabled = withTwig(() => fileField({ image: FLAG }, input('file_disabled', ' disabled')), fixed('The image stays visible.'));
