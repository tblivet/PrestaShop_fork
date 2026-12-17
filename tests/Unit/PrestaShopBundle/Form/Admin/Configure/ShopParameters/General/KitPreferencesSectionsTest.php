<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace Tests\Unit\PrestaShopBundle\Form\Admin\Configure\ShopParameters\General;

use PHPUnit\Framework\TestCase;
use PrestaShopBundle\Form\Admin\Configure\ShopParameters\General\PreferencesType;

/**
 * The kit's Preferences card (Blocks/Ui/preferences_form.html.twig) places each field of PreferencesType in a section: a
 * field added to the type and forgotten there would still show, at the end of the card, under "Other settings".
 */
class KitPreferencesSectionsTest extends TestCase
{
    private const ROOT = __DIR__ . '/../../../../../../../../';

    public function testEveryFieldOfTheTypeIsInASection(): void
    {
        $type = file_get_contents(self::ROOT . 'src/PrestaShopBundle/Form/Admin/Configure/ShopParameters/General/PreferencesType.php');
        $template = file_get_contents(self::ROOT . 'src/PrestaShopBundle/Resources/views/Admin/Configure/ShopParameters/Blocks/Ui/preferences_form.html.twig');
        preg_match_all("#->add\\(\\s*'([a-z_]+)'#", $type, $added);
        preg_match_all('#form_row\(generalForm\.([a-z_]+)#', $template, $placed);

        $fields = [...$added[1], ...(str_contains($type, '->add(self::SHOP_MODE') ? [PreferencesType::SHOP_MODE] : [])];
        $this->assertContains(PreferencesType::SHOP_MODE, $fields);
        $this->assertSame([], array_values(array_diff($fields, $placed[1])), 'Fields of PreferencesType in no section of the kit card');
    }
}
