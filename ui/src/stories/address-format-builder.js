/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// The markup <twig:ui:AddressFormatBuilder> renders (address_format_builder.html.twig) and its Twig call, for the
// AddressFormatBuilder story. address-format-builder.ts (run by the preview) draws the lines from the hidden field.
import add from '../../icons/material-symbols/add.svg?raw';
import check from '../../icons/material-symbols/check.svg?raw';
import close from '../../icons/material-symbols/close.svg?raw';
import code from '../../icons/material-symbols/code.svg?raw';
import deleteIcon from '../../icons/material-symbols/delete.svg?raw';
import dragIndicator from '../../icons/material-symbols/drag-indicator.svg?raw';
import history from '../../icons/material-symbols/history.svg?raw';
import openInNew from '../../icons/material-symbols/open-in-new.svg?raw';
import search from '../../icons/material-symbols/search.svg?raw';
import undo from '../../icons/material-symbols/undo.svg?raw';
import viewModule from '../../icons/material-symbols/view-module.svg?raw';
import alert from './alert';
import dropdown from './dropdown';
import nav, { navPane } from './nav';
import uiIcon from './ui-icon';
import { clusterClasses, stackClasses } from './layouts/layout-classes';
import { twigCall } from './twig-snippet';

// AddressFormatBuilder.php defaults; id, name and objects are required
export const ADDRESS_FORMAT_BUILDER_DEFAULTS = { value: '', requiredFields: [], defaultFormat: '', sampleData: [], requiredFieldsUrl: null, errors: [], mode: 'visual' };

// AddressFormatBuilder::PICKER_OBJECTS
const PICKER_OBJECTS = ['Address', 'Country', 'State', 'Customer', 'Warehouse'];

// AddressFormatFieldsProvider: the fields of each object, and the fields every format needs
export const ADDRESS_FORMAT_OBJECTS = {
  Address: ['firstname', 'lastname', 'company', 'vat_number', 'address1', 'address2', 'postcode', 'city', 'other', 'phone', 'phone_mobile', 'dni'],
  Country: ['name', 'iso_code'],
  State: ['name', 'iso_code'],
  Customer: ['firstname', 'lastname', 'company', 'vat_number', 'email', 'birthday', 'website', 'siret'],
  Warehouse: ['name', 'reference', 'management_type'],
};

export const ADDRESS_FORMAT_REQUIRED = ['firstname', 'lastname', 'address1', 'city', 'Country:name'];

// AddressFormatType::DEFAULT_LAYOUT, France's format too
export const DEFAULT_LAYOUT = 'firstname lastname\ncompany\nvat_number\naddress1\naddress2\npostcode city\nCountry:name\nphone';

// AddressFormatType::buildSampleData(): the preview's sample customer
export const ADDRESS_FORMAT_SAMPLE = {
  Customer: {
    firstname: 'John', lastname: 'DOE', company: 'Acme Ltd.', email: 'john@example.com', website: 'acme.com', vat_number: 'FR12345678901', siret: '123 456 789 12345', birthday: '1985-04-12',
  },
  Warehouse: { reference: 'WH-01', name: 'Main warehouse', management_type: 'FIFO' },
  Country: { name: 'France', iso_code: 'FR', call_prefix: '33' },
  State: { name: 'Île de France', iso_code: 'FR-IDF' },
  Address: {
    firstname: 'John', lastname: 'DOE', company: 'Acme Ltd.', vat_number: 'FR12345678901', address1: '16 Main street', address2: '2nd floor', postcode: '75002', city: 'Paris', phone: '0102030405', phone_mobile: '+33 6 12 34 56 78', dni: '12345678A', other: '3rd floor',
  },
};

const ICONS = { history, undo, delete: deleteIcon };

const escape = (text) => String(text).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

const icon = (svg, extra = '', size = 'lg') => uiIcon(svg, { size, class: extra });

