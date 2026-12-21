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
 * The kit's Locations forms (Blocks/Ui/form.html.twig) place each field of their type in a section: a field added to the
 * type and forgotten there would still show, at the end of the card, under "Other settings".
 */
class KitFormSectionsTest extends TestCase
{
    private const ROOT = __DIR__ . '/../../../../../../../../';

    private const TYPES = 'src/PrestaShopBundle/Form/Admin/Improve/International/Locations/';

    private const VIEWS = 'src/PrestaShopBundle/Resources/views/Admin/Improve/International/';

    public static function provideForms(): iterable
    {
        // shop_association: only in a multistore context, where the pages keep their old form
        yield 'country' => ['CountryType.php', 'Country/Blocks/Ui/form.html.twig', 'countryForm', ['shop_association']];
        yield 'state' => ['StateType.php', 'Locations/State/Blocks/Ui/form.html.twig', 'stateForm', []];
        yield 'zone' => ['ZoneType.php', 'Zone/Blocks/Ui/form.html.twig', 'zoneForm', ['shop_association']];
    }

    #[DataProvider('provideForms')]
    public function testEveryFieldOfTheTypeIsInASection(string $type, string $template, string $formName, array $notOnTheKit): void
    {
        preg_match_all("#->add\\('([a-z_]+)'#", file_get_contents(self::ROOT . self::TYPES . $type), $added);
        preg_match_all('#form_row\(' . $formName . '\.([a-z_]+)#', file_get_contents(self::ROOT . self::VIEWS . $template), $placed);

        $fields = array_diff($added[1], $notOnTheKit);
        $this->assertNotEmpty($fields);
        $this->assertSame([], array_values(array_diff($fields, $placed[1])), 'Fields of ' . $type . ' in no section of ' . $template);
    }
}
