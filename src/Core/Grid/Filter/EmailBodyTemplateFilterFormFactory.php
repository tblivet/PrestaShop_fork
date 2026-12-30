<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace PrestaShop\PrestaShop\Core\Grid\Filter;

use PrestaShop\PrestaShop\Core\Grid\Definition\GridDefinitionInterface;
use Symfony\Component\Form\Extension\Core\Type\FormType;
use Symfony\Component\Form\FormInterface;
use Symfony\Component\HttpFoundation\RequestStack;
use Symfony\Component\Routing\Generator\UrlGeneratorInterface;

/**
 * Sends the filters of the email templates to the search of the language listed
 */
final class EmailBodyTemplateFilterFormFactory implements GridFilterFormFactoryInterface
{
    public function __construct(
        private readonly GridFilterFormFactoryInterface $formFactory,
        private readonly UrlGeneratorInterface $urlGenerator,
        private readonly RequestStack $requestStack,
    ) {
    }

    public function create(GridDefinitionInterface $definition): FormInterface
    {
        $form = $this->formFactory->create($definition);
        $locale = $this->requestStack->getCurrentRequest()?->attributes->get('locale');

        if (null === $locale) {
            return $form;
        }

        $builder = $form->getConfig()->getFormFactory()->createNamedBuilder($definition->getId(), FormType::class);

        foreach ($form as $filter) {
            $builder->add($filter->getName(), $filter->getConfig()->getType()->getInnerType()::class, $filter->getConfig()->getOptions());
        }

        return $builder
            ->setAction($this->urlGenerator->generate('admin_email_body_translation_search', ['locale' => $locale]))
            ->getForm();
    }
}
