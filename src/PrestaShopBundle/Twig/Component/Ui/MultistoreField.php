<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace PrestaShopBundle\Twig\Component\Ui;

use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\UX\TwigComponent\Attribute\AsTwigComponent;
use Symfony\UX\TwigComponent\Attribute\PreMount;

/**
 * A multistore setting in a shop or group context: "Use a different value for this shop", then the setting's field in
 * a fieldset the box unlocks, then where its value comes from; mirrors ui/src/stories/forms/MultistoreField.stories.js.
 * The kit form theme places it around a field that has its multistore_<field> sibling (ui_kit_layout.html.twig):
 * <twig:ui:MultistoreField id="…" name="…" fieldId="…" fieldLabel="…" context="shop">{{ form_widget(form) }}</twig:ui:MultistoreField>.
 * Unticked, the fieldset is disabled, so the field is not posted and the shop keeps the shared value
 * (AbstractMultistoreConfiguration). Other attributes go on the root.
 */
#[AsTwigComponent('ui:MultistoreField', template: '@PrestaShop/Admin/Component/Ui/multistore_field.html.twig')]
final class MultistoreField
{
    public const CONTEXTS = ['group', 'shop'];

    /** The multistore_<field> checkbox's id and full name */
    public string $id;

    public string $name;

    /** The field's id: the fieldset's and the hint's ids derive from it */
    public string $fieldId;

    /** The setting's label, which the box's accessible name ends with */
    public string $fieldLabel;

    public string $context;

    /** The context already has its own value */
    public bool $checked = false;

    /** The shared value, which the field shows again when the box is unticked; null keeps the value it opened with */
    public ?string $sharedValue = null;

    #[PreMount]
    public function preMount(array $data): array
    {
        $resolver = new OptionsResolver();
        $resolver
            ->setIgnoreUndefined()
            ->setRequired(['id', 'name', 'fieldId', 'fieldLabel', 'context'])
            ->setDefaults(['checked' => false, 'sharedValue' => null])
            ->setAllowedValues('context', self::CONTEXTS)
            ->setAllowedTypes('checked', 'bool')
            ->setAllowedTypes('sharedValue', ['null', 'string'])
        ;
        foreach (['id', 'name', 'fieldId', 'fieldLabel'] as $option) {
            $resolver
                ->setAllowedTypes($option, 'string')
                ->setAllowedValues($option, fn (string $value): bool => '' !== trim($value));
        }

        return $resolver->resolve($data) + $data;
    }

    public function getControlId(): string
    {
        return $this->fieldId . '_multistore_control';
    }

    public function getHintId(): string
    {
        return $this->fieldId . '_multistore_hint';
    }

    /** The state the page opens in: the shop or group's own value, or the shared one */
    public function getInitialState(): string
    {
        return $this->checked ? 'own' : 'inherited';
    }
}
