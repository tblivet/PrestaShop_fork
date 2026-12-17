<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace PrestaShopBundle\Twig\Component\Ui;

use Symfony\Component\OptionsResolver\Exception\MissingOptionsException;
use Symfony\Component\OptionsResolver\Options;
use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\UX\TwigComponent\Attribute\AsTwigComponent;
use Symfony\UX\TwigComponent\Attribute\PreMount;

/**
 * A form field's row, mirrors ui/src/stories/forms/FormRow.stories.js: its label above, then the field, its help and its
 * errors (the content block). The kit form theme renders every form_row with it (ui_kit_layout.html.twig); a hand-built
 * row calls it: <twig:ui:FormRow label="Name" inputId="shop_name" required>{{ field, help, errors }}</twig:ui:FormRow>.
 * Without a label, the field names itself (a switch with its own label: switch, so its help starts under that label).
 */
#[AsTwigComponent('ui:FormRow', template: '@PrestaShop/Admin/Component/Ui/form_row.html.twig')]
final class FormRow
{
    /** Translated; null: the field carries its own label (a switch, a check) */
    public ?string $label = null;

    /** The field's id, that the label is for */
    public ?string $inputId = null;

    /** Says it in words after the label; the field's own required attribute tells screen readers */
    public bool $required = false;

    /** The field is a switch: its help starts under the switch's label, not under the switch */
    public bool $switch = false;

    #[PreMount]
    public function preMount(array $data): array
    {
        $resolver = new OptionsResolver();
        $resolver
            ->setIgnoreUndefined()
            ->setDefaults(['label' => null, 'inputId' => null, 'required' => false, 'switch' => false])
            ->setAllowedTypes('label', ['null', 'string'])
            ->setAllowedTypes('inputId', ['null', 'string'])
            ->setAllowedTypes('required', 'bool')
            ->setAllowedTypes('switch', 'bool')
            ->setNormalizer('label', fn (Options $options, ?string $label): ?string => null === $label || '' === trim($label) ? null : $label)
            ->setNormalizer('inputId', function (Options $options, ?string $inputId): ?string {
                if (null !== $options['label'] && (null === $inputId || '' === $inputId)) {
                    throw new MissingOptionsException('A form row with a label needs the inputId its label is for.');
                }

                return $inputId;
            })
        ;

        return $resolver->resolve($data) + $data;
    }
}
