<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace PrestaShopBundle\Twig\Extension;

use PrestaShopBundle\Security\Admin\RouteAccessChecker;
use PrestaShopBundle\Twig\Component\Ui\Form;
use Twig\Extension\AbstractExtension;
use Twig\TwigFunction;

/**
 * Helpers of the /ui kit pages:
 * - is_route_granted(route): whether the employee may use a route (its AdminSecurity, DECISIONS.md #51), to offer only
 *   what would not be refused (a settings card's Save);
 * - ui_kit_renders_form(form): whether <twig:ui:Form> renders every field of a form view.
 */
final class UiKitExtension extends AbstractExtension
{
    public function __construct(
        private readonly RouteAccessChecker $access,
    ) {
    }

    public function getFunctions(): array
    {
        return [
            new TwigFunction('is_route_granted', [$this->access, 'isGranted']),
            new TwigFunction('ui_kit_renders_form', [Form::class, 'renders']),
        ];
    }
}
