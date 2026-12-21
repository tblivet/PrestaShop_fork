<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace Tests\Integration\PrestaShopBundle\Twig\Component\Ui;

use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;
use Twig\Environment;

class JumpLinkComponentTest extends KernelTestCase
{
    private Environment $twig;

    protected function setUp(): void
    {
        parent::setUp();
        self::bootKernel();
        $this->twig = static::getContainer()->get('twig');
    }

    public function testTheListThenALinkDownToTheBlockNamedAsIt(): void
    {
        $html = $this->twig->createTemplate('<twig:ui:JumpLink target="tax-options_title" label="Tax options"><section>List</section></twig:ui:JumpLink>')->render();

        $this->assertMatchesRegularExpression('#^<div class="ps-jump-link"><section>List</section><div class="ps-jump-link__bar"><a class="btn btn-primary btn-sm ps-button ps-jump-link__button" href="\#tax-options_title"[^>]*><svg[^>]*>.*</svg><span class="ps-button__label">Tax options</span></a></div></div>$#s', preg_replace('/>\s+</', '><', trim($html)));
    }
}
