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
 * The shop context a kit page edits, mirrors ui/src/stories/components/MultistoreHeader.stories.js: a band joined above
 * the page head that names the context in words (its colour only a stripe and a square, never behind text), then the
 * switcher, a Bootstrap offcanvas listing every group and its shops. A lock (LOCKS) says why the context does not
 * matter, or cannot change. Fed by the kit branch of
 * Layout/multistore_header.html.twig from the MultistoreHeader component's data; with sideMenu, only the context's line
 * for the side menu's footer.
 */
#[AsTwigComponent('ui:MultistoreHeader', template: '@PrestaShop/Admin/Component/Ui/multistore_header.html.twig')]
final class MultistoreHeader
{
    public const CONTEXTS = ['all', 'group', 'shop'];
    public const LOCKS = ['page', 'all_shops', 'access'];

    /** all, group or shop */
    public string $context;

    /** The group or shop */
    public string $name = '';

    /** A hex colour; anything else is no colour, so only a hex colour reaches the style attribute */
    public ?string $color = null;

    /** No colour yet and the employee may set one: Set a color */
    public ?string $colorUrl = null;

    /** With sideMenu: the shop its View my shop link opens */
    public ?string $viewUrl = null;

    /** page: its changes apply to all shops, Change stays; all_shops: the page forces All shops; access: nothing else to switch to */
    public ?string $lock = null;

    /** The All shops row; none hides it */
    public ?string $allShopsUrl = null;

    public bool $allShopsCurrent = false;

    /** @var list<array{name: string, color: ?string, url: ?string, current: bool, shops: list<array<string, mixed>>}> */
    public array $groups = [];

    /** Only the context's line, for the side menu's footer */
    public bool $sideMenu = false;

    /** With the all_shops lock: the shop or group the other pages stay on */
    public ?string $keptContext = null;

    /** The page edits what every shop shares, but for a few settings marked for this shop (a country: its shops, the
     * options): the scope sentence says so in a shop or group context */
    public bool $sharedExceptMarked = false;

    /** The layout's band: it sticks to the top of the page's scrolling area, the same as in place (sticky-state.ts) */
    public bool $sticky = false;

    #[PreMount]
    public function preMount(array $data): array
    {
        $resolver = new OptionsResolver();
        $resolver
            ->setIgnoreUndefined()
            ->setRequired('context')
            ->setDefaults([
                'name' => '',
                'color' => null,
                'colorUrl' => null,
                'viewUrl' => null,
                'lock' => null,
                'allShopsUrl' => null,
                'allShopsCurrent' => false,
                'groups' => [],
                'sideMenu' => false,
                'keptContext' => null,
                'sharedExceptMarked' => false,
                'sticky' => false,
            ])
            ->setAllowedValues('context', self::CONTEXTS)
            ->setAllowedTypes('name', 'string')
            ->setAllowedTypes('color', ['null', 'string'])
            ->setNormalizer('color', fn (Options $options, ?string $color): ?string => self::hex($color))
            ->setAllowedTypes('colorUrl', ['null', 'string'])
            ->setAllowedTypes('viewUrl', ['null', 'string'])
            ->setAllowedValues('lock', [null, ...self::LOCKS])
            ->setAllowedTypes('allShopsUrl', ['null', 'string'])
            ->setAllowedTypes('allShopsCurrent', 'bool')
            ->setAllowedTypes('groups', 'array')
            ->setNormalizer('groups', fn (Options $options, array $groups): array => array_map(self::group(...), array_values($groups)))
            ->setAllowedTypes('sideMenu', 'bool')
            ->setAllowedTypes('keptContext', ['null', 'string'])
            ->setAllowedTypes('sharedExceptMarked', 'bool')
            ->setAllowedTypes('sticky', 'bool')
        ;

        return $resolver->resolve($data) + $data;
    }

    /** Change and the switcher: not where another context would change nothing, or when there is none */
    public function isSwitchable(): bool
    {
        return !in_array($this->lock, ['all_shops', 'access'], true);
    }

    /** The groups and shops the switcher lists ("%total% shops and groups"), the current one and those with no URL too, so
     * the filter's count (multistore-header.ts) gives the same total */
    public function getRowCount(): int
    {
        $count = 0;
        foreach ($this->groups as $group) {
            $count += 1 + count($group['shops']);
        }

        return $count;
    }

    /** A #rgb or #rrggbb colour, anything else none: the band and the shops menu read colours the same way */
    public static function hex(?string $color): ?string
    {
        return null !== $color && 1 === preg_match('/^#([0-9a-f]{3}|[0-9a-f]{6})$/i', $color) ? $color : null;
    }

    private static function group(array $group): array
    {
        $resolver = new OptionsResolver();
        $resolver
            ->setRequired('name')
            ->setDefaults(['color' => null, 'url' => null, 'current' => false, 'shops' => []])
            ->setAllowedTypes('name', 'string')
            ->setAllowedTypes('color', ['null', 'string'])
            ->setNormalizer('color', fn (Options $options, ?string $color): ?string => self::hex($color))
            ->setAllowedTypes('url', ['null', 'string'])
            ->setAllowedTypes('current', 'bool')
            ->setAllowedTypes('shops', 'array')
            ->setNormalizer('shops', fn (Options $options, array $shops): array => array_map(self::shop(...), array_values($shops)))
        ;

        return $resolver->resolve($group);
    }

    private static function shop(array $shop): array
    {
        $resolver = new OptionsResolver();
        $resolver
            ->setRequired('name')
            ->setDefaults(['color' => null, 'url' => null, 'current' => false, 'active' => true, 'viewUrl' => null, 'setupUrl' => null])
            ->setAllowedTypes('name', 'string')
            ->setAllowedTypes('color', ['null', 'string'])
            ->setNormalizer('color', fn (Options $options, ?string $color): ?string => self::hex($color))
            ->setAllowedTypes('url', ['null', 'string'])
            ->setAllowedTypes('current', 'bool')
            ->setAllowedTypes('active', 'bool')
            ->setAllowedTypes('viewUrl', ['null', 'string'])
            ->setAllowedTypes('setupUrl', ['null', 'string'])
        ;

        return $resolver->resolve($shop);
    }
}
