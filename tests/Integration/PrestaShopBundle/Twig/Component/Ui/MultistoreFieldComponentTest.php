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
 * The rendered markup must match ui/src/stories/forms/MultistoreField.stories.js.
 */
class MultistoreFieldComponentTest extends KernelTestCase
{
    private Environment $twig;

    protected function setUp(): void
    {
        self::bootKernel();
        $this->twig = static::getContainer()->get('twig');
    }

    public function testAnInheritedValueKeepsItsFieldDisabled(): void
    {
        $html = $this->render('shop', false);

        $this->assertStringContainsString('aria-label="Use a different value for this shop: Shop name"', $html);
        $this->assertStringContainsString('aria-controls="f_name_multistore_control"', $html);
        $this->assertStringContainsString('aria-describedby="f_name_multistore_hint"', $html);
        $this->assertMatchesRegularExpression('#<label class="form-check-label ps-check__label" for="f_multistore_name">Use a different value for this shop</label>#', $html);
        $this->assertMatchesRegularExpression('#<fieldset class="ps-multistore-field__control" id="f_name_multistore_control" data-ps-ref="multistore-field-control" disabled><input id="f_name"></fieldset>#', $html);
        $this->assertStringContainsString('data-ps-state="inherited"', $html);
        $this->assertStringContainsString('<span data-ps-ref="multistore-field-hint" data-ps-data-state="inherited">This shop uses the value shared by its group or by all shops.</span>', $html);
        $this->assertStringContainsString('data-ps-data-state="own" hidden>', $html);
    }

    public function testAnOwnValueOpensItsFieldInAGroup(): void
    {
        $html = $this->render('group', true);

        $this->assertStringContainsString('aria-label="Use a different value for this group: Shop name"', $html);
        $this->assertStringContainsString('checked', $html);
        $this->assertStringContainsString('data-ps-ref="multistore-field-control">', $html);
        $this->assertStringContainsString('data-ps-state="own"', $html);
        $this->assertStringContainsString('<span data-ps-ref="multistore-field-hint" data-ps-data-state="own">This group has its own value.</span>', $html);
    }

    private function render(string $context, bool $checked): string
    {
        return $this->twig->createTemplate(sprintf(
            '<twig:ui:MultistoreField id="f_multistore_name" name="f[multistore_name]" fieldId="f_name" fieldLabel="Shop name" context="%s" :checked="%s"><input id="f_name"></twig:ui:MultistoreField>',
            $context,
            $checked ? 'true' : 'false'
        ))->render();
    }
}
