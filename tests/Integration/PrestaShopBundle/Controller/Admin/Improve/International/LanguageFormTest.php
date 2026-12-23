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
use Symfony\Component\HttpFoundation\Response;
use Tests\Integration\Utility\LoginTrait;

class LanguageFormTest extends WebTestCase
{
    use LoginTrait;

    private KernelBrowser $client;

    /** @var array<string, mixed> */
    private array $env;

    protected function setUp(): void
    {
        parent::setUp();

        $this->env = $_ENV;
    }

    protected function tearDown(): void
    {
        $_ENV = $this->env;

        parent::tearDown();
    }

    private function openBackOffice(bool $kit): void
    {
        $_ENV['PS_UI_KIT'] = $kit ? '1' : '0';
        $this->client = self::createClient();
        $this->loginUser($this->client);
    }

    public static function provideThemes(): iterable
    {
        yield 'the kit' => [true];
        yield 'the old theme' => [false];
    }

    #[DataProvider('provideThemes')]
    public function testANewLanguageNeedsItsImages(bool $kit): void
    {
        $this->openBackOffice($kit);
        $crawler = $this->client->request('GET', $this->url('admin_languages_create'));
        $this->assertSame(Response::HTTP_OK, $this->client->getResponse()->getStatusCode());
        $this->assertCount($kit ? 2 : 0, $crawler->filter('.ps-file-field'));

        $crawler = $this->client->submit($crawler->filter('#save-button')->form([
            'language[name]' => 'Test', 'language[iso_code]' => 'zz', 'language[tag_ietf]' => 'zz-zz',
        ]));

        $this->assertLessThan(500, $this->client->getResponse()->getStatusCode());
        $this->assertSame(2, substr_count($crawler->filter('form[name="language"]')->text(), 'Choose an image.'));
    }

    #[DataProvider('provideThemes')]
    public function testALanguageIsEditedWithItsLocaleToRead(bool $kit): void
    {
        $this->openBackOffice($kit);
        $crawler = $this->client->request('GET', $this->url('admin_languages_edit', ['languageId' => 1]));

        $this->assertSame(Response::HTTP_OK, $this->client->getResponse()->getStatusCode());
        $this->assertSame('en-US', $crawler->filter('#language_locale')->attr('value'));
        $this->assertCount($kit ? 1 : 0, $crawler->filter('#language_locale.form-control-plaintext[readonly]'));
        $this->assertStringNotContainsString('Choose an image.', $crawler->filter('form[name="language"]')->html());
        $this->assertStringContainsString('Leave empty to keep the current image.', $crawler->filter('form[name="language"]')->text());
    }

    private function url(string $route, array $parameters = []): string
    {
        return self::$kernel->getContainer()->get('router')->generate($route, $parameters);
    }
}
