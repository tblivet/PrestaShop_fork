<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace Tests\Integration\PrestaShopBundle\Twig\Component\Ui;

use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;

/**
 * The rendered markup must match ui/src/stories/forms/CheckGroup.stories.js
 */
class CheckGroupComponentTest extends KernelTestCase
{
    public function testItsChecksAreUnderItsLegend(): void
    {
        $html = $this->render('');

        $this->assertMatchesRegularExpression('#^<fieldset class="ps-check-group" id="content">\s*<legend class="form-label ps-check-group__legend">Content to import</legend>\s*<div class="form-check ps-check">#', $html);
        $this->assertStringEndsWith('</fieldset>', $html);
    }

    public function testARequiredGroupSaysSoAndTakesItsDescription(): void
    {
        $html = $this->render('required aria-describedby="content_error"');

        $this->assertStringContainsString('<fieldset class="ps-check-group" id="content" aria-describedby="content_error">', $html);
        $this->assertStringContainsString('Content to import <span class="form-text ps-check-group__required">Required</span></legend>', $html);
    }

    private function render(string $attributes): string
    {
        self::bootKernel();

        return trim(static::getContainer()->get('twig')->createTemplate(
            '<twig:ui:CheckGroup id="content" legend="Content to import" ' . $attributes . '><twig:ui:Check id="content_0" label="Taxes" name="content[]" value="taxes"/></twig:ui:CheckGroup>'
        )->render());
    }
}
