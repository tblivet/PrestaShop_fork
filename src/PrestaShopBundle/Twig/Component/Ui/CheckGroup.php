<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace PrestaShopBundle\Twig\Component\Ui;

use Symfony\Component\OptionsResolver\Exception\InvalidOptionsException;
use Symfony\Component\OptionsResolver\Options;
use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\UX\TwigComponent\Attribute\AsTwigComponent;
use Symfony\UX\TwigComponent\Attribute\PreMount;

/**
 * Checkboxes that answer one question, under its legend: a fieldset; mirrors ui/src/stories/forms/CheckGroup.stories.js.
 * The kit form theme renders an expanded multiple choice with it (choice_widget_expanded):
 * <twig:ui:CheckGroup id="import_content" legend="{{ 'Content to import'|trans(…) }}"><twig:ui:Check …/>…</twig:ui:CheckGroup>.
 * Other attributes (aria-describedby for its errors and help) go on the <fieldset>.
 */
#[AsTwigComponent('ui:CheckGroup', template: '@PrestaShop/Admin/Component/Ui/check_group.html.twig')]
final class CheckGroup
{
    /** The question, translated */
    public string $legend;

    /** Says it in words in the legend, for everyone: a group has no required attribute */
    public bool $required = false;

    /** A long list: a "Select all" box and how many are ticked above the checks, which scroll in a box of their own */
    public bool $selectAll = false;

    /** The fieldset's id; needed with selectAll, whose box takes "<id>_all" */
    public ?string $id = null;

    #[PreMount]
    public function preMount(array $data): array
    {
        $resolver = new OptionsResolver();
        $resolver
            ->setIgnoreUndefined()
            ->setRequired('legend')
            ->setDefaults(['required' => false, 'selectAll' => false, 'id' => null])
            ->setAllowedTypes('legend', 'string')
            ->setAllowedValues('legend', fn (string $legend): bool => '' !== trim($legend))
            ->setAllowedTypes('required', 'bool')
            ->setAllowedTypes('selectAll', 'bool')
            ->setAllowedTypes('id', ['null', 'string'])
            ->setNormalizer('selectAll', function (Options $options, bool $selectAll): bool {
                if ($selectAll && '' === trim((string) $options['id'])) {
                    throw new InvalidOptionsException('A check group with selectAll needs an id.');
                }

                return $selectAll;
            })
        ;

        return $resolver->resolve($data) + $data;
    }
}
