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
 * The rendered markup must match ui/src/stories/components/MultistoreShops.stories.js; the old multistore dropdown
 * template renders it with the kit (its old branch needs saved ShopGroup entities, for multistore_group_url)
 */
class MultistoreShopsComponentTest extends KernelTestCase
{
    private Environment $twig;

    protected function setUp(): void
    {
        self::bootKernel();
        $this->twig = static::getContainer()->get('twig');
    }

    public function testSaysWhichShopsSavingDoesNotChange(): void
    {
        $html = $this->twig->createTemplate(
            '<twig:ui:MultistoreShops :groups="[{name: \'Default\', shops: [{name: \'Paris\', color: \'#f79009\', url: \'/paris\'}, {name: \'Lyon\', url: \'/lyon\', active: false}, {name: \'Nice\'}]}]"/>'
        )->render();

        $this->assertStringContainsString('<div class="form-text ps-multistore-shops">', $html);
        $this->assertMatchesRegularExpression('#<p class="ps-multistore-shops__text">Saving does not change this setting for: <a href="/lyon" class="ps-multistore-shops__shop">Lyon \\(inactive\\)</a>, Nice \\(no URL\\), <a href="/paris" class="ps-multistore-shops__shop">Paris</a></p>#', $html);
        $this->assertStringNotContainsString('dropdown', $html);
    }

    public function testPastThreeShopsGivesTheirCountAndAMenu(): void
    {
        $shops = implode(', ', array_map(fn (string $name): string => "{name: '$name', url: '/$name'}", ['a', 'b', 'c', 'd']));
        $html = $this->twig->createTemplate('<twig:ui:MultistoreShops :groups="[{name: \'Default\', shops: [' . $shops . ']}]"/>')->render();

        $this->assertStringContainsString('Saving does not change this setting for 4 shops.', $html);
        $this->assertStringContainsString('<span class="ps-button__label">Show the shops</span>', $html);
        $this->assertStringContainsString('<span class="dropdown-header ps-dropdown-menu__heading">Default</span>', $html);
    }

    public function testRendersNothingWithoutAShop(): void
    {
        $this->assertSame('', trim($this->twig->createTemplate('<twig:ui:MultistoreShops :groups="[{name: \'Default\', shops: []}]"/>')->render()));
    }

    public function testTheOldDropdownTemplateRendersItWithTheKit(): void
    {
        $data = [
            'groupList' => [new class() {
                public string $name = 'Default';
                public array $shops;

                public function __construct()
                {
                    $this->shops = [
                        new class() {
                            public string $name = 'Outlet';
                            public ?string $color = null;
                            public bool $active = true;
                            public bool $deleted = false;

                            public function hasMainUrl(): bool
                            {
                                return false;
                            }
                        },
                    ];
                }
            }],
            'shopCustomizationChecker' => new class() {
                public function isConfigurationCustomizedForThisShop(string $key, object $shop, bool $group): bool
                {
                    return true;
                }
            },
            'configurationKey' => 'PS_RESTRICT_DELIVERED_COUNTRIES',
            'isGroupShopContext' => false,
        ];

        $kit = $this->twig->render('@PrestaShop/Admin/Component/MultiShop/dropdown.html.twig', $data + ['ui_kit' => true]);
        $this->assertStringContainsString('Saving does not change this setting for: Outlet (no URL)</p>', $kit);
        $this->assertStringNotContainsString('js-multistore-dropdown', $kit);
    }
}