// <twig:ui:Button> (and <twig:ui:IconButton>, with label) as button.html.twig renders them
const button = ({ variant, size = 'sm', icon: svg = null, label = null, content = '', class: extra = '', attributes = '' }) => {
  const classes = ['btn', `btn-${variant}`, `btn-${size}`, 'ps-button', label ? 'ps-icon-button' : '', extra].filter(Boolean).join(' ');
  const text = svg && content ? `<span class="ps-button__label">${content}</span>` : content;

  return `<button class="${classes}" type="button" data-ps-data-busy-label="Loading..."${label ? ` aria-label="${label}"` : ''}${attributes}>${svg ? icon(svg) : ''}${text}</button>`;
};

const required = (field) => `<span class="ps-address-format-builder__required" aria-hidden="true">*</span><span class="visually-hidden">${field}</span>`;

// AddressFormatBuilder::isRequired(): a bare entry is the Address's
const isRequired = (requiredFields, object, field) => requiredFields.some((entry) => {
  const [entryObject, entryField] = entry.includes(':') ? entry.trim().split(':') : ['Address', entry.trim()];

  return entryObject === object && entryField === field;
});

const footer = (url) => {
  const text = 'Required fields, set in [link]Customers › Addresses[/link]';

  return url
    ? escape(text).replace('[link]', `<a href="${escape(url)}" class="icon-link icon-link-hover" target="_blank" rel="noopener noreferrer">`).replace('[/link]', `<span class="visually-hidden"> (opens in a new tab)</span>${uiIcon(openInNew, { size: 'lg' })}</a>`)
    : escape(text.replace('[link]', '').replace('[/link]', ''));
};

/**
 * @param {object} props the props and attributes as in Twig
 */
