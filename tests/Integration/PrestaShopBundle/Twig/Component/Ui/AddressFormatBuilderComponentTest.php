<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace Tests\Integration\PrestaShopBundle\Twig\Component\Ui;

use PrestaShopBundle\Form\Admin\Improve\International\Locations\AddressFormatType;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\Form\Extension\Core\Type\FormType;
use Symfony\Component\Form\FormError;
use Symfony\Component\Form\FormInterface;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Session\Session;
use Symfony\Component\HttpFoundation\Session\Storage\MockArraySessionStorage;
use Twig\Environment;

/**
 * The rendered markup must match ui/src/stories/components/AddressFormatBuilder.stories.js; the Country form's theme
 * renders it on the kit and the Vue builder's markup otherwise.
 */
class AddressFormatBuilderComponentTest extends KernelTestCase
{
    private const CALL = '<twig:ui:AddressFormatBuilder id="country_address_format" name="country[address_format]" value="firstname lastname
Country:name" :objects="{Warehouse: [\'name\'], Country: [\'name\', \'iso_code\'], Address: [\'firstname\', \'lastname\'], Order: [\'reference\']}" :requiredFields="[\'firstname\', \'Country:name\']" defaultFormat="firstname" :sampleData="{State: {name: \'Île de France\'}}" requiredFieldsUrl="/addresses?a=1&b=2"/>';

    private Environment $twig;

    protected function setUp(): void
    {
        self::bootKernel();
        $this->twig = static::getContainer()->get('twig');
    }

    public function testRendersTheHiddenFieldTheFormSends(): void
    {
        $html = $this->render(self::CALL);

        $this->assertStringContainsString("<input type=\"hidden\" id=\"country_address_format\" name=\"country[address_format]\" value=\"firstname lastname\nCountry:name\" data-ps-ref=\"address-format-input\">", $html);
        $this->assertStringContainsString("data-ps-data-saved-format=\"firstname lastname\nCountry:name\"", $html);
        $this->assertStringContainsString('data-ps-data-default-format="firstname"', $html);
        $this->assertStringContainsString('data-ps-data-required-fields="[&quot;firstname&quot;,&quot;Country:name&quot;]"', $html);
        $this->assertStringContainsString('data-ps-data-sample-data="{&quot;State&quot;:{&quot;name&quot;:&quot;Île de France&quot;}}"', $html);
        $this->assertStringNotContainsString('js-address-format', $html);
    }

    public function testRendersTheModeTabsAndTheirPanes(): void
    {
        $html = $this->render(self::CALL);

        $this->assertStringContainsString('<div class="ps-nav ps-nav--sm ps-address-format-builder__modes" id="country_address_format_modes"><ul class="nav ps-nav__list nav-underline" role="tablist">', $html);
        $this->assertStringContainsString('<button type="button" class="nav-link ps-nav__link active" id="country_address_format_modes-visual-tab" data-bs-toggle="tab" data-bs-target="#country_address_format_modes-visual" role="tab" aria-controls="country_address_format_modes-visual" aria-selected="true" data-ps-action="address-format-mode" data-ps-data-mode="visual">', $html);
        $this->assertStringContainsString('aria-selected="false" data-ps-action="address-format-mode" data-ps-data-mode="raw">', $html);
        $this->assertStringContainsString('<div class="tab-pane ps-address-format-builder__raw" id="country_address_format_modes-raw" role="tabpanel" aria-labelledby="country_address_format_modes-raw-tab">', $html);
        $this->assertStringContainsString("aria-describedby=\"country_address_format_raw_help\" data-ps-ref=\"address-format-raw\">firstname lastname\nCountry:name</textarea>", $html);
    }

    public function testRendersOneTabPerObjectInThePickersOrder(): void
    {
        $html = $this->render(self::CALL);

        preg_match_all('/data-ps-action="address-format-object" data-ps-data-object="(\w+)">/', $html, $tabs);
        $this->assertSame(['Address', 'Country', 'Warehouse'], $tabs[1]);
        $this->assertStringNotContainsString('Order', $html);
        $this->assertStringContainsString('<div class="ps-nav ps-nav--tabs ps-nav--sm ps-nav--scroll ps-scroll-fade ps-scroll-fade--x ps-address-format-builder__objects" id="country_address_format_objects" data-ps-action="scroll-fade"><ul class="nav ps-nav__list nav-tabs" role="tablist">', $html);
        $this->assertStringContainsString('<div class="tab-pane active ps-address-format-builder__object-fields" id="country_address_format_objects-address" role="tabpanel" aria-labelledby="country_address_format_objects-address-tab" data-ps-ref="address-format-object-fields">', $html);
        $this->assertSame(3, substr_count($html, 'data-ps-ref="address-format-object-missing" hidden>'));
    }

    public function testMarksTheRequiredFields(): void
    {
        $html = $this->render(self::CALL);
        $required = '<span class="ps-address-format-builder__required" aria-hidden="true">*</span><span class="visually-hidden">Required field</span>';

        $this->assertMatchesRegularExpression('#data-ps-data-object="Address" data-ps-data-field="firstname">(<svg [^>]+>.*?</svg>\s*){2}firstname' . preg_quote($required, '#') . '#s', $html);
        $this->assertMatchesRegularExpression('#data-ps-data-object="Country" data-ps-data-field="name">(<svg [^>]+>.*?</svg>\s*){2}name' . preg_quote($required, '#') . '#s', $html);
        $this->assertMatchesRegularExpression('#data-ps-data-field="lastname">(<svg [^>]+>.*?</svg>\s*){2}lastname<span class="visually-hidden ps-address-format-builder__placed">#s', $html);
        $this->assertStringContainsString('<button class="btn btn-outline-secondary btn-sm ps-button ps-address-format-builder__pill" type="button" data-ps-data-busy-label="Loading..." draggable="true" data-ps-action="address-format-add-field" data-ps-data-object="Warehouse" data-ps-data-field="name">', $html);
    }

    public function testLinksTheRequiredFieldsPageInANewTab(): void
    {
        // <twig:ui:Link external> in the translated sentence
        $this->assertMatchesRegularExpression('#Required fields, set in <a href="/addresses\?a=1&amp;b=2" class="icon-link icon-link-hover" target="_blank" rel="noopener noreferrer">Customers › Addresses<span class="visually-hidden"> \(opens in a new tab\)</span><svg [^>]*class="ps-icon ps-icon--lg"[^>]*>.*?</svg></a>\s*</p>#', $this->render(self::CALL));
        $this->assertMatchesRegularExpression('#</span> Required fields, set in Customers › Addresses\s*</p>#', $this->render('<twig:ui:AddressFormatBuilder id="a" name="a" :objects="{Address: [\'city\']}"/>'));
    }

    public function testRendersTheTemplatesTheScriptCopies(): void
    {
        $html = $this->render(self::CALL);

        $this->assertMatchesRegularExpression('#<template data-ps-ref="address-format-line-template">\s*<li class="ps-address-format-builder__line" data-ps-ref="address-format-line">#', $html);
        $this->assertStringContainsString('aria-label="Add fields to line %number%" title="Drag to reorder line" aria-pressed="false" data-ps-action="address-format-move-line">', $html);
        // The number comes from a CSS counter; the buttons' names carry it
        $this->assertStringContainsString('<span class="ps-address-format-builder__line-number" aria-hidden="true"></span>', $html);
        $this->assertStringNotContainsString('address-format-select-line', $html);
        $this->assertStringContainsString('data-ps-data-line-chosen="Fields will be added to line %number%." data-ps-data-line-released="Fields will be added at the end." data-ps-data-picker-title="Add a field" data-ps-data-picker-title-line="Add a field to line %number%"', $html);
        $this->assertStringContainsString('aria-label="Remove line %number%" data-ps-action="address-format-remove-line">', $html);
        $this->assertStringContainsString('<template data-ps-ref="address-format-chip-template">', $html);
        $this->assertStringContainsString('<span class="ps-address-format-builder__chip-separator" aria-hidden="true" data-ps-ref="address-format-chip-separator">·</span>', $html);
        $this->assertStringContainsString('<button class="btn btn-link btn-sm ps-button ps-icon-button ps-address-format-builder__chip-remove" type="button" data-ps-data-busy-label="Loading..." aria-label="Remove %field%" data-ps-action="address-format-remove-chip">', $html);
        $this->assertMatchesRegularExpression('#<template data-ps-ref="address-format-missing-template">\s*<li><button [^>]*data-ps-action="address-format-insert-missing">.*<span class="ps-button__label">%field%</span></button>#s', $html);
        $this->assertStringNotContainsString('keys_hint', $html);
    }

    public function testTheResetMenuAsksBeforeClearing(): void
    {
        $html = $this->render(self::CALL);

        $this->assertMatchesRegularExpression('#<div class="ps-cluster ps-cluster--justify-between ps-cluster--nowrap ps-address-format-builder__add-row">\s*<button [^>]*data-ps-action="address-format-add-line">.*?</button>\s*<div class="dropdown ps-address-format-builder__reset"><button class="btn btn-outline-secondary btn-sm ps-button" [^>]*><span class="ps-button__label">Reset</span><svg #s', $html);
        $this->assertStringNotContainsString('ps-dropdown__label', $html);
        $this->assertMatchesRegularExpression('#<div class="ps-address-format-builder__toolbar">\s*<div class="ps-nav ps-nav--sm ps-address-format-builder__modes"[^>]*>.*?</ul></div>\s*</div>#s', $html);
        $this->assertStringContainsString('data-ps-action="address-format-reset" data-ps-data-format="default">', $html);
        $this->assertStringContainsString('data-ps-action="address-format-reset" data-ps-data-format="saved">', $html);
        $this->assertStringContainsString('<li><hr class="dropdown-divider"></li>', $html);
        $this->assertStringContainsString('<button type="button" class="dropdown-item ps-dropdown-menu__item" data-ps-action="address-format-clear" data-ps-confirm="Are you sure you want to clear this address format?" data-ps-data-confirm-label="Clear format" data-ps-data-confirm-variant="danger">', $html);
    }

    public function testTheMissingFieldsBannerIsHiddenUntilTheScriptFillsIt(): void
    {
        // The zone for a new line right under the lines, then the Add line row, the help, the banner
        $this->assertMatchesRegularExpression('#<ol class="ps-address-format-builder__lines" data-ps-target="address-format-lines"></ol>\s*<p class="ps-address-format-builder__new-line" data-ps-ref="address-format-new-line">Drop here to add a new line</p>\s*<div class="ps-cluster ps-cluster--justify-between ps-cluster--nowrap ps-address-format-builder__add-row">.*?</div>\s*</div>\s*<p class="form-text ps-address-format-builder__help" id="country_address_format_lines_help">[^<]*</p>\s*<div class="ps-alert alert alert-warning ps-alert--icon ps-address-format-builder__missing" role="none" data-ps-ref="address-format-missing" hidden>#s', $this->render(self::CALL));
    }

    public function testTheBannersCountComesFirstThenItsButtonsUnderIt(): void
    {
        $this->assertMatchesRegularExpression('#<div class="ps-alert__content"><div class="ps-stack ps-stack--gap-sm"><p class="ps-address-format-builder__missing-count" data-ps-ref="address-format-missing-count"></p>\s*<div class="ps-cluster">\s*<ul class="ps-address-format-builder__missing-fields" data-ps-target="address-format-missing-fields"></ul>\s*<button [^>]*data-ps-action="address-format-insert-all">#s', $this->render(self::CALL));
    }

    public function testATabCountsItsObjectsMissingFields(): void
    {
        $this->assertStringContainsString('<span class="badge ps-badge ps-badge--warning ps-badge--counter" data-ps-ref="address-format-object-missing" hidden><span aria-hidden="true" data-ps-ref="nav-badge-label"></span><span class="visually-hidden" data-ps-ref="nav-badge-description"></span></span>', $this->render(self::CALL));
    }

    public function testRendersThePreviewTitleAndTheTraysHead(): void
    {
        $html = $this->render(self::CALL);

        $this->assertStringContainsString('<p class="ps-address-format-builder__preview-title" id="country_address_format_preview_title">Preview<span class="ps-address-format-builder__preview-note"><span aria-hidden="true">·</span> Sample customer</span>', $html);
        $this->assertMatchesRegularExpression('#<div class="ps-cluster">\s*<p class="ps-address-format-builder__tray-title" id="country_address_format_picker_title" data-ps-ref="address-format-picker-title">Add a field</p>\s*<button class="btn btn-link btn-sm ps-button ps-address-format-builder__release" type="button" data-ps-data-busy-label="Loading..." data-ps-action="address-format-release-line" hidden>Add at the end instead</button>\s*<div class="input-group input-group-sm ps-address-format-builder__search">\s*<span class="input-group-text" aria-hidden="true"><svg [^>]*class="ps-icon"[^>]*>.*?</svg></span>\s*<input type="search" class="form-control" id="country_address_format_search"#s', $html);
        $this->assertStringContainsString('<p class="visually-hidden" id="country_address_format_picker_help" data-ps-ref="address-format-picker-help">Click a field to add it, or drag it onto a line.</p>', $html);
        // With the raw template, the script gives the tray these words
        $this->assertStringContainsString('data-ps-data-picker-title-raw="Add a field to the template" data-ps-data-picker-help="Click a field to add it, or drag it onto a line." data-ps-data-picker-help-raw="Click a field to insert it at the cursor, or drag it into the template." data-ps-data-field-added-raw="%field% added to the template."', $html);
        // The folder tabs and their panel, with nothing between them
        $this->assertMatchesRegularExpression('#<div class="ps-address-format-builder__folder">\s*<div class="ps-nav ps-nav--tabs[^"]*"[^>]*>.*?</ul></div>\s*<div class="tab-content ps-address-format-builder__fields">#s', $html);
    }

    public function testResultFirstThenTheTray(): void
    {
        $html = $this->render(self::CALL);

        $this->assertStringContainsString('data-ps-ref="address-format-builder" data-ps-state="idle"', $html);
        $toolbar = strpos($html, '<div class="ps-address-format-builder__toolbar">');
        $modes = strpos($html, 'ps-address-format-builder__modes');
        $lines = strpos($html, 'data-ps-target="address-format-lines"');
        $preview = strpos($html, 'data-ps-target="address-format-preview"');
        $picker = strpos($html, 'data-ps-ref="address-format-picker"');
        $this->assertTrue($toolbar < $modes && $modes < $lines && $lines < $preview && $preview < $picker);
    }

    public function testEachGroupIsNamedAndDescribed(): void
    {
        $html = $this->render(self::CALL);

        $this->assertMatchesRegularExpression('#<div class="ps-address-format-builder__lines-block" role="group" aria-labelledby="country_address_format_lines_title" aria-describedby="country_address_format_lines_help">\s*<p class="visually-hidden" id="country_address_format_lines_title">Lines</p>#', $html);
        $this->assertStringContainsString('<p class="form-text ps-address-format-builder__help" id="country_address_format_lines_help">Drag lines and fields to reorder them, or use the arrow keys. Press Enter on a line&#039;s handle to add fields to it.</p>', $html);
        $this->assertStringContainsString('<div class="ps-address-format-builder__picker" role="group" aria-labelledby="country_address_format_picker_title" aria-describedby="country_address_format_picker_help" data-ps-ref="address-format-picker" data-ps-state="browsing">', $html);
        $this->assertStringContainsString('<div class="ps-address-format-builder__preview" role="group" aria-labelledby="country_address_format_preview_title">', $html);
    }

    public function testEachPaneListsTheFieldsToAddThenThePlacedOnes(): void
    {
        $html = $this->render(self::CALL);

        // The pane's parts in a Stack, the lists Clusters (ul), the placed group a Stack gap="xs"
        $this->assertSame(3, preg_match_all('#data-ps-ref="address-format-object-fields"><div class="ps-stack ps-stack--gap-sm"><p class="ps-address-format-builder__object-name">\w+</p>\s*<ul class="ps-cluster ps-cluster--list" data-ps-target="address-format-addable">#', $html));
        $this->assertSame(3, preg_match_all('#<div class="ps-stack ps-stack--gap-xs" data-ps-ref="address-format-placed-group" hidden><p class="form-text ps-address-format-builder__placed-label" aria-hidden="true">Already in the format</p>\s*<ul class="ps-cluster ps-cluster--list" data-ps-target="address-format-placed"></ul>\s*</div>#', $html));
        // When no field shows, the panel says so
        $this->assertMatchesRegularExpression('#<p class="ps-address-format-builder__no-match" data-ps-ref="address-format-no-match" hidden>No fields match your search.</p>\s*</div>\s*</div>#', $html);
    }

    public function testRendersTheDropGhostTemplates(): void
    {
        $html = $this->render(self::CALL);

        $this->assertMatchesRegularExpression('#<template data-ps-ref="address-format-ghost-chip-template">\s*<li class="ps-address-format-builder__ghost-chip" aria-hidden="true" data-ps-ref="address-format-ghost"></li>\s*</template>#', $html);
        $this->assertMatchesRegularExpression('#<template data-ps-ref="address-format-ghost-line-template">\s*<li class="ps-address-format-builder__ghost-line" aria-hidden="true" inert data-ps-ref="address-format-ghost"><span class="ps-address-format-builder__line-number"></span><ul class="ps-address-format-builder__chips" data-ps-target="address-format-ghost-chips"></ul></li>\s*</template>#', $html);
    }

    public function testShowsItsErrorsOverTheEditorAndLinksBothEditors(): void
    {
        $html = $this->render('<twig:ui:AddressFormatBuilder id="a" name="a" :objects="{Address: [\'city\']}" :errors="[\'Invalid format.\']"/>');

        $this->assertStringContainsString('class="ps-address-format-builder ps-address-format-builder--invalid"', $html);
        $this->assertStringContainsString('<div id="a_error" class="invalid-feedback ps-form-row__error ps-address-format-builder__error"><span class="ps-form-row__message">Invalid format.</span></div>', $html);
        $this->assertStringContainsString('role="group" aria-labelledby="a_lines_title" aria-describedby="a_lines_help a_error">', $html);
        $this->assertStringContainsString('aria-describedby="a_raw_help a_error" aria-invalid="true" data-ps-ref="address-format-raw">', $html);
        $this->assertStringContainsString('data-ps-data-format="default"', $html);
        $this->assertStringNotContainsString('data-ps-data-format="saved"', $html);
    }

    public function testOpensOnTheRawTemplate(): void
    {
        $html = $this->render('<twig:ui:AddressFormatBuilder id="a" name="a" :objects="{Address: [\'city\']}" mode="raw"/>');

        $this->assertMatchesRegularExpression('#<button[^>]*id="a_modes-raw-tab"[^>]*aria-selected="true"#', $html);
        $this->assertStringContainsString('<div class="tab-pane active ps-address-format-builder__raw" id="a_modes-raw"', $html);
    }

    public function testTheCountryFormRendersTheKitBuilderOnTheKit(): void
    {
        $html = $this->renderField($this->countryForm(), true);

        $this->assertStringContainsString('class="ps-address-format-builder" data-ps-ref="address-format-builder"', $html);
        $this->assertStringContainsString("<input type=\"hidden\" id=\"country_address_format\" name=\"country[address_format]\" value=\"firstname\nCountry:name\" data-ps-ref=\"address-format-input\">", $html);
        $this->assertStringContainsString('data-ps-data-default-format="' . AddressFormatType::DEFAULT_LAYOUT . '"', $html);
        $this->assertStringContainsString('href="/addresses"', $html);
        $this->assertStringNotContainsString('js-address-format', $html);
    }

    public function testTheCountryFormLinksItsErrorOnTheKit(): void
    {
        $form = $this->countryForm();
        $form->get('address_format')->addError(new FormError('Invalid format.'));

        $html = $this->renderField($form, true);

        $this->assertStringContainsString('aria-describedby="country_address_format_raw_help country_address_format_error" aria-invalid="true"', $html);
    }

    public function testTheCountryFormKeepsTheVueBuilderOnTheOldTheme(): void
    {
        $html = $this->renderField($this->countryForm(), false);

        $this->assertStringContainsString('<div class="js-address-format-wrapper address-format-wrapper">', $html);
        $this->assertStringContainsString('class="js-address-format-input"', $html);
        $this->assertStringContainsString('<div class="js-address-format-builder"', $html);
        $this->assertStringNotContainsString('ps-address-format-builder', $html);
    }

    private function countryForm(): FormInterface
    {
        $request = new Request();
        $request->setSession(new Session(new MockArraySessionStorage()));
        static::getContainer()->get('request_stack')->push($request);

        return static::getContainer()->get('form.factory')
            ->createNamedBuilder('country', FormType::class, ['address_format' => "firstname\nCountry:name"], ['csrf_protection' => false])
            ->add('address_format', AddressFormatType::class, [
                'available_objects' => ['Address' => ['firstname'], 'Country' => ['name']],
                'required_fields' => ['firstname', 'Country:name'],
                'sample_data' => ['Address' => ['firstname' => 'John']],
                'required_fields_url' => '/addresses',
                'translations' => [],
            ])
            ->getForm();
    }

    private function renderField(FormInterface $form, bool $uiKit): string
    {
        $template = "{% form_theme form '@PrestaShop/Admin/TwigTemplateForm/ui_kit_layout.html.twig' %}{{ form_widget(form.address_format, {ui_kit: uiKit}) }}";

        return trim($this->twig->createTemplate($template)->render(['form' => $form->createView(), 'uiKit' => $uiKit]));
    }

    private function render(string $template): string
    {
        return trim($this->twig->createTemplate($template)->render());
    }
}
