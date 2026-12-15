/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// Twig: <twig:ui:CardSection> (src/PrestaShopBundle/Twig/Component/Ui/CardSection.php) renders this markup, keep both in sync.
import card, { cardButton } from '../card';
import cardSection, { CARD_SECTION_DEFAULTS, CARD_SECTION_HEADING_LEVELS } from '../card-section';
import { clusterClasses } from '../layouts/layout-classes';
import { joinNodes, withTwig } from '../twig-snippet';
import { NONE, nullableSelect, withDefaults } from '../story-defaults';

// A story that shows a fixed case: its controls would change nothing
const fixed = (story) => ({ controls: { disable: true }, docs: { description: { story } } });

const textRow = (id, label, value = '') => `<div class="ps-form-row"><label class="form-label ps-form-row__label" for="${id}" id="${id}_label">${label}</label>`
  + `<div class="ps-form-row__control"><input type="text" id="${id}" class="form-control" value="${value}"></div></div>`;
const switchRow = (id, label, checked = false) => `<div class="ps-form-row"><div class="ps-form-row__control"><div class="form-check ps-check form-switch">`
  + `<input class="form-check-input ps-check__input" type="checkbox" role="switch" id="${id}"${checked ? ' checked' : ''}>`
  + `<label class="form-check-label ps-check__label" for="${id}">${label}</label></div></div></div>`;

// The status first, in General (DECISIONS.md #54)
const general = {
  id: 'country-general',
  title: 'General',
  description: 'Whether customers can choose the country, how it is named in addresses and how prices are shown.',
  content: switchRow('country_is_enabled', 'Enabled', true) + textRow('country_name', 'Country', 'France') + textRow('country_iso_code', 'ISO code', 'FR')
    + switchRow('country_display_tax_label', 'Show whether prices include tax'),
};
const addresses = {
  id: 'country-addresses',
  title: 'Addresses',
  description: 'What customers fill in when they enter an address in this country.',
  content: switchRow('country_need_zip_code', 'Require a Zip/Postal code', true) + textRow('country_zip_code_format', 'Zip/Postal code format', 'NNNNN')
    + switchRow('country_contains_states', 'Ask for a state'),
};

const footer = {
  html: `<div class="${clusterClasses({ justify: 'end' })}">${cardButton({ label: 'Cancel', variant: 'secondary' }).html}${cardButton({ label: 'Save', type: 'submit' }).html}</div>`,
  twig: `<twig:ui:Layout:Cluster justify="end">\n  ${cardButton({ label: 'Cancel', variant: 'secondary' }).twig}\n  ${cardButton({ label: 'Save', type: 'submit' }).twig}\n</twig:ui:Layout:Cluster>`,
};

// Sections in an untitled card made of sections, one action bar for all of them
const inCard = (sections) => card({
  id: 'country', layout: 'sections', content: joinNodes(sections.map(cardSection)), footer,
});

export default {
  title: 'Components/CardSection',
  parameters: {
    layout: 'padded',
    docs: {
      description: {
        component: [
          '**Twig usage**: `<twig:ui:Card id="country" layout="sections"><twig:ui:CardSection id="country-general" title="{{ \'General\'|trans({}, \'Admin.Global\') }}" description="…">{{ form_row(countryForm.is_enabled) }}{{ form_row(countryForm.name) }}…</twig:ui:CardSection>…{{ include(\'@PrestaShop/Admin/Component/Ui/card_section_rest.html.twig\', {form: countryForm, id: \'country-more\'}) }}<twig:block name="footer">…Cancel, Save…</twig:block></twig:ui:Card>`. A described part of a card made of sections (`layout="sections"`): its title and one sentence in a column tinted with the brand\'s colours, its fields on the rest of the width. The sections of a card follow each other, a line between them, one form and one action bar for all of them.',
          '**Props**: `title` (required, translated: a few words naming what its fields set), `description` (default none: one sentence saying what the section is for), `headingLevel` (2 to 5, default 2: in an untitled card under the page head a h2, in a titled card a h3). Content: the fields, one under the other (a stack), as wide as the column. Other attributes (`id`, `class`, `data-ps-*`) go on the `<section>`; with an `id`, the title names the section for screen readers (`aria-labelledby="{id}_title"`). Side by side only when the card is wide enough to leave the fields a readable line (a container query on the card\'s body, 60rem: the title\'s column, a 40rem field and their padding); narrower, the title and its sentence sit above the fields, still as wide as the card. Below `sm`, less padding (1rem). Side by side, the title and its sentence stay in view while the fields of a long section scroll (sticky, in the tinted column).',
          '**Do**: an edit page\'s fields grouped by what they are for, in an untitled `<twig:ui:Card layout="sections">` (the page head already names the page), the status (Enabled) first in General, each field placed with `form_row()`, then `card_section_rest.html.twig` for the visible fields a module adds ("Other settings", shown only when it holds one). Cancel and Save at the end of the action bar; an error of the whole form above the card. **Don\'t**: a section for one small field (one that is a whole tool, the address format, is fine), a Save per section (the card has one form), a section outside a card made of sections, the card in a row that takes the size of its content (a `<twig:ui:Layout:Cluster>`: it would take a line of its own).',
          '**States**: sections in a card with its action bar, one section, no description, a long translated title and description, a section in a titled card (h3), a module\'s field in "Other settings".',
        ].join('\n\n'),
      },
    },
  },
  argTypes: withDefaults({
    title: { control: 'text', description: 'Names what its fields set (required)' },
    description: nullableSelect([general.description], 'One sentence under the title'),
    headingLevel: { control: 'select', options: CARD_SECTION_HEADING_LEVELS, description: 'The title\'s heading level in the page' },
    content: { control: 'text', description: 'Content block: the fields', table: { type: { summary: 'HTML' } } },
  }, CARD_SECTION_DEFAULTS),
  args: {
    ...CARD_SECTION_DEFAULTS, title: general.title, description: general.description, content: general.content,
  },
};

export const Default = withTwig((args) => inCard([{ ...general, ...args, description: args.description }, addresses]), {
  docs: { description: { story: 'An edit page\'s card: its sections one under the other, Cancel and Save in its action bar.' } },
});

export const OneSection = withTwig(() => inCard([general]), fixed('A card with one section.'));

export const WithoutDescription = withTwig(() => inCard([{ ...general, description: null }, { ...addresses, description: null }]), fixed('The title alone in the tinted column.'));

export const LongTranslation = withTwig(() => inCard([{
  ...general,
  title: 'Informations générales et identification du pays',
  description: 'Comment le pays est nommé et identifié dans les adresses des clients, sur les factures et dans les documents de livraison.',
}, addresses]), fixed('A long translation wraps in its column; the fields keep their width.'));

export const OtherSettings = withTwig(() => inCard([general, {
  id: 'country-more',
  title: 'Other settings',
  description: 'Settings added by your modules.',
  content: textRow('country_vat_prefix', 'VAT number prefix', 'FR'),
}]), fixed('A field a module adds to the form, placed in no section by the page: card_section_rest.html.twig shows it in a last section. A hidden field adds none.'));

export const InATitledCard = withTwig(() => card({
  id: 'customer',
  title: 'Customer',
  layout: 'sections',
  content: cardSection({ ...general, id: 'customer-identity', title: 'Identity', headingLevel: 3 }),
}), fixed('In a titled card, a section\'s title is a h3.'));
