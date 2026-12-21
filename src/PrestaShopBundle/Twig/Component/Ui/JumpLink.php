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
 * A page's list and a link down to the block after it (its settings, another list), named as that block, mirrors
 * ui/src/stories/components/JumpLink.stories.js. The link floats at the bottom of the view while the list is in view and
 * its place below it, then rests under the list; with several lists in a row, only the one in view has its link afloat:
 * <twig:ui:JumpLink target="tax-options_title" :label="'Tax options'|trans({}, 'Admin.International.Feature')">…the list…</twig:ui:JumpLink>
 */
#[AsTwigComponent('ui:JumpLink', template: '@PrestaShop/Admin/Component/Ui/jump_link.html.twig')]
final class JumpLink
{
    /** The id of the element it takes the page to: the first block's title */
    public string $target;

    /** The title of the block it leads to: what the employee reads there (settings, or another list) */
    public string $label;

    #[PreMount]
    public function preMount(array $data): array
    {
        $resolver = new OptionsResolver();
        $resolver
            ->setIgnoreUndefined()
            ->setRequired(['target', 'label'])
            ->setAllowedTypes('target', 'string')
            ->setAllowedValues('target', fn (string $target): bool => 1 === preg_match('/^[A-Za-z][\w-]*$/', $target))
            ->setAllowedTypes('label', 'string')
            ->setAllowedValues('label', fn (string $label): bool => '' !== trim($label))
        ;

        return $resolver->resolve($data) + $data;
    }
}
