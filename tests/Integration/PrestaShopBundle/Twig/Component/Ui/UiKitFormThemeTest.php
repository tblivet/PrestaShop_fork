<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace Tests\Integration\PrestaShopBundle\Twig\Component\Ui;

use PrestaShopBundle\Form\Admin\Type\SwitchType;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\Form\Extension\Core\Type\FormType;
use Symfony\Component\Form\Extension\Core\Type\TextType;
use Symfony\Component\Form\FormError;
use Symfony\Component\Form\FormInterface;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Session\Session;
use Symfony\Component\HttpFoundation\Session\Storage\MockArraySessionStorage;

/**
 * The kit form theme (ui_kit_layout.html.twig): a form's rows are <twig:ui:FormRow>s, a SwitchType one Bootstrap switch
 * posting the same values as the old radios; read only, the rows in a disabled fieldset.
 */
class UiKitFormThemeTest extends KernelTestCase
{
    public function testASwitchPostsItsOffValueThenItsOnValueUnderOneName(): void
    {
        $html = $this->render($this->form(['restrict' => true]));

        $this->assertMatchesRegularExpression('#<div class="ps-form-row"><div class="ps-form-row__control"><input type="hidden" name="options\[restrict\]" value="0">\s*<div class="form-check ps-check form-switch">\s*<input class="form-check-input ps-check__input" type="checkbox" id="options_restrict" role="switch" name="options\[restrict\]" value="1" checked aria-describedby="options_restrict_help"><label class="form-check-label ps-check__label" for="options_restrict">Only offer countries your carriers deliver to</label>#', $html);
        $this->assertStringContainsString('<div id="options_restrict_help" class="form-text ps-form-row__help">Customers see only countries covered by an active carrier.</div>', $html);
        $this->assertStringNotContainsString('type="radio"', $html);
        $this->assertStringNotContainsString('ps-form-row__label', $html);
    }

    public function testASwitchOffIsNotChecked(): void
    {
        $html = $this->render($this->form(['restrict' => false]));

        $this->assertMatchesRegularExpression('#id="options_restrict" role="switch" name="options\[restrict\]" value="1" aria-describedby#', $html);
    }

    public function testADisabledSwitchSendsNeitherValue(): void
    {
        $html = $this->render($this->form(['restrict' => true], ['disabled' => true]));

        $this->assertStringContainsString('<input type="hidden" name="options[restrict]" value="0" disabled>', $html);
        $this->assertMatchesRegularExpression('#id="options_restrict" role="switch" name="options\[restrict\]" value="1" checked disabled#', $html);
    }

    public function testATextRowHasItsLabelAboveItsHelpAndItsErrorsLinked(): void
    {
        $form = $this->form(['name' => '']);
        $form->submit(['name' => '']);
        $form->get('name')->addError(new FormError('This field is required.'));
        $html = $this->render($form);

        $this->assertStringContainsString('<div class="ps-form-row"><label class="form-label ps-form-row__label" for="options_name" id="options_name_label">Shop name <span class="ps-form-row__required" aria-hidden="true">Required</span></label><div class="ps-form-row__control"><input type="text"', $html);
        $this->assertMatchesRegularExpression('#id="options_name" name="options\[name\]" required="required" class="form-control is-invalid" aria-invalid="true" aria-describedby="options_name_help options_name_error" />#', $html);
        $this->assertStringContainsString('<div id="options_name_help" class="form-text ps-form-row__help">Shown in emails.</div><div id="options_name_error" class="invalid-feedback d-block"><span class="d-block">This field is required.</span></div>', $html);
    }

    public function testReadOnlyTheRowsAreInADisabledFieldset(): void
    {
        $html = $this->render($this->form(['restrict' => true]), true);

        $this->assertMatchesRegularExpression('#^<fieldset class="ps-form-fields" disabled><div class="ps-stack"><div class="ps-form-row">#', $html);
    }

    /**
     * @param array<string, mixed> $data restrict: a switch, name: a required text field
     * @param array<string, mixed> $switchOptions
     */
    private function form(array $data, array $switchOptions = []): FormInterface
    {
        self::bootKernel();
        $request = new Request();
        $request->setSession(new Session(new MockArraySessionStorage()));
        static::getContainer()->get('request_stack')->push($request);
        $builder = static::getContainer()->get('form.factory')->createNamedBuilder('options', FormType::class, $data, ['csrf_protection' => false]);
        if (array_key_exists('restrict', $data)) {
            $builder->add('restrict', SwitchType::class, ['required' => false, 'label' => 'Only offer countries your carriers deliver to', 'help' => 'Customers see only countries covered by an active carrier.'] + $switchOptions);
        }
        if (array_key_exists('name', $data)) {
            $builder->add('name', TextType::class, ['label' => 'Shop name', 'help' => 'Shown in emails.']);
        }

        return $builder->getForm();
    }

    private function render(FormInterface $form, bool $readOnly = false): string
    {
        $template = "{% form_theme form '@PrestaShop/Admin/TwigTemplateForm/ui_kit_layout.html.twig' %}{{ form_widget(form, {ps_read_only: readOnly}) }}";

        return trim(static::getContainer()->get('twig')->createTemplate($template)->render(['form' => $form->createView(), 'readOnly' => $readOnly]));
    }
}
