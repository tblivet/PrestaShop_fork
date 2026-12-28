<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace Tests\Integration\PrestaShopBundle\Controller\Admin\Improve\International;

use PHPUnit\Framework\Attributes\DataProvider;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\DomCrawler\Crawler;
use Tests\Integration\Utility\LoginTrait;

class TranslationEditorPageTest extends WebTestCase
{
    use LoginTrait;

    private KernelBrowser $client;

    /** @var array<string, mixed> */
    private array $env;

    protected function setUp(): void
    {
        parent::setUp();

        $this->env = $_ENV;
        $this->client = self::createClient();
        $this->client->disableReboot();
        $this->loginUser($this->client);
    }

    protected function tearDown(): void
    {
        $_ENV = $this->env;

        parent::tearDown();
    }

    #[DataProvider('provideTranslations')]
    public function testTheKitEditorKnowsWhatIsTranslated(string $type, string $selected, string $theme, string $heading): void
    {
        $crawler = $this->request(true, ['lang' => 'en', 'type' => $type, 'selected' => $selected, 'locale' => 'en-US']);

        $this->assertResponseIsSuccessful();
        $editor = $crawler->filter('[data-ps-ref="translation-editor"]');
        $this->assertCount(1, $editor);
        $this->assertStringContainsString('/translations/tree/en/' . $type, (string) $editor->attr('data-ps-data-tree-url'));
        $this->assertSame('en-US', $editor->attr('data-ps-data-locale'));
        $this->assertSame($theme, $editor->attr('data-ps-data-theme'));
        $this->assertCount(1, $editor->filter('[data-ps-ref="translation-save"]'));
        $this->assertCount(1, $crawler->filter('.ps-page-head__main-action a[href*="/translations/settings"]'));
        $this->assertStringStartsWith($heading, trim($crawler->filter('h1')->text()));
        $this->assertStringStartsWith($heading, trim($crawler->filter('title')->text()));
        $this->assertStringNotContainsString('translations.bundle.js', (string) $this->client->getResponse()->getContent());
    }

    public static function provideTranslations(): iterable
    {
        yield 'back office' => ['back', '', '', 'Back office translations: '];
        yield 'front office, no theme' => ['themes', '0', '', 'Front office Translations: '];
        // The API reads the translations of a core theme, as those of a module, without a theme
        yield 'a core theme' => ['themes', 'classic', '', 'classic: '];
        yield 'another theme' => ['themes', 'mytheme', 'mytheme', 'mytheme: '];
        yield 'a module' => ['modules', 'ps_banner', '', 'ps_banner: '];
    }

    public function testTheOldThemeKeepsItsEditor(): void
    {
        $crawler = $this->request(false, ['lang' => 'en', 'type' => 'back', 'locale' => 'en-US']);

        $this->assertResponseIsSuccessful();
        $this->assertCount(1, $crawler->filter('#translations-app'));
        $this->assertStringContainsString('translations.bundle.js', (string) $this->client->getResponse()->getContent());
    }

    public function testWithoutWhatToTranslateItGoesToTheTranslationsPage(): void
    {
        $this->request(true, []);

        $this->assertResponseRedirects();
        $this->assertStringContainsString('/translations/settings', (string) $this->client->getResponse()->headers->get('Location'));
    }

    /**
     * @param array<string, string> $parameters
     */
    private function request(bool $kit, array $parameters): Crawler
    {
        $_ENV['PS_UI_KIT'] = $kit ? '1' : '0';

        return $this->client->request('GET', self::getContainer()->get('router')->generate('admin_international_translation_overview', $parameters));
    }
}
