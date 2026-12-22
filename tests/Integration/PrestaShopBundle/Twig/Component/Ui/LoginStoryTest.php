<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace Tests\Integration\PrestaShopBundle\Twig\Component\Ui;

use PrestaShop\PrestaShop\Core\Context\CurrencyContextBuilder;
use PrestaShop\PrestaShop\Core\Context\LanguageContextBuilder;
use PrestaShop\PrestaShop\Core\Context\ShopContextBuilder;
use PrestaShop\PrestaShop\Core\Domain\Shop\ValueObject\ShopConstraint;
use PrestaShopBundle\Form\Admin\Login\LoginType;
use PrestaShopBundle\Form\Admin\Login\RequestPasswordResetType;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Session\Session;
use Symfony\Component\HttpFoundation\Session\Storage\MockArraySessionStorage;

/**
 * Storybook's "Pages/Login" shows the real sign-in page: its template, in its layout, with its two forms, is rendered
 * here and compared with the stories, read from story-markup.json as in StoryMarkupTest.
 */
class LoginStoryTest extends KernelTestCase
{
    use NoTokenInUrls;

    /**
     * @dataProvider provideStories
     *
     * @param array{showRequestPasswordResetForm: bool} $context
     * @param array{flashes?: array<string, string[]>} $session
     */
    public function testTheStoryShowsThePage(string $template, array $context, string $html, array $session): void
    {
        self::bootKernel();
        $container = static::getContainer();

        $requestSession = new Session(new MockArraySessionStorage());
        foreach ($session['flashes'] ?? [] as $type => $messages) {
            foreach ($messages as $message) {
                $requestSession->getFlashBag()->add($type, $message);
            }
        }
        $request = new Request();
        $request->setSession($requestSession);
        $container->get('request_stack')->push($request);

        // The layout's head reads the shop, the language and the currency
        $languageContextBuilder = $container->get(LanguageContextBuilder::class);
        $languageContextBuilder->setLanguageId(1);
        $languageContextBuilder->setDefaultLanguageId(1);
        $container->get(CurrencyContextBuilder::class)->setCurrencyId(1);
        $shopContextBuilder = $container->get(ShopContextBuilder::class);
        $shopContextBuilder->setShopId(1);
        $shopContextBuilder->setShopConstraint(ShopConstraint::shop(1));

        // No token: the story cannot know it
        $forms = $container->get('form.factory');
        $rendered = $container->get('twig')->render($template, $context + [
            'ui_kit' => true,
            'shopName' => 'PrestaShop',
            'loginForm' => $forms->create(LoginType::class, null, ['csrf_protection' => false])->createView(),
            'requestPasswordResetForm' => $forms->create(RequestPasswordResetType::class, null, ['csrf_protection' => false])->createView(),
        ]);

        // What depends on the shop, the version and the date
        $rendered = strtr(self::body($rendered), [
            'href="http://localhost/"' => 'href="/"',
            $container->get('assets.packages')->getUrl('prestashop.svg', 'ui_kit') => '/prestashop.svg',
            '2007-' . date('Y') => '2007-2026',
        ]);

        $this->assertSame(StoryMarkupTest::canonical($html), StoryMarkupTest::canonical($rendered));
    }

    public static function provideStories(): iterable
    {
        $stories = json_decode(file_get_contents(__DIR__ . '/story-markup.json'), true, 512, JSON_THROW_ON_ERROR);

        foreach ($stories as $id => $story) {
            if (isset($story['template'])) {
                yield $id => [$story['template'], $story['context'], $story['html'], $story['session']];
            }
        }
    }

    private static function body(string $page): string
    {
        self::assertSame(1, preg_match('#<body[^>]*>(.*)</body>#s', $page, $matches));

        return $matches[1];
    }
}
