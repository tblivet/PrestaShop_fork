<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace Tests\Integration\PrestaShopBundle\Twig\Component\Ui;

use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\Form\Extension\Core\Type\FormType;
use Symfony\Component\Form\Extension\Core\Type\TextType;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Session\Session;
use Symfony\Component\HttpFoundation\Session\Storage\MockArraySessionStorage;

/**
 * <twig:ui:Form>: sent to its route, or to the page's own URL without one; a caller's data-ps-action kept before
 * submit-once, then the kit theme's validate.
 */
class FormComponentTest extends KernelTestCase
{
    use NoTokenInUrls;

    public function testWithoutARouteItIsSentToThePageItself(): void
    {
        $html = $this->render('<twig:ui:Form :form="form" id="country-form" data-ps-action="confirm" :trackChanges="false">Fields</twig:ui:Form>');

        $this->assertMatchesRegularExpression('#<form name="country" method="post" id="country-form" data-ps-action="confirm submit-once validate"[^>]*>Fields#', $html);
        $this->assertStringNotContainsString(' action="', $html);
    }

    public function testWithARouteItIsSentThere(): void
    {
        $html = $this->render('<twig:ui:Form :form="form" route="admin_countries_save_options">Fields</twig:ui:Form>');

        $this->assertMatchesRegularExpression('#<form name="country" method="post" action="[^"]*/improve/international/countries/options" data-ps-action="submit-once track-changes validate"#', $html);
    }

    public function testItsChangesAreTrackedByDefault(): void
    {
        $html = $this->render('<twig:ui:Form :form="form">Fields</twig:ui:Form>');

        $this->assertStringContainsString('data-ps-action="submit-once track-changes validate"', $html);
        $this->assertStringContainsString('data-ps-data-leave-title="Leave this page?" data-ps-data-leave-message="Your changes are not saved. They will be lost if you leave." data-ps-data-leave-label="Leave page"', $html);
        $this->assertMatchesRegularExpression('#<template data-ps-ref="form-changes-template"><p class="ps-form-changes" data-ps-ref="form-changes-status" hidden>Unsaved changes</p></template>Fields#', $html);
    }

    public function testAFormTheServerRefusedOpensWithItsChangesNotSaved(): void
    {
        $template = '<twig:ui:Form :form="form">Fields</twig:ui:Form>';

        $this->assertStringNotContainsString('data-ps-data-unsaved', $this->render($template));
        $this->assertStringContainsString('data-ps-data-unsaved="', $this->render($template, true));
    }

    public function testAFormWithNoSaveIsNotTracked(): void
    {
        $html = $this->render('<twig:ui:Form :form="form" :trackChanges="false">Fields</twig:ui:Form>');

        $this->assertStringNotContainsString('track-changes', $html);
        $this->assertStringNotContainsString('form-changes-template', $html);
        $this->assertStringNotContainsString('data-ps-data-leave', $html);
    }

    private function render(string $template, bool $submitted = false): string
    {
        self::bootKernel();
        $request = new Request();
        $request->setSession(new Session(new MockArraySessionStorage()));
        static::getContainer()->get('request_stack')->push($request);
        $form = static::getContainer()->get('form.factory')->createNamedBuilder('country', FormType::class, null, ['csrf_protection' => false])
            ->add('name', TextType::class)
            ->getForm();
        if ($submitted) {
            $form->submit(['name' => 'France']);
        }

        return static::getContainer()->get('twig')->createTemplate($template)->render(['form' => $form->createView()]);
    }
}
