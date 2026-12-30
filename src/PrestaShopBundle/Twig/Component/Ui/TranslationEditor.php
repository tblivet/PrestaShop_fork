<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace PrestaShopBundle\Twig\Component\Ui;

use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\UX\TwigComponent\Attribute\AsTwigComponent;
use Symfony\UX\TwigComponent\Attribute\PreMount;

/**
 * The translation editor, mirrors ui/src/stories/components/TranslationEditor.stories.js:
 * <twig:ui:TranslationEditor id="translation-editor" treeUrl="…" locale="fr-FR"/>
 * It renders the frame and the templates; translation-editor.ts fills them from the translations API.
 */
#[AsTwigComponent('ui:TranslationEditor', template: '@PrestaShop/Admin/Component/Ui/translation_editor.html.twig')]
final class TranslationEditor
{
    /** The prefix of the editor's own ids */
    public string $id;

    /** The API's tree of domains (api_translation_domains_tree); it gives the address of each domain's translations */
    public string $treeUrl;

    /** The language translated into, sent with each translation */
    public string $locale;

    /** The theme the translations belong to, none for the others */
    public ?string $theme = null;

    /** The employee may only read: no Save, no Restore default */
    public bool $readonly = false;

    #[PreMount]
    public function preMount(array $data): array
    {
        $resolver = new OptionsResolver();
        $resolver
            ->setIgnoreUndefined()
            ->setRequired(['id', 'treeUrl', 'locale'])
            ->setDefaults(['theme' => null, 'readonly' => false])
            ->setAllowedTypes('id', 'string')
            ->setAllowedValues('id', fn (string $id): bool => 1 === preg_match('/^[A-Za-z][\w-]*$/', $id))
            ->setAllowedTypes('theme', ['null', 'string'])
            ->setAllowedTypes('readonly', 'bool')
        ;
        foreach (['treeUrl', 'locale'] as $option) {
            $resolver
                ->setAllowedTypes($option, 'string')
                ->setAllowedValues($option, fn (string $value): bool => '' !== trim($value));
        }

        return $resolver->resolve($data) + $data;
    }
}
