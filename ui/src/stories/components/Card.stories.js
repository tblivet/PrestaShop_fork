/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// Twig: <twig:ui:Card> (src/PrestaShopBundle/Twig/Component/Ui/Card.php) renders this markup, keep both in sync.
import card, {
  CARD_DEFAULTS, CARD_HEADING_LEVELS, CARD_LAYOUTS, cardButton, cardFooterButtons,
} from '../card';
import cardSection from '../card-section';
import { framedNodes, withTwig } from '../twig-snippet';
import { NONE, nullableSelect, withDefaults } from '../story-defaults';

const save = cardFooterButtons([cardButton({ label: 'Save', type: 'submit' })]);

// A story that shows a fixed case: its controls would change nothing
const fixed = (story) => ({ controls: { disable: true }, docs: { description: { story } } });

export default {
  title: 'Components/Card',
  parameters: {
    docs: {
      description: {
        component: [
          '**Twig usage**: `<twig:ui:Card id="country-options" title="{{ \'Country options\'|trans({}, \'Admin.International.Feature\') }}">{{ content }}<twig:block name="footer"><twig:ui:Layout:Cluster justify="end"><twig:ui:Button type="submit">Save</twig:ui:Button></twig:ui:Layout:Cluster></twig:block></twig:ui:Card>`. A titled section of a page: Bootstrap\'s card, its title a heading in the page\'s outline.',
          '**Props**: `title` (default none, translated: says what the section holds; without it the card has no header and is a plain box), `headingLevel` (2 to 5, default 2: the page head is the h1, a card in the page a h2, a card in a card a h3), `description` (default none: one sentence under the title, when it says more than the title), `layout` (`header` by default: the title above the body; `sections`: a body of `<twig:ui:CardSection>`s reaching its edges, an edit or settings form (DECISIONS.md #54), its action bar lined up with their fields; `outside`: the title and its description above the card (body and action bar), on the page; needs a title. No page uses it since #54, kept for a lone settings card). Content: the body. Block `title`: markup in place of the text of `title`, which stays required, for a title a script changes (the translation editor). Block `actions`: buttons beside the title, at the end of the header, never inside the heading. Block `footer`: the card\'s action bar under the whole card, shown only when filled, its buttons in a `<twig:ui:Layout:Cluster justify="end">`. Other attributes (`id`, `class`, `data-ps-*`) go on the `<section>`; with an `id`, the title names the section for screen readers (`aria-labelledby="{id}_title"`).',
          '**Do**: one card per subject (a settings group, a block of an edit page), a title in a few words, the Save of a form in its footer. **Don\'t**: a card in a card only for a border, an icon before the title (it is read and says nothing), a heading level that skips one, a button inside the title.',
          '**Behaviour**: the footer, the card\'s action bar, stays in view at the bottom of the page while the card goes on below it (`position: sticky`), so Save and Cancel are always at hand on a long form; once stuck it casts a short shadow on the fields going on under it (`sticky-state.ts` says `data-ps-state="stuck"`). With several cards, each bar sticks while its own card is in view, then leaves with it.',
          '**States**: content only, with a footer, with header actions, a long translated title, a card in a card (h3), no title, a card of sections, the title outside with one setting, several, a description, a long form with its bar stuck, two long cards. More cases of sections: see CardSection.',
        ].join('\n\n'),
      },
    },
  },
  argTypes: withDefaults({
    title: nullableSelect(['Country options', 'Restriction des pays proposés lors de la commande aux zones couvertes par les transporteurs actifs'], 'Says what the section holds; none: no header'),
    description: nullableSelect(['Which countries your customers can choose when they enter an address.'], 'One sentence under the title'),
    layout: { control: 'inline-radio', options: CARD_LAYOUTS, description: 'header: the title in the card\'s header; sections: a body of CardSections; outside: the title above the card, on the page' },
    headingLevel: { control: 'select', options: CARD_HEADING_LEVELS, description: 'The title\'s heading level in the page' },
    content: { control: 'text', description: 'Content block: the body', table: { type: { summary: 'HTML' } } },
  }, CARD_DEFAULTS),
  args: {
    ...CARD_DEFAULTS, title: 'Country options', description: NONE, content: '<p>The settings of the countries, in rows.</p>',
  },
};

export const Default = withTwig((args) => card({ id: 'country-options', ...args, footer: save }), {
  docs: { description: { story: 'A settings card: its rows in the body, Save in the footer.' } },
});

export const ContentOnly = withTwig(() => card({ title: 'Customer', content: '<p>Jane Doe, customer since 2021.</p>' }), fixed('No footer when its block is empty; without an id, the section has no name of its own.'));

