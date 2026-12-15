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
 * Bootstrap's navs and tabs, mirrors ui/src/stories/components/Nav.stories.js. Links (items with href) go to other
 * pages: <twig:ui:Nav label="Attributes & Features" :items="[{label: 'Attributes', href: '…', active: true}, …]"/>.
 * Tabs (items with pane) show a pane of the page, each a <twig:ui:NavPane nav="{id}" name="{pane}"> inside a
 * <div class="tab-content">: <twig:ui:Nav id="order-tabs" variant="tabs" :items="[{label: 'Status', pane: 'status', active: true}, …]"/>.
 */
#[AsTwigComponent('ui:Nav', template: '@PrestaShop/Admin/Component/Ui/nav.html.twig')]
final class Nav
{
    public const VARIANTS = ['pills', 'tabs', 'underline'];

    public const SIZES = ['sm', 'md'];

    /**
     * @var list<array{label: string, href: ?string, pane: ?string, active: bool, disabled: bool, icon: ?string, badge: ?array, attr: array<string, scalar>}>
     */
    public array $items;

    /** The nav's id; tabs need it: their ids and their panes' are made from it */
    public ?string $id = null;

    /** The name of the navigation (required with links) or of the tab list */
    public ?string $label = null;

    /** Underline by default, the look of the back office's sub-pages and tabs */
    public string $variant = 'underline';

    public string $size = 'md';

    /** The items share the width (fill: as wide as their text; justified: all as wide) */
    public bool $fill = false;

    public bool $justified = false;

    /** One item under the other */
    public bool $vertical = false;

    /** One row that scrolls sideways when the items do not fit, its edges fading (scroll-fade.ts); always for folder tabs in a row */
    public bool $scroll = false;

    #[PreMount]
    public function preMount(array $data): array
    {
        $resolver = new OptionsResolver();
        $resolver
            ->setIgnoreUndefined()
            ->setRequired(['items'])
            ->setDefaults([
                'id' => null,
                'label' => null,
                'variant' => 'underline',
                'size' => 'md',
                'fill' => false,
                'justified' => false,
                'vertical' => false,
                'scroll' => false,
            ])
            ->setAllowedTypes('items', 'array')
            ->setAllowedTypes('id', ['null', 'string'])
            ->setAllowedValues('id', fn (?string $id): bool => null === $id || 1 === preg_match('/^[A-Za-z][\w-]*$/', $id))
            ->setAllowedTypes('label', ['null', 'string'])
            ->setAllowedValues('variant', self::VARIANTS)
            ->setAllowedValues('size', self::SIZES)
            ->setAllowedTypes('fill', 'bool')
            ->setAllowedTypes('justified', 'bool')
            ->setAllowedTypes('vertical', 'bool')
            ->setAllowedTypes('scroll', 'bool')
            ->setNormalizer('items', function (Options $options, array $items): array {
                $items = array_map($this->resolveItem(...), array_values($items));
                $tabs = array_filter($items, fn (array $item): bool => null !== $item['pane']);

                if ([] === $items) {
                    throw new InvalidOptionsException('A nav needs items.');
                }
                if ([] !== $tabs && count($tabs) !== count($items)) {
                    throw new InvalidOptionsException('A nav holds links (href) or tabs (pane), not both.');
                }
                if (count(array_filter($items, fn (array $item): bool => $item['active'])) > 1) {
                    throw new InvalidOptionsException('One item at most is active.');
                }
                // The active tab holds the tab list's one tab stop: disabled, no tab could be reached
                if ([] !== array_filter($items, fn (array $item): bool => $item['active'] && $item['disabled'])) {
                    throw new InvalidOptionsException('The active item cannot be disabled.');
                }
                // The active tab holds the tab list's one tab stop and shows its pane: the first one that can be chosen
                if ([] !== $tabs && [] === array_filter($items, fn (array $item): bool => $item['active'])) {
                    foreach ($items as $index => $item) {
                        if (!$item['disabled']) {
                            $items[$index]['active'] = true;
                            break;
                        }
                    }
                }
                if ([] !== $tabs && null === $options['id']) {
                    throw new InvalidOptionsException('Tabs need the nav\'s id: their ids and their panes\' are made from it.');
                }
                if ([] === $tabs && (null === $options['label'] || '' === trim($options['label']))) {
                    throw new InvalidOptionsException('A nav of links needs a label, the name of the navigation.');
                }

                return $items;
            })
            ->setNormalizer('justified', function (Options $options, bool $justified): bool {
                if ($justified && $options['fill']) {
                    throw new InvalidOptionsException('A nav is filled or justified, not both.');
                }

                return $justified;
            })
            ->setNormalizer('scroll', function (Options $options, bool $scroll): bool {
                if ($scroll && $options['vertical']) {
                    throw new InvalidOptionsException('A vertical nav does not scroll sideways.');
                }

                // Wrapped folder tabs would join the chosen tab to the row under it, not to its panel
                return $scroll || ('tabs' === $options['variant'] && !$options['vertical']);
            })
        ;

        return $resolver->resolve($data) + $data;
    }

