<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace Tests\Integration\PrestaShopBundle\Twig\Component\Ui;

use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Twig\Environment;

/**
 * The rendered markup must match ui/src/stories/components/Nav.stories.js.
 */
class NavComponentTest extends KernelTestCase
{
    private Environment $twig;

    protected function setUp(): void
    {
        self::bootKernel();
        $this->twig = static::getContainer()->get('twig');
    }

    public function testRendersLinksInANamedNavTheCurrentPageMarked(): void
    {
        $html = $this->render("<twig:ui:Nav label=\"Attributes & Features\" :items=\"[{label: 'Attributes', href: '/a', active: true}, {label: 'Features', href: '/f'}, {label: 'Groups', href: '/g', disabled: true}]\"/>");

        $this->assertStringStartsWith('<nav class="ps-nav" aria-label="Attributes &amp; Features"><ul class="nav ps-nav__list nav-underline">', $html);
        $this->assertStringContainsString('<li class="nav-item"><a class="nav-link ps-nav__link active" href="/a" aria-current="page">Attributes</a></li>', $html);
        $this->assertStringContainsString('<a class="nav-link ps-nav__link" href="/f">Features</a>', $html);
        $this->assertStringContainsString('<a class="nav-link ps-nav__link disabled" role="link" aria-disabled="true">Groups</a>', $html);
        $this->assertStringNotContainsString('role="tab', $html);
    }

    public function testRendersTabsWithIdsMadeFromTheNavs(): void
    {
        $html = $this->render("<twig:ui:Nav id=\"order-tabs\" variant=\"tabs\" label=\"Order\" :items=\"[{label: 'Status', pane: 'status', active: true, attr: {'data-ps-action': 'show-status'}}, {label: 'Documents', pane: 'documents', disabled: true}]\"/>");

        $this->assertStringStartsWith('<div class="ps-nav ps-nav--tabs" id="order-tabs"><ul class="nav ps-nav__list nav-tabs" role="tablist" aria-label="Order">', $html);
        $this->assertStringContainsString('<li class="nav-item" role="presentation"><button type="button" class="nav-link ps-nav__link active" id="order-tabs-status-tab" data-bs-toggle="tab" data-bs-target="#order-tabs-status" role="tab" aria-controls="order-tabs-status" aria-selected="true" data-ps-action="show-status">Status</button></li>', $html);
        $this->assertStringContainsString('id="order-tabs-documents-tab" data-bs-toggle="tab" data-bs-target="#order-tabs-documents" role="tab" aria-controls="order-tabs-documents" aria-selected="false" disabled>Documents</button>', $html);
    }

    public function testPillsToggleAsPills(): void
    {
        $html = $this->render("<twig:ui:Nav id=\"n\" variant=\"pills\" vertical :items=\"[{label: 'A', pane: 'a', active: true}]\"/>");

        $this->assertStringContainsString('<div class="ps-nav ps-nav--vertical" id="n"><ul class="nav ps-nav__list nav-pills" role="tablist" aria-orientation="vertical">', $html);
        $this->assertStringContainsString('data-bs-toggle="pill"', $html);
    }

    public function testRendersTheVariantsAndModifiers(): void
    {
        $items = ":items=\"[{label: 'A', href: '/a'}]\"";

        $this->assertStringStartsWith('<nav class="ps-nav" aria-label="x"><ul class="nav ps-nav__list">', $this->render("<twig:ui:Nav label=\"x\" variant=\"plain\" $items/>"));
        $this->assertStringStartsWith('<nav class="ps-nav ps-nav--fill" aria-label="x"><ul class="nav ps-nav__list nav-pills nav-fill">', $this->render("<twig:ui:Nav label=\"x\" variant=\"pills\" fill $items/>"));
        $this->assertStringStartsWith('<nav class="ps-nav ps-nav--tabs ps-nav--justified" aria-label="x"><ul class="nav ps-nav__list nav-tabs nav-justified">', $this->render("<twig:ui:Nav label=\"x\" variant=\"tabs\" justified $items/>"));
        $this->assertStringStartsWith('<nav class="ps-nav ps-nav--sm ps-nav--scroll ps-scroll-fade ps-scroll-fade--x ps-page-head__pages" data-ps-action="scroll-fade" aria-label="x">', $this->render("<twig:ui:Nav label=\"x\" size=\"sm\" scroll class=\"ps-page-head__pages\" $items/>"));
    }

    public function testRendersAnIconAndACounterWithItsWords(): void
    {
        $html = $this->render("<twig:ui:Nav id=\"n\" :items=\"[{label: 'Shipping', pane: 'shipping', icon: 'local_shipping', badge: {label: '2', description: '2 required fields missing', variant: 'warning', counter: true, attr: {'data-ps-ref': 'missing', hidden: true}}}]\"/>");

        $this->assertMatchesRegularExpression('#aria-selected="false"><svg [^>]*class="ps-icon"[^>]*>.*?</svg>Shipping<span class="badge ps-badge ps-badge--warning ps-badge--counter" data-ps-ref="missing" hidden><span aria-hidden="true" data-ps-ref="nav-badge-label">2</span><span class="visually-hidden" data-ps-ref="nav-badge-description">2 required fields missing</span></span>\s*</button>#s', $html);
    }

    public function testABadgeWithoutWordsShowsItsLabel(): void
    {
        $this->assertStringContainsString('Orders<span class="badge ps-badge ps-badge--secondary ps-badge--pill">12</span>', $this->render("<twig:ui:Nav label=\"x\" :items=\"[{label: 'Orders', href: '/o', badge: {label: '12', variant: 'secondary', pill: true}}]\"/>"));
    }

    public function testEscapesItemAttributes(): void
    {
        $html = $this->render('{{ component("ui:Nav", {label: "x", items: [{label: "<b>A</b>", href: "/a", attr: {"data-ps-name": "\\"><script>"}}]}) }}');

        $this->assertStringNotContainsString('<script>', $html);
        $this->assertStringNotContainsString('<b>', $html);
    }

    public function testRendersAPaneNamedByItsTab(): void
    {
        $this->assertSame(
            '<div class="tab-pane active ps-x" id="order-tabs-status" role="tabpanel" aria-labelledby="order-tabs-status-tab" data-ps-ref="status"><p>History</p></div>',
            $this->render('<twig:ui:NavPane nav="order-tabs" name="status" active class="ps-x" data-ps-ref="status"><p>History</p></twig:ui:NavPane>')
        );
        $this->assertStringStartsWith('<div class="tab-pane" id="order-tabs-documents"', $this->render('<twig:ui:NavPane nav="order-tabs" name="documents">x</twig:ui:NavPane>'));
    }

    private function render(string $template): string
    {
        return trim($this->twig->createTemplate($template)->render());
    }
}
