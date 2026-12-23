<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

namespace PrestaShopBundle\Form\Admin\Improve\International\Currencies;

use PrestaShop\PrestaShop\Core\ConstraintValidator\Constraints\DefaultLanguage;
use PrestaShop\PrestaShop\Core\ConstraintValidator\Constraints\TypedRegex;
use PrestaShop\PrestaShop\Core\Localization\Currency\PatternTransformer;
use PrestaShopBundle\Form\Admin\Type\ShopChoiceTreeType;
use PrestaShopBundle\Form\Admin\Type\SwitchType;
use PrestaShopBundle\Form\Admin\Type\TranslatableType;
use PrestaShopBundle\Form\Admin\Type\TranslatorAwareType;
use Symfony\Component\Form\Extension\Core\Type\CheckboxType;
use Symfony\Component\Form\Extension\Core\Type\ChoiceType;
use Symfony\Component\Form\Extension\Core\Type\HiddenType;
use Symfony\Component\Form\Extension\Core\Type\IntegerType;
use Symfony\Component\Form\Extension\Core\Type\NumberType;
use Symfony\Component\Form\Extension\Core\Type\TextType;
use Symfony\Component\Form\FormBuilderInterface;
use Symfony\Component\Form\FormEvent;
use Symfony\Component\Form\FormEvents;
use Symfony\Component\Validator\Constraints\Callback;
use Symfony\Component\Validator\Constraints\GreaterThan;
use Symfony\Component\Validator\Constraints\GreaterThanOrEqual;
use Symfony\Component\Validator\Constraints\Length;
use Symfony\Component\Validator\Constraints\LessThanOrEqual;
use Symfony\Component\Validator\Constraints\NotBlank;
use Symfony\Component\Validator\Constraints\Type;
use Symfony\Component\Validator\Context\ExecutionContextInterface;
use Symfony\Contracts\Translation\TranslatorInterface;

/**
 * Class CurrencyType
 */
class CurrencyType extends TranslatorAwareType
{
    /**
     * @var array
     */
    private $allCurrencies;

    /**
     * @var bool
     */
    private $isShopFeatureEnabled;

    /**
     * @param TranslatorInterface $translator
     * @param array $locales
     * @param array $allCurrencies
     * @param bool $isShopFeatureEnabled
     */
    public function __construct(
        TranslatorInterface $translator,
        array $locales,
        array $allCurrencies,
        $isShopFeatureEnabled
    ) {
        parent::__construct($translator, $locales);
        $this->allCurrencies = $allCurrencies;
        $this->isShopFeatureEnabled = $isShopFeatureEnabled;
    }

