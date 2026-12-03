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
 * A titled section of a page, mirrors ui/src/stories/components/Card.stories.js:
 * <twig:ui:Card id="country-options" title="{{ 'Country options'|trans(…) }}">…content…
 *   <twig:block name="actions">…buttons beside the title…</twig:block>
 *   <twig:block name="footer">…Save…</twig:block>
 * </twig:ui:Card>
 * Bootstrap's card: the title a heading in the page's outline, naming the section when the card has an id. With
 * layout="sections" its body holds <twig:ui:CardSection>s (an edit or settings form, DECISIONS.md #54). With
 * layout="outside" the title and its description sit above the card, on the page. Without a title the card has no header.
 */
#[AsTwigComponent('ui:Card', template: '@PrestaShop/Admin/Component/Ui/card.html.twig')]
final class Card
{
    /** The page head is the h1; a card in the page is a h2, one in a card a h3… */
    public const HEADING_LEVELS = [2, 3, 4, 5];

    /** header: the title in the card's header; sections: a body of <twig:ui:CardSection>s; outside: the title above the card, on the page */
    public const LAYOUTS = ['header', 'sections', 'outside'];

    public ?string $title = null;

    public ?string $description = null;

    public int $headingLevel = 2;

    public string $layout = 'header';

    #[PreMount]
    public function preMount(array $data): array
    {
        $resolver = new OptionsResolver();
        $resolver
            ->setIgnoreUndefined()
            ->setDefaults(['title' => null, 'description' => null, 'headingLevel' => 2, 'layout' => 'header'])
            ->setAllowedTypes('title', ['null', 'string'])
            ->setAllowedValues('title', fn (?string $title): bool => null === $title || '' !== trim($title))
            ->setAllowedTypes('description', ['null', 'string'])
            ->setNormalizer('description', fn (Options $options, ?string $description): ?string => '' === trim((string) $description) ? null : $description)
            // headingLevel="3" in Twig is a string
            ->setAllowedTypes('headingLevel', ['int', 'string'])
            ->setAllowedValues('headingLevel', fn (int|string $level): bool => in_array((string) $level, array_map('strval', self::HEADING_LEVELS), true))
            ->setNormalizer('headingLevel', fn (Options $options, int|string $level): int => (int) $level)
            ->setAllowedValues('layout', self::LAYOUTS)
            // outside only places the title: without one it means nothing
            ->setNormalizer('layout', function (Options $options, string $layout): string {
                if ('outside' === $layout && null === $options['title']) {
                    throw new InvalidOptionsException('A card with layout "outside" needs a title.');
                }

                return $layout;
            })
        ;

        return $resolver->resolve($data) + $data;
    }
}
