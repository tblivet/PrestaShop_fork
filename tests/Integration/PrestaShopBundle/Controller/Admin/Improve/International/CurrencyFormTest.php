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

class CurrencyFormTest extends WebTestCase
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
    public function testANewCurrencyIsChosenOrSaidNotToBeInTheList(bool $kit): void
    {
        $this->openBackOffice($kit);
        $crawler = $this->client->request('GET', $this->url('admin_currencies_create'));
        $this->assertSame(Response::HTTP_OK, $this->client->getResponse()->getStatusCode());
        $this->assertCount($kit ? 1 : 0, $crawler->filter('#currency_form[data-ps-ref="currency-form"]'));
        $this->assertCount($kit ? 1 : 0, $crawler->filter('.ps-form-row[hidden] #currency_iso_code'));

        $crawler = $this->client->submit($crawler->filter('#save-button')->form());

        $this->assertLessThan(500, $this->client->getResponse()->getStatusCode());
        $this->assertStringContainsString('Choose a currency.', $crawler->filter('#currency_form')->text());
        $this->assertStringContainsString('The field Currency name is required', $crawler->filter('#currency_form')->text());
        if ($kit) {
            $this->assertCount(0, $crawler->filter('.ps-form-row[hidden] .invalid-feedback:not(:empty)'), 'the hidden ISO code shows no error once its box is ticked');
        }
    }

    public function testTheListIsRequiredAndSaysWhenItsDataLoads(): void
    {
        $this->openBackOffice(true);
        $crawler = $this->client->request('GET', $this->url('admin_currencies_create'));

        $this->assertCount(1, $crawler->filter('label[for="currency_selected_iso_code"] .ps-form-row__required'));
        $this->assertCount(1, $crawler->filter('#currency_selected_iso_code_help [data-ps-ref="currency-help"]:not([hidden])'));
        $this->assertCount(1, $crawler->filter('#currency_selected_iso_code_help [data-ps-ref="currency-loading"][hidden] .spinner-border'));
    }

    public function testAnOfficialCodeIsRefusedWithTheWayOut(): void
    {
        $this->openBackOffice(true);
        $crawler = $this->client->request('GET', $this->url('admin_currencies_create'));

        $crawler = $this->client->submit($crawler->filter('#save-button')->form([
            'currency[unofficial]' => '1', 'currency[iso_code]' => 'JPY', 'currency[names][1]' => 'Test', 'currency[exchange_rate]' => '1', 'currency[precision]' => '2',
        ]));

        $this->assertFalse($this->client->getResponse()->isRedirect());
        $this->assertStringContainsString('JPY is the code of an official currency. Choose it in the list, or enter another code.', $crawler->filter('.ps-flash-messages')->text());
    }

    public function testWithoutThePricePreviewsTheFormSaysItStillWorks(): void
    {
        $this->openBackOffice(true);
        $this->client->request('GET', $this->url('admin_currencies_edit', ['currencyId' => 1]));
        self::getContainer()->get('request_stack')->push($this->client->getRequest());
        $form = $this->client->getContainer()->get('prestashop.core.form.builder.currency_form_builder')->getFormFor(1);

        $html = self::getContainer()->get('twig')->render('@PrestaShop/Admin/Improve/International/Currency/Blocks/Ui/form.html.twig', [
            'currencyForm' => $form->createView(), 'languageDataError' => 'CLDR failure',
        ]);

        $this->assertStringContainsString('The price previews did not load. You can still choose a format by its name.', $html);
        $this->assertStringNotContainsString('CLDR failure', $html);
    }

    #[DataProvider('provideThemes')]
    public function testTheCurrencyChosenIsTheOneCreated(bool $kit): void
    {
        $this->openBackOffice($kit);
        $crawler = $this->client->request('GET', $this->url('admin_currencies_create'));

        // As left by a script that did not load the data of the last choice; no name, so nothing is created
        $crawler = $this->client->submit($crawler->filter('#save-button')->form([
            'currency[selected_iso_code]' => 'JPY', 'currency[iso_code]' => 'USD',
        ]));

        $this->assertSame('JPY', $crawler->filter('#currency_iso_code')->attr('value'));
        $this->assertStringNotContainsString('Choose a currency.', $crawler->filter('#currency_form')->text());
    }

    #[DataProvider('provideThemes')]
    public function testACurrencyIsEditedWithItsFormatsAsPrices(bool $kit): void
    {
        $this->openBackOffice($kit);
        $crawler = $this->client->request('GET', $this->url('admin_currencies_edit', ['currencyId' => 1]));

        $this->assertSame(Response::HTTP_OK, $this->client->getResponse()->getStatusCode());
        $this->assertNotNull($crawler->filter('#currency_iso_code')->attr('readonly'));
        $format = $crawler->filter('select#currency_transformations_1');
        $this->assertStringContainsString('12,345.67 (default)', $format->filter('option[value=""]')->text());
        // English writes the symbol on the left without a space: it is the default, not listed twice
        $this->assertCount(0, $format->filter('option[value="leftWithoutSpace"]'));
        $this->assertSame("12,345.67\u{00A0}¤", $format->filter('option[value="rightWithSpace"]')->attr('data-ps-data-price'));
        $this->assertCount(1, $crawler->filter('#currency_reset_default_settings'));
        $this->assertCount($kit ? 0 : 1, $crawler->filter('#currency_loading_data_modal'));
    }

    #[DataProvider('provideThemes')]
    public function testACurrencyIsSavedAsItIs(bool $kit): void
    {
        $this->openBackOffice($kit);
        $crawler = $this->client->request('GET', $this->url('admin_currencies_edit', ['currencyId' => 1]));

        $this->client->submit($crawler->filter('#save-button')->form());

        $this->assertTrue($this->client->getResponse()->isRedirect($this->url('admin_currencies_index')), $this->client->getResponse()->getContent());
    }

    #[DataProvider('provideThemes')]
    public function testEmptyDecimalsAreRefusedNotSavedAsZero(bool $kit): void
    {
        $this->openBackOffice($kit);
        $crawler = $this->client->request('GET', $this->url('admin_currencies_edit', ['currencyId' => 1]));

        $crawler = $this->client->submit($crawler->filter('#save-button')->form(['currency[precision]' => '']));

        $this->assertFalse($this->client->getResponse()->isRedirect());
        $this->assertStringContainsString('This field cannot be empty.', $crawler->filter('#currency_form')->text());
    }

    private function url(string $route, array $parameters = []): string
    {
        return self::$kernel->getContainer()->get('router')->generate($route, $parameters);
    }
}
