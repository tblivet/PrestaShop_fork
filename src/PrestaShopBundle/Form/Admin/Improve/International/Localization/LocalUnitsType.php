<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

namespace PrestaShopBundle\Form\Admin\Improve\International\Localization;

use PrestaShopBundle\Form\Admin\Type\TranslatorAwareType;
use Symfony\Component\Form\Extension\Core\Type\TextType;
use Symfony\Component\Form\FormBuilderInterface;
use Symfony\Component\Validator\Constraints\NotBlank;

/**
 * Class LocalUnitsType is responsible for building 'Improve > International > Localization' page
 * 'Local units' form.
 */
class LocalUnitsType extends TranslatorAwareType
{
    /**
     * {@inheritdoc}
     */
    public function buildForm(FormBuilderInterface $builder, array $options)
    {
        $builder
            ->add('weight_unit', TextType::class, [
                'label' => $this->trans(
                    'Weight unit',
                    'Admin.International.Feature'
                ),
                'help' => $this->trans(
                    'For example, kg or lb.',
                    'Admin.International.Help'
                ),
                'constraints' => [
                    new NotBlank([
                        'message' => $this->trans('This field cannot be empty.', 'Admin.Notifications.Error'),
                    ]),
                ],
            ])
            ->add('distance_unit', TextType::class, [
                'label' => $this->trans(
                    'Distance unit',
                    'Admin.International.Feature'
                ),
                'help' => $this->trans(
                    'For example, km or mi.',
                    'Admin.International.Help'
                ),
                'constraints' => [
                    new NotBlank([
                        'message' => $this->trans('This field cannot be empty.', 'Admin.Notifications.Error'),
                    ]),
                ],
            ])
            ->add('volume_unit', TextType::class, [
                'label' => $this->trans(
                    'Volume unit',
                    'Admin.International.Feature'
                ),
                'help' => $this->trans(
                    'For example, L or gal.',
                    'Admin.International.Help'
                ),
                'constraints' => [
                    new NotBlank([
                        'message' => $this->trans('This field cannot be empty.', 'Admin.Notifications.Error'),
                    ]),
                ],
            ])
            ->add('dimension_unit', TextType::class, [
                'label' => $this->trans(
                    'Dimension unit',
                    'Admin.International.Feature'
                ),
                'help' => $this->trans(
                    'For example, cm or in.',
                    'Admin.International.Help'
                ),
                'constraints' => [
                    new NotBlank([
                        'message' => $this->trans('This field cannot be empty.', 'Admin.Notifications.Error'),
                    ]),
                ],
            ]);
    }
}
