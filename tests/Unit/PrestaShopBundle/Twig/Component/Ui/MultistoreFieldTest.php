<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace Tests\Unit\PrestaShopBundle\Twig\Component\Ui;

use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use PrestaShopBundle\Twig\Component\Ui\MultistoreField;
use Symfony\Component\OptionsResolver\Exception\InvalidOptionsException;
use Symfony\Component\OptionsResolver\Exception\MissingOptionsException;

class MultistoreFieldTest extends TestCase
{
    private const PROPS = ['id' => 'f_multistore_x', 'name' => 'f[multistore_x]', 'fieldId' => 'f_x', 'fieldLabel' => 'X', 'context' => 'shop'];

    public function testDefaults(): void
    {
        $this->assertEquals(self::PROPS + ['checked' => false, 'sharedValue' => null], (new MultistoreField())->preMount(self::PROPS));
    }

    public function testRequiresTheBoxAndItsField(): void
    {
        $this->expectException(MissingOptionsException::class);

        (new MultistoreField())->preMount(['context' => 'shop']);
    }

    #[DataProvider('provideInvalidProps')]
    public function testRejectsInvalidProps(array $props): void
    {
        $this->expectException(InvalidOptionsException::class);

        (new MultistoreField())->preMount($props + self::PROPS);
    }

    public static function provideInvalidProps(): iterable
    {
        yield 'all shops is not a context it shows in' => [['context' => 'all']];
        yield 'an empty field label' => [['fieldLabel' => ' ']];
        yield 'an empty id' => [['id' => '']];
        yield 'a checked string' => [['checked' => '1']];
        yield 'a shared value that is not a string' => [['sharedValue' => 1]];
    }

    public function testDerivesItsIdsAndItsStateFromTheField(): void
    {
        $field = new MultistoreField();
        $field->fieldId = 'f_x';

        $this->assertSame('f_x_multistore_control', $field->getControlId());
        $this->assertSame('f_x_multistore_hint', $field->getHintId());
        $this->assertSame('inherited', $field->getInitialState());
        $field->checked = true;
        $this->assertSame('own', $field->getInitialState());
    }
}
