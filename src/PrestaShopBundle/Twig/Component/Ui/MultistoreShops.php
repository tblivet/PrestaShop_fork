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
use Symfony\Contracts\Translation\TranslatorInterface;
use Symfony\UX\TwigComponent\Attribute\AsTwigComponent;
use Symfony\UX\TwigComponent\Attribute\PreMount;

/**
 * The shops that keep their own value of a setting, under its field in a group or All shops context: "Saving does not
 * change this setting for:" then the shops, or past INLINE_MAX their count and a <twig:ui:Dropdown> listing them by
 * group; mirrors ui/src/stories/components/MultistoreShops.stories.js. Rendered by the kit branch
 * of Component/MultiShop/dropdown.html.twig (MultistoreConfigurationDropdownRenderer):
 * <twig:ui:MultistoreShops :groups="[{name: 'Default', shops: [{name: 'UI seed shop 2', color: '#f79009', url: '…', active: true}]}]"/>.
 * Groups and shops sorted by name; a shop with a URL is a link to its context, one without is text.
 */
#[AsTwigComponent('ui:MultistoreShops', template: '@PrestaShop/Admin/Component/Ui/multistore_shops.html.twig')]
final class MultistoreShops
{
    /** Past this many shops, the sentence gives their count and a menu lists them */
    public const INLINE_MAX = 3;

    /** @var list<array{name: string, shops: list<array{name: string, color: ?string, url: ?string, active: bool}>}> */
    public array $groups;

    public function __construct(
        private readonly TranslatorInterface $translator,
    ) {
    }

    #[PreMount]
    public function preMount(array $data): array
    {
        $resolver = new OptionsResolver();
        $resolver
            ->setIgnoreUndefined()
            ->setRequired('groups')
            ->setAllowedTypes('groups', 'array')
            ->setNormalizer('groups', fn (Options $options, array $groups): array => self::sorted(array_values(array_filter(
                array_map(self::group(...), $groups),
                fn (array $group): bool => [] !== $group['shops']
            ))))
        ;

        return $resolver->resolve($data) + $data;
    }

    /** @return list<array{name: string, color: ?string, url: ?string, active: bool}> */
    public function getShops(): array
    {
        return array_merge([], ...array_map(fn (array $group): array => $group['shops'], $this->groups));
    }

    /** A shop's name, saying when it is inactive or has no URL (its context cannot be opened: not a link) */
    public function getLabel(array $shop): string
    {
        $parameters = ['%name%' => $shop['name']];

        return match (true) {
            !$shop['active'] && null === $shop['url'] => $this->translator->trans('%name% (inactive, no URL)', $parameters, 'Admin.Global'),
            !$shop['active'] => $this->translator->trans('%name% (inactive)', $parameters, 'Admin.Global'),
            null === $shop['url'] => $this->translator->trans('%name% (no URL)', $parameters, 'Admin.Global'),
            default => $shop['name'],
        };
    }

    public function isInline(): bool
    {
        return $this->getCount() <= self::INLINE_MAX;
    }

    public function getCount(): int
    {
        return array_sum(array_map(fn (array $group): int => count($group['shops']), $this->groups));
    }

    /** The menu: a heading per group, then its shops, a link each or text without a URL */
    public function getItems(): array
    {
        $items = [];
        foreach ($this->groups as $group) {
            $items[] = ['type' => 'heading', 'label' => $group['name']];
            foreach ($group['shops'] as $shop) {
                $label = $this->getLabel($shop);
                $items[] = null === $shop['url']
                    ? ['type' => 'text', 'label' => $label]
                    : [
                        'type' => 'link',
                        'label' => $label,
                        'href' => $shop['url'],
                        'icon' => 'storefront',
                        'attr' => ['class' => 'ps-multistore-shops__item'] + (null === $shop['color'] ? [] : ['style' => '--ps-multistore-color: ' . $shop['color']]),
                    ];
            }
        }

        return $items;
    }

    private static function group(mixed $group): array
    {
        if (!is_array($group)) {
            throw new InvalidOptionsException('A group is an array.');
        }

        return (new OptionsResolver())
            ->setRequired('name')
            ->setDefaults(['shops' => []])
            ->setAllowedTypes('name', 'string')
            ->setAllowedTypes('shops', 'array')
            ->setNormalizer('shops', fn (Options $options, array $shops): array => self::sorted(array_map(self::shop(...), array_values($shops))))
            ->resolve($group);
    }

    private static function shop(mixed $shop): array
    {
        if (!is_array($shop)) {
            throw new InvalidOptionsException('A shop is an array.');
        }

        return (new OptionsResolver())
            ->setRequired('name')
            ->setDefaults(['color' => null, 'url' => null, 'active' => true])
            ->setAllowedTypes('name', 'string')
            ->setAllowedTypes('color', ['null', 'string'])
            ->setNormalizer('color', fn (Options $options, ?string $color): ?string => MultistoreHeader::hex($color))
            ->setAllowedTypes('url', ['null', 'string'])
            // An empty URL is none: a link to nowhere would not say "(no URL)"
            ->setNormalizer('url', fn (Options $options, ?string $url): ?string => '' === $url ? null : $url)
            ->setAllowedTypes('active', 'bool')
            ->resolve($shop);
    }

    private static function sorted(array $list): array
    {
        usort($list, fn (array $a, array $b): int => strcasecmp($a['name'], $b['name']));

        return $list;
    }
}
