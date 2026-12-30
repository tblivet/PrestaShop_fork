<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace Tests\Integration\PrestaShopBundle\Controller\Admin\Improve\International;

use Configuration;
use PHPUnit\Framework\Attributes\DataProvider;
use PrestaShop\PrestaShop\Core\Domain\Shop\ValueObject\ShopConstraint;
use PrestaShop\PrestaShop\Core\Multistore\MultistoreConfig;
use Shop;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Tests\Integration\Utility\LoginTrait;
use Tests\Resources\Resetter\ShopResetter;

/**
 * The shop band of a kit page that edits what every shop shares (multistoreShared): its lock says that the changes
 * reach every shop, only where a shop or a group is chosen.
 */
class SharedPageMultistoreBandTest extends WebTestCase
{
    use LoginTrait;

    /** @var array<string, mixed> */
    private array $env;

    public static function setUpBeforeClass(): void
    {
        parent::setUpBeforeClass();
        self::bootKernel();
        ShopResetter::resetShops();

        Configuration::updateGlobalValue(MultistoreConfig::FEATURE_STATUS, 1);
        $shop = new Shop();
        $shop->name = 'Second shop';
        $shop->id_shop_group = 1;
        $shop->id_category = 2;
        $shop->save();
        self::ensureKernelShutdown();
    }

    public static function tearDownAfterClass(): void
    {
        ShopResetter::resetShops();

        parent::tearDownAfterClass();
    }

    protected function setUp(): void
    {
        parent::setUp();

        $this->env = $_ENV;
        $_ENV['PS_UI_KIT'] = '1';
    }

    protected function tearDown(): void
    {
        $_ENV = $this->env;

        parent::tearDown();
    }

    public static function provideContexts(): iterable
    {
        yield 'all shops' => [ShopConstraint::allShops(), false];
        yield 'a group' => [ShopConstraint::shopGroup(1), true];
        yield 'a shop' => [ShopConstraint::shop(1), true];
    }

    #[DataProvider('provideContexts')]
    public function testTheLockShowsOnlyWhereAShopOrAGroupIsChosen(ShopConstraint $context, bool $locked): void
    {
        $client = self::createClient();
        $this->loginUser($client, $context);
        Shop::resetStaticCache();
        Shop::resetContext();

        $crawler = $client->request('GET', $client->getContainer()->get('router')->generate('admin_states_index'));
        $this->assertResponseIsSuccessful();

        $this->assertCount($locked ? 1 : 0, $crawler->filter('#header-multishop .ps-multistore-header__lock-icon'));
        $this->assertSame('Changes apply to all shops.', $crawler->filter('#ps-multistore-header-scope')->text());
        $this->assertCount(1, $crawler->filter('#header-multishop [data-bs-target="#ps-multistore-switcher"]'), 'Change stays');
    }
}
