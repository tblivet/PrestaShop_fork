<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace Tests\Integration\PrestaShopBundle\Controller\Admin\Improve\International;

use PHPUnit\Framework\Attributes\DataProvider;
use PrestaShop\PrestaShop\Core\FeatureFlag\FeatureFlagManager;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\DomCrawler\Crawler;
use Tests\Integration\Utility\LoginTrait;

class EmailBodyTranslationPageTest extends WebTestCase
{
    use LoginTrait;

    private const FEATURE_FLAG = 'email_body_translation';

    private KernelBrowser $client;

    /** @var array<string, mixed> */
    private array $env;

    private bool $wasEnabled;

    protected function setUp(): void
    {
        parent::setUp();

        $this->env = $_ENV;
        $this->client = self::createClient();
        $this->client->disableReboot();
        $flags = self::getContainer()->get(FeatureFlagManager::class);
        $this->wasEnabled = $flags->isEnabled(self::FEATURE_FLAG);
        $flags->enable(self::FEATURE_FLAG);
        $this->loginUser($this->client);
    }

    protected function tearDown(): void
    {
        if (!$this->wasEnabled) {
            self::getContainer()->get(FeatureFlagManager::class)->disable(self::FEATURE_FLAG);
        }
        $_ENV = $this->env;

        parent::tearDown();
    }

    #[DataProvider('provideThemes')]
    public function testTheFiltersStayInTheLanguageListed(bool $kit): void
    {
        $crawler = $this->request($kit, 'admin_email_body_translation_index', ['locale' => 'en']);

        $this->assertResponseIsSuccessful();
        $this->assertStringContainsString('/email-body/en/search', (string) $crawler->filter('form#email_body_template_filter_form')->attr('action'));
        $this->assertCount($kit ? 1 : 0, $crawler->filter('.ps-page-head__main-action a[href*="/translations/settings"]'));
        // Words, not the values of the code
        $table = $crawler->filter('table')->text();
        $this->assertStringContainsString('Core', $table);
        $this->assertStringContainsString('Yes', $table);
        $this->assertStringNotContainsString('✓', $table);
    }

    public static function provideThemes(): iterable
    {
        yield 'kit' => [true];
        yield 'old theme' => [false];
    }

    public function testAnEmailIsAKitForm(): void
    {
        $crawler = $this->request(true, 'admin_email_body_translation_edit', ['locale' => 'en', 'source' => 'core', 'templateName' => 'account']);

        $this->assertResponseIsSuccessful();
        $form = $crawler->filter('form#email-body-template-form');
        $this->assertStringContainsString('<code>{shop_name}</code>', $this->client->getResponse()->getContent());
        $this->assertCount(1, $form->filter('#email-body-template-html textarea[data-ps-ref="rich-text"][lang="en"]'));
        $this->assertCount(1, $form->filter('#email-body-template-text textarea'));
        $this->assertStringContainsString('<body', $form->filter('textarea[data-ps-ref="rich-text"]')->text(null, false));
        $this->assertStringNotContainsString('email_body_translation_form.bundle.js', $this->client->getResponse()->getContent());
    }

    /**
     * @param array<string, string> $parameters
     */
    private function request(bool $kit, string $route, array $parameters): Crawler
    {
        $_ENV['PS_UI_KIT'] = $kit ? '1' : '0';

        return $this->client->request('GET', self::getContainer()->get('router')->generate($route, $parameters));
    }
}
