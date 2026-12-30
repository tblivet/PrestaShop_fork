<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace Tests\Integration\PrestaShopBundle\Twig\Component\Ui;

use PrestaShopBundle\Form\Admin\Type\ShopChoiceTreeType;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\Form\Extension\Core\Type\FormType;
use Symfony\Component\Form\Extension\Core\Type\HiddenType;
use Symfony\Component\Form\Extension\Core\Type\TextType;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Session\Session;
use Symfony\Component\HttpFoundation\Session\Storage\MockArraySessionStorage;

/**
 * card_section_rest.html.twig, the last section of a kit form's card: the visible fields the page placed in no section,
 * nothing when only hidden ones are left (they go with form_end()).
 */
class CardSectionRestTest extends KernelTestCase
{
    public function testAFieldPlacedInNoSectionShowsUnderOtherSettings(): void
    {
        $html = $this->render(['vat_prefix' => TextType::class]);

        $this->assertStringContainsString('<section class="ps-card-section" aria-labelledby="country-more_title" id="country-more">', $html);
        $this->assertStringContainsString('>Other settings</h2><p class="ps-card-section__description">Settings added by your modules.</p>', $html);
        $this->assertStringContainsString('id="country_vat_prefix"', $html);
        $this->assertStringNotContainsString('id="country_name"', $html);
    }

    public function testAModulesFieldIsDisabledInAFormTheEmployeeMayNotSave(): void
    {
        $disabled = '#<fieldset class="ps-form-fields" disabled>.*id="country_vat_prefix".*</fieldset>#s';

        $this->assertMatchesRegularExpression($disabled, $this->render(['vat_prefix' => TextType::class], readOnly: true));
        $this->assertDoesNotMatchRegularExpression($disabled, $this->render(['vat_prefix' => TextType::class]));
    }

    public function testOnlyHiddenFieldsLeftAddNoSection(): void
    {
        $html = $this->render(['tracking' => HiddenType::class]);

        $this->assertStringNotContainsString('ps-card-section', $html);
        $this->assertStringNotContainsString('country_tracking', $html);
    }

    public function testEveryFieldPlacedAddsNoSection(): void
    {
        $this->assertStringNotContainsString('ps-card-section', $this->render([]));
    }

    public function testTheShopAssociationGetsASectionOfItsOwnAsAShopTree(): void
    {
        $html = $this->render(['shop_association' => [ShopChoiceTreeType::class, [
            'row_attr' => [],
            'required' => false,
            'data' => [17],
            'disabled_values' => [18],
            'choices_tree' => [
                ['name' => 'Default', 'id_shop' => null, 'children' => [['name' => 'UI seed shop 1', 'id_shop' => 17], ['name' => 'UI seed shop 2', 'id_shop' => '18']]],
                ['name' => 'No shop', 'id_shop' => null, 'children' => []],
            ],
        ]]]);

        $this->assertMatchesRegularExpression('#<section class="ps-card-section"[^>]* id="country-more-shops">#', $html);
        $this->assertStringContainsString('<fieldset class="ps-shop-tree" id="country_shop_association" data-ps-ref="shop-tree">', $html);
        $this->assertMatchesRegularExpression('#<legend class="form-label ps-shop-tree__legend">\s*<svg[^>]*ps-shop-tree__legend-icon[^>]*>.*?</svg>Shop association</legend>#s', $html);
        $this->assertStringContainsString('aria-label="All shops in Default"', $html);
        $this->assertStringContainsString('<span class="form-text ps-shop-tree__count" data-ps-ref="check-all-count" aria-hidden="true">1/2</span>', $html);
        $this->assertMatchesRegularExpression('#id="country_shop_association_17" name="country\[shop_association\]\[\]" value="17" checked>#', $html);
        $this->assertMatchesRegularExpression('#id="country_shop_association_18" name="country\[shop_association\]\[\]" value="18" disabled>#', $html);
        $this->assertSame(1, substr_count($html, 'ps-shop-tree__group"'), 'a group without shops is left out');
        $this->assertStringNotContainsString('md-checkbox', $html);
        $this->assertStringNotContainsString('form-group', $html);
        $this->assertStringNotContainsString('Other settings', $html);
    }

    public function testTheShopsComeAfterTheFieldsOfModules(): void
    {
        $html = $this->render([
            'shop_association' => [ShopChoiceTreeType::class, [
                'row_attr' => [],
                'choices_tree' => [['name' => 'Default', 'id_shop' => null, 'children' => [['name' => 'PrestaShop', 'id_shop' => 1]]]],
            ]],
            'vat_prefix' => TextType::class,
        ]);

        preg_match_all('#<section class="ps-card-section"[^>]* id="([^"]+)">#', $html, $sections);
        $this->assertSame(['country-more', 'country-more-shops'], $sections[1]);
    }

    public function testWithoutMultistoreTheShopAssociationIsHiddenButStillPosted(): void
    {
        $html = $this->render(['shop_association' => [ShopChoiceTreeType::class, [
            'row_attr' => ['class' => 'd-none'],
            'data' => [1],
            'choices_tree' => [['name' => 'Default', 'id_shop' => null, 'children' => [['name' => 'PrestaShop', 'id_shop' => 1]]]],
        ]]]);

        $this->assertStringNotContainsString('ps-card-section', $html);
        $this->assertMatchesRegularExpression('#^<div hidden><fieldset class="ps-shop-tree"#', trim($html));
        $this->assertStringContainsString('value="1" checked', $html);
    }

    /**
     * @param array<string, class-string|array{class-string, array<string, mixed>}> $moduleFields
     */
    private function render(array $moduleFields, bool $readOnly = false): string
    {
        self::bootKernel();
        $request = new Request();
        $request->setSession(new Session(new MockArraySessionStorage()));
        static::getContainer()->get('request_stack')->push($request);
        $builder = static::getContainer()->get('form.factory')->createNamedBuilder('country', FormType::class, null, ['csrf_protection' => true]);
        $builder->add('name', TextType::class, ['label' => 'Country']);
        foreach ($moduleFields as $name => $type) {
            [$class, $options] = is_array($type) ? $type : [$type, []];
            $builder->add($name, $class, $options);
        }
        // The page places its own fields, then the rest
        $template = "{% form_theme form '@PrestaShop/Admin/TwigTemplateForm/ui_kit_layout.html.twig' %}{% do form.name.setRendered() %}"
            . "{{ include('@PrestaShop/Admin/Component/Ui/card_section_rest.html.twig', {form: form, id: 'country-more', readOnly: readOnly}) }}";

        return static::getContainer()->get('twig')->createTemplate($template)->render(['form' => $builder->getForm()->createView(), 'readOnly' => $readOnly]);
    }
}
