<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

namespace PrestaShopBundle\Form\Admin\Improve\International\Language;

use PrestaShop\PrestaShop\Core\ConstraintValidator\Constraints\TypedRegex;
use PrestaShopBundle\Form\Admin\Type\ShopChoiceTreeType;
use PrestaShopBundle\Form\Admin\Type\SwitchType;
use PrestaShopBundle\Form\Admin\Type\TextPreviewType;
use PrestaShopBundle\Form\Admin\Type\TranslatorAwareType;
use Symfony\Component\Form\Extension\Core\Type\FileType;
use Symfony\Component\Form\Extension\Core\Type\TextType;
use Symfony\Component\Form\FormBuilderInterface;
use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\Component\Validator\Constraints\Image;
use Symfony\Component\Validator\Constraints\NotBlank;
use Symfony\Component\Validator\Constraints\Regex;
use Symfony\Contracts\Translation\TranslatorInterface;

/**
 * Builds language's add/edit form
 */
class LanguageType extends TranslatorAwareType
{
    private const MAX_NAME_LENGTH = 32;

    /**
     * @var bool
     */
    private $isMultistoreFeatureActive;

    /**
     * LanguageType constructor.
     *
     * @param TranslatorInterface $translator
     * @param array $locales
     * @param bool $isMultistoreFeatureActive
     */
    public function __construct(TranslatorInterface $translator, array $locales, bool $isMultistoreFeatureActive)
    {
        parent::__construct($translator, $locales);
        $this->isMultistoreFeatureActive = $isMultistoreFeatureActive;
    }

