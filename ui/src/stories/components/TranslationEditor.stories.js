/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
// Twig: <twig:ui:TranslationEditor> (src/PrestaShopBundle/Twig/Component/Ui/TranslationEditor.php) renders this markup, keep both in sync.
import translationEditor, { fakeTranslationsApi } from '../translation-editor';
import { withTwig } from '../twig-snippet';
import { NONE, nullableSelect, withDefaults } from '../story-defaults';

// TranslationEditor.php defaults (TRANSLATION_EDITOR_DEFAULTS in ../translation-editor.js); id, treeUrl and locale are required
const DEFAULTS = { theme: null, readonly: false };

const build = (args) => {
  // Not in the parity check, which has no window
  if (typeof window !== 'undefined') {
    fakeTranslationsApi();
  }

  return translationEditor(args);
};

export default {
  title: 'Components/TranslationEditor',
  parameters: {
    docs: {
      description: {
        component: [
          '**Twig usage**: `<twig:ui:TranslationEditor id="translation-editor" treeUrl="{{ url(\'api_translation_domains_tree\', …) }}" locale="fr-FR"/>`, on International > Translations > Modify. The domains on one side, the translations of the one chosen on the other. `translation-editor.ts` loads and saves them through the translations API.',
          '**Props**: `id`, `treeUrl` (the API\'s tree of domains) and `locale` (the language translated into) are required; `theme` (the theme translated; default none), `readonly` (no Save, no Restore default, for an employee who may only read; default `false`). Other attributes go on the editor.',
          '**Behaviour**: a domain with others under it opens, one without shows its translations, 20 a page. Every word searched must match: the tree then shows only the domains with a result, open. Show only missing keeps the domains and the translations that miss one. The missing translations come first: once a page of them is saved, Next shows the ones that took their place. A field shows the shop\'s own translation, else the language pack\'s: Restore default goes back to the pack\'s at once, a field emptied does on Save. A translation the server refuses keeps its text, with an error under it. Leaving changes not saved asks first, as every form of the kit.',
          '**Do**: give the page its full content width. **Don\'t**: place it in a form or a card, it has its own; or use it twice on a page.',
          '**States**: loading, a domain and its pages, a search, no result, a load that failed, read only.',
        ].join('\n\n'),
      },
    },
  },
  argTypes: withDefaults({
    id: { control: 'text', description: 'The prefix of the editor\'s ids (required)' },
    treeUrl: { control: 'text', description: 'The API\'s tree of domains (required)' },
    locale: { control: 'text', description: 'The language translated into (required)' },
    theme: nullableSelect(['classic'], 'The theme translated, none for the other translations'),
    readonly: { control: 'boolean', description: 'The employee may only read' },
  }, DEFAULTS),
  args: { ...DEFAULTS, theme: NONE, id: 'story_translations', treeUrl: '/story/translations/tree', locale: 'fr-FR' },
};

export const Default = withTwig(build, {
  docs: { description: { story: 'Missing translations have a badge, the shop\'s own ones a Restore default. Type `%s` in a field and save: the server refuses it. The answers are faked and nothing is kept.' } },
});

export const ReadOnly = {
  ...withTwig(build, { docs: { description: { story: 'For an employee who may only read.' } } }),
  args: { id: 'story_translations_readonly', readonly: true },
};

export const LoadError = {
  ...withTwig(build, { docs: { description: { story: 'The API does not answer: Try again asks it once more.' } } }),
  args: { id: 'story_translations_error', treeUrl: '/story/translations/unknown' },
};

export const NoResult = {
  ...withTwig(build, { docs: { description: { story: 'No translation holds the words searched, or the domain tree is empty.' } } }),
  args: { id: 'story_translations_none', treeUrl: '/story/translations/tree?search[]=nothing' },
};
