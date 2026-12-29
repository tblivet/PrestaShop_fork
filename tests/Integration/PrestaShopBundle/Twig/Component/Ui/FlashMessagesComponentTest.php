<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace Tests\Integration\PrestaShopBundle\Twig\Component\Ui;

use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Session\Session;
use Symfony\Component\HttpFoundation\Session\Storage\MockArraySessionStorage;
use Twig\Environment;

/**
 * The rendered markup must match ui/src/stories/components/FlashMessages.stories.js.
 */
class FlashMessagesComponentTest extends KernelTestCase
{
    private Environment $twig;

    private Session $session;

    protected function setUp(): void
    {
        self::bootKernel();
        $this->twig = static::getContainer()->get('twig');
        $this->session = new Session(new MockArraySessionStorage());
        $request = new Request();
        $request->setSession($this->session);
        static::getContainer()->get('request_stack')->push($request);
    }

    public function testRendersNothingWithoutMessages(): void
    {
        $this->assertSame('', trim($this->render('<twig:ui:FlashMessages/>')));
    }

    public function testRendersOneAlertPerTypeInDisplayOrder(): void
    {
        $this->session->getFlashBag()->add('info', 'Check your inbox.');
        $this->session->getFlashBag()->add('error', 'First error');
        $this->session->getFlashBag()->add('error', 'Second error');

        $html = $this->render('<twig:ui:FlashMessages/>');

        $this->assertStringContainsString('class="ps-flash-messages" data-ps-ref="flash-messages"', $html);
        $this->assertSame(2, substr_count($html, 'data-ps-ref="flash-alert"'));
        $this->assertLessThan(strpos($html, 'alert-info'), strpos($html, 'alert-danger'));
        $this->assertStringContainsString('<div class="ps-flash-messages__message">First error</div>', $html);
        $this->assertStringContainsString('<div class="ps-flash-messages__message">Second error</div>', $html);
        $this->assertStringContainsString('data-bs-dismiss="alert"', $html);
    }

    public function testFoldsTheMessagesOfALongList(): void
    {
        foreach (range(1, 8) as $number) {
            $this->session->getFlashBag()->add('error', 'Error ' . $number . '.');
        }

        $html = $this->render('<twig:ui:FlashMessages/>');
        [$shown, $rest] = explode('<div class="collapse" id="flash-messages-rest-error" data-ps-ref="flash-rest">', $html);

        $this->assertStringContainsString('Error 3.', $shown);
        $this->assertStringNotContainsString('Error 4.', $shown);
        $this->assertStringContainsString('Error 4.', $rest);
        [, $toggle] = explode('Error 8.', $rest);
        $this->assertStringContainsString('Show 5 more', $toggle);
        $this->assertStringContainsString('data-bs-target="#flash-messages-rest-error"', $toggle);
        $this->assertStringContainsString('aria-expanded="false"', $toggle);
    }

    public function testShowsAllTheMessagesOfAShortList(): void
    {
        foreach (range(1, 5) as $number) {
            $this->session->getFlashBag()->add('error', 'Error ' . $number . '.');
        }

        $html = $this->render('<twig:ui:FlashMessages/>');

        $this->assertStringContainsString('Error 5.', $html);
        $this->assertStringNotContainsString('data-bs-toggle="collapse"', $html);
    }

    public function testEachMessageShowsOnce(): void
    {
        $this->session->getFlashBag()->add('success', 'Saved');

        $this->render('<twig:ui:FlashMessages/>');

        $this->assertSame('', trim($this->render('<twig:ui:FlashMessages/>')));
    }

    public function testOnlyPrintsTheGivenTypesAndLeavesTheOthers(): void
    {
        $this->session->getFlashBag()->add('success', 'Saved');
        $this->session->getFlashBag()->add('warning', 'Careful');

        $html = $this->render('<twig:ui:FlashMessages :types="[\'warning\']" :dismissible="false"/>');

        $this->assertStringContainsString('Careful', $html);
        $this->assertStringNotContainsString('Saved', $html);
        $this->assertStringNotContainsString('btn-close', $html);
        $this->assertSame(['Saved'], $this->session->getFlashBag()->peek('success'));
    }

    private function render(string $template): string
    {
        return $this->twig->createTemplate($template)->render([]);
    }
}
