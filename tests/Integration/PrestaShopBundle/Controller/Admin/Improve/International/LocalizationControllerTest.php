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

class LocalizationControllerTest extends WebTestCase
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
    public function testAnImportWithNothingTickedShowsThePageAgainWithTheErrorOnTheField(bool $kit): void
    {
        $this->openBackOffice($kit);
        $crawler = $this->client->request('GET', $this->url('admin_localization_index'));
        $this->assertSame(Response::HTTP_OK, $this->client->getResponse()->getStatusCode());

        $this->assertCount($kit ? 1 : 0, $crawler->filter('fieldset.ps-check-group'));
        if ($kit) {
            $description = $crawler->filter('#localization-import .ps-card-section__description')->text();
            $this->assertStringContainsString('Set up your shop for a country in one go', $description);
            $this->assertStringContainsString('Adding a new language can take a minute or more.', $description);
            $this->assertSame('Importing...', $crawler->filter('#form-import-localization-save-button')->attr('data-ps-data-busy-label'));
            $this->assertStringNotContainsString('always apply to all shops', $description, 'said only with a shop or a group selected');
        }

        $form = $crawler->filter('#form-import-localization-save-button')->form();
        foreach ($form['import_localization_pack']['content_to_import'] as $box) {
            $box->untick();
        }
        $crawler = $this->client->submit($form);

        $this->assertSame(Response::HTTP_UNPROCESSABLE_ENTITY, $this->client->getResponse()->getStatusCode());
        $this->assertStringContainsString('Please select at least one item to import.', $crawler->filter('form[name="import_localization_pack"]')->text());
        $this->assertCount(1, $crawler->filter('#form-configuration-save-button'), 'the other forms are still on the page');
    }

    public function testOpeningTheImportUrlGoesBackToThePage(): void
    {
        $this->openBackOffice(true);
        $this->client->request('GET', $this->url('admin_localization_import_pack'));

        $this->assertTrue($this->client->getResponse()->isRedirect());
        $this->assertStringNotContainsString('import-pack', $this->client->getResponse()->headers->get('Location'));
    }

    private function url(string $route): string
    {
        return self::$kernel->getContainer()->get('router')->generate($route);
    }
}
