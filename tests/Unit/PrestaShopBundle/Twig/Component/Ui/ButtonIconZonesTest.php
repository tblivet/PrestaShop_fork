<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace Tests\Unit\PrestaShopBundle\Twig\Component\Ui;

use PHPUnit\Framework\TestCase;
use RecursiveDirectoryIterator;
use RecursiveIteratorIterator;

/**
 * A kit button's icon depends on where it sits: one that ends a task (a card's or a modal's footer, its action bar) shows
 * its label alone; one that starts something from an empty state carries its icon. In a row, the primary comes last. A
 * button whose props are spread ({{ ...props }}) is not read here.
 */
class ButtonIconZonesTest extends TestCase
{
    private const VIEWS = __DIR__ . '/../../../../../../src/PrestaShopBundle/Resources/views/Admin/';

    public function testAButtonInAFooterHasNoIcon(): void
    {
        $found = [];
        foreach ($this->kitTemplates() as $path => $twig) {
            preg_match_all('#<twig:block name="footer">(.*?)</twig:block>#s', $twig, $footers);
            foreach ($footers[1] as $footer) {
                foreach ($this->buttons($footer) as $button) {
                    if (preg_match('#\s:?icon=#', $button)) {
                        $found[] = $path . ': ' . $button;
                    }
                }
            }
        }

        $this->assertSame([], $found, 'A footer\'s button ends a task: no icon');
    }

    public function testAnEmptyStateActionIsASmallButtonWithItsIcon(): void
    {
        $found = [];
        $checked = 0;
        foreach ($this->kitTemplates() as $path => $twig) {
            preg_match_all('#<twig:ui:EmptyState\b.*?<twig:block name="actions">(.*?)</twig:block>#s', $twig, $actions);
            foreach ($actions[1] as $block) {
                foreach ($this->buttons($block) as $button) {
                    if (str_contains($button, '{{ ...')) {
                        continue;
                    }
                    ++$checked;
                    if (!preg_match('#\s:?icon=#', $button) || !str_contains($button, 'size="sm"')) {
                        $found[] = $path . ': ' . $button;
                    }
                }
            }
        }

        $this->assertGreaterThan(0, $checked);
        $this->assertSame([], $found, 'An empty state\'s action starts something: it carries its icon, and is small as the toolbars\' buttons');
    }

    public function testAPrimaryButtonComesLastInItsRow(): void
    {
        $found = [];
        foreach ($this->kitTemplates() as $path => $twig) {
            preg_match_all('#<twig:block name="(?:footer|actions)">(.*?)</twig:block>#s', $twig, $blocks);
            foreach ($blocks[1] as $block) {
                // Rows of an {% if %}: one shows at a time
                if (str_contains($block, '{%- else') || str_contains($block, '{% else')) {
                    continue;
                }
                $buttons = $this->buttons($block);
                foreach (array_slice($buttons, 0, -1) as $button) {
                    if (!str_contains($button, '{{ ...') && (!str_contains($button, 'variant=') || str_contains($button, 'variant="primary"'))) {
                        $found[] = $path . ': ' . $button;
                    }
                }
            }
        }

        $this->assertSame([], $found, 'The primary button comes last, after the secondary ones (Cancel, then Save)');
    }

    /**
     * @return iterable<string, string> the kit's templates (Component/Ui and the pages' Ui folders), by path
     */
    private function kitTemplates(): iterable
    {
        $files = new RecursiveIteratorIterator(new RecursiveDirectoryIterator(self::VIEWS, RecursiveDirectoryIterator::SKIP_DOTS));
        foreach ($files as $file) {
            $path = substr($file->getPathname(), strlen(self::VIEWS));
            if (str_ends_with($path, '.html.twig') && str_contains($path, 'Ui/')) {
                yield $path => (string) file_get_contents($file->getPathname());
            }
        }
    }

    /**
     * @return string[] the opening tags of the <twig:ui:Button> in some Twig
     */
    private function buttons(string $twig): array
    {
        preg_match_all('#<twig:ui:Button\b[^>]*>#', $twig, $buttons);

        return array_map(static fn (string $tag): string => (string) preg_replace('#\s+#', ' ', $tag), $buttons[0]);
    }
}
