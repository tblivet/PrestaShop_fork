/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// Twig: <twig:ui:AddressFormatBuilder> (src/PrestaShopBundle/Twig/Component/Ui/AddressFormatBuilder.php) renders this markup, keep both in sync.
import addressFormatBuilder, {
  ADDRESS_FORMAT_OBJECTS,
  ADDRESS_FORMAT_REQUIRED,
  ADDRESS_FORMAT_SAMPLE,
  DEFAULT_LAYOUT,
} from '../address-format-builder';
import initAddressFormatBuilders from '../../js/components/address-format-builder';
import confirmDialog from '../confirm-dialog';
import { withTwig } from '../twig-snippet';
import { NONE, nullableSelect, withDefaults } from '../story-defaults';

// AddressFormatBuilder.php defaults (ADDRESS_FORMAT_BUILDER_DEFAULTS in ../address-format-builder.js); id, name and
// objects are required
const DEFAULTS = { value: '', requiredFields: [], defaultFormat: '', sampleData: [], requiredFieldsUrl: null, errors: [], mode: 'visual' };

const REQUIRED_FIELDS_URL = '#customers-addresses-required-fields';

// Story chrome: the page's confirm dialog, which Clear format asks with (the kit layout places one on every page)
const withDialog = (node, id) => ({ ...node, html: `${node.html}${confirmDialog({ id: `${id}-confirm` }).html}`, rendered: node.html });

// Story chrome: a narrow area, as a side column or a phone
const narrow = (node) => ({ ...node, html: `<div style="max-width: 22rem">${node.html}</div>`, rendered: node.rendered ?? node.html });

const build = (args) => withDialog(addressFormatBuilder(args), args.id);

