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
 * The rendered markup must match ui/src/stories/components/HelpPanel.stories.js.
 */
class HelpPanelComponentTest extends KernelTestCase
{
    private Environment $twig;

    protected function setUp(): void
    {
        self::bootKernel();
        $this->twig = static::getContainer()->get('twig');
    }

    public function testRendersAnOffcanvasOverThePageWithTheDocumentationToLoad(): void
    {
        $html = $this->render('<twig:ui:HelpPanel url="https://docs.example/a?b=1&c=2"/>');

        $this->assertStringContainsString('<div class="offcanvas offcanvas-end ps-help-panel" id="ps-help-panel" tabindex="-1" aria-labelledby="ps-help-panel-title" data-ps-ref="help-panel" data-ps-data-url="https://docs.example/a?b=1&amp;c=2">', $html);
        $this->assertStringContainsString('<h2 class="offcanvas-title ps-help-panel__title" id="ps-help-panel-title">Help</h2>', $html);
        $this->assertMatchesRegularExpression('#<a href="https://docs.example/a\?b=1&amp;c=2" class="icon-link icon-link-hover ps-help-panel__new-tab" target="_blank" rel="noopener noreferrer">Open in a new tab<svg [^>]*>.*?</svg></a>#s', $html);
        $this->assertStringContainsString('<button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="Close"></button>', $html);
        $this->assertStringContainsString('<iframe class="ps-help-panel__frame" title="Documentation" data-ps-target="help-panel-frame"></iframe>', $html);
    }

    public function testTakesAnotherIdAndAttributes(): void
    {
        $html = $this->render('<twig:ui:HelpPanel url="https://docs.example" id="module-help" data-ps-x="1"/>');

        $this->assertStringContainsString('id="module-help" tabindex="-1" aria-labelledby="module-help-title"', $html);
        $this->assertStringContainsString('id="module-help-title"', $html);
        $this->assertStringContainsString('data-ps-x="1"', $html);
    }

    private function render(string $call): string
    {
        return $this->twig->createTemplate($call)->render();
    }
}
