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
 * The rendered markup must match ui/src/stories/components/Card.stories.js.
 */
class CardComponentTest extends KernelTestCase
{
    private Environment $twig;

    protected function setUp(): void
    {
        self::bootKernel();
        $this->twig = static::getContainer()->get('twig');
    }

    public function testTheActionBarSticksToTheBottom(): void
    {
        $html = $this->render('<twig:ui:Card id="options" title="Options">Rows<twig:block name="footer"><twig:ui:Button type="submit">Save</twig:ui:Button></twig:block></twig:ui:Card>');

        $this->assertStringContainsString('<footer class="card-footer ps-card__footer" data-ps-ref="card-action-bar" data-ps-action="sticky-state" data-ps-data-sticky="bottom">', $html);
    }

    public function testNoActionBarWithoutAFooter(): void
    {
        $this->assertStringNotContainsString('ps-card__footer', $this->render('<twig:ui:Card title="Customer">Jane Doe</twig:ui:Card>'));
    }

    public function testTheTitleBlockReplacesTheText(): void
    {
        $html = $this->render('<twig:ui:Card title="Translations"><twig:block name="title"><span tabindex="-1">{{ title }}</span></twig:block>Rows</twig:ui:Card>');

        $this->assertStringContainsString('<h2 class="ps-card__title"><span tabindex="-1">Translations</span></h2>', $html);
    }

    private function render(string $template): string
    {
        return preg_replace('/>\s+</', '><', trim($this->twig->createTemplate($template)->render()));
    }
}
