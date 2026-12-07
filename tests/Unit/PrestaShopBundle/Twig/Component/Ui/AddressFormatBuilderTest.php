<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace Tests\Unit\PrestaShopBundle\Twig\Component\Ui;

use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use PrestaShopBundle\Twig\Component\Ui\AddressFormatBuilder;
use Symfony\Component\OptionsResolver\Exception\InvalidOptionsException;
use Symfony\Component\OptionsResolver\Exception\MissingOptionsException;

class AddressFormatBuilderTest extends TestCase
{
    private const REQUIRED = ['id' => 'country_address_format', 'name' => 'country[address_format]', 'objects' => ['Address' => ['firstname']]];

    public function testDefaults(): void
    {
        $this->assertEquals(
            self::REQUIRED + ['value' => '', 'requiredFields' => [], 'defaultFormat' => '', 'sampleData' => [], 'requiredFieldsUrl' => null, 'errors' => [], 'mode' => 'visual'],
            (new AddressFormatBuilder())->preMount(self::REQUIRED)
        );
    }

    public function testKeepsExtraAttributes(): void
    {
        $this->assertSame('ps-extra', (new AddressFormatBuilder())->preMount(self::REQUIRED + ['class' => 'ps-extra'])['class']);
    }

    #[DataProvider('provideRequiredProps')]
    public function testRequiresItsProps(string $prop): void
    {
        $data = self::REQUIRED;
        unset($data[$prop]);

        $this->expectException(MissingOptionsException::class);

        (new AddressFormatBuilder())->preMount($data);
    }

    public static function provideRequiredProps(): iterable
    {
        yield 'id' => ['id'];
        yield 'name' => ['name'];
        yield 'objects' => ['objects'];
    }

    #[DataProvider('provideInvalidProps')]
    public function testRejectsInvalidProps(array $data): void
    {
        $this->expectException(InvalidOptionsException::class);

        (new AddressFormatBuilder())->preMount($data + self::REQUIRED);
    }

    public static function provideInvalidProps(): iterable
    {
        yield 'id with a space' => [['id' => 'country address']];
        yield 'blank name' => [['name' => ' ']];
        yield 'non string value' => [['value' => 3]];
        yield 'no picker object' => [['objects' => ['Order' => ['reference']]]];
        yield 'fields not a list' => [['objects' => ['Address' => ['a' => 'firstname']]]];
        yield 'blank field' => [['objects' => ['Address' => ['']]]];
        yield 'non string required field' => [['requiredFields' => [1]]];
        yield 'non string sample value' => [['sampleData' => ['Address' => ['postcode' => 75002]]]];
        yield 'sample values not by field' => [['sampleData' => ['Address' => 'Paris']]];
        yield 'non string url' => [['requiredFieldsUrl' => false]];
        yield 'errors not a list' => [['errors' => 'The address format is invalid.']];
        yield 'non string error' => [['errors' => [3]]];
        yield 'unknown mode' => [['mode' => 'preview']];
    }

    public function testListsThePickerObjectsInTheirOrder(): void
    {
        $builder = new AddressFormatBuilder();
        $builder->objects = ['Customer' => ['email'], 'Order' => ['reference'], 'Address' => ['city'], 'Country' => ['name']];

        $this->assertSame(['Address', 'Country', 'Customer'], $builder->pickerObjects());
    }

    public function testABareRequiredFieldIsTheAddresss(): void
    {
        $builder = new AddressFormatBuilder();
        $builder->requiredFields = ['firstname', 'Country:name'];

        $this->assertTrue($builder->isRequired('Address', 'firstname'));
        $this->assertFalse($builder->isRequired('Customer', 'firstname'));
        $this->assertTrue($builder->isRequired('Country', 'name'));
        $this->assertFalse($builder->isRequired('State', 'name'));
    }
}