export default {
  title: 'Components/AddressFormatBuilder',
  parameters: {
    docs: {
      description: {
        component: [
          '**Twig usage**: `<twig:ui:AddressFormatBuilder id="country_address_format" name="country[address_format]" value="{{ value }}" :objects="…" :requiredFields="…" defaultFormat="…" :sampleData="…" requiredFieldsUrl="…"/>`. The address format of a country: its lines of fields (`Object:field`, a bare `field` being the Address\'s), edited visually or as raw text. Result first, toolbox second: the mode tabs over the lines (a group named "Lines" for screen readers; Add line and Reset on the row under them, then the help), the preview beside them when there is room (a small title, "Preview · Sample customer", over an address sheet with an oceanblue edge; the sheet takes the whole width when stacked), then the tray "Add a field" across the width (a tinted band with the search, folder tabs per object on a white panel; there in both modes). The Country form renders it from `AddressFormatType` (`address_format_builder_widget`, when the kit is on). It renders the hidden field the form sends and the static parts; `address-format-builder.ts` draws the lines from the field\'s value and writes the format back at every change. Its mode tabs and object tabs are `<twig:ui:Nav>` with `<twig:ui:NavPane>`s (see Components/Navs and tabs). It is built from kit components (Alert, Badge, Button, Dropdown, Icon, IconButton, Link, Nav) and layouts (Cluster and Stack for its rows and stacks); its own grids are the lines\' rows, the body\'s areas and the folder.',
          '**Props**: `id` (required: the hidden field\'s id, and the prefix of the builder\'s own ids), `name` (required: the hidden field\'s name), `value` (the format, one address line per line; default empty), `objects` (required: the fields of each object, `{Address: [\'firstname\', …], Country: […]}`; the tabs show Address, Country, State, Customer and Warehouse, in that order, for the objects given), `requiredFields` (the fields every format needs, `firstname` or `Country:name`; default none), `defaultFormat` (what "Default format" restores; default empty), `sampleData` (the preview\'s sample customer, `{Address: {firstname: \'John\'}, …}`; default none), `requiredFieldsUrl` (where the required fields are managed: the picker\'s footer links to it, in a new tab; default none, no link), `errors` (the field\'s error messages: shown first in the editor\'s column, both editors described by them, the raw template marked invalid and the editor edged in the invalid colour; default none), `mode` (the editor it opens on: `visual` or `raw`; default `visual`). Other attributes go on the builder.',
          '**Behaviour**: a click on a field adds it to the line chosen (a click or tap on the line\'s background or on its handle, or Enter or Space on the handle, a toggle; the line is tinted and its number dark, and the choice is announced), else to the last line when it is empty, else on a new line. The tray\'s title follows the line chosen ("Add a field to line 3", with "Add at the end instead" to let it go). The fields to add are one tab stop: the arrow keys, Home and End go from field to field (a field already placed is reached too, inert: it says so); once a field is added the focus goes to the next field to add, else to the tray\'s search. A field shows as an oceanblue token: `firstname` for the Address\'s, `Country · name` for another object\'s (the object in secondary colour). In the tray, each object lists the fields to add first, then, under "Already in the format", the placed ones as light oceanblue tokens with a check, matching their tokens in the lines. Each object\'s tab counts its required fields missing. Lines move by their grip (drag, or ArrowUp / ArrowDown on it); fields by drag or with the arrow keys on them (Left / Right in their line, Up / Down to the end of the previous or next line). Each move and insertion is announced. While the pointer drags, the line under the pointer is filled and framed and a dashed ghost opens where the drop lands: a ghost field, or a ghost row holding the moved line\'s fields with its landing number (the lines renumber live); a moved token or line collapses into its ghost (a field from the tray is a copy and stays); the Add line row gives way to "Drop here to add a new line", right under the lines; what was dropped lights up a moment (not with reduced motion). Escape cancels the drag: the ghost goes, the source comes back, nothing moves. Punctuation written around a field (`city,`) is not part of it, as the server reads it: the token shows the field, the format and the preview keep the comma. The preview shows a field the sample customer has no value for by its name, in secondary colour; an empty value is left out. The banner under the lines (not a live region: a field going missing is announced) says how many required fields are missing beside its icon, then, under that text, one button per missing field and "Insert all missing". Reset (at the end of the Add line row, and under the raw template, its label always shown) restores the default format or undoes the changes (the format the page opened with); Clear format asks first (the page\'s `<twig:ui:ConfirmDialog>`); each says it in a toast. Removing a field or a line is announced. With the raw template, the tray stays (its title "Add a field to the template"): a click inserts the field\'s token at the cursor (or over the selection), spaced from its neighbours, the cursor after it, announced ("Customer email added to the template."); a field dragged onto the text lands where it is dropped, spaced too. The raw template is read back as it is typed (once per frame: the tray\'s placed fields, its tab counters and the hidden field follow the text), when it loses the focus, when the visual editor is shown again and when the form is sent, so nothing added there is lost. The search shows every object\'s matching fields under its name; when none matches, the panel says "No fields match your search.", said once the search settles.',
          '**Do**: render it through the form type, so the format posts under the field\'s name and its errors show under it; keep it in a section of its own (a card section titled "Address format"): the section names it, the builder has no visible title of its own. **Don\'t**: put another field named like its hidden field in the form, or mount the old Vue builder (`.js-address-format-wrapper`) on the same page; rely on dragging alone (every drag has a click or keyboard way: a click on a field, the arrow keys on a token or a grip).',
          '**States**: France\'s format, an empty format, required fields missing (the banner, the tabs marked), punctuation and fields with no sample value, a server error, the raw template, a long format, a narrow area (under 44rem: the toolbar, the lines, the preview, then the tray, one under the other; from 44rem the preview takes a 20rem column beside the toolbar and the lines, its caption level with the mode tabs, the tray under both), and the drag states (a field dragged onto a line, a line moved).',
        ].join('\n\n'),
      },
    },
  },
  argTypes: withDefaults({
    id: { control: 'text', description: 'The hidden field\'s id (required)' },
    name: { control: 'text', description: 'The hidden field\'s name (required)' },
    value: { control: 'text', description: 'The format: one address line per line, fields separated by spaces' },
    objects: { control: 'object', description: 'The fields of each object (required)' },
    requiredFields: { control: 'object', description: 'Fields every format needs: `firstname` (the Address\'s) or `Object:field`' },
    defaultFormat: { control: 'text', description: 'What "Default format" restores' },
    sampleData: { control: 'object', description: 'The preview\'s sample customer, by object and field' },
    requiredFieldsUrl: nullableSelect([REQUIRED_FIELDS_URL], 'Where the required fields are managed: the footer links to it'),
    errors: { control: 'object', description: 'The field\'s error messages, shown over the editor' },
    mode: { control: 'inline-radio', options: ['visual', 'raw'], description: 'The editor it opens on' },
  }, DEFAULTS),
  args: {
    ...DEFAULTS,
    id: 'story_address_format',
    name: 'country[address_format]',
    value: DEFAULT_LAYOUT,
    objects: ADDRESS_FORMAT_OBJECTS,
    requiredFields: ADDRESS_FORMAT_REQUIRED,
    defaultFormat: DEFAULT_LAYOUT,
    sampleData: ADDRESS_FORMAT_SAMPLE,
    requiredFieldsUrl: REQUIRED_FIELDS_URL,
  },
};

// Each story has its own id: on the docs page, the builders' tabs and labels point at their own parts
export const Default = withTwig(build, {
  docs: { description: { story: 'France\'s format with the real fields, required fields and sample customer: every required field placed, so no banner.' } },
});

export const EmptyFormat = {
  ...withTwig(build, {
    docs: { description: { story: 'No format yet: one empty line to drop fields into, the banner with every required field and "Insert all missing", each tab with a missing field marked, the preview\'s empty message.' } },
  }),
  args: { id: 'story_address_format_empty', value: '' },
};

export const MissingRequiredFields = {
  ...withTwig(build, {
    docs: { description: { story: 'The last name and the country left out: the banner names them, a click inserts one; the Address and Country tabs are marked.' } },
  }),
  args: {
    id: 'story_address_format_missing',
    value: 'firstname\ncompany\naddress1\naddress2\npostcode city\nphone' },
};

