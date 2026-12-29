<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace Tests\Integration\PrestaShopBundle\Twig\Component\Ui;

use PHPUnit\Framework\Attributes\DataProvider;
use PrestaShopBundle\Form\Admin\Type\FormattedTextareaType;
use PrestaShopBundle\Form\Admin\Type\SwitchType;
use PrestaShopBundle\Form\Admin\Type\TextWithLengthCounterType;
use PrestaShopBundle\Form\Admin\Type\TextWithRecommendedLengthType;
use PrestaShopBundle\Form\Admin\Type\TranslatableType;
use PrestaShopBundle\Twig\Component\Ui\Form;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\Form\Extension\Core\Type\CheckboxType;
use Symfony\Component\Form\Extension\Core\Type\ChoiceType;
use Symfony\Component\Form\Extension\Core\Type\FormType;
use Symfony\Component\Form\Extension\Core\Type\IntegerType;
use Symfony\Component\Form\Extension\Core\Type\NumberType;
use Symfony\Component\Form\Extension\Core\Type\TextType;
use Symfony\Component\Form\FormError;
use Symfony\Component\Form\FormInterface;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Session\Session;
use Symfony\Component\HttpFoundation\Session\Storage\MockArraySessionStorage;
use Symfony\Component\Validator\Constraints\NotBlank;

/**
 * The kit form theme (ui_kit_layout.html.twig): a form's rows are <twig:ui:FormRow>s, a SwitchType one Bootstrap switch
 * posting the same values as the old radios; read only, the rows in a disabled fieldset.
 */
