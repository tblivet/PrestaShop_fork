<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace Tests\Integration\PrestaShopBundle\Twig\Component\Ui;

use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Twig\Environment;

/**
 * The rendered markup must match ui/src/stories/forms/ShopTree.stories.js
 */
class ShopTreeComponentTest extends KernelTestCase
{
    private Environment $twig;

    protected function setUp(): void
    {
        self::bootKernel();
        $this->twig = static::getContainer()->get('twig');
    }

    public function testARequiredTreeSaysSoAndTakesItsDescription(): void
    {
        $html = $this->render('required aria-describedby="zone_shop_association_error"', "[{name: 'Default', shops: [{id: 1, name: 'Paris'}]}]");

        $this->assertStringContainsString('<fieldset class="ps-shop-tree" id="zone_shop_association" data-ps-ref="shop-tree" aria-describedby="zone_shop_association_error">', $html);
        $this->assertStringContainsString('<span class="form-text ps-shop-tree__required">Required</span>', $html);
    }

    public function testAPartlyTickedGroupOpensAndAFullOneStaysFolded(): void
    {
        $html = $this->render('', "[{name: 'Default', shops: [{id: 1, name: 'Paris', checked: true}, {id: 2, name: 'Lyon'}]}, {name: 'Europe', shops: [{id: 3, name: 'Berlin', checked: true}]}]");

        $this->assertStringContainsString('<ul class="collapse ps-shop-tree__shops show" id="zone_shop_association_g1_shops">', $html);
        $this->assertMatchesRegularExpression('#aria-controls="zone_shop_association_g1_shops" aria-expanded="true"#', $html);
        $this->assertStringContainsString('<ul class="collapse ps-shop-tree__shops" id="zone_shop_association_g2_shops">', $html);
        $this->assertMatchesRegularExpression('#aria-controls="zone_shop_association_g2_shops" aria-expanded="false"#', $html);
    }

    public function testAGroupWhoseShopsAllCannotChangeHasItsBoxDisabled(): void
    {
        $html = $this->render('', "[{name: 'Locked', shops: [{id: 1, name: 'Paris', checked: true, disabled: true}]}]");

        $this->assertMatchesRegularExpression('#<input [^>]*id="zone_shop_association_g1"[^>]* disabled#', $html);
        $this->assertStringNotContainsString('name="zone[shop_association][]" value="1" checked disabled data-ps-action', $html, 'a group box posts nothing');
    }

    public function testAShopTurnedOffSaysSoAndCanStillBeTicked(): void
    {
        $html = $this->render('', "[{name: 'Default', shops: [{id: 1, name: 'Paris'}, {id: 2, name: 'Outlet', active: false}]}]");

        $this->assertMatchesRegularExpression('#value="2"><label [^>]*>Outlet \(inactive\)</label>#', $html);
        $this->assertStringNotContainsString('Paris (inactive)', $html);
    }

    private function render(string $attributes, string $groups): string
    {
        return $this->twig->createTemplate(
            '<twig:ui:ShopTree id="zone_shop_association" name="zone[shop_association][]" legend="Shop association" ' . $attributes . ' :groups="' . $groups . '"/>'
        )->render();
    }
}
