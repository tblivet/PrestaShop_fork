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
 * What a page's changes apply to with multistore, a <twig:ui:Alert> whose preset owns the words; mirrors
 * ui/src/stories/components/MultistoreNotice.stories.js:
 * - single-shop-only (warning): a page that works on one shop at a time, with "Choose a shop", which opens the band's
 *   switcher (shown once multistore-header.ts finds it).
 * The page decides when: {% if is_multistore_used() and … %}<twig:ui:MultistoreNotice preset="single-shop-only"/>{% endif %}.
 * A page of what every shop shares (a state) has no notice: the band says it ({% set multistoreShared = true %}).
 */
#[AsTwigComponent('ui:MultistoreNotice', template: '@PrestaShop/Admin/Component/Ui/multistore_notice.html.twig')]
final class MultistoreNotice
{
    public const PRESETS = ['single-shop-only'];

    public string $preset;

    #[PreMount]
    public function preMount(array $data): array
    {
        $resolver = new OptionsResolver();
        $resolver
            ->setIgnoreUndefined()
            ->setRequired('preset')
            ->setAllowedValues('preset', self::PRESETS)
        ;

        return $resolver->resolve($data) + $data;
    }
}