class UiKitFormThemeTest extends KernelTestCase
{
    public function testASwitchPostsItsOffValueThenItsOnValueUnderOneName(): void
    {
        $html = $this->render($this->form(['restrict' => true]));

        $this->assertMatchesRegularExpression('#<div class="ps-form-row ps-form-row--switch"><div class="ps-form-row__control"><input type="hidden" name="options\[restrict\]" value="0">\s*<div class="form-check ps-check form-switch">\s*<input class="form-check-input ps-check__input" type="checkbox" id="options_restrict" role="switch" name="options\[restrict\]" value="1" checked aria-describedby="options_restrict_help"><label class="form-check-label ps-check__label" for="options_restrict">Only offer countries your carriers deliver to</label>#', $html);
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

    public function testATextRowHasItsLabelAboveItsErrorsThenItsHelpLinked(): void
    {
        $form = $this->form(['name' => '']);
        $form->submit(['name' => '']);
        $form->get('name')->addError(new FormError('This field is required.'));
        $html = $this->render($form);

        $this->assertStringContainsString('<div class="ps-form-row"><label class="form-label ps-form-row__label" for="options_name" id="options_name_label">Shop name <span class="form-text ps-form-row__required" aria-hidden="true">Required</span></label><div class="ps-form-row__control"><input type="text"', $html);
        $this->assertMatchesRegularExpression('#id="options_name" name="options\[name\]" required="required" class="form-control is-invalid" aria-invalid="true" aria-describedby="options_name_error options_name_help" />#', $html);
        $this->assertStringContainsString('<div id="options_name_error" class="invalid-feedback ps-form-row__error"><span class="ps-form-row__message">This field is required.</span></div><div id="options_name_help" class="form-text ps-form-row__help">Shown in emails.</div>', $html);
    }

    public function testATextFieldTheServerRequiresIsCheckedEmptyWithTheServerWords(): void
    {
        $html = $this->render($this->form(['name' => ''], [], [], [new NotBlank(['message' => 'This field cannot be empty.'])]));

        $this->assertMatchesRegularExpression('#id="options_name" name="options\[name\]" required="required" aria-describedby="options_name_client_error options_name_help" class="form-control" />#', $html);
        $this->assertMatchesRegularExpression('#<div\s+class="invalid-feedback"\s+id="options_name_client_error"\s+role="status"\s+data-ps-target="client-error"\s+data-ps-data-required="This field cannot be empty."#', $html);
    }

    #[DataProvider('provideNumberTypes')]
    public function testANumberFieldTheServerRequiresIsCheckedEmpty(string $type): void
    {
        $html = $this->render($this->unitForm(['required' => true, 'constraints' => [new NotBlank(['message' => 'This field cannot be empty.'])]], $type));

        $this->assertStringContainsString('aria-describedby="options_rate_client_error options_rate_help"', $html);
        $this->assertStringContainsString('id="options_rate_client_error"', $html);
    }

    public static function provideNumberTypes(): iterable
    {
        yield 'a number' => [NumberType::class];
        yield 'a whole number' => [IntegerType::class];
    }

    public function testATextFieldTheServerDoesNotRequireIsNotChecked(): void
    {
        $html = $this->render($this->form(['name' => '']));

        $this->assertStringNotContainsString('options_name_client_error', $html);
    }

    public function testAFieldWithAUnitIsInAnInputGroupThatNamesIt(): void
    {
        $html = $this->render($this->unitForm(['unit' => '%']));

        $this->assertMatchesRegularExpression('#<div class="input-group"><input type="text" id="options_rate" name="options\[rate\]"[^>]* aria-describedby="options_rate_unit options_rate_help"[^>]*><span class="input-group-text" id="options_rate_unit">%</span></div>#', $html);
    }

    public function testAPrependedUnitComesBeforeTheField(): void
    {
        $html = $this->render($this->unitForm(['unit' => '€', 'prepend_unit' => true], IntegerType::class));

        $this->assertMatchesRegularExpression('#<div class="input-group"><span class="input-group-text" id="options_rate_unit">€</span><input type="number" id="options_rate"#', $html);
    }

    public function testANumberFieldTakesItsUnitToo(): void
    {
        $this->assertStringContainsString('<span class="input-group-text" id="options_rate_unit">kg</span></div>', $this->render($this->unitForm(['unit' => 'kg'], NumberType::class)));
    }

    public function testAnErrorOfAFieldWithAUnitIsUnderTheGroupAfterTheUnitInItsDescription(): void
    {
        $form = $this->unitForm(['unit' => '%']);
        $form->submit(['rate' => 'abc']);
        $form->get('rate')->addError(new FormError('Enter a number, for example 19.6.'));
        $html = $this->render($form);

        $this->assertMatchesRegularExpression('#aria-describedby="options_rate_unit options_rate_error options_rate_help"#', $html);
        $this->assertMatchesRegularExpression('#<span class="input-group-text" id="options_rate_unit">%</span></div>.*<div id="options_rate_error"[^>]*invalid-feedback#s', $html);
    }

    public function testAFieldWithoutAUnitHasNoInputGroup(): void
    {
        $this->assertStringNotContainsString('input-group', $this->render($this->unitForm([])));
    }

    public function testAFieldWithALimitCountsItsCharactersUnderItInItsDescription(): void
    {
        $html = $this->render($this->countForm(TextWithLengthCounterType::class, ['max_length' => 100], 'France'));

        $this->assertMatchesRegularExpression('#id="options_note" name="options\[note\]" maxlength="100" aria-describedby="options_note_count options_note_help" class="form-control" value="France" />\s*<div class="form-text ps-character-count" id="options_note_count" data-ps-ref="character-count" data-ps-data-for="options_note" data-ps-data-message="Characters left: %count%.">#', $html);
        $this->assertMatchesRegularExpression('#<span aria-hidden="true" data-ps-target="character-count-shown">6/100</span>\s*<span class="visually-hidden" data-ps-target="character-count-left">Characters left: 94.</span>#', $html);
        $this->assertStringNotContainsString('input-group', $html);
    }

    public function testAFieldAtItsLimitIsMarkedFull(): void
    {
        $this->assertStringContainsString('data-ps-data-message="Characters left: %count%." data-ps-state="full">', $this->render($this->countForm(TextWithLengthCounterType::class, ['max_length' => 6], 'France')));
    }

    public function testATextAreaWithALimitCountsItsCharactersToo(): void
    {
        $html = $this->render($this->countForm(TextWithLengthCounterType::class, ['max_length' => 50, 'input' => 'textarea'], 'A note'));

        $this->assertMatchesRegularExpression('#<textarea id="options_note" name="options\[note\]" maxlength="50" aria-describedby="options_note_count options_note_help" class="form-control">A note</textarea>\s*<div class="form-text ps-character-count" id="options_note_count"#', $html);
        $this->assertStringContainsString('data-ps-target="character-count-shown">6/50</span>', $html);
    }

    public function testARichTextIsATextAreaForTheEditorWithTheCountOfItsText(): void
    {
        $html = $this->render($this->countForm(FormattedTextareaType::class, ['limit' => 50], '<p>A note</p>'));

        $this->assertMatchesRegularExpression('#<textarea id="options_note"[^>]* data-ps-ref="rich-text" data-ps-data-script="[^"]*/js/tiny_mce/tinymce\.min\.js[^"]*" data-ps-data-filemanager="[^"?]*filemanager/" data-ps-data-filemanager-title="File manager" data-ps-data-toolbar-help="Press %keys% to reach the toolbar\." maxlength="50"#', $html);
        $this->assertStringContainsString('data-ps-target="character-count-shown">6/50</span>', $html);
        $this->assertStringNotContainsString('autoload_rte', $html);
    }

    public function testARichTextOfMillionsOfCharactersHasNoCount(): void
    {
        $html = $this->render($this->countForm(FormattedTextareaType::class, ['limit' => FormattedTextareaType::LIMIT_MEDIUMTEXT_UTF8], 'A note'));

        $this->assertStringContainsString('data-ps-ref="rich-text"', $html);
        $this->assertStringNotContainsString('character-count', $html);
    }

    public function testARichTextNotLoadedByItselfIsATextArea(): void
    {
        $this->assertStringNotContainsString('data-ps-ref="rich-text"', $this->render($this->countForm(FormattedTextareaType::class, ['autoload' => false], 'A note')));
    }

    public function testAFieldWithALengthAdvisedSaysTheCharactersUsedOutOfIt(): void
    {
        $html = $this->render($this->countForm(TextWithRecommendedLengthType::class, ['recommended_length' => 70, 'attr' => ['maxlength' => 255]], 'France'));

        $this->assertMatchesRegularExpression('#id="options_note" name="options\[note\]" maxlength="255" aria-describedby="options_note_count options_note_help" class="form-control" value="France" />#', $html);
        $this->assertStringContainsString('<div class="form-text ps-character-count" id="options_note_count" data-ps-ref="character-count" data-ps-data-for="options_note" data-ps-data-recommended="70"><span data-ps-target="character-count-current">6</span> of 70 characters used (recommended)</div>', $html);
    }

    public function testAFieldPastItsLengthAdvisedIsMarkedOver(): void
    {
        $this->assertStringContainsString('data-ps-data-recommended="4" data-ps-state="over">', $this->render($this->countForm(TextWithRecommendedLengthType::class, ['recommended_length' => 4], 'France')));
    }

    public function testAFieldWithAMaxLengthAloneHasNoCount(): void
    {
        $html = $this->render($this->countForm(TextType::class, ['attr' => ['maxlength' => 100]], 'France'));

        $this->assertStringContainsString('maxlength="100"', $html);
        $this->assertStringNotContainsString('ps-character-count', $html);
    }

    public function testATranslatableFieldHasOneCountOfTheLanguageShownForAllItsLanguages(): void
    {
        $html = $this->render($this->form(['country' => [1 => 'France']], [], [
            'type' => TextWithRecommendedLengthType::class,
            'options' => ['recommended_length' => 70, 'attr' => ['maxlength' => 255]],
        ]));

        $this->assertMatchesRegularExpression('#id="options_country_1" name="options\[country\]\[1\]"[^>]* aria-describedby="options_country_count"#', $html);
        $this->assertSame(1, substr_count($html, 'data-ps-ref="character-count"'));
        $this->assertMatchesRegularExpression('#</div><div class="form-text ps-character-count" id="options_country_count" data-ps-ref="character-count" data-ps-data-for="options_country_1[^"]*" data-ps-data-recommended="70"><span data-ps-target="character-count-current">6</span>#', $html);
    }

    public function testALabelIsEscapedOnce(): void
    {
        $html = $this->render($this->form(['restrict' => true], ['label' => 'Display tax label (e.g. "Tax incl.")']));

        $this->assertStringContainsString('>Display tax label (e.g. &quot;Tax incl.&quot;)</label>', $html);
    }

    public function testATranslatableFieldShowsTheShopLanguageAndAMenuOfTheOthers(): void
    {
        $locales = [['id_lang' => 1, 'iso_code' => 'en', 'name' => 'English'], ['id_lang' => 2, 'iso_code' => 'fr', 'name' => 'Français']];
        $html = $this->render($this->form(['country' => []], [], ['locales' => $locales]));

        $this->assertStringContainsString('<label class="form-label ps-form-row__label" for="options_country_1" id="options_country_1_label">Country', $html);
        // The back office language's field says the row is required
        $this->assertStringContainsString('<div class="input-group ps-translatable" data-ps-ref="translatable"><input type="text" id="options_country_1" name="options[country][1]" data-ps-ref="translatable-input" data-ps-data-locale="en" aria-labelledby="options_country_1_label options_country_locale" aria-required="true" class="form-control" />', $html);
        $this->assertMatchesRegularExpression('#id="options_country_2" name="options\[country\]\[2\]" data-ps-ref="translatable-input" data-ps-data-locale="fr" aria-labelledby="options_country_1_label options_country_locale" hidden="hidden"#', $html);
        $this->assertStringContainsString('id="options_country_locale" data-bs-toggle="dropdown"', $html);
        // The kit's menu (<twig:ui:DropdownMenu>), the language shown its current item
        $this->assertStringContainsString('<ul class="dropdown-menu ps-dropdown-menu dropdown-menu-end" popover="manual"><li><button type="button" class="dropdown-item ps-dropdown-menu__item" aria-current="true" data-ps-action="translatable-locale" data-ps-data-locale="en"><span class="ps-dropdown-menu__label">English</span></button></li><li><button type="button" class="dropdown-item ps-dropdown-menu__item" data-ps-action="translatable-locale" data-ps-data-locale="fr"><span class="ps-dropdown-menu__label">Français</span></button></li></ul>', $html);
    }

    public function testATranslatableFieldInOneLanguageHasNoMenu(): void
    {
        $html = $this->render($this->form(['country' => []], [], ['locales' => [['id_lang' => 1, 'iso_code' => 'en', 'name' => 'English']]]));

        $this->assertStringContainsString('<div class="input-group ps-translatable" data-ps-ref="translatable"><input type="text" id="options_country_1" name="options[country][1]" data-ps-ref="translatable-input" data-ps-data-locale="en" aria-required="true" class="form-control" /></div>', $html);
    }

    public function testAnErrorOfTheWholeTranslatableFieldMarksTheShownLanguage(): void
    {
        $form = $this->translatableForm();
        $form->get('country')->addError(new FormError('Enter the country in the default language.'));
        $html = $this->render($form);

        $this->assertMatchesRegularExpression('#id="options_country_1" name="options\[country\]\[1\]" data-ps-ref="translatable-input" data-ps-data-locale="en" aria-labelledby="options_country_1_label options_country_locale" aria-describedby="options_country_error" aria-invalid="true" aria-required="true" class="form-control" />#', $html);
        $this->assertMatchesRegularExpression('#id="options_country_2" [^>]*aria-describedby="options_country_error" hidden="hidden"#', $html);
        $this->assertStringContainsString('<div id="options_country_error" class="invalid-feedback ps-form-row__error"><span class="ps-form-row__message">Enter the country in the default language.</span></div>', $html);
    }

    public function testAnErrorInAHiddenLanguageShowsThatLanguage(): void
    {
        $form = $this->translatableForm();
        $form->get('country')->get('2')->addError(new FormError('This value is too long.'));
        $html = $this->render($form);

        // Its field shown and invalid, the label and the button on it; the other language hidden and valid
        $this->assertStringContainsString('<label class="form-label ps-form-row__label" for="options_country_2" id="options_country_2_label">Country', $html);
        $this->assertMatchesRegularExpression('#id="options_country_2" name="options\[country\]\[2\]" data-ps-ref="translatable-input" data-ps-data-locale="fr" aria-labelledby="options_country_2_label options_country_locale" aria-describedby="options_country_error" aria-invalid="true" class="form-control is-invalid" value="Frankreich" />#', $html);
        $this->assertMatchesRegularExpression('#id="options_country_1" [^>]*aria-describedby="options_country_error" aria-required="true" hidden="hidden"#', $html);
        $this->assertStringContainsString('<span class="ps-translatable__current" data-ps-ref="translatable-current">FR</span>', $html);
        $this->assertStringContainsString('aria-current="true" data-ps-action="translatable-locale" data-ps-data-locale="fr"', $html);
        // Described by the row's errors only: no id of its own that is not rendered
        $this->assertStringNotContainsString('options_country_2_error', $html);
    }

    private function translatableForm(): FormInterface
    {
        $locales = [['id_lang' => 1, 'iso_code' => 'en', 'name' => 'English'], ['id_lang' => 2, 'iso_code' => 'fr', 'name' => 'Français']];
        $form = $this->form(['country' => []], [], ['locales' => $locales]);
        $form->submit(['country' => ['1' => '', '2' => 'Frankreich']]);

        return $form;
    }

    public function testAShopSettingWithoutItsOwnValueIsOneRowItsBoxThenItsFieldDisabled(): void
    {
        $html = $this->render($this->multistoreForm(false, false));

        $this->assertMatchesRegularExpression('#<div class="ps-form-row ps-form-row--switch"><div class="ps-form-row__control"><div class="ps-multistore-field" data-ps-ref="multistore-field" data-ps-state="inherited"#', $html);
        $this->assertStringContainsString('id="options_multistore_restrict" name="options[multistore_restrict]" value="1" aria-label="Use a different value for this shop: Only offer countries your carriers deliver to"', $html);
        $this->assertMatchesRegularExpression('#<fieldset class="ps-multistore-field__control" id="options_restrict_multistore_control" data-ps-ref="multistore-field-control" disabled><input type="hidden" name="options\[restrict\]" value="0">#', $html);
        $this->assertMatchesRegularExpression('#id="options_restrict" role="switch" name="options\[restrict\]" value="1" checked aria-describedby="options_restrict_multistore_hint options_restrict_help">#', $html, 'the field itself is not disabled: its fieldset is');
        $this->assertSame(1, substr_count($html, 'name="options[multistore_restrict]"'), 'the box is printed once, in its field\'s row');
        $this->assertStringContainsString('data-ps-data-shared="0"', $html, 'the value an unticked box shows, from the box\'s multistore_shared_value');
    }

    public function testAGroupSettingWithItsOwnValueHasItsFieldEnabled(): void
    {
        $html = $this->render($this->multistoreForm(true, true));

        $this->assertStringContainsString('data-ps-state="own"', $html);
        $this->assertStringContainsString('aria-label="Use a different value for this group: Only offer countries your carriers deliver to"', $html);
        $this->assertStringContainsString('data-ps-ref="multistore-field-control"><input type="hidden"', $html);
    }

    // A field rendered without its kit row leaves its box to form_rest, which prints it alone:
    // posted, so saving keeps the shop's value
    public function testABoxWhoseFieldWasRenderedWithoutItsRowIsStillPosted(): void
    {
        $view = $this->multistoreForm(true, false)->createView();
        $template = "{% form_theme form '@PrestaShop/Admin/TwigTemplateForm/ui_kit_layout.html.twig' %}{{ form_widget(form.restrict) }}{{ form_rest(form) }}";
        $html = static::getContainer()->get('twig')->createTemplate($template)->render(['form' => $view]);

        $this->assertSame(1, substr_count($html, 'name="options[multistore_restrict]"'), 'not posted, the box would delete the shop\'s value on save');
    }

    /**
     * A setting as MultistoreCheckboxEnabler leaves it: disabled until the context has its own value, its
     * multistore_<field> box after it; a group context has a multistore_dropdown (empty: no shop overrides it)
     */
    private function multistoreForm(bool $own, bool $group): FormInterface
    {
        self::bootKernel();
        $request = new Request();
        $request->setSession(new Session(new MockArraySessionStorage()));
        static::getContainer()->get('request_stack')->push($request);

        return static::getContainer()->get('form.factory')->createNamedBuilder('options', FormType::class, ['restrict' => true, 'multistore_restrict' => $own], ['csrf_protection' => false])
            ->add('restrict', SwitchType::class, ['required' => false, 'label' => 'Only offer countries your carriers deliver to', 'help' => 'Customers see only countries covered by an active carrier.', 'attr' => ['disabled' => !$own]] + ($group ? ['multistore_dropdown' => ''] : []))
            ->add('multistore_restrict', CheckboxType::class, ['required' => false, 'label' => false, 'multistore_shared_value' => '0', 'attr' => ['material_design' => true, 'class' => 'multistore-checkbox']])
            ->getForm();
    }

    public function testAnExpandedMultipleChoiceIsAGroupOfChecksUnderItsLegend(): void
    {
        $form = $this->checksForm();
        $form->get('content')->addError(new FormError('Select at least one item.'));
        $html = $this->render($form);

        $this->assertMatchesRegularExpression('#<div class="ps-form-row"><div class="ps-form-row__control">\s*<fieldset class="ps-check-group" id="options_content" aria-describedby="options_content_error options_content_help">\s*<legend class="form-label ps-check-group__legend">Content to import</legend>#', $html);
        $this->assertMatchesRegularExpression('#type="checkbox" id="options_content_0" name="options\[content\]\[\]" value="taxes" checked aria-invalid="true"><label class="form-check-label ps-check__label" for="options_content_0">Taxes</label>#', $html);
        $this->assertMatchesRegularExpression('#id="options_content_1" name="options\[content\]\[\]" value="states" data-kept="yes" aria-invalid="true"><label#', $html);
        $this->assertStringContainsString('<div id="options_content_error" class="invalid-feedback ps-form-row__error">', $html);
        $this->assertSame(2, substr_count($html, 'type="checkbox"'), 'each box is printed once');
        $this->assertStringNotContainsString('ps-form-row__label', $html);
    }

    public function testTheKitRendersAFormWithAGroupOfChecksButNotOneOfRadios(): void
    {
        $this->assertTrue(Form::renders($this->checksForm()->createView()));
        $this->assertFalse(Form::renders($this->checksForm(false)->createView()));
    }

    private function checksForm(bool $multiple = true): FormInterface
    {
        self::bootKernel();
        $request = new Request();
        $request->setSession(new Session(new MockArraySessionStorage()));
        static::getContainer()->get('request_stack')->push($request);

        return static::getContainer()->get('form.factory')->createNamedBuilder('options', FormType::class, ['content' => $multiple ? ['taxes'] : 'taxes'], ['csrf_protection' => false])
            ->add('content', ChoiceType::class, [
                'label' => 'Content to import',
                'help' => 'What you already have is kept.',
                'required' => false,
                'placeholder' => false,
                'expanded' => true,
                'multiple' => $multiple,
                'choices' => ['Taxes' => 'taxes', 'States' => 'states'],
                'choice_attr' => ['States' => ['data-kept' => 'yes']],
                'choice_translation_domain' => false,
            ])
            ->getForm();
    }

    public function testACheckboxCarriesItsLabelBesideItAndItsHooks(): void
    {
        $html = $this->render($this->form([])->add('other', CheckboxType::class, [
            'label' => 'Not in the list', 'data' => true, 'required' => false, 'attr' => ['material_design' => true, 'data-ps-action' => 'pick'],
        ]));

        $this->assertSame(1, substr_count($html, 'Not in the list'));
        $this->assertStringContainsString('ps-form-row--switch', $html);
        $this->assertMatchesRegularExpression('#<input[^>]*type="checkbox"[^>]*name="options\[other\]"[^>]*value="1"[^>]*checked[^>]*data-ps-action="pick"#', $html);
        $this->assertStringNotContainsString('material_design', $html);
    }

    public function testReadOnlyTheRowsAreInADisabledFieldset(): void
    {
        $html = $this->render($this->form(['restrict' => true]), true);

        $this->assertMatchesRegularExpression('#^<fieldset class="ps-form-fields" disabled><div class="ps-stack"><div class="ps-form-row ps-form-row--switch">#', $html);
    }

    /**
     * @param array<string, mixed> $data restrict: a switch, name: a required text field, country: a translatable one
     * @param array<string, mixed> $switchOptions
     * @param array<string, mixed> $translatableOptions
     * @param list<\Symfony\Component\Validator\Constraint> $nameConstraints the name field's
     */
    private function form(array $data, array $switchOptions = [], array $translatableOptions = [], array $nameConstraints = []): FormInterface
    {
        self::bootKernel();
        $request = new Request();
        $request->setSession(new Session(new MockArraySessionStorage()));
        static::getContainer()->get('request_stack')->push($request);
        $builder = static::getContainer()->get('form.factory')->createNamedBuilder('options', FormType::class, $data, ['csrf_protection' => false]);
        if (array_key_exists('restrict', $data)) {
            $builder->add('restrict', SwitchType::class, $switchOptions + ['required' => false, 'label' => 'Only offer countries your carriers deliver to', 'help' => 'Customers see only countries covered by an active carrier.']);
        }
        if (array_key_exists('country', $data)) {
            $builder->add('country', TranslatableType::class, $translatableOptions + ['label' => 'Country', 'type' => TextType::class]);
        }
        if (array_key_exists('name', $data)) {
            $builder->add('name', TextType::class, ['label' => 'Shop name', 'help' => 'Shown in emails.', 'constraints' => $nameConstraints]);
        }

        return $builder->getForm();
    }

    private function unitForm(array $options, string $type = TextType::class): FormInterface
    {
        self::bootKernel();
        $request = new Request();
        $request->setSession(new Session(new MockArraySessionStorage()));
        static::getContainer()->get('request_stack')->push($request);

        return static::getContainer()->get('form.factory')->createNamedBuilder('options', FormType::class, null, ['csrf_protection' => false])
            ->add('rate', $type, $options + ['label' => 'Rate', 'help' => 'Up to 3 decimals.', 'required' => false])
            ->getForm();
    }

    /**
     * @param array<string, mixed> $options
     */
    private function countForm(string $type, array $options, string $value): FormInterface
    {
        self::bootKernel();
        $request = new Request();
        $request->setSession(new Session(new MockArraySessionStorage()));
        static::getContainer()->get('request_stack')->push($request);

        return static::getContainer()->get('form.factory')->createNamedBuilder('options', FormType::class, ['note' => $value], ['csrf_protection' => false])
            ->add('note', $type, $options + ['label' => 'Note', 'help' => 'Shown on invoices.', 'required' => false])
            ->getForm();
    }

    private function render(FormInterface $form, bool $readOnly = false): string
    {
        $template = "{% form_theme form '@PrestaShop/Admin/TwigTemplateForm/ui_kit_layout.html.twig' %}{{ form_widget(form, {ps_read_only: readOnly}) }}";

        return trim(static::getContainer()->get('twig')->createTemplate($template)->render(['form' => $form->createView(), 'readOnly' => $readOnly]));
    }
}