export default function addressFormatBuilder({
  id,
  name,
  value = '',
  objects,
  requiredFields = [],
  defaultFormat = '',
  sampleData = [],
  requiredFieldsUrl = null,
  errors = [],
  mode = 'visual',
  ...attributes
}) {
  const errorId = errors.length > 0 ? `${id}_error` : null;
  const raw = mode === 'raw';
  const shown = PICKER_OBJECTS.filter((object) => object in objects);
  const describedBy = `${id}_raw_help${errorId ? ` ${errorId}` : ''}`;
  const extraClass = `${errorId ? ' ps-address-format-builder--invalid' : ''}${attributes.class ? ` ${attributes.class}` : ''}`;
  const extra = Object.entries(attributes).filter(([attribute]) => attribute !== 'class').map(([attribute, text]) => ` ${attribute}="${escape(text)}"`).join('');
  // As json_encode(JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) in Twig; sample data always an object
  const sampleJson = JSON.stringify(Array.isArray(sampleData) ? {} : sampleData);

  const resetItems = [
    { label: 'Default format', icon: 'history', attr: { 'data-ps-action': 'address-format-reset', 'data-ps-data-format': 'default' } },
    // After a refused save, the value is the refused format: no Undo then
    ...(errorId ? [] : [{ label: 'Undo my changes', icon: 'undo', attr: { 'data-ps-action': 'address-format-reset', 'data-ps-data-format': 'saved' } }]),
    { type: 'divider' },
    {
      label: 'Clear format',
      icon: 'delete',
      attr: {
        'data-ps-action': 'address-format-clear',
        'data-ps-confirm': 'Are you sure you want to clear this address format?',
        'data-ps-data-confirm-label': 'Clear format',
        'data-ps-data-confirm-variant': 'danger',
      },
    },
  ];

  // <twig:ui:Nav>: the mode tabs, the object tabs (each counting its required fields missing)
  const modes = nav({
    id: `${id}_modes`,
    size: 'sm',
    class: 'ps-address-format-builder__modes',
    items: [
      { label: 'Visual editor', pane: 'visual', icon: 'view_module', active: !raw, attr: { 'data-ps-action': 'address-format-mode', 'data-ps-data-mode': 'visual' } },
      { label: 'Raw template', pane: 'raw', icon: 'code', active: raw, attr: { 'data-ps-action': 'address-format-mode', 'data-ps-data-mode': 'raw' } },
    ],
  }, { view_module: viewModule, code }).html;

  // As the form theme's field errors, first in the editor's column
  const errorBlock = errorId
    ? `<div id="${errorId}" class="invalid-feedback ps-form-row__error ps-address-format-builder__error">${errors.map((error) => `<span class="ps-form-row__message">${escape(error)}</span>`).join('')}</div>`
    : '';

  const objectTabs = nav({
    id: `${id}_objects`,
    variant: 'tabs',
    size: 'sm',
    scroll: true,
    class: 'ps-address-format-builder__objects',
    items: shown.map((object, index) => ({
      label: object,
      pane: object.toLowerCase(),
      active: index === 0,
      attr: { 'data-ps-action': 'address-format-object', 'data-ps-data-object': object },
      badge: { variant: 'warning', counter: true, description: '', attr: { 'data-ps-ref': 'address-format-object-missing', hidden: true } },
    })),
  }).html;

  const objectPanes = shown.map((object, index) => {
    const pills = objects[object].map((field) => `<li>${button({
      variant: 'outline-secondary',
      class: 'ps-address-format-builder__pill',
      attributes: ` draggable="true" data-ps-action="address-format-add-field" data-ps-data-object="${object}" data-ps-data-field="${field}"`,
      content: `${icon(add, 'ps-address-format-builder__pill-icon ps-address-format-builder__pill-icon--add')}${icon(check, 'ps-address-format-builder__pill-icon ps-address-format-builder__pill-icon--placed')}${field}${isRequired(requiredFields, object, field) ? required('Required field') : ''}<span class="visually-hidden ps-address-format-builder__placed">Already in the format</span>`,
    })}</li>`).join('');

    return navPane({ nav: `${id}_objects`, name: object.toLowerCase(), active: index === 0, class: 'ps-address-format-builder__object-fields', 'data-ps-ref': 'address-format-object-fields', content: `<div class="${stackClasses({ gap: 'sm' })}"><p class="ps-address-format-builder__object-name">${object}</p><ul class="${clusterClasses({ as: 'ul' })}" data-ps-target="address-format-addable">${pills}</ul><div class="${stackClasses({ gap: 'xs' })}" data-ps-ref="address-format-placed-group" hidden><p class="form-text ps-address-format-builder__placed-label" aria-hidden="true">Already in the format</p><ul class="${clusterClasses({ as: 'ul' })}" data-ps-target="address-format-placed"></ul></div></div>` }).html;
  }).join('');

  const banner = alert({
    type: 'warning',
    role: 'none',
    class: 'ps-address-format-builder__missing',
    'data-ps-ref': 'address-format-missing',
    hidden: true,
    content: `<div class="${stackClasses({ gap: 'sm' })}"><p class="ps-address-format-builder__missing-count" data-ps-ref="address-format-missing-count"></p><div class="${clusterClasses({})}"><ul class="ps-address-format-builder__missing-fields" data-ps-target="address-format-missing-fields"></ul>${button({ variant: 'secondary', icon: add, content: 'Insert all missing', attributes: ' data-ps-action="address-format-insert-all"' })}</div></div>`,
  }).html;

  const lineTemplate = `<li class="ps-address-format-builder__line" data-ps-ref="address-format-line">${button({
    variant: 'link', icon: dragIndicator, label: 'Add fields to line %number%', class: 'ps-address-format-builder__grip', attributes: ' title="Drag to reorder line" aria-pressed="false" data-ps-action="address-format-move-line"',
  })}<span class="ps-address-format-builder__line-number" aria-hidden="true"></span><ul class="ps-address-format-builder__chips" data-ps-target="address-format-chips"></ul><p class="ps-address-format-builder__line-empty" data-ps-ref="address-format-line-empty">Drop fields here, or click + below</p>${button({
    variant: 'link', icon: deleteIcon, label: 'Remove line %number%', class: 'ps-address-format-builder__line-remove', attributes: ' data-ps-action="address-format-remove-line"',
  })}</li>`;

  const chipTemplate = `<li class="ps-address-format-builder__chip" draggable="true" data-ps-ref="address-format-chip"><button type="button" class="ps-address-format-builder__chip-label" data-ps-action="address-format-move-chip"><span class="ps-address-format-builder__chip-object" data-ps-ref="address-format-chip-object"></span><span class="ps-address-format-builder__chip-separator" aria-hidden="true" data-ps-ref="address-format-chip-separator">·</span><span data-ps-ref="address-format-chip-field"></span></button>${button({
    variant: 'link', icon: close, label: 'Remove %field%', class: 'ps-address-format-builder__chip-remove', attributes: ' data-ps-action="address-format-remove-chip"',
  })}</li>`;

  const missingTemplate = `<li>${button({ variant: 'outline-secondary', icon: add, content: '%field%', class: 'ps-address-format-builder__pill', attributes: ' data-ps-action="address-format-insert-missing"' })}</li>`;

  const html = `<div class="ps-address-format-builder${extraClass}" data-ps-ref="address-format-builder" data-ps-state="idle" data-ps-data-required-fields="${escape(JSON.stringify(requiredFields))}" data-ps-data-sample-data="${escape(sampleJson)}" data-ps-data-default-format="${escape(defaultFormat)}" data-ps-data-saved-format="${escape(value)}" data-ps-data-missing-one="1 required field missing:" data-ps-data-missing-many="{count} required fields missing:" data-ps-data-already-placed="Already in the format" data-ps-data-field-added="%field% added to line %line%." data-ps-data-field-moved="%field% moved to line %line%, position %position%." data-ps-data-line-moved="Line moved to position %number%." data-ps-data-line-chosen="Fields will be added to line %number%." data-ps-data-line-released="Fields will be added at the end." data-ps-data-picker-title="Add a field" data-ps-data-picker-title-line="Add a field to line %number%" data-ps-data-picker-title-raw="Add a field to the template" data-ps-data-picker-help="Click a field to add it, or drag it onto a line." data-ps-data-picker-help-raw="Click a field to insert it at the cursor, or drag it into the template." data-ps-data-field-added-raw="%field% added to the template." data-ps-data-field-removed="%field% removed from line %line%." data-ps-data-line-removed="Line %number% removed." data-ps-data-format-defaulted="Default format restored." data-ps-data-format-undone="Your changes were undone." data-ps-data-format-cleared="Format cleared."${extra}>
  <input type="hidden" id="${id}" name="${escape(name)}" value="${escape(value)}" data-ps-ref="address-format-input">
  <div class="ps-address-format-builder__body">
    <div class="ps-address-format-builder__toolbar">
      ${modes}
    </div>
    <div class="ps-address-format-builder__lines-block" role="group" aria-labelledby="${id}_lines_title" aria-describedby="${id}_lines_help${errorId ? ` ${errorId}` : ''}">
      <p class="visually-hidden" id="${id}_lines_title">Lines</p>
      ${errorBlock}
      <div class="tab-content ps-address-format-builder__editor">
        ${navPane({ nav: `${id}_modes`, name: 'visual', active: !raw, class: 'ps-address-format-builder__visual', content: `
          <div class="ps-address-format-builder__visual-body">
            <ol class="ps-address-format-builder__lines" data-ps-target="address-format-lines"></ol>
            <p class="ps-address-format-builder__new-line" data-ps-ref="address-format-new-line">Drop here to add a new line</p>
            <div class="${clusterClasses({ justify: 'between', wrap: false })} ps-address-format-builder__add-row">
              ${button({ variant: 'link', icon: add, content: 'Add line', class: 'ps-address-format-builder__add-line', attributes: ' data-ps-action="address-format-add-line"' })}
              ${dropdown({ label: 'Reset', items: resetItems, variant: 'outline-secondary', size: 'sm', align: 'end', class: 'ps-address-format-builder__reset' }, ICONS).html}
            </div>
            <p class="form-text ps-address-format-builder__help" id="${id}_lines_help">Drag lines and fields to reorder them, or use the arrow keys. Press Enter on a line's handle to add fields to it.</p>
            ${banner}
          </div>
` }).html}
        ${navPane({ nav: `${id}_modes`, name: 'raw', active: raw, class: 'ps-address-format-builder__raw', content: `
          <div class="ps-address-format-builder__raw-body">
            <label class="visually-hidden" for="${id}_raw_template">Raw template</label>
            <textarea class="form-control ps-address-format-builder__template" id="${id}_raw_template" rows="9" spellcheck="false" aria-describedby="${describedBy}"${errorId ? ' aria-invalid="true"' : ''} data-ps-ref="address-format-raw">${escape(value)}</textarea>
            <div class="${clusterClasses({ justify: 'end', wrap: false })} ps-address-format-builder__add-row">
              ${dropdown({ label: 'Reset', items: resetItems, variant: 'outline-secondary', size: 'sm', align: 'end', class: 'ps-address-format-builder__reset' }, ICONS).html}
            </div>
            <p class="form-text ps-address-format-builder__help" id="${id}_raw_help">Edit the raw template directly. Each line maps to one address line; spaces join placeholders.</p>
          </div>
` }).html}
      </div>
    </div>
    <div class="ps-address-format-builder__preview" role="group" aria-labelledby="${id}_preview_title">
      <p class="ps-address-format-builder__preview-title" id="${id}_preview_title">Preview<span class="ps-address-format-builder__preview-note"><span aria-hidden="true">·</span> Sample customer</span></p>
      <address class="ps-address-format-builder__address" data-ps-target="address-format-preview"></address>
      <p class="ps-address-format-builder__preview-empty" data-ps-ref="address-format-preview-empty" hidden>The format is empty. Add fields to see the preview.</p>
    </div>
    <div class="ps-address-format-builder__picker" role="group" aria-labelledby="${id}_picker_title" aria-describedby="${id}_picker_help" data-ps-ref="address-format-picker" data-ps-state="browsing">
      <div class="${clusterClasses({})}">
        <p class="ps-address-format-builder__tray-title" id="${id}_picker_title" data-ps-ref="address-format-picker-title">Add a field</p>
        ${button({ variant: 'link', content: 'Add at the end instead', class: 'ps-address-format-builder__release', attributes: ' data-ps-action="address-format-release-line" hidden' })}
        <div class="input-group input-group-sm ps-address-format-builder__search"><span class="input-group-text" aria-hidden="true">${uiIcon(search)}</span><input type="search" class="form-control" id="${id}_search" placeholder="Search across all objects…" aria-label="Search across all objects…" autocomplete="off" data-ps-action="address-format-search"></div>
      </div>
      <p class="visually-hidden" id="${id}_picker_help" data-ps-ref="address-format-picker-help">Click a field to add it, or drag it onto a line.</p>
      <div class="ps-address-format-builder__folder">
        ${objectTabs}
        <div class="tab-content ps-address-format-builder__fields">${objectPanes}<p class="ps-address-format-builder__no-match" data-ps-ref="address-format-no-match" hidden>No fields match your search.</p></div>
      </div>
      <p class="form-text ps-address-format-builder__footer"><span class="ps-address-format-builder__required" aria-hidden="true">*</span> ${footer(requiredFieldsUrl)}</p>
    </div>
  </div>
  <template data-ps-ref="address-format-line-template">${lineTemplate}</template>
  <template data-ps-ref="address-format-chip-template">${chipTemplate}</template>
  <template data-ps-ref="address-format-ghost-chip-template"><li class="ps-address-format-builder__ghost-chip" aria-hidden="true" data-ps-ref="address-format-ghost"></li></template>
  <template data-ps-ref="address-format-ghost-line-template"><li class="ps-address-format-builder__ghost-line" aria-hidden="true" inert data-ps-ref="address-format-ghost"><span class="ps-address-format-builder__line-number"></span><ul class="ps-address-format-builder__chips" data-ps-target="address-format-ghost-chips"></ul></li></template>
  <template data-ps-ref="address-format-missing-template">${missingTemplate}</template>
</div>`;

  return {
    html,
    twig: twigCall('ui:AddressFormatBuilder', { id, name, value, objects, requiredFields, defaultFormat, sampleData, requiredFieldsUrl, errors, mode, ...attributes }, ADDRESS_FORMAT_BUILDER_DEFAULTS),
  };
}
