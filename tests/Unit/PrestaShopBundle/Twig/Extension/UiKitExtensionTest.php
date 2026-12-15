<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace Tests\Unit\PrestaShopBundle\Twig\Extension;

use PHPUnit\Framework\TestCase;
use PrestaShop\PrestaShop\Core\Context\ShopContext;
use PrestaShopBundle\Security\Admin\RouteAccessChecker;
use PrestaShopBundle\Twig\Extension\UiKitExtension;
use ReflectionClass;
use Twig\TwigFunction;

class UiKitExtensionTest extends TestCase
{
    public function testIsMultistoreUsedAsksTheShopContext(): void
    {
        $shopContext = $this->createMock(ShopContext::class);
        $shopContext->expects($this->once())->method('isMultiShopUsed')->willReturn(true);
        // Not used here, and final: built without its dependencies
        $access = (new ReflectionClass(RouteAccessChecker::class))->newInstanceWithoutConstructor();
        $extension = new UiKitExtension($access, $shopContext);
        $functions = array_values(array_filter($extension->getFunctions(), fn (TwigFunction $function): bool => 'is_multistore_used' === $function->getName()));

        $this->assertCount(1, $functions);
        $this->assertTrue(call_user_func($functions[0]->getCallable()));
    }
}
