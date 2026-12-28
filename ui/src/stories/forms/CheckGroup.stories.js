/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// Twig: <twig:ui:CheckGroup> (src/PrestaShopBundle/Twig/Component/Ui/CheckGroup.php) renders this markup, keep both in
// sync. The kit form theme renders an expanded multiple choice with it (choice_widget_expanded).
import check from '../check';
import checkGroup, { CHECK_GROUP_DEFAULTS } from '../check-group';
import formRow from '../form-row';
import { withTwig } from '../twig-snippet';
import { withDefaults } from '../story-defaults';

// A story that shows a fixed case: its controls would change nothing
const fixed = (story) => ({ controls: { disable: true }, docs: { description: { story } } });

const CONTENT = [
  ['states', 'States', true],
  ['taxes', 'Taxes', true],
  ['currencies', 'Currencies', true],
  ['languages', 'Languages', true],
  ['units', 'Units (e.g. weight, volume, distance)', true],
  ['groups', 'Price display for customer groups (tax included or excluded)', false],
];

const checksOf = (id, choices, extra = {}) => choices.map(([value, label, checked], index) => check({
  id: `${id}_${index}`, name: 'import[content_to_import][]', value, label, checked, ...extra,
}));

export default {
  title: 'Forms/CheckGroup',
  parameters: {
    docs: {
      description: {
        component: [
          '**Twig usage**: rendered by the kit form theme for a `ChoiceType` with `expanded` and `multiple`: a page calls `form_row(field)`. By hand: `<twig:ui:CheckGroup id="import_content" legend="{{ \'Content to import\'|trans({}, \'Admin.International.Feature\') }}"><twig:ui:Check …/><twig:ui:Check …/></twig:ui:CheckGroup>`.',
          '**Props**: `legend` (required: the question the boxes answer, read by screen readers before each box), `required` (default `false`: "Required" in the legend; the server checks that one is ticked), `selectAll` (default `false`, needs an `id`: for a long list, a "Select all" box and how many are ticked above the checks, which scroll in a box of their own; the theme sets it for a `MaterialChoiceTableType`). Content: `<twig:ui:Check>`s. Other attributes (`id`, `aria-describedby` for its errors and help) go on the `<fieldset>`.',
          '**Do**: a few choices (up to about ten), each a short name, in the order of the task; a long list, such as every country, in alphabetical order with `selectAll`. **Don\'t**: a group for a single yes or no (a switch), or for one choice among several (a select). No search in a long list: the browser\'s own finds its labels.',
          '**States**: some ticked, a long list, required with an error, disabled, with help, long labels.',
        ].join('\n\n'),
      },
    },
  },
  argTypes: withDefaults({
    legend: { control: 'text', type: { name: 'string', required: true }, description: 'The question the boxes answer' },
    id: { control: 'text', description: 'The fieldset\'s id; needed with selectAll' },
    required: { control: 'boolean', description: '"Required" in the legend' },
    selectAll: { control: 'boolean', description: 'For a long list: "Select all" and the count, the checks scroll' },
  }, CHECK_GROUP_DEFAULTS),
  args: { ...CHECK_GROUP_DEFAULTS, legend: 'Content to import', id: 'import_content' },
};

export const Default = withTwig((args) => checkGroup({ ...args, checks: checksOf('import_content', CONTENT) }));

const COUNTRIES = ['Afghanistan', 'Åland Islands', 'Albania', 'Algeria', 'American Samoa', 'Andorra', 'Angola', 'Anguilla', 'Antarctica', 'Antigua and Barbuda', 'Argentina', 'Armenia', 'Aruba', 'Australia', 'Austria', 'Azerbaijan', 'Bahamas', 'Bahrain', 'Bangladesh', 'Barbados'];

export const SelectAll = withTwig(() => checkGroup({
  id: 'countries',
  legend: 'Countries that can access your shop',
  required: true,
  selectAll: true,
  checks: checksOf('countries', COUNTRIES.map((name, index) => [`c${index}`, name, index !== 3])),
}), fixed('A long list: "Select all" is ticked when every box is, mixed when part are, and ticks or unticks them all. The count follows.'));

const inRow = ({ id, help = null, error = null, ...props }) => {
  const describedBy = [error && `${id}_error`, help && `${id}_help`].filter(Boolean).join(' ');
  const group = checkGroup({ id, legend: 'Content to import', ...props, 'aria-describedby': describedBy });
  const errorHtml = error ? `<div id="${id}_error" class="invalid-feedback ps-form-row__error"><span class="ps-form-row__message">${error}</span></div>` : '';
  const helpHtml = help ? `<div id="${id}_help" class="form-text ps-form-row__help">${help}</div>` : '';

  return formRow({ content: `${group.html}${errorHtml}${helpHtml}` });
};

export const WithHelp = withTwig(() => inRow({
  id: 'import_content_help', checks: checksOf('import_content_help', CONTENT), help: 'What you already have is kept.',
}), fixed('In a form row, as the kit theme renders it: the help under the group, linked to it.'));

export const RequiredWithError = withTwig(() => inRow({
  id: 'import_content_error',
  required: true,
  checks: checksOf('import_content_error', CONTENT.map(([value, label]) => [value, label, false]), { 'aria-invalid': 'true' }),
  error: 'Select at least one item to import.',
}), fixed('Nothing ticked in a required group after saving: the error under the group, linked to it. Each box is marked `aria-invalid`, so the page starts on the first one.'));

export const Disabled = withTwig(() => checkGroup({
  id: 'import_content_disabled', legend: 'Content to import', checks: checksOf('import_content_disabled', CONTENT, { disabled: true }),
}), fixed('Every box disabled.'));

export const LongLabels = withTwig(() => {
  const group = checkGroup({
    id: 'import_content_long',
    legend: 'Contenu du pack de localisation à importer dans votre boutique',
    checks: checksOf('import_content_long', [
      ['units', 'Unités (par exemple le poids, le volume ou la distance utilisés sur vos fiches produits)', true],
      ['groups', 'Modifier le comportement d\'affichage des prix pour les groupes de clients', false],
    ]),
  });

  return { ...group, html: `<div style="max-width: 20rem">${group.html}</div>`, rendered: group.html };
}, fixed('Long labels wrap under themselves, the box on the first line.'));
