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
 * A file input with the image it replaces beside it; mirrors ui/src/stories/forms/FileField.stories.js.
 * The kit form theme renders every FileType through it: form_row(form.logo, {current_image: logoUrl}). By hand:
 * <twig:ui:FileField :image="logoUrl"><input type="file" id="logo" class="form-control"></twig:ui:FileField>
 */
#[AsTwigComponent('ui:FileField', template: '@PrestaShop/Admin/Component/Ui/file_field.html.twig')]
final class FileField
{
    /** URL of the image already saved; none: the input alone */
    public ?string $image = null;

    #[PreMount]
    public function preMount(array $data): array
    {
        $resolver = new OptionsResolver();
        $resolver
            ->setIgnoreUndefined()
            ->setDefault('image', null)
            ->setAllowedTypes('image', ['null', 'string'])
            ->setAllowedValues('image', fn (?string $image): bool => null === $image || '' !== trim($image))
        ;

        return $resolver->resolve($data) + $data;
    }
}
