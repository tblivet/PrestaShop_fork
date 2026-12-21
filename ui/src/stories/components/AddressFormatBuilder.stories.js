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
          '**Twig usage**: `<twig:ui:AddressFormatBuilder id="…" name="…" value="{{ value }}" :objects="…"/>`, rendered by the Country form (`AddressFormatType`, when the kit is on). A country\'s address format: lines of fields (`Object:field`, a bare `field` being the Address\'s), edited visually or as raw text. The lines and their preview first, then the tray to add a field. `address-format-builder.ts` draws the lines from the hidden field and writes the format back at every change.',
          '**Props**: `id` and `name` (required: the hidden field\'s id and name), `value` (the format, one address line per line), `objects` (required: the fields of each object), `requiredFields` (the fields every format needs), `defaultFormat` (what Reset restores), `sampleData` (the preview\'s sample customer), `requiredFieldsUrl` (where the required fields are set, linked from the tray), `errors` (the field\'s errors, above the editor), `mode` (`visual` or `raw`; default `visual`). Other attributes go on the builder.',
          '**Behaviour**: a click on a field adds it to the line chosen (a click on the line, or Enter on its grip), else on a new line. Lines and fields move by drag or with the arrow keys (on a grip, on a field); each change is announced, Escape cancels a drag. A banner lists the required fields missing, with a button to insert each. Reset restores the default format or the one the page opened with; Clear format asks first. In the raw template, a click on a field inserts it at the cursor.',
          '**Do**: render it through the form type, in a card section of its own titled "Address format". **Don\'t**: rely on dragging alone (every drag has a click or keyboard way), or mount the old Vue builder on the same page.',
          '**States**: France\'s format, an empty format, required fields missing, punctuation and fields with no sample value, a server error, the raw template, a long format, a narrow area, the drag states.',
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
