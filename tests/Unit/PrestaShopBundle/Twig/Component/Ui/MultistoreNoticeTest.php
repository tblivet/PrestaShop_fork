<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace Tests\Unit\PrestaShopBundle\Twig\Component\Ui;

use PHPUnit\Framework\TestCase;
use PrestaShopBundle\Twig\Component\Ui\MultistoreNotice;
use Symfony\Component\OptionsResolver\Exception\InvalidOptionsException;
use Symfony\Component\OptionsResolver\Exception\MissingOptionsException;

class MultistoreNoticeTest extends TestCase
{
    public function testTakesAPreset(): void
    {
        $this->assertSame(['preset' => 'single-shop-only'], (new MultistoreNotice())->preMount(['preset' => 'single-shop-only']));
    }

    public function testRequiresAPreset(): void
    {
        $this->expectException(MissingOptionsException::class);

        (new MultistoreNotice())->preMount([]);
    }

    public function testRejectsAnUnknownPreset(): void
    {
        $this->expectException(InvalidOptionsException::class);

        (new MultistoreNotice())->preMount(['preset' => 'shared']);
    }
}