export const WithActions = withTwig(() => card({
  id: 'customer-addresses',
  title: 'Addresses',
  content: '<p>12 rue de la Paix, 75002 Paris</p>',
  actions: cardButton({ label: 'Add new address', variant: 'outline-primary' }),
}), fixed('A button beside the title, at the end of the header.'));

export const LongTitle = withTwig(() => card({
  id: 'long-title',
  title: 'Restriction des pays proposés lors de la commande aux zones couvertes par les transporteurs actifs',
  content: '<p>A long translated title wraps; the actions stay at the end.</p>',
  actions: cardButton({ label: 'Aide', variant: 'outline-secondary' }),
  footer: save,
}), fixed('A long translation wraps under itself; the actions keep their place.'));

export const Untitled = withTwig(() => card({ content: '<p>Jane Doe, customer since 2021.</p>' }), fixed('No title: no header, a plain box.'));

export const Sections = withTwig(() => card({
  id: 'country-options-card',
  layout: 'sections',
  content: cardSection({
    id: 'country-options',
    title: 'Country options',
    description: 'Which countries your customers can choose when they enter an address.',
    content: '<p>The settings of the countries, in rows.</p>',
  }),
  footer: save,
}), fixed('layout="sections": the body holds CardSections reaching its edges, the action bar lined up with their fields.'));

const settingRow = (label, help, id) => `<div class="form-check ps-check form-switch"><input class="form-check-input ps-check__input" type="checkbox" role="switch" id="${id}"><label class="form-check-label ps-check__label" for="${id}">${label}</label></div><div class="form-text ps-form-row__help">${help}</div>`;
const oneSetting = `<div class="ps-form-row ps-form-row--switch">${settingRow('Only offer countries your carriers deliver to', 'Customers see only countries covered by an active carrier in their address and at checkout.', 'outside-restrict')}</div>`;
const threeSettings = `<div class="ps-stack">${[
  ['Allow guest checkout', 'Customers can order without creating an account.', 'outside-guest'],
  ['Ask for a phone number', 'At least one phone number in every address.', 'outside-phone'],
  ['Show the terms at checkout', 'Customers tick a box to accept them before they pay.', 'outside-terms'],
].map(([label, help, id]) => `<div class="ps-form-row ps-form-row--switch">${settingRow(label, help, id)}</div>`).join('')}</div>`;

export const Outside = withTwig(() => card({
  id: 'country-options', title: 'Country options', layout: 'outside', content: oneSetting, footer: save,
}), fixed('The title above the card, on the page, Save in its action bar. No page uses it since DECISIONS.md #54 (a settings form is a card of sections).'));

export const OutsideSeveralSettings = withTwig(() => card({
  id: 'order-options', title: 'Order options', layout: 'outside', content: threeSettings, footer: save,
}), fixed('Several settings: the rows stack in the card under its title.'));

export const OutsideWithDescription = withTwig(() => card({
  id: 'country-options-described',
  title: 'Country options',
  description: 'Which countries your customers can choose when they enter an address.',
  layout: 'outside',
  content: oneSetting,
  footer: save,
}), fixed('A sentence in grey under the title, when it says more than the title.'));

export const Nested = withTwig(() => {
  const inner = card({ id: 'inner', title: 'Delivery', headingLevel: 3, content: '<p>A card in a card is a h3.</p>' });

  return card({ id: 'outer', title: 'Order', content: inner });
}, fixed('A card in a card: its title one level under.'));

// A form longer than the view: rows enough for the bar to stick
const longRows = (prefix, count) => `<div class="ps-stack">${Array.from({ length: count }, (_, index) => `<div class="ps-form-row"><label class="form-label ps-form-row__label" for="${prefix}-${index}">Field ${index + 1}</label><div class="ps-form-row__control"><input type="text" class="form-control" id="${prefix}-${index}" value="Value ${index + 1}"></div></div>`).join('')}</div>`;
const cancelSave = cardFooterButtons([cardButton({ label: 'Cancel', variant: 'secondary' }), cardButton({ label: 'Save', type: 'submit' })]);
const longCard = (id, title, count) => card({
  id: `${id}-card`,
  layout: 'sections',
  content: cardSection({
    id, title, description: 'Rows enough to go on below the view: the action bar stays at its bottom.', content: longRows(id, count),
  }),
  footer: cancelSave,
});

export const LongFormStickyBar = withTwig(() => longCard('general', 'General', 24), fixed('A form longer than the view: its action bar stays at the bottom while the card goes on below, with a short shadow on the fields going on under it; scrolled to the end, it is back in place under the last section.'));

export const TwoLongCards = withTwig(() => framedNodes([longCard('first', 'First card', 10), longCard('second', 'Second card', 10)], (html, index) => (index === 0 ? `<div class="ps-stack">${html}` : `${html}</div>`)), fixed('Two cards, each with its action bar: a bar sticks while its own card is in view, then leaves with it, so only one is ever at the bottom.'));
