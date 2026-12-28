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
 * The rendered markup must match ui/src/stories/components/MultistoreHeader.stories.js
 */
class MultistoreHeaderComponentTest extends KernelTestCase
{
    private const GROUPS = "[{name: 'Default', url: '?g-1', shops: [{name: 'Paris', url: '?s-1', current: true, viewUrl: '/paris'}, {name: 'Lyon', url: '?s-2', active: false, viewUrl: null}]}]";

    private Environment $twig;

    protected function setUp(): void
    {
        self::bootKernel();
        $this->twig = static::getContainer()->get('twig');
    }

    public function testAPageLockKeepsChangeWhichItsSentenceDescribes(): void
    {
        $html = $this->render('context="shop" name="Paris" lock="page"');

        $this->assertStringContainsString('<p class="ps-multistore-header__lock" id="ps-multistore-header-scope">', $html);
        $this->assertStringContainsString('Changes apply to all shops.', $html);
        $this->assertStringContainsString('aria-describedby="ps-multistore-header-scope"', $html);
        $this->assertStringContainsString('id="ps-multistore-switcher"', $html);
    }

    public function testAnAccessLockHasNoChangeNorSwitcher(): void
    {
        $html = $this->render('context="group" name="Default" lock="access"');

        $this->assertStringContainsString('You can only work in this group.', $html);
        $this->assertStringNotContainsString('id="ps-multistore-switcher"', $html);
        $this->assertStringNotContainsString('aria-label="Change shop context"', $html);
    }

    public function testAPageSharedButForMarkedSettingsSaysSo(): void
    {
        $this->assertStringContainsString('Changes apply to all shops, except settings marked for this shop.', $this->render('context="shop" name="Paris" sharedExceptMarked'));
        $this->assertStringContainsString('Changes apply to all shops, except settings marked for this group.', $this->render('context="group" name="Default" sharedExceptMarked'));
        $this->assertStringContainsString('Changes apply to all shops.', $this->render('context="all" sharedExceptMarked'));
    }

    public function testAPageThatForcesAllShopsHasNoChangeAndSaysWhatTheOtherPagesStayOn(): void
    {
        $html = $this->render('context="all" lock="all_shops" keptContext="Paris &amp; co"');

        $this->assertStringContainsString('This page always applies to all shops. The other pages stay on Paris &amp;amp; co.', $html);
        $this->assertStringNotContainsString('id="ps-multistore-switcher"', $html);
        $this->assertStringNotContainsString('aria-label="Change shop context"', $html);
        $this->assertStringNotContainsString('The other pages', $this->render('context="all" lock="all_shops"'));
    }

    public function testTheSwitcherCountsItsGroupsAndShopsAndAnInactiveShopHasNoView(): void
    {
        $html = $this->render('context="shop" name="Paris" allShopsUrl="?all"');

        $this->assertStringContainsString('3 shops and groups', $html, 'the group and its two shops, the current one too; not All shops');
        $this->assertStringContainsString('aria-label="View Paris (opens in a new tab)"', $html);
        $this->assertStringNotContainsString('aria-label="View Lyon', $html);
        $this->assertMatchesRegularExpression('#Lyon</a><span class="badge[^"]*">Inactive</span>#', $html);
    }

    public function testTheLayoutsBandSticksToTheTop(): void
    {
        $html = $this->render('context="shop" name="Paris" sticky');

        $this->assertMatchesRegularExpression('#<section class="ps-multistore-header ps-multistore-header--shop ps-multistore-header--sticky"[^>]* data-ps-ref="multistore-header" data-ps-action="sticky-state" data-ps-data-sticky="top">#', $html);
    }

    public function testABandIsNotStickyByDefault(): void
    {
        $html = $this->render('context="shop" name="Paris"');

        $this->assertStringNotContainsString('ps-multistore-header--sticky', $html);
        $this->assertStringNotContainsString('sticky-state', $html);
    }

    private function render(string $attributes): string
    {
        return $this->twig->createTemplate('<twig:ui:MultistoreHeader ' . $attributes . ' :groups="' . self::GROUPS . '"/>')->render();
    }
}
