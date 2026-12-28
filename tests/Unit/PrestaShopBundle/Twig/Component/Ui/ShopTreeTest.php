<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace Tests\Unit\PrestaShopBundle\Twig\Component\Ui;

use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use PrestaShopBundle\Twig\Component\Ui\ShopTree;
use Symfony\Component\OptionsResolver\Exception\InvalidOptionsException;
use Symfony\Component\OptionsResolver\Exception\MissingOptionsException;

class ShopTreeTest extends TestCase
{
    private const PROPS = ['id' => 't', 'name' => 't[]', 'legend' => 'Shop association'];

    public function testNormalisesItsShopsAndLeavesEmptyGroupsOut(): void
    {
        $data = (new ShopTree())->preMount(self::PROPS + ['groups' => [
            ['name' => 'Default', 'shops' => [['id' => '17', 'name' => 'UI seed shop 1']]],
            ['name' => 'Empty'],
        ]]);

        $this->assertSame([['name' => 'Default', 'shops' => [['id' => 17, 'name' => 'UI seed shop 1', 'checked' => false, 'disabled' => false, 'active' => true]]]], $this->sortedKeys($data['groups']));
        $this->assertFalse($data['required']);
        $this->assertFalse($data['invalid']);
    }

    public function testRequiresItsName(): void
    {
        $this->expectException(MissingOptionsException::class);

        (new ShopTree())->preMount(['id' => 't', 'legend' => 'Shops', 'groups' => []]);
    }

    public function testRequiresEachShopsId(): void
    {
        $this->expectException(MissingOptionsException::class);

        (new ShopTree())->preMount(self::PROPS + ['groups' => [['name' => 'Default', 'shops' => [['name' => 'Paris']]]]]);
    }

    #[DataProvider('provideInvalidProps')]
    public function testRejectsInvalidProps(array $props): void
    {
        $this->expectException(InvalidOptionsException::class);

        (new ShopTree())->preMount($props + self::PROPS + ['groups' => []]);
    }

    public static function provideInvalidProps(): iterable
    {
        yield 'an empty legend' => [['legend' => '']];
        yield 'a shop id that is not a number or a string' => [['groups' => [['name' => 'Default', 'shops' => [['id' => [17], 'name' => 'Paris']]]]]];
        yield 'an invalid string' => [['invalid' => 'yes']];
        yield 'a required string' => [['required' => 'yes']];
        yield 'a group that is not an array' => [['groups' => ['Default']]];
        yield 'a shop that is not an array' => [['groups' => [['name' => 'Default', 'shops' => ['Paris']]]]];
    }

    private function sortedKeys(array $groups): array
    {
        return array_map(fn (array $group): array => ['name' => $group['name'], 'shops' => array_map(fn (array $shop): array => ['id' => $shop['id'], 'name' => $shop['name'], 'checked' => $shop['checked'], 'disabled' => $shop['disabled'], 'active' => $shop['active']], $group['shops'])], $groups);
    }
}
