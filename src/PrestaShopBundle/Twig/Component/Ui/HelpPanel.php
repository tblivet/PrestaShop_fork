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
 * A page's documentation beside the page, mirrors ui/src/stories/components/HelpPanel.stories.js:
 * <twig:ui:HelpPanel url="https://help…"/>, opened by a button with data-bs-toggle="offcanvas" and
 * data-bs-target="#ps-help-panel" (<twig:ui:PageHead help> renders both). A Bootstrap offcanvas on the end side, over the
 * page dimmed by its backdrop: the page keeps its width. The documentation loads the first time it opens
 * (help-panel.ts); a link opens it in a new tab instead.
 */
#[AsTwigComponent('ui:HelpPanel', template: '@PrestaShop/Admin/Component/Ui/help_panel.html.twig')]
final class HelpPanel
{
    /** The documentation page */
    public string $url;

    public string $id = 'ps-help-panel';

    #[PreMount]
    public function preMount(array $data): array
    {
        $resolver = new OptionsResolver();
        $resolver
            ->setIgnoreUndefined()
            ->setRequired('url')
            ->setDefaults(['id' => 'ps-help-panel'])
            ->setAllowedTypes('url', 'string')
            ->setAllowedValues('url', fn (string $url): bool => '' !== trim($url))
            ->setAllowedTypes('id', 'string')
            ->setAllowedValues('id', fn (string $id): bool => 1 === preg_match('/^[A-Za-z][\w-]*$/', $id))
        ;

        return $resolver->resolve($data) + $data;
    }
}
