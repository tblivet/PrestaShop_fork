<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace PrestaShopBundle\Twig\Component\Ui;

use PrestaShopBundle\Service\Form\MultistoreCheckboxEnabler;
use Symfony\Component\Form\FormView;
use Symfony\Component\OptionsResolver\OptionsResolver;
use Symfony\UX\TwigComponent\Attribute\AsTwigComponent;
use Symfony\UX\TwigComponent\Attribute\PreMount;

/**
 * A kit page's form, mirrors ui/src/stories/forms/Form.stories.js: the <form> of a Symfony form view in the kit theme
 * (ui_kit_layout.html.twig), sent once (submit-once) to a route or, without one, to the page's own URL (an add or edit
 * page), its fields checked by the kit (validate):
 * <twig:ui:Form :form="countryOptionsForm" route="admin_countries_save_options"><twig:ui:Card layout="sections">
 *   <twig:ui:CardSection …>{{ form_widget(countryOptionsForm) }}</twig:ui:CardSection>…
 * The token and any field not rendered come at its end. Its changes are tracked (trackChanges, on by default): its card's
 * action bar says when some are not saved, and leaving the page asks first (form-changes.ts).
 * A page renders a form this way only when renders() says the
 * kit has a block for each of its fields (ui_kit_renders_form()); otherwise it keeps its old markup.
 */
#[AsTwigComponent('ui:Form', template: '@PrestaShop/Admin/Component/Ui/form.html.twig')]
final class Form
{
    /** The field types the kit theme renders (a type is the block prefix before the field's own); the *_choice ones are choices */
    public const FIELD_TYPES = [
        'button', 'choice', 'configurable_country_choice', 'country_choice', 'csrf_token', 'currency_choice', 'date_picker', 'email', 'enum', 'file', 'formatted_textarea', 'hidden',
        'integer', 'locale_choice', 'material_choice_table', 'number', 'password', 'reset', 'shop_choice_tree', 'submit', 'switch', 'text', 'text_preview', 'text_with_length_counter',
        'text_with_recommended_length', 'textarea', 'translatable', 'zone_choice',
    ];

    /** Field options the kit does not show yet: a form using one keeps its old markup */
    public const ROW_VARS_NOT_RENDERED = ['alert_message', 'allow_html', 'download_url', 'external_link', 'prefix', 'suffix'];

    public FormView $form;

    /** The route the form is sent to; none: the page's own URL */
    public ?string $route = null;

    /** @var array<string, mixed> */
    public array $routeParams = [];

    /** Its changes not saved yet are shown in its action bar, and leaving the page asks first; off only for a form with nothing to lose */
    public bool $trackChanges = true;

    /** Its answer is a file to download: the page stays, so its button never waits for the next one */
    public bool $download = false;

    #[PreMount]
    public function preMount(array $data): array
    {
        $resolver = new OptionsResolver();
        $resolver
            ->setIgnoreUndefined()
            ->setRequired('form')
            ->setDefaults(['route' => null, 'routeParams' => [], 'trackChanges' => true, 'download' => false])
            ->setAllowedTypes('form', FormView::class)
            ->setAllowedTypes('route', ['null', 'string'])
            ->setAllowedValues('route', fn (?string $route): bool => null === $route || '' !== trim($route))
            ->setAllowedTypes('routeParams', 'array')
            ->setAllowedTypes('trackChanges', 'bool')
            ->setAllowedTypes('download', 'bool')
        ;

        return $resolver->resolve($data) + $data;
    }

    /**
     * Whether the kit renders every field of the form: a known type, no multistore control but a setting's
     * multistore_<field> box (its row renders it, <twig:ui:MultistoreField>) and no row option the kit rows do not
     * show. $pageTypes: the types the page's own form theme renders for the kit (a country's address format)
     *
     * @param string[] $pageTypes
     */
    public static function renders(FormView $form, array $pageTypes = []): bool
    {
        foreach ($form->children as $name => $child) {
            $prefixes = $child->vars['block_prefixes'] ?? [];
            $type = $prefixes[count($prefixes) - 2] ?? null;
            if (self::isMultistoreSibling((string) $name, $type, $form)) {
                continue;
            }
            if (str_starts_with((string) $name, MultistoreCheckboxEnabler::MULTISTORE_FIELD_PREFIX) || !in_array($type, [...self::FIELD_TYPES, ...$pageTypes], true)) {
                return false;
            }
            foreach (self::ROW_VARS_NOT_RENDERED as $var) {
                if (!empty($child->vars[$var])) {
                    return false;
                }
            }
            // A rich text per language: the translatable field shows and hides text fields only
            if ('translatable' === $type && self::hasRichText($child)) {
                return false;
            }
            if (self::isCheckGroup($child)) {
                continue;
            }
            if (!self::renders($child, $pageTypes)) {
                return false;
            }
        }

        return true;
    }

    private static function hasRichText(FormView $translatable): bool
    {
        foreach ($translatable->children as $language) {
            if (in_array('formatted_textarea', $language->vars['block_prefixes'] ?? [], true)) {
                return true;
            }
        }

        return false;
    }

    /** A choice of several, expanded: its boxes are rendered with it (<twig:ui:CheckGroup>) */
    private static function isCheckGroup(FormView $field): bool
    {
        return ($field->vars['expanded'] ?? false) && ($field->vars['multiple'] ?? false);
    }

    /** A setting's multistore_<field> checkbox, next to its field: the field's kit row renders it */
    private static function isMultistoreSibling(string $name, ?string $type, FormView $form): bool
    {
        $prefix = MultistoreCheckboxEnabler::MULTISTORE_FIELD_PREFIX;

        return 'checkbox' === $type && str_starts_with($name, $prefix) && isset($form->children[substr($name, strlen($prefix))]);
    }
}
