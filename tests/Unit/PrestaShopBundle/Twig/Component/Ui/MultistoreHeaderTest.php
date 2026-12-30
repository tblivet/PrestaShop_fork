<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace Tests\Unit\PrestaShopBundle\Twig\Component\Ui;

use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use PrestaShopBundle\Twig\Component\Ui\MultistoreHeader;
use Symfony\Component\OptionsResolver\Exception\InvalidOptionsException;
use Symfony\Component\OptionsResolver\Exception\MissingOptionsException;
use Symfony\Component\OptionsResolver\Exception\UndefinedOptionsException;

class MultistoreHeaderTest extends TestCase
{
    public function testDefaults(): void
    {
        $this->assertEquals([
            'context' => 'all',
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
        ], (new MultistoreHeader())->preMount(['context' => 'all']));
    }

    public function testRequiresAContext(): void
    {
        $this->expectException(MissingOptionsException::class);

        (new MultistoreHeader())->preMount([]);
    }

    public function testOnlyAHexColourReachesTheStyle(): void
    {
        $header = new MultistoreHeader();

        $this->assertSame('#7a5af8', $header->preMount(['context' => 'shop', 'color' => '#7a5af8'])['color']);
        $this->assertSame('#FFF', $header->preMount(['context' => 'shop', 'color' => '#FFF'])['color']);
        $this->assertNull($header->preMount(['context' => 'shop', 'color' => 'red; background: url(x)'])['color']);
        $this->assertNull($header->preMount(['context' => 'shop', 'color' => ''])['color']);
    }

    public function testGroupsAndShopsGetTheirDefaultsAndBecomeLists(): void
    {
        $groups = (new MultistoreHeader())->preMount(['context' => 'all', 'groups' => [
            5 => ['name' => 'Default', 'color' => 'blue', 'shops' => [9 => ['name' => 'Paris', 'url' => '?s-9']]],
        ]])['groups'];

        $this->assertSame([[
            'color' => null,
            'url' => null,
            'current' => false,
            'shops' => [[
                'color' => null,
                'url' => '?s-9',
                'current' => false,
                'active' => true,
                'viewUrl' => null,
                'setupUrl' => null,
                'name' => 'Paris',
            ]],
            'name' => 'Default',
        ]], $groups);
    }

    public function testRejectsAnUnknownShopKey(): void
    {
        $this->expectException(UndefinedOptionsException::class);

        (new MultistoreHeader())->preMount(['context' => 'all', 'groups' => [['name' => 'Default', 'shops' => [['name' => 'Paris', 'id' => 9]]]]]);
    }

    #[DataProvider('provideInvalidProps')]
    public function testRejectsInvalidProps(array $data): void
    {
        $this->expectException(InvalidOptionsException::class);

        (new MultistoreHeader())->preMount($data);
    }

    public static function provideInvalidProps(): iterable
    {
        yield 'unknown context' => [['context' => 'country']];
        yield 'unknown lock' => [['context' => 'all', 'lock' => 'always']];
        yield 'name not a string' => [['context' => 'shop', 'name' => 3]];
        yield 'groups not a list' => [['context' => 'all', 'groups' => 'Default']];
        yield 'sticky not a boolean' => [['context' => 'all', 'sticky' => 'yes']];
    }

    public function testCountsTheGroupsAndShopsItLists(): void
    {
        $header = new MultistoreHeader();
        $header->allShopsUrl = '?';
        $header->groups = [
            ['name' => 'A', 'color' => null, 'url' => '?g-1', 'current' => false, 'shops' => [
                ['url' => '?s-1'], ['url' => null],
            ]],
            ['name' => 'B', 'color' => null, 'url' => null, 'current' => false, 'shops' => [['url' => '?s-2']]],
        ];

        $this->assertSame(5, $header->getRowCount(), 'every group and shop, with or without a URL; not All shops');
        $header->lock = 'page';
        $this->assertTrue($header->isSwitchable(), 'a page shared by every shop keeps Change');
        $header->lock = 'all_shops';
        $this->assertFalse($header->isSwitchable(), 'a page that forces All shops stays there whatever is chosen');
        $header->lock = 'access';
        $this->assertFalse($header->isSwitchable());
    }
}
