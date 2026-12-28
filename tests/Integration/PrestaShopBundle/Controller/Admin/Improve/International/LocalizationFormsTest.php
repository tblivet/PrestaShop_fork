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
use Tests\Integration\Utility\LoginTrait;

class LocalizationFormsTest extends WebTestCase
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
        // One session for the page and its form's token
        $this->client->disableReboot();
        $this->loginUser($this->client);
    }

    public static function provideThemes(): iterable
    {
        yield 'the kit' => [true];
        yield 'the old theme' => [false];
    }

    #[DataProvider('provideThemes')]
    public function testAnEmptyUnitIsRefusedNotReportedAsSaved(bool $kit): void
    {
        $this->openBackOffice($kit);
        $crawler = $this->client->request('GET', $this->url('admin_localization_index'));

        $form = $crawler->filter('#form_weight_unit')->closest('form')->filter('button')->last()->form(['form[weight_unit]' => '']);
        $this->client->submit($form);
        $crawler = $this->client->followRedirect();

        $this->assertStringContainsString('This field cannot be empty.', $crawler->text());
        $this->assertStringNotContainsString('Successful update.', $crawler->text());
        $this->assertNotSame('', $crawler->filter('#form_weight_unit')->attr('value'));
    }

    public function testARefusedImportMarksItsBoxesSoThePageStartsOnThem(): void
    {
        $this->openBackOffice(true);
        $crawler = $this->client->request('GET', $this->url('admin_localization_index'));
        $form = $crawler->filter('input[name="import_localization_pack[content_to_import][]"]')->first()->closest('form')->form();
        $values = $form->getPhpValues();
        unset($values['import_localization_pack']['content_to_import']);

        $crawler = $this->client->request($form->getMethod(), $form->getUri(), $values);

        $boxes = 'input[name="import_localization_pack[content_to_import][]"]';
        $this->assertStringContainsString('Select at least one item to import.', $crawler->text());
        $this->assertCount($crawler->filter($boxes)->count(), $crawler->filter($boxes . '[aria-invalid="true"]'));
    }

    private function url(string $route, array $parameters = []): string
    {
        return self::$kernel->getContainer()->get('router')->generate($route, $parameters);
    }
}