    /**
     * Tabs (items with a pane) or links (items with an href)
     */
    public function isTabs(): bool
    {
        return null !== ($this->items[0]['pane'] ?? null);
    }

    private function resolveItem(mixed $item): array
    {
        if (!is_array($item)) {
            throw new InvalidOptionsException('A nav item is an array.');
        }

        $resolver = new OptionsResolver();
        $resolver
            ->setRequired(['label'])
            ->setDefaults(['href' => null, 'pane' => null, 'active' => false, 'disabled' => false, 'icon' => null, 'badge' => null, 'attr' => []])
            ->setAllowedTypes('label', 'string')
            ->setAllowedValues('label', fn (string $label): bool => '' !== trim($label))
            ->setAllowedTypes('href', ['null', 'string'])
            ->setAllowedTypes('pane', ['null', 'string'])
            ->setAllowedValues('pane', fn (?string $pane): bool => null === $pane || 1 === preg_match('/^[A-Za-z][\w-]*$/', $pane))
            ->setAllowedTypes('active', 'bool')
            ->setAllowedTypes('disabled', 'bool')
            ->setAllowedTypes('icon', ['null', 'string'])
            ->setAllowedTypes('badge', ['null', 'array'])
            ->setAllowedTypes('attr', 'array')
            ->setNormalizer('badge', fn (Options $options, ?array $badge): ?array => null === $badge ? null : $this->resolveBadge($badge))
        ;
        $item = $resolver->resolve($item);

        if ((null === $item['href']) === (null === $item['pane'])) {
            throw new InvalidOptionsException('A nav item has an href (a link) or a pane (a tab).');
        }
        $this->checkAttributes($item['attr']);

        return $item;
    }

    /**
     * <twig:ui:Badge> props, the text it shows (label) and, for a counter, the words screen readers get instead (description)
     */
    private function resolveBadge(array $badge): array
    {
        $resolver = new OptionsResolver();
        $resolver
            ->setDefaults(['label' => '', 'description' => null, 'variant' => 'primary', 'counter' => false, 'pill' => false, 'attr' => []])
            ->setAllowedTypes('label', 'string')
            ->setAllowedTypes('description', ['null', 'string'])
            ->setAllowedValues('variant', Badge::VARIANTS)
            ->setAllowedTypes('counter', 'bool')
            ->setAllowedTypes('pill', 'bool')
            ->setAllowedTypes('attr', 'array')
        ;
        $badge = $resolver->resolve($badge);
        $this->checkAttributes($badge['attr']);

        return $badge;
    }

    private function checkAttributes(array $attributes): void
    {
        foreach ($attributes as $name => $value) {
            if (!is_string($name) || !preg_match('/^[a-z][a-z0-9-]*$/', $name) || !is_scalar($value)) {
                throw new InvalidOptionsException('Item attributes are name => value pairs such as "data-ps-action" => "…".');
            }
        }
    }
}