    /**
     * {@inheritdoc}
     */
    public function buildForm(FormBuilderInterface $builder, array $options)
    {
        $builder
            ->add('name', TextType::class, [
                'label' => $this->trans('Name', 'Admin.Global'),
                'attr' => [
                    'maxLength' => self::MAX_NAME_LENGTH,
                ],
                'constraints' => [
                    new NotBlank([
                        'message' => $this->trans('This field cannot be empty.', 'Admin.Notifications.Error'),
                    ]),
                    new TypedRegex([
                        'type' => 'generic_name',
                        'message' => $this->trans('Remove these characters: < > { }', 'Admin.Notifications.Error'),
                    ]),
                ],
            ])
            ->add('iso_code', TextType::class, [
                'attr' => [
                    'maxLength' => 2,
                ],
                'label' => $this->trans('ISO code', 'Admin.International.Feature'),
                'help' => $this->trans('Two-letter ISO code, such as EN or FR.', 'Admin.International.Help'),
                'constraints' => [
                    new NotBlank([
                        'message' => $this->trans('This field cannot be empty.', 'Admin.Notifications.Error'),
                    ]),
                    new TypedRegex([
                        'type' => 'language_iso_code',
                        'message' => $this->trans('Enter a two-letter code, such as EN.', 'Admin.Notifications.Error'),
                    ]),
                ],
            ])
            ->add('tag_ietf', TextType::class, [
                'attr' => [
                    'maxLength' => 5,
                ],
                'label' => $this->trans('Language code', 'Admin.International.Feature'),
                'help' => $this->trans('For example, en-us or pt-br.', 'Admin.International.Help'),
                'constraints' => [
                    new NotBlank([
                        'message' => $this->trans('This field cannot be empty.', 'Admin.Notifications.Error'),
                    ]),
                    new TypedRegex([
                        'type' => 'language_code',
                        'message' => $this->trans('Enter a language code, such as en-us.', 'Admin.Notifications.Error'),
                    ]),
                ],
            ])
            ->add('locale', TextPreviewType::class, [
                'label' => $this->trans('Locale', 'Admin.International.Feature'),
                'help' => $this->trans('Set from the language. You cannot change it.', 'Admin.International.Help'),
                'required' => false,
            ])
            ->add('short_date_format', TextType::class, [
                'label' => $this->trans('Date format', 'Admin.International.Feature'),
                'help' => $this->trans('PHP date format, such as Y-m-d for 2026-12-31.', 'Admin.International.Help'),
                'constraints' => [
                    new NotBlank([
                        'message' => $this->trans('This field cannot be empty.', 'Admin.Notifications.Error'),
                    ]),
                    new Regex([
                        // We can't really check if this is valid or not,
                        // because this is a string and you can write whatever you want in it.
                        // That's why only < et > are forbidden (HTML).
                        'pattern' => '/^[^<>]+$/',
                        'message' => $this->trans('Remove these characters: < >', 'Admin.Notifications.Error'),
                    ]),
                ],
            ])
            ->add('full_date_format', TextType::class, [
                'label' => $this->trans('Date format (full)', 'Admin.International.Feature'),
                'help' => $this->trans('PHP date format, such as Y-m-d H:i:s for 2026-12-31 14:30:00.', 'Admin.International.Help'),
                'constraints' => [
                    new NotBlank([
                        'message' => $this->trans('This field cannot be empty.', 'Admin.Notifications.Error'),
                    ]),
                    new Regex([
                        'pattern' => '/^[^<>]+$/',
                        'message' => $this->trans('Remove these characters: < >', 'Admin.Notifications.Error'),
                    ]),
                ],
            ])
            ->add('flag_image', FileType::class, [
                'label' => $this->trans('Flag', 'Admin.International.Feature'),
                'help' => $this->getImageHelp($this->trans('Shown next to the language.', 'Admin.International.Help'), $options['is_for_editing']),
            ] + $this->getImageOptions($options['is_for_editing']))
            ->add('no_picture_image', FileType::class, [
                'label' => $this->trans('"No-picture" image', 'Admin.International.Feature'),
                'help' => $this->getImageHelp($this->trans('Shown when a product, a category or a brand has no image.', 'Admin.International.Help'), $options['is_for_editing']),
            ] + $this->getImageOptions($options['is_for_editing']))
            ->add('is_rtl', SwitchType::class, [
                'label' => $this->trans('Right-to-left language', 'Admin.International.Feature'),
                'help' => $this->trans('Your theme must support right-to-left languages.', 'Admin.International.Help'),
                'required' => false,
            ])
            ->add('is_active', SwitchType::class, [
                'label' => $this->trans('Enabled', 'Admin.Global'),
                'help' => $this->trans('Customers can choose this language in your shop.', 'Admin.International.Help'),
                'required' => false,
            ])
        ;

        if ($this->isMultistoreFeatureActive) {
            $builder->add('shop_association', ShopChoiceTreeType::class, [
                'label' => $this->trans('Shop association', 'Admin.Global'),
                'constraints' => [
                    new NotBlank([
                        'message' => $this->trans('This field cannot be empty.', 'Admin.Notifications.Error'),
                    ]),
                ],
            ]);
        }
    }

    /**
     * {@inheritdoc}
     */
    public function configureOptions(OptionsResolver $resolver)
    {
        $resolver
            ->setDefaults([
                // if form is used for editing
                // then some fields are optional
                'is_for_editing' => false,
            ])
            ->setAllowedTypes('is_for_editing', 'bool')
        ;
    }

    private function getImageHelp(string $usage, bool $isForEditing): string
    {
        $formats = $this->trans('GIF, JPG, PNG or WebP.', 'Admin.International.Help');

        return $usage . ' ' . $formats . ($isForEditing ? ' ' . $this->trans('Leave empty to keep the current image.', 'Admin.International.Help') : '');
    }

    /** A new language needs its two images: the server cannot create it without them */
    private function getImageOptions(bool $isForEditing): array
    {
        $constraints = [
            new Image([
                'mimeTypesMessage' => $this->trans('Choose a GIF, JPG, PNG or WebP image.', 'Admin.Notifications.Error'),
            ]),
        ];
        if (!$isForEditing) {
            $constraints[] = new NotBlank([
                'message' => $this->trans('Choose an image.', 'Admin.Notifications.Error'),
            ]);
        }

        return [
            'attr' => ['accept' => 'image/gif,image/jpeg,image/png,image/webp'],
            'required' => !$isForEditing,
            'constraints' => $constraints,
        ];
    }
}
