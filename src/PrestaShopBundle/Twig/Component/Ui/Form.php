<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace PrestaShopBundle\Twig\Component\Ui;

use Symfony\Component\Form\FormView;
use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\UX\TwigComponent\Attribute\AsTwigComponent;
use Symfony\UX\TwigComponent\Attribute\PreMount;

/**
 * A kit page's form, mirrors ui/src/stories/forms/Form.stories.js: the <form> of a Symfony form view in the kit theme
 * (ui_kit_layout.html.twig), sent to a route once (submit-once), its fields checked by the kit (validate):
 * <twig:ui:Form :form="optionsForm" route="admin_countries_save_options"><twig:ui:Card …>{{ form_widget(optionsForm) }}…
 * The token and any field not rendered come at its end. A page renders a form this way only when renders() says the
 * kit has a block for each of its fields (ui_kit_renders_form()); otherwise it keeps its old markup.
 */
#[AsTwigComponent('ui:Form', template: '@PrestaShop/Admin/Component/Ui/form.html.twig')]
final class Form
{
    /** The field types the kit theme renders (a type is the block prefix before the field's own) */
    public const FIELD_TYPES = ['button', 'csrf_token', 'date_picker', 'email', 'hidden', 'password', 'reset', 'submit', 'switch', 'text'];

    /** Row options the kit rows do not show yet: a form using one keeps its old markup */
    public const ROW_VARS_NOT_RENDERED = ['alert_message', 'external_link', 'multistore_dropdown'];

    public FormView $form;

    /** The route the form is sent to */
    public string $route;

    /** @var array<string, mixed> */
    public array $routeParams = [];

    #[PreMount]
    public function preMount(array $data): array
    {
        $resolver = new OptionsResolver();
        $resolver
            ->setIgnoreUndefined()
            ->setRequired(['form', 'route'])
            ->setDefaults(['routeParams' => []])
            ->setAllowedTypes('form', FormView::class)
            ->setAllowedTypes('route', 'string')
            ->setAllowedValues('route', fn (string $route): bool => '' !== trim($route))
            ->setAllowedTypes('routeParams', 'array')
        ;

        return $resolver->resolve($data) + $data;
    }

    /**
     * Whether the kit renders every field of the form: a known type, none of the multistore controls (their scripts are
     * not on kit pages yet) and no row option the kit rows do not show
     */
    public static function renders(FormView $form): bool
    {
        foreach ($form->children as $name => $child) {
            $prefixes = $child->vars['block_prefixes'] ?? [];
            $type = $prefixes[count($prefixes) - 2] ?? null;
            if (str_starts_with((string) $name, 'multistore_') || !in_array($type, self::FIELD_TYPES, true)) {
                return false;
            }
            foreach (self::ROW_VARS_NOT_RENDERED as $var) {
                if (!empty($child->vars[$var])) {
                    return false;
                }
            }
            if (!self::renders($child)) {
                return false;
            }
        }

        return true;
    }
}
