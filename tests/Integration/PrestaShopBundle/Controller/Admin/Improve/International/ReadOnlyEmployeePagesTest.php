<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace Tests\Integration\PrestaShopBundle\Controller\Admin\Improve\International;

use Configuration;
use Context;
use Db;
use Doctrine\ORM\EntityManagerInterface;
use Employee;
use Language;
use PHPUnit\Framework\Attributes\DataProvider;
use PrestaShopBundle\Entity\Employee\EmployeeSession;
use PrestaShopBundle\Security\Admin\EmployeeProvider;
use PrestaShopBundle\Security\Admin\TokenAttributes;
use Profile;
use Shop;
use Symfony\Bundle\FrameworkBundle\KernelBrowser;
use Symfony\Bundle\FrameworkBundle\Test\WebTestCase;
use Symfony\Component\DomCrawler\Crawler;
use Tab;
use Tests\Integration\Utility\PageVoter;

/**
 * The kit pages of International, and Preferences, for an employee who may only read them: the settings show, disabled, and nothing that
 * changes data is offered.
 */
class ReadOnlyEmployeePagesTest extends WebTestCase
{
    private const EMAIL = 'read-only@prestashop.com';

    private static int $profileId;
    private static int $employeeId;

    private KernelBrowser $client;

    /** @var array<string, mixed> */
    private array $env;

    private ?Employee $contextEmployee;

    public static function setUpBeforeClass(): void
    {
        parent::setUpBeforeClass();
        self::bootKernel();

        $profile = new Profile();
        $profile->name = array_fill_keys(Language::getIDs(false), 'Read only');
        $profile->add();
        self::$profileId = (int) $profile->id;
        Db::getInstance()->execute(sprintf(
            'INSERT IGNORE INTO %1$saccess (id_profile, id_authorization_role)
            SELECT %2$d, id_authorization_role FROM %1$sauthorization_role WHERE slug LIKE "ROLE_MOD_TAB_%%_READ"',
            _DB_PREFIX_,
            self::$profileId
        ));

        $employee = new Employee();
        $employee->firstname = 'Read';
        $employee->lastname = 'Only';
        $employee->email = self::EMAIL;
        // Never used to sign in: the test client is given the employee
        $employee->passwd = password_hash(bin2hex(random_bytes(16)), PASSWORD_BCRYPT);
        $employee->id_profile = self::$profileId;
        $employee->id_lang = (int) Configuration::get('PS_LANG_DEFAULT');
        $employee->default_tab = (int) Tab::getIdFromClassName('AdminDashboard');
        $employee->active = true;
        $employee->add();
        self::$employeeId = (int) $employee->id;
        $employee->associateTo([(int) Configuration::get('PS_SHOP_DEFAULT')]);
        self::ensureKernelShutdown();
    }

    public static function tearDownAfterClass(): void
    {
        self::bootKernel();
        (new Employee(self::$employeeId))->delete();
        (new Profile(self::$profileId))->delete();
        self::ensureKernelShutdown();

        parent::tearDownAfterClass();
    }

    protected function setUp(): void
    {
        parent::setUp();

        $this->env = $_ENV;
        $this->contextEmployee = Context::getContext()->employee;
        $_ENV['PS_UI_KIT'] = '1';
        PageVoter::$checkProfile = true;
        $this->client = self::createClient();
        $employee = $this->client->getContainer()->get(EmployeeProvider::class)->loadUserByIdentifier(self::EMAIL);
        $session = $employee->getSessions()->first() ?: null;
        if (!$session) {
            $session = (new EmployeeSession())->setToken('fake_token');
            $employee->addSession($session);
            $entityManager = $this->client->getContainer()->get(EntityManagerInterface::class);
            $entityManager->persist($session);
            $entityManager->flush();
        }
        $this->client->loginUser($employee, 'main', [
            TokenAttributes::EMPLOYEE_SESSION => $session,
            TokenAttributes::SHOP_CONSTRAINT => null,
            TokenAttributes::IP_ADDRESS => '127.0.0.1',
        ]);
    }

    protected function tearDown(): void
    {
        $_ENV = $this->env;
        PageVoter::$checkProfile = false;
        // The page put its employee in the legacy context, and their shops in Shop's cache: the next tests have neither
        Context::getContext()->employee = $this->contextEmployee;
        Shop::resetStaticCache();
        Shop::resetContext();

        parent::tearDown();
    }

    public static function providePages(): iterable
    {
        foreach ([
            'admin_localization_index', 'admin_languages_index', 'admin_currencies_index', 'admin_geolocation_index',
            'admin_international_translations_show_settings', 'admin_zones_index', 'admin_countries_index',
            'admin_states_index', 'admin_taxes_index', 'admin_tax_rules_groups_index', 'admin_preferences',
        ] as $route) {
            yield $route => [$route];
        }
    }

    #[DataProvider('providePages')]
    public function testNothingThatChangesDataIsOffered(string $route): void
    {
        $crawler = $this->client->request('GET', $this->client->getContainer()->get('router')->generate($route));
        $this->assertResponseIsSuccessful();
        $page = $crawler->filter('.ps-layout__content');
        $this->assertCount(1, $page);

        // Left out: a grid's filters and pages, closed dialogs, and the choice of the translations to read
        $fields = $page->filterXPath(
            '//*[self::input[not(@type="hidden")] or self::select or self::textarea or self::button[@type="submit"]]'
            . '[not(@disabled) and not(ancestor::fieldset[@disabled]) and not(ancestor::thead)]'
            . '[not(ancestor::*[contains(concat(" ", @class, " "), " modal ")])]'
            . '[ancestor::form[@method="post"] or @form][not(ancestor::form[contains(@action, "/translations/modify")])]'
        );
        $this->assertSame([], $fields->each(fn (Crawler $field): string => $field->attr('name') ?? $field->text('')));
        $this->assertSame([], $page->filter('a[href*="/edit"], a[href*="/new"]')->each(fn (Crawler $link): string => $link->text('')));
    }

    public function testTheTranslationEditorIsReadOnly(): void
    {
        $crawler = $this->client->request('GET', $this->client->getContainer()->get('router')->generate('admin_international_translation_overview', [
            'lang' => 'en', 'type' => 'back', 'selected' => 'back', 'locale' => 'en-US',
        ]));
        $this->assertResponseIsSuccessful();

        $this->assertCount(1, $crawler->filter('.ps-translation-editor'));
        $this->assertStringContainsString('data-ps-ref="translation-input" readonly', $crawler->html());
    }
}
