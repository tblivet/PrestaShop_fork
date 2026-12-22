<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace Tests\Integration\PrestaShopBundle\Twig\Component\Ui;

use PrestaShop\PrestaShop\Core\Context\CountryContextBuilder;
use PrestaShop\PrestaShop\Core\Context\CurrencyContextBuilder;
use PrestaShop\PrestaShop\Core\Context\LanguageContextBuilder;
use PrestaShop\PrestaShop\Core\Context\ShopContextBuilder;
use PrestaShop\PrestaShop\Core\Domain\Shop\ValueObject\ShopConstraint;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Session\Session;
use Symfony\Component\HttpFoundation\Session\Storage\MockArraySessionStorage;

/**
 * The back office layout hands an edit page's name and status over to its page head: a disabled item's false is a
 * status, not a missing one.
 */
class EditPageHeadTest extends KernelTestCase
{
    /**
     * @dataProvider provideStatuses
     *
     * @param array{layoutStatus?: bool} $context
     */
    public function testThePageHeadShowsTheStatusOfTheItem(array $context, ?string $badge): void
    {
        self::bootKernel();
        $container = static::getContainer();
        $request = new Request();
        $request->setSession(new Session(new MockArraySessionStorage()));
        $container->get('request_stack')->push($request);

        // The layout reads the shop, the language, the country and the currency
        $languageContextBuilder = $container->get(LanguageContextBuilder::class);
        $languageContextBuilder->setLanguageId(1);
        $languageContextBuilder->setDefaultLanguageId(1);
        $container->get(CountryContextBuilder::class)->setCountryId(8);
        $container->get(CurrencyContextBuilder::class)->setCurrencyId(1);
        $shopContextBuilder = $container->get(ShopContextBuilder::class);
        $shopContextBuilder->setShopId(1);
        $shopContextBuilder->setShopConstraint(ShopConstraint::shop(1));

        // Without the header and the menu, which need a signed-in employee
        $html = $container->get('twig')
            ->createTemplate('{% extends "@PrestaShop/Admin/Layout/default_layout.html.twig" %}{% block layout_header %}{% endblock %}')
            ->render($context + ['ui_kit' => true, 'metaTitle' => '', 'lightDisplay' => false, 'showContentHeader' => true, 'layoutTitle' => 'Edit: Austria', 'layoutHeading' => 'Austria']);

        $this->assertSame(1, preg_match('#<h1.*?</h1>#s', $html, $title));
        $this->assertSame(trim('Austria ' . $badge), trim(preg_replace('#\s+#', ' ', strip_tags(str_replace('<', ' <', $title[0])))));
    }

    public static function provideStatuses(): iterable
    {
        yield 'disabled' => [['layoutStatus' => false], 'Disabled'];
        yield 'enabled' => [['layoutStatus' => true], 'Enabled'];
        yield 'no status' => [[], null];
    }
}
