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
 * The address format builder of a country, mirrors ui/src/stories/components/AddressFormatBuilder.stories.js:
 * <twig:ui:AddressFormatBuilder id="country_address_format" name="country[address_format]" value="…" :objects="…"/>
 * It renders the static parts and the hidden field; address-format-builder.ts draws the lines from the field's value
 * and keeps it up to date. Format tokens are `Object:field`, a bare `field` being the Address's.
 */
#[AsTwigComponent('ui:AddressFormatBuilder', template: '@PrestaShop/Admin/Component/Ui/address_format_builder.html.twig')]
final class AddressFormatBuilder
{
    /** The picker's tabs, in this order, for the objects given */
    public const PICKER_OBJECTS = ['Address', 'Country', 'State', 'Customer', 'Warehouse'];

    /** The hidden field's id, and the prefix of the builder's own ids */
    public string $id;

    /** The hidden field's name, sent with the form */
    public string $name;

    /** The format: one line per address line, tokens separated by spaces */
    public string $value = '';

    /** @var array<string, list<string>> the fields of each object the picker offers */
    public array $objects;

    /** @var list<string> fields the format must hold (`Object:field`, or a bare Address field) */
    public array $requiredFields = [];

    /** What "Default format" restores */
    public string $defaultFormat = '';

    /** @var array<string, array<string, string>> the sample customer of the preview, by object and field */
    public array $sampleData = [];

    /** Where the required fields are managed; the picker's footer links to it */
    public ?string $requiredFieldsUrl = null;

    /** @var list<string> the field's error messages, shown over the editor and linked from it */
    public array $errors = [];

    /** The editor the builder opens on: visual (the lines) or raw (the template's text) */
    public string $mode = 'visual';

    #[PreMount]
    public function preMount(array $data): array
    {
        $resolver = new OptionsResolver();
        $resolver
            ->setIgnoreUndefined()
            ->setRequired(['id', 'name', 'objects'])
            ->setDefaults([
                'value' => '',
                'requiredFields' => [],
                'defaultFormat' => '',
                'sampleData' => [],
                'requiredFieldsUrl' => null,
                'errors' => [],
                'mode' => 'visual',
            ])
            ->setAllowedTypes('id', 'string')
            ->setAllowedValues('id', fn (string $id): bool => 1 === preg_match('/^[A-Za-z][\w-]*$/', $id))
            ->setAllowedTypes('name', 'string')
            ->setAllowedValues('name', fn (string $name): bool => '' !== trim($name))
            ->setAllowedTypes('value', 'string')
            ->setAllowedTypes('objects', 'array')
            ->setAllowedValues('objects', fn (array $objects): bool => [] !== array_intersect(self::PICKER_OBJECTS, array_keys($objects)) && $this->isMapOfStringLists($objects))
            ->setAllowedTypes('requiredFields', 'string[]')
            ->setAllowedTypes('defaultFormat', 'string')
            ->setAllowedTypes('sampleData', 'array')
            ->setAllowedValues('sampleData', fn (array $sampleData): bool => $this->isSampleData($sampleData))
            ->setAllowedTypes('requiredFieldsUrl', ['null', 'string'])
            ->setAllowedTypes('errors', 'string[]')
            ->setAllowedValues('mode', ['visual', 'raw'])
        ;

        return $resolver->resolve($data) + $data;
    }

    /**
     * @return list<string> the objects given that have a tab, in the picker's order
     */
    public function pickerObjects(): array
    {
        return array_values(array_filter(self::PICKER_OBJECTS, fn (string $object): bool => isset($this->objects[$object])));
    }

    /**
     * A required entry names its object, or is bare: then it is the Address's (addressFormatModel.ts, resolveToken)
     */
    public function isRequired(string $object, string $field): bool
    {
        foreach ($this->requiredFields as $required) {
            [$requiredObject, $requiredField] = str_contains($required, ':') ? explode(':', trim($required), 2) : ['Address', trim($required)];

            if ($requiredObject === $object && $requiredField === $field) {
                return true;
            }
        }

        return false;
    }

    private function isMapOfStringLists(array $objects): bool
    {
        foreach ($objects as $object => $fields) {
            if (!is_string($object) || !is_array($fields) || !array_is_list($fields)) {
                return false;
            }
            foreach ($fields as $field) {
                if (!is_string($field) || '' === trim($field)) {
                    return false;
                }
            }
        }

        return true;
    }

    private function isSampleData(array $sampleData): bool
    {
        foreach ($sampleData as $object => $values) {
            if (!is_string($object) || !is_array($values)) {
                return false;
            }
            foreach ($values as $field => $value) {
                if (!is_string($field) || !is_string($value)) {
                    return false;
                }
            }
        }

        return true;
    }
}
