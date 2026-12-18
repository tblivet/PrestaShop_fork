<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace Tests\Unit\PrestaShopBundle\Form\Admin\Improve\International\Tax;

use PrestaShop\PrestaShop\Core\Form\FormChoiceProviderInterface;
use PrestaShopBundle\Form\Admin\Improve\International\Tax\TaxOptionsType;
use PrestaShopBundle\Form\Admin\Type\MultistoreConfigurationType;
use PrestaShopBundle\Form\Extension\MultistoreExtension;
use Symfony\Component\Form\Extension\Core\Type\FormType;
use Symfony\Component\Form\PreloadedExtension;
use Symfony\Component\Form\Test\TypeTestCase;
use Symfony\Contracts\Translation\TranslatorInterface;

class TaxOptionsTypeTest extends TypeTestCase
{
    protected function getExtensions(): array
    {
        $translator = $this->createMock(TranslatorInterface::class);
        $translator->method('trans')->willReturnArgument(0);
        $choices = $this->createMock(FormChoiceProviderInterface::class);
        $choices->method('getChoices')->willReturn([]);

        return [
            new PreloadedExtension([
                new TaxOptionsType($translator, [], true, $choices, $choices),
                new MultistoreConfigurationType(),
            ], [
                FormType::class => [new MultistoreExtension()],
            ]),
        ];
    }

    /**
     * Each field's multistore box must look at the key TaxOptionsConfiguration saves the field to: in a shop context,
     * it tells whether the shop has its own value
     */
    public function testEachFieldIsLinkedToTheConfigurationKeyItIsSavedTo(): void
    {
        $form = $this->factory->create(TaxOptionsType::class);
        $keys = [];
        foreach ($form->all() as $name => $field) {
            $keys[$name] = $field->getConfig()->getOption('multistore_configuration_key');
        }

        $this->assertSame([
            'enable_tax' => 'PS_TAX',
            'display_tax_in_cart' => 'PS_TAX_DISPLAY',
            'tax_address_type' => 'PS_TAX_ADDRESS_TYPE',
            'use_eco_tax' => 'PS_USE_ECOTAX',
            'eco_tax_rule_group' => 'PS_ECOTAX_TAX_RULES_GROUP_ID',
        ], $keys);
    }
}
