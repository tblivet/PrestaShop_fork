<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace Tests\Unit\PrestaShopBundle\Twig\Component\Ui;

use PHPUnit\Framework\TestCase;
use PrestaShopBundle\Twig\Component\Ui\FormRow;
use Symfony\Component\OptionsResolver\Exception\InvalidOptionsException;
use Symfony\Component\OptionsResolver\Exception\MissingOptionsException;

class FormRowTest extends TestCase
{
    public function testDefaults(): void
    {
        $this->assertSame(['label' => null, 'inputId' => null, 'required' => false, 'switch' => false], (new FormRow())->preMount([]));
    }

    public function testAnEmptyLabelIsNoLabel(): void
    {
        $this->assertNull((new FormRow())->preMount(['label' => ' '])['label']);
    }

    public function testALabelNeedsTheFieldItIsFor(): void
    {
        $this->expectException(MissingOptionsException::class);

        (new FormRow())->preMount(['label' => 'Shop name']);
    }

    public function testRejectsARequiredThatIsNotABoolean(): void
    {
        $this->expectException(InvalidOptionsException::class);

        (new FormRow())->preMount(['label' => 'Shop name', 'inputId' => 'shop_name', 'required' => 'yes']);
    }

    public function testRejectsASwitchThatIsNotABoolean(): void
    {
        $this->expectException(InvalidOptionsException::class);

        (new FormRow())->preMount(['switch' => 'yes']);
    }
}