    /**
     * {@inheritdoc}
     */
    public function buildForm(FormBuilderInterface $builder, array $options)
    {
        $newCurrency = !isset($options['data']['id']);
        $unofficialCurrency = isset($options['data']['unofficial']) ? (bool) $options['data']['unofficial'] : false;
        if ($newCurrency) {
            $builder
                ->add('selected_iso_code', ChoiceType::class, [
                    'label' => $this->trans('Currency', 'Admin.Global'),
                    'help' => $this->trans('Its name, symbol and exchange rate are filled in for you.', 'Admin.International.Help'),
                    'choices' => $this->allCurrencies,
                    'choice_translation_domain' => false,
                    'required' => false,
                    'placeholder' => $this->trans('Choose a currency', 'Admin.International.Feature'),
                    'autocomplete' => true,
                    'autocomplete_minimum_choices' => 1,
                    'constraints' => [
                        new Callback($this->checkCurrencyIsChosen(...)),
                    ],
                ])
                ->add('unofficial', CheckboxType::class, [
                    'required' => false,
                    'label' => $this->trans('My currency is not in the list', 'Admin.International.Feature'),
                    'attr' => [
                        'material_design' => true,
                    ],
                ])
                // The currency chosen is the one created, whatever the script that fills the form did
                ->addEventListener(FormEvents::PRE_SUBMIT, function (FormEvent $event): void {
                    $data = $event->getData();
                    if (empty($data['unofficial']) && !empty($data['selected_iso_code'])) {
                        $data['iso_code'] = $data['selected_iso_code'];
                        $event->setData($data);
                    }
                })
            ;
        } else {
            $builder
                ->add('unofficial', HiddenType::class, [
                    'required' => false,
                ])
            ;
        }
        $isoCodeAttrs = [];
        if (!$newCurrency && !$unofficialCurrency) {
            $isoCodeAttrs['readonly'] = 1;
        }

        $builder
            ->add('names', TranslatableType::class, [
                'label' => $this->trans('Currency name', 'Admin.International.Feature'),
                'type' => TextType::class,
                'constraints' => [
                    new DefaultLanguage(),
                ],
                'options' => [
                    'constraints' => [
                        new Length([
                            'max' => 255,
                            'maxMessage' => $this->trans(
                                'This field cannot be longer than %limit% characters',
                                'Admin.Notifications.Error',
                                ['%limit%' => 255]
                            ),
                        ]),
                    ],
                ],
            ])
            ->add('symbols', TranslatableType::class, [
                'label' => $this->trans(
                    'Symbol',
                    'Admin.International.Feature'
                ),
                'help' => $this->trans('Leave empty to use the default symbol.', 'Admin.International.Help'),
                'type' => TextType::class,
                'required' => false,
                'options' => [
                    'constraints' => [
                        new Length([
                            'max' => 255,
                            'maxMessage' => $this->trans(
                                'This field cannot be longer than %limit% characters',
                                'Admin.Notifications.Error',
                                ['%limit%' => 255]
                            ),
                        ]),
                    ],
                ],
            ])
            ->add('iso_code', TextType::class, [
                'attr' => $isoCodeAttrs,
                'label' => $this->trans(
                    'ISO code',
                    'Admin.International.Feature'
                ),
                'help' => $newCurrency || $unofficialCurrency
                    ? $this->trans('2 or 3 letters. The code of an official currency is refused.', 'Admin.International.Help')
                    : $this->trans('The code of an official currency cannot be changed.', 'Admin.International.Help'),
                'constraints' => [
                    new NotBlank([
                        'message' => $this->trans(
                            'The %s field is required.',
                            'Admin.Notifications.Error',
                            [
                                sprintf('"%s"', $this->trans('ISO code', 'Admin.International.Feature')),
                            ]
                        ),
                    ]),
                    new TypedRegex([
                        'type' => TypedRegex::TYPE_CURRENCY_ISO_CODE,
                    ]),
                ],
            ])
            ->add('exchange_rate', NumberType::class, [
                'label' => $this->trans(
                    'Exchange rate',
                    'Admin.International.Feature'
                ),
                'help' => $this->trans('The value of 1 unit of your default currency in this currency. For example, 1.20 if 1 EUR is 1.20 USD.', 'Admin.International.Help')
                    . ($this->isShopFeatureEnabled ? ' ' . $this->trans('Saving sets this rate in all shops.', 'Admin.International.Help') : ''),
                'scale' => 6,
                'constraints' => [
                    new NotBlank([
                        'message' => $this->trans(
                            'The %s field is required.',
                            'Admin.Notifications.Error',
                            [
                                sprintf('"%s"', $this->trans('Exchange rate', 'Admin.International.Feature')),
                            ]
                        ),
                    ]),
                    new GreaterThan([
                        'value' => 0,
                        'message' => $this->trans(
                            'This value should be greater than %value%',
                            'Admin.Notifications.Error',
                            [
                                '%value%' => 0,
                            ]
                        ),
                    ]),
                ],
                'invalid_message' => $this->trans(
                    'This field is invalid, it must contain numeric values',
                    'Admin.Notifications.Error'
                ),
            ])
            ->add('precision', IntegerType::class, [
                'label' => $this->trans(
                    'Decimals',
                    'Admin.International.Feature'
                ),
                'help' => $this->trans('Prices and cart totals are rounded to this number of decimals.', 'Admin.International.Help'),
                'constraints' => [
                    // Empty would be saved as 0: prices without their cents
                    new NotBlank([
                        'message' => $this->trans('This field cannot be empty.', 'Admin.Notifications.Error'),
                    ]),
                    new Type([
                        'type' => 'integer',
                        'message' => $this->trans('This field is invalid', 'Admin.Notifications.Error'),
                    ]),
                    new GreaterThanOrEqual([
                        'value' => 0,
                        'message' => $this->trans(
                            'This value should be greater than or equal to %value%',
                            'Admin.Notifications.Error',
                            [
                                '%value%' => 0,
                            ]
                        ),
                    ]),
                    /*
                     * I added this constraint because if range is too big it causes an "out of range" error in Vue.
                     * I chose maximum precision based on this
                     * https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Errors/Precision_range
                     */
                    new LessThanOrEqual([
                        'value' => 20,
                        'message' => $this->trans(
                            'This value should be less than or equal to %value%.',
                            'Admin.Notifications.Error',
                            [
                                '%value%' => 20,
                            ]
                        ),
                    ]),
                ],
                'invalid_message' => $this->trans(
                    'Please enter a positive value',
                    'Admin.Orderscustomers.Notification'
                ),
            ])
            ->add('active', SwitchType::class, [
                'label' => $this->trans(
                    'Enabled',
                    'Admin.Global'
                ),
                'required' => false,
            ])
            ->add('transformations', TranslatableType::class, [
                'label' => $this->trans('Format', 'Admin.International.Feature'),
                'type' => ChoiceType::class,
                'required' => false,
                // The edit page shows a real price for each (CurrencyController::showPriceFormats())
                'options' => [
                    'placeholder' => $this->trans('Default', 'Admin.Global'),
                    'choices' => [
                        $this->trans('Symbol on the left, with a space', 'Admin.International.Feature') => PatternTransformer::TYPE_LEFT_SYMBOL_WITH_SPACE,
                        $this->trans('Symbol on the left', 'Admin.International.Feature') => PatternTransformer::TYPE_LEFT_SYMBOL_WITHOUT_SPACE,
                        $this->trans('Symbol on the right, with a space', 'Admin.International.Feature') => PatternTransformer::TYPE_RIGHT_SYMBOL_WITH_SPACE,
                        $this->trans('Symbol on the right', 'Admin.International.Feature') => PatternTransformer::TYPE_RIGHT_SYMBOL_WITHOUT_SPACE,
                    ],
                    'choice_translation_domain' => false,
                ],
            ])
        ;

        if ($this->isShopFeatureEnabled) {
            $builder->add('shop_association', ShopChoiceTreeType::class, [
                'required' => true,
                'label' => $this->trans(
                    'Shop association',
                    'Admin.Global'
                ),
                'constraints' => [
                    new NotBlank([
                        'message' => $this->trans(
                            'The %s field is required.',
                            'Admin.Notifications.Error',
                            [
                                sprintf('"%s"', $this->trans('Shop association', 'Admin.Global')),
                            ]
                        ),
                    ]),
                ],
            ]);
        }
    }

    /** Its ISO code comes from the list, unless the employee said the currency is not in it */
    private function checkCurrencyIsChosen(?string $isoCode, ExecutionContextInterface $context): void
    {
        $form = $context->getObject()?->getParent();

        if (empty($isoCode) && $form && !$form->get('unofficial')->getData() && empty($form->get('iso_code')->getData())) {
            $context->addViolation($this->trans('Choose a currency.', 'Admin.Notifications.Error'));
        }
    }
}
