<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace Tests\Integration\PrestaShopBundle\Controller\Admin\Improve\International;

use PHPUnit\Framework\Attributes\DataProvider;
use PrestaShop\PrestaShop\Core\Language\Pack\Import\LanguagePackImporterInterface;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\DomCrawler\Crawler;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Tests\Integration\Utility\LoginTrait;
use ZipArchive;

class TranslationsFormsTest extends WebTestCase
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

    private function openPage(bool $kit): Crawler
    {
        $_ENV['PS_UI_KIT'] = $kit ? '1' : '0';
        $this->client = self::createClient();
        // One session for the page and its forms' tokens
        $this->client->disableReboot();
        $this->loginUser($this->client);

        return $this->client->request('GET', $this->url('admin_international_translations_show_settings'));
    }

    public function testEachFormIsAKitCard(): void
    {
        $crawler = $this->openPage(true);

        foreach (['modify', 'add-update', 'export', 'copy'] as $form) {
            $this->assertCount(1, $crawler->filter('form#translations-' . $form . '-form'), $form);
        }
        // A file is the answer: the page stays, its button must not wait
        $this->assertStringNotContainsString('submit-once', (string) $crawler->filter('#translations-export-form')->attr('data-ps-action'));
        $this->assertStringContainsString('submit-once', (string) $crawler->filter('#translations-copy-form')->attr('data-ps-action'));
    }

    public function testEachChoiceOfTheExportPostsTheFieldsOfItsType(): void
    {
        $form = $this->openPage(true)->filter('#translations-export-form');

        foreach (['core', 'themes', 'modules'] as $type) {
            $row = $form->filter('[data-ps-data-when="translations-export-type=' . $type . '"]');
            $this->assertCount(1, $row->filter('input[type="hidden"][name$="[' . $type . '_selectors][' . $type . '_type]"][value="1"]'), $type);
            $this->assertGreaterThan(0, $row->filter('[name*="[' . $type . '_selectors][selected_value]"]')->count(), $type);
            $this->assertCount(0, $form->filter('input[type="radio"]'));
        }
        // Their first choice is empty, not a placeholder: the message shows under the field all the same
        $this->assertCount(1, $form->filter('[data-ps-target="client-error"][data-ps-data-required="Select a theme."]'));
        $this->assertCount(1, $form->filter('[data-ps-target="client-error"][data-ps-data-required="Select a module."]'));
    }

    public function testExportsWhatIsChosenAndRefusesNothing(): void
    {
        $form = $this->openPage(true)->filter('#translations-export-form')->form();
        $token = $form->getPhpValues()['form']['_token'];
        $export = function (array $values) use ($form, $token): array {
            $this->client->request('POST', $form->getUri(), ['form' => $values + ['iso_code' => 'en', '_token' => $token]]);
            if (!$this->client->getResponse() instanceof BinaryFileResponse) {
                return [];
            }
            // Its file is deleted once sent
            $path = tempnam(sys_get_temp_dir(), 'export');
            file_put_contents($path, $this->client->getInternalResponse()->getContent());
            $zip = new ZipArchive();
            $zip->open($path);
            $files = array_map(fn (int $index): string => (string) $zip->getNameIndex($index), range(0, $zip->numFiles - 1));
            $zip->close();
            unlink($path);

            return $files;
        };

        $this->assertSame(['en-US/messages.en-US.xlf'], $export(['core_selectors' => ['core_type' => '1', 'selected_value' => ['others']]]));
        $this->assertContains('en-US/ModulesBannerAdmin.en-US.xlf', $export(['modules_selectors' => ['modules_type' => '1', 'selected_value' => 'ps_banner']]));
        $this->assertSame([], $export(['core_selectors' => ['core_type' => '1']]));
        $this->assertStringContainsString('Select what to export.', $this->client->followRedirect()->text());
    }

    public static function provideThemes(): iterable
    {
        yield 'the kit' => [true];
        yield 'the old theme' => [false];
    }

    #[DataProvider('provideThemes')]
    public function testModifyingNeedsALanguage(bool $kit): void
    {
        $this->openPage($kit);

        $this->client->request('POST', $this->url('admin_international_translations_modify'), ['form' => ['translation_type' => 'back', 'language' => '']]);
        $crawler = $this->client->followRedirect();

        $this->assertStringContainsString('Select a language.', $crawler->text());
    }

    public static function provideLanguages(): iterable
    {
        yield 'a new language' => ['Add a language', 'The language was added.'];
        yield 'a language of the shop' => ['Update a language', 'The translations are up to date.'];
    }

    #[DataProvider('provideLanguages')]
    public function testSaysWhetherTheLanguageIsNew(string $group, string $message): void
    {
        $isoCode = $this->openPage(true)->filter('#translations-add-update-form optgroup[label="' . $group . '"] option')->attr('value');
        $importer = $this->createMock(LanguagePackImporterInterface::class);
        $importer->expects($this->once())->method('import')->with($isoCode)->willReturn([]);
        self::getContainer()->set('prestashop.adapter.language.pack.importer', $importer);

        $this->client->request('POST', $this->url('admin_international_translations_add_update_language'), ['form' => ['iso_localization_pack' => $isoCode]]);

        $this->assertStringContainsString($message, $this->client->followRedirect()->text());
    }

    private function url(string $route, array $parameters = []): string
    {
        return self::$kernel->getContainer()->get('router')->generate($route, $parameters);
    }
}
