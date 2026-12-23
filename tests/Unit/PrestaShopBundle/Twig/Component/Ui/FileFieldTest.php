<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace Tests\Unit\PrestaShopBundle\Twig\Component\Ui;

use PHPUnit\Framework\TestCase;
use PrestaShopBundle\Twig\Component\Ui\FileField;
use Symfony\Component\OptionsResolver\Exception\InvalidOptionsException;

class FileFieldTest extends TestCase
{
    public function testDefaults(): void
    {
        $this->assertSame(['image' => null], (new FileField())->preMount([]));
    }

    public function testRejectsAnEmptyImage(): void
    {
        $this->expectException(InvalidOptionsException::class);

        (new FileField())->preMount(['image' => ' ']);
    }
}
