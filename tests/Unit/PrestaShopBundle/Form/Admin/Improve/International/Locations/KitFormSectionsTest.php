<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace Tests\Unit\PrestaShopBundle\Form\Admin\Improve\International\Locations;

use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

/**
 * The kit's settings and edit forms (Blocks/Ui/*.html.twig) place each field of their type in a section: a field added to the
 * type and forgotten there would still show, at the end of the card, under "Other settings".
 */
class KitFormSectionsTest extends TestCase
{
    private const ROOT = __DIR__ . '/../../../../../../../../';

    private const TYPES = 'src/PrestaShopBundle/Form/Admin/Improve/International/';

    private const VIEWS = 'src/PrestaShopBundle/Resources/views/Admin/Improve/International/';

    public static function provideForms(): iterable
    {
        // shop_association: only in a multistore context, where the pages keep their old form; tax_rules: the old form's
        // list of rules, never built with the kit (a grid under the form lists them); tax_rules_group_id: hidden, posted
        // with the form's end
        yield 'country' => ['Locations/CountryType.php', 'Country/Blocks/Ui/form.html.twig', 'countryForm', ['shop_association']];
        yield 'state' => ['Locations/StateType.php', 'Locations/State/Blocks/Ui/form.html.twig', 'stateForm', []];
        yield 'zone' => ['Locations/ZoneType.php', 'Zone/Blocks/Ui/form.html.twig', 'zoneForm', ['shop_association']];
        yield 'currency' => ['Currencies/CurrencyType.php', 'Currency/Blocks/Ui/form.html.twig', 'currencyForm', ['shop_association']];
        yield 'language' => ['Language/LanguageType.php', 'Language/Blocks/Ui/form.html.twig', 'languageForm', ['shop_association']];
        yield 'email body template' => ['../Design/MailTheme/EmailBodyTemplateEditType.php', 'EmailBodyTranslation/Blocks/Ui/form.html.twig', 'emailBodyTemplateEditForm', []];
        yield 'localization configuration' => ['Localization/LocalizationConfigurationType.php', 'Localization/Blocks/Ui/configuration.html.twig', 'configurationForm', []];
        yield 'tax' => ['Tax/TaxType.php', 'Tax/Blocks/Ui/form.html.twig', 'taxForm', []];
        yield 'tax options' => ['Tax/TaxOptionsType.php', 'Tax/Blocks/Ui/options.html.twig', 'form', []];
        yield 'tax rules group' => ['Tax/TaxRulesGroupType.php', 'TaxRulesGroup/Blocks/Ui/form.html.twig', 'taxRulesGroupForm', ['shop_association', 'tax_rules']];
        yield 'tax rule' => ['Tax/TaxRuleType.php', 'TaxRulesGroup/Blocks/Ui/tax_rule_form.html.twig', 'taxRuleForm', ['tax_rules_group_id']];
    }

    #[DataProvider('provideForms')]
    public function testEveryFieldOfTheTypeIsInASection(string $type, string $template, string $formName, array $notOnTheKit): void
    {
        preg_match_all("#->add\\(\\s*'([a-z_]+)'#", file_get_contents(self::ROOT . self::TYPES . $type), $added);
        preg_match_all('#form_row\(' . $formName . '\.([a-z_]+)#', file_get_contents(self::ROOT . self::VIEWS . $template), $placed);

        $fields = array_diff($added[1], $notOnTheKit);
        $this->assertNotEmpty($fields);
        $this->assertSame([], array_values(array_diff($fields, $placed[1])), 'Fields of ' . $type . ' in no section of ' . $template);
    }
}