// The sample customer with no warehouse
const { Warehouse: _warehouse, ...SAMPLE_WITHOUT_WAREHOUSE } = ADDRESS_FORMAT_SAMPLE;

export const PunctuationAndNoSample = {
  ...withTwig(build, {
    docs: { description: { story: 'The United States\' format, a comma after the city: the token shows city, the preview keeps the comma. The sample customer has no warehouse: its fields show by name in the preview.' } },
  }),
  args: {
    id: 'story_address_format_punctuation',
    value: 'firstname lastname\ncompany\naddress1 address2\ncity, State:name postcode\nCountry:name\nWarehouse:name\nphone',
    sampleData: SAMPLE_WITHOUT_WAREHOUSE,
  },
};

export const ServerError = {
  ...withTwig(build, {
    docs: { description: { story: 'The form sent back with an error on the format: the message first in the editor\'s column, the editor edged in the invalid colour and described by it.' } },
  }),
  args: { id: 'story_address_format_error', errors: ['The address format is invalid.'] },
};

export const RawTemplate = {
  ...withTwig(build, {
    docs: { description: { story: 'Opened on the raw template (`mode="raw"`): the format as text, one address line per line, the tray inserting at the cursor (a click keeps the focus in the text), Reset under it. It is read back when it loses the focus or when the visual editor is shown again.' } },
  }),
  args: { id: 'story_address_format_raw', mode: 'raw' },
};

export const LongFormat = {
  ...withTwig(build, {
    docs: { description: { story: 'Many lines and fields from every object: the fields of a line wrap, the preview leaves out lines with no sample value.' } },
  }),
  args: {
    id: 'story_address_format_long',
    value: 'firstname lastname Customer:firstname Customer:lastname\nCustomer:email Customer:website Customer:birthday\ncompany vat_number Customer:siret dni\naddress1\naddress2\nother\npostcode city State:name State:iso_code\nCountry:name Country:iso_code\nphone phone_mobile\nWarehouse:name Warehouse:reference Warehouse:management_type',
  },
};

export const Narrow = {
  ...withTwig((args) => narrow(build(args)), {
    docs: { description: { story: 'In a narrow area (a side column, a phone): the toolbar, the lines, the preview, then the tray, one under the other; Reset stays at the end of the Add line row, the tray\'s search takes its own row under its title (it does not move when the title changes), the folder tabs scroll sideways on one row.' } },
  }),
  args: { id: 'story_address_format_narrow', requiredFieldsUrl: NONE },
};

// Story chrome: a drag frozen on the canvas (address-format-builder.ts shows these states while the pointer drags; a
// static story cannot drag), from the builder's own templates. Any click redraws the lines and ends it
const frozenDrag = (kind, freeze) => async ({ canvasElement }) => {
  initAddressFormatBuilders(canvasElement);
  const root = canvasElement.querySelector('[data-ps-ref="address-format-builder"]');
  const lines = root ? [...root.querySelectorAll('[data-ps-ref="address-format-line"]')] : [];
  const ghost = (name) => root.querySelector(`[data-ps-ref="${name}"]`).content.firstElementChild.cloneNode(true);

  if (root) {
    root.dataset.psState = `dragging-${kind}`;
    freeze(root, lines, ghost);
  }
};

export const DraggingAField = {
  ...withTwig(build, {
    docs: { description: { story: 'A drag frozen on the canvas: State · name dragged from the tray (a copy: it stays in place) onto the postcode line. The line under the pointer is filled and framed, a ghost field opens between postcode and city, Add line is the zone for a new line. The docs page shows the builder at rest.' } },
  }),
  args: { id: 'story_address_format_drag_field' },
  play: frozenDrag('field', (root, lines, ghost) => {
    const line = lines[5];
    const chips = line?.querySelector('[data-ps-target="address-format-chips"]');
    const placeholder = ghost('address-format-ghost-chip-template');

    if (line && chips) {
      line.dataset.psState = 'drop-into';
      placeholder.textContent = 'State · name';
      chips.insertBefore(placeholder, chips.children[1] ?? null);
    }
  }),
};

export const MovingALine = {
  ...withTwig(build, {
    docs: { description: { story: 'A drag frozen on the canvas: the company line moved by its grip. It collapses, and a ghost row holding its field opens where it lands, under the street lines, with its landing number; the lines renumber (a CSS counter). The docs page shows the builder at rest.' } },
  }),
  args: { id: 'story_address_format_drag_line' },
  play: frozenDrag('line', (root, lines, ghost) => {
    const row = ghost('address-format-ghost-line-template');
    const chips = row.querySelector('[data-ps-target="address-format-ghost-chips"]');

    if (lines[1] && lines[5] && chips) {
      chips.append(...[...lines[1].querySelectorAll('[data-ps-ref="address-format-chip"]')].map((chip) => chip.cloneNode(true)));
      lines[1].dataset.psState = 'dragging';
      lines[5].before(row);
    }
  }),
};
