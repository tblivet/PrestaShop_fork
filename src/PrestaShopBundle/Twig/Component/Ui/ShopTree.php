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
 * The shops an entity is available in (shop association): a fieldset per group of labelled checkboxes, with "All shops
 * in this group" (shop-tree.ts); mirrors ui/src/stories/forms/ShopTree.stories.js. The kit form theme renders a
 * ShopChoiceTreeType with it (shop_choice_tree_widget):
 * <twig:ui:ShopTree id="country_shop_association" name="country[shop_association][]" legend="Shop association" :groups="…"/>.
 * Only the shops are posted, under name; a group's box only ticks its shops.
 */
#[AsTwigComponent('ui:ShopTree', template: '@PrestaShop/Admin/Component/Ui/shop_tree.html.twig')]
final class ShopTree
{
    /** The fieldset's id; each shop's box is <id>_<shop id> */
    public string $id;

    /** The shops' name, posted once per ticked shop (full_name[]) */
    public string $name;

    public string $legend;

    public bool $required = false;

    /** The field is in error: every box is marked, so the page starts on the first one */
    public bool $invalid = false;

    /** @var list<array{name: string, shops: list<array{id: int, name: string, checked: bool, disabled: bool, active: bool}>}> */
    public array $groups;

    #[PreMount]
    public function preMount(array $data): array
    {
        $resolver = new OptionsResolver();
        $resolver
            ->setIgnoreUndefined()
            ->setRequired(['id', 'name', 'legend', 'groups'])
            ->setDefaults(['required' => false, 'invalid' => false])
            ->setAllowedTypes('required', 'bool')
            ->setAllowedTypes('invalid', 'bool')
            ->setAllowedTypes('groups', 'array')
            ->setNormalizer('groups', fn (Options $options, array $groups): array => array_values(array_filter(
                array_map(self::group(...), $groups),
                fn (array $group): bool => [] !== $group['shops']
            )))
        ;
        foreach (['id', 'name', 'legend'] as $option) {
            $resolver
                ->setAllowedTypes($option, 'string')
                ->setAllowedValues($option, fn (string $value): bool => '' !== trim($value));
        }

        return $resolver->resolve($data) + $data;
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
            ->setNormalizer('shops', fn (Options $options, array $shops): array => array_map(self::shop(...), array_values($shops)))
            ->resolve($group);
    }

    private static function shop(mixed $shop): array
    {
        if (!is_array($shop)) {
            throw new InvalidOptionsException('A shop is an array.');
        }

        return (new OptionsResolver())
            ->setRequired(['id', 'name'])
            ->setDefaults(['checked' => false, 'disabled' => false, 'active' => true])
            ->setAllowedTypes('id', ['int', 'string'])
            ->setNormalizer('id', fn (Options $options, int|string $id): int => (int) $id)
            ->setAllowedTypes('name', 'string')
            ->setAllowedTypes('checked', 'bool')
            ->setAllowedTypes('disabled', 'bool')
            ->setAllowedTypes('active', 'bool')
            ->resolve($shop);
    }
}
