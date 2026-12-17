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
 * The rendered markup must match ui/src/stories/components/CardSection.stories.js.
 */
class CardSectionComponentTest extends KernelTestCase
{
    private Environment $twig;

    protected function setUp(): void
    {
        self::bootKernel();
        $this->twig = static::getContainer()->get('twig');
    }

    public function testRendersItsHeaderThenItsContentNamedByItsTitle(): void
    {
        $html = $this->render('<twig:ui:CardSection id="country-general" title="General" description="How the country is named.">Fields</twig:ui:CardSection>');

        $this->assertSame(
            '<section class="ps-card-section" aria-labelledby="country-general_title" id="country-general"><header class="ps-card-section__header"><div class="ps-card-section__intro">'
            . '<h2 id="country-general_title" class="ps-card-section__title">General</h2><p class="ps-card-section__description">How the country is named.</p>'
            . '</div></header><div class="ps-card-section__content ps-stack">Fields</div></section>',
            $html
        );
    }

    public function testWithoutAnIdOrADescription(): void
    {
        $html = $this->render('<twig:ui:CardSection title="General" headingLevel="3">Fields</twig:ui:CardSection>');

        $this->assertStringStartsWith('<section class="ps-card-section"><header class="ps-card-section__header"><div class="ps-card-section__intro"><h3 class="ps-card-section__title">General</h3></div></header>', $html);
        $this->assertStringNotContainsString('aria-labelledby', $html);
        $this->assertStringNotContainsString('ps-card-section__description', $html);
    }

    public function testKeepsTheCallersClass(): void
    {
        $this->assertStringStartsWith('<section class="ps-card-section extra">', $this->render('<twig:ui:CardSection title="General" class="extra"/>'));
    }

    private function render(string $template): string
    {
        // Whitespace between tags doesn't count
        return trim(preg_replace('#>\s+<#', '><', $this->twig->createTemplate($template)->render()));
    }
}
