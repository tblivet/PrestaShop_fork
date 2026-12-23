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

class GeolocationPageTest extends WebTestCase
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
    public function testThePageShowsItsThreeFormsAndHowToGetTheDatabase(bool $kit): void
    {
        $this->openBackOffice($kit);
        $crawler = $this->client->request('GET', self::$kernel->getContainer()->get('router')->generate('admin_geolocation_index'));
        $this->assertSame(Response::HTTP_OK, $this->client->getResponse()->getStatusCode());

        $this->assertCount($kit ? 3 : 0, $crawler->filter('form .ps-card'));
        $this->assertCount($kit ? 1 : 0, $crawler->filter('.ps-alert a[href^="https://dev.maxmind.com"]'));
        $this->assertCount($kit ? 0 : 1, $crawler->filter('.js-choice-table-select-all'));
        $this->assertCount($kit ? 0 : 1, $crawler->filter('script[src*="geolocation.bundle.js"]'));
        $this->assertGreaterThan(200, $crawler->filter('input[name="form[geolocation_countries][]"], input[name$="[geolocation_countries][]"]')->count());
        if ($kit) {
            $this->assertCount(1, $crawler->filter('fieldset.ps-check-group [data-ps-action="check-all"]'));
        }
    }

    #[DataProvider('provideThemes')]
    public function testSavingWithoutACountryIsRefused(bool $kit): void
    {
        $this->openBackOffice($kit);
        $crawler = $this->client->request('GET', self::$kernel->getContainer()->get('router')->generate('admin_geolocation_index'));
        $form = $crawler->filter('form[action*="options"] button')->last()->form();
        $values = $form->getPhpValues();
        foreach ($values as $name => $fields) {
            if (is_array($fields)) {
                unset($values[$name]['geolocation_countries']);
            }
        }
        $this->client->request('POST', $form->getUri(), $values);
        $crawler = $this->client->followRedirect();

        $this->assertStringContainsString('Select at least one country.', $crawler->filter('body')->text());
    }
}
