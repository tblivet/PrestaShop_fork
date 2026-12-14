<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace Tests\Unit\PrestaShopBundle\Twig\Component\Ui;

use PHPUnit\Framework\TestCase;
use PrestaShopBundle\Twig\Component\Ui\Form;
use Symfony\Component\Form\FormView;
use Symfony\Component\OptionsResolver\Exception\InvalidOptionsException;
use Symfony\Component\OptionsResolver\Exception\MissingOptionsException;

class FormTest extends TestCase
{
    public function testDefaults(): void
    {
        $view = new FormView();

        $this->assertEquals(['form' => $view, 'route' => 'admin_countries_save_options', 'routeParams' => []], (new Form())->preMount(['form' => $view, 'route' => 'admin_countries_save_options']));
    }

    public function testWithoutARouteTheFormIsSentToThePage(): void
    {
        $this->assertNull((new Form())->preMount(['form' => new FormView()])['route']);
    }

    public function testNeedsAForm(): void
    {
        $this->expectException(MissingOptionsException::class);

        (new Form())->preMount(['route' => 'admin_countries_save_options']);
    }

    public function testRejectsAnEmptyRoute(): void
    {
        $this->expectException(InvalidOptionsException::class);

        (new Form())->preMount(['form' => new FormView(), 'route' => '']);
    }

    public function testRendersAFormOfKnownFieldsOnly(): void
    {
        $this->assertTrue(Form::renders(self::form(['restrict' => 'switch', '_token' => 'csrf_token'])));
        $this->assertTrue(Form::renders(self::form(['name' => 'translatable', 'zone' => 'choice', 'call_prefix' => 'integer'])));
        $this->assertTrue(Form::renders(self::form(['id_country' => 'configurable_country_choice', 'id_zone' => 'zone_choice'])));
        $this->assertTrue(Form::renders(self::form(['shop_mode' => 'enum'])));
        $this->assertFalse(Form::renders(self::form(['restrict' => 'switch', 'shops' => 'shop_choice_tree'])));
    }

    public function testRendersTheTypesThePageThemes(): void
    {
        $form = self::form(['zone' => 'choice', 'address_format' => 'address_format_builder']);

        $this->assertFalse(Form::renders($form));
        $this->assertTrue(Form::renders($form, ['address_format_builder']));
    }

    public function testKeepsTheOldMarkupForMultistoreControlsAndRowOptionsItDoesNotShow(): void
    {
        $this->assertFalse(Form::renders(self::form(['restrict' => 'switch', 'multistore_restrict' => 'checkbox'])));

        $withAlert = self::form(['restrict' => 'switch']);
        $withAlert->children['restrict']->vars['alert_message'] = ['Careful'];
        $this->assertFalse(Form::renders($withAlert));

        $inShops = self::form(['restrict' => 'switch']);
        $inShops->children['restrict']->vars['multistore_dropdown'] = '<div>…</div>';
        $this->assertFalse(Form::renders($inShops));
    }

    /**
     * @param array<string, string> $fields field name => type (the block prefix before its own)
     */
    private static function form(array $fields): FormView
    {
        $form = new FormView();
        foreach ($fields as $name => $type) {
            $form->children[$name] = new FormView($form);
            $form->children[$name]->vars['block_prefixes'] = ['form', $type, '_country-options_' . $name];
        }

        return $form;
    }
}
