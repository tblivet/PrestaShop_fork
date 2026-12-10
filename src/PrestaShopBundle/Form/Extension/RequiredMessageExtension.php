<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace PrestaShopBundle\Form\Extension;

use Symfony\Component\Form\AbstractTypeExtension;
use Symfony\Component\Form\Extension\Core\Type\FormType;
use Symfony\Component\Form\FormInterface;
use Symfony\Component\Form\FormView;
use Symfony\Component\Validator\Constraints\NotBlank;
use Symfony\Contracts\Translation\TranslatorInterface;

/**
 * Gives a field's view its NotBlank message (required_message), translated as the validator does, so the kit's client
 * check of an empty field (ui_kit_layout.html.twig) says what the server would, and only where the server checks it.
 */
final class RequiredMessageExtension extends AbstractTypeExtension
{
    public function __construct(
        private readonly TranslatorInterface $translator,
    ) {
    }

    public function buildView(FormView $view, FormInterface $form, array $options): void
    {
        $view->vars['required_message'] = null;
        foreach ($options['constraints'] ?? [] as $constraint) {
            if ($constraint instanceof NotBlank) {
                $view->vars['required_message'] = $this->translator->trans($constraint->message, [], 'validators');

                return;
            }
        }
    }

    public static function getExtendedTypes(): iterable
    {
        return [FormType::class];
    }
}
