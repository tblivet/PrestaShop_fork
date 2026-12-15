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
 * The pane a tab of <twig:ui:Nav> shows, mirrors ui/src/stories/components/Nav.stories.js, placed with the others in
 * Bootstrap's <div class="tab-content">: <twig:ui:NavPane nav="order-tabs" name="status" active>…</twig:ui:NavPane>
 */
#[AsTwigComponent('ui:NavPane', template: '@PrestaShop/Admin/Component/Ui/nav_pane.html.twig')]
final class NavPane
{
    /** The id of the <twig:ui:Nav> whose tab shows it */
    public string $nav;

    /** Its tab's pane, in the nav's items */
    public string $name;

    /** Shown first: the pane of the nav's active item */
    public bool $active = false;

    #[PreMount]
    public function preMount(array $data): array
    {
        $resolver = new OptionsResolver();
        $resolver
            ->setIgnoreUndefined()
            ->setRequired(['nav', 'name'])
            ->setDefaults(['active' => false])
            ->setAllowedTypes('nav', 'string')
            ->setAllowedValues('nav', fn (string $nav): bool => 1 === preg_match('/^[A-Za-z][\w-]*$/', $nav))
            ->setAllowedTypes('name', 'string')
            ->setAllowedValues('name', fn (string $name): bool => 1 === preg_match('/^[A-Za-z][\w-]*$/', $name))
            ->setAllowedTypes('active', 'bool')
        ;

        return $resolver->resolve($data) + $data;
    }
}
