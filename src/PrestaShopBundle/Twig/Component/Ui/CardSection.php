<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace PrestaShopBundle\Twig\Component\Ui;

use Symfony\Component\OptionsResolver\Options;
use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\UX\TwigComponent\Attribute\AsTwigComponent;
use Symfony\UX\TwigComponent\Attribute\PreMount;

/**
 * A described part of a card, mirrors ui/src/stories/components/CardSection.stories.js:
 * <twig:ui:Card id="country" layout="sections">
 *   <twig:ui:CardSection id="country-general" title="General" description="How the country is named…">
 *     {{ form_row(countryForm.name) }}…
 *   </twig:ui:CardSection>…
 * </twig:ui:Card>
 * Its title and description in a tinted column at the start, its content on the rest of the width; the sections of a
 * card follow each other, one form and one action bar for all of them.
 */
#[AsTwigComponent('ui:CardSection', template: '@PrestaShop/Admin/Component/Ui/card_section.html.twig')]
final class CardSection
{
    /** In an untitled card, under the page head (h1): h2; in a titled card: h3 */
    public const HEADING_LEVELS = [2, 3, 4, 5];

    public string $title;

    public ?string $description = null;

    public int $headingLevel = 2;

    #[PreMount]
    public function preMount(array $data): array
    {
        $resolver = new OptionsResolver();
        $resolver
            ->setIgnoreUndefined()
            ->setRequired('title')
            ->setDefaults(['description' => null, 'headingLevel' => 2])
            ->setAllowedTypes('title', 'string')
            ->setAllowedValues('title', fn (string $title): bool => '' !== trim($title))
            ->setAllowedTypes('description', ['null', 'string'])
            ->setNormalizer('description', fn (Options $options, ?string $description): ?string => '' === trim((string) $description) ? null : $description)
            // headingLevel="3" in Twig is a string
            ->setAllowedTypes('headingLevel', ['int', 'string'])
            ->setAllowedValues('headingLevel', fn (int|string $level): bool => in_array((string) $level, array_map('strval', self::HEADING_LEVELS), true))
            ->setNormalizer('headingLevel', fn (Options $options, int|string $level): int => (int) $level)
        ;

        return $resolver->resolve($data) + $data;
    }
}
