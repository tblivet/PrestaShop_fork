<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace Tests\Unit\PrestaShopBundle\Twig\Component\Ui;

use PHPUnit\Framework\TestCase;
use PrestaShopBundle\Twig\Component\Ui\MultistoreShops;
use Symfony\Component\OptionsResolver\Exception\MissingOptionsException;
use Symfony\Contracts\Translation\TranslatorInterface;

class MultistoreShopsTest extends TestCase
{
    public function testSortsGroupsAndShopsAndLeavesEmptyGroupsOut(): void
    {
        $data = $this->component()->preMount(['groups' => [
            ['name' => 'b group', 'shops' => [['name' => 'Zeta'], ['name' => 'alpha', 'color' => 'red']]],
            ['name' => 'A group', 'shops' => []],
        ]]);

        $this->assertSame(['b group'], array_column($data['groups'], 'name'));
        $this->assertSame(['alpha', 'Zeta'], array_column($data['groups'][0]['shops'], 'name'));
        $this->assertNull($data['groups'][0]['shops'][0]['color'], 'a colour that is not hex counts as none');
    }

    public function testRequiresItsGroups(): void
    {
        $this->expectException(MissingOptionsException::class);

        $this->component()->preMount([]);
    }

    public function testItemsAreAHeadingPerGroupThenItsShops(): void
    {
        $shops = $this->component();
        $shops->groups = $shops->preMount(['groups' => [['name' => 'Default', 'shops' => [
            ['name' => 'Paris', 'color' => '#f79009', 'url' => '/paris'],
            ['name' => 'Outlet', 'url' => '/outlet', 'active' => false],
            ['name' => 'New'],
        ]]]])['groups'];

        $this->assertSame(3, $shops->getCount());
        $this->assertEquals([
            ['type' => 'heading', 'label' => 'Default'],
            ['type' => 'text', 'label' => 'New (no URL)'],
            ['type' => 'link', 'label' => 'Outlet (inactive)', 'href' => '/outlet', 'icon' => 'storefront', 'attr' => ['class' => 'ps-multistore-shops__item']],
            ['type' => 'link', 'label' => 'Paris', 'href' => '/paris', 'icon' => 'storefront', 'attr' => ['class' => 'ps-multistore-shops__item', 'style' => '--ps-multistore-color: #f79009']],
        ], $shops->getItems());
    }

    private function component(): MultistoreShops
    {
        $translator = $this->createMock(TranslatorInterface::class);
        $translator->method('trans')->willReturnCallback(fn (string $id, array $parameters): string => strtr($id, $parameters));

        return new MultistoreShops($translator);
    }
}
