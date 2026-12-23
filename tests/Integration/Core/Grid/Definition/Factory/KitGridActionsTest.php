<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace Tests\Integration\Core\Grid\Definition\Factory;

use PHPUnit\Framework\Attributes\DataProvider;
use PrestaShop\PrestaShop\Core\Context\ShopContextBuilder;
use PrestaShop\PrestaShop\Core\Domain\Shop\ValueObject\ShopConstraint;
use PrestaShop\PrestaShop\Core\Grid\Column\Type\Common\ActionColumn;
use PrestaShop\PrestaShop\Core\Grid\Definition\Factory\GridDefinitionFactoryInterface;
use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;

/**
 * The grids of the pages moved to the /ui kit: every action has a name and an icon, and a row opens the edit page
 * (ui/.ai/DECISIONS.md #64).
 */
class KitGridActionsTest extends KernelTestCase
{
    /**
     * @return iterable<string, array{string}>
     */
    public static function grids(): iterable
    {
        foreach (['country', 'currency', 'language', 'state', 'tax', 'tax_rules_group', 'zone'] as $grid) {
            yield $grid => [$grid];
        }
    }

    #[DataProvider('grids')]
    public function testActionsHaveANameAndAnIcon(string $grid): void
    {
        self::bootKernel();
        $shopContextBuilder = self::getContainer()->get(ShopContextBuilder::class);
        $shopContextBuilder->setShopId(1);
        $shopContextBuilder->setShopConstraint(ShopConstraint::allShops());
        /** @var GridDefinitionFactoryInterface $factory */
        $factory = self::getContainer()->get('prestashop.core.grid.definition.factory.' . $grid);
        $definition = $factory->getDefinition();

        foreach ($definition->getBulkActions() as $action) {
            $this->assertNotEmpty($action->getName(), 'Bulk action ' . $action->getId());
            $this->assertNotEmpty($action->getIcon(), 'Bulk action ' . $action->getId());
        }

        $clickableRow = false;
        foreach ($definition->getColumns() as $column) {
            if (!$column instanceof ActionColumn) {
                continue;
            }
            foreach ($column->getOption('actions') as $action) {
                $this->assertNotEmpty($action->getName(), 'Row action ' . $action->getId());
                $this->assertNotEmpty($action->getIcon(), 'Row action ' . $action->getId());
                $clickableRow = $clickableRow || !empty($action->getOptions()['clickable_row']);
            }
        }
        $this->assertTrue($clickableRow, 'No action opens the edit page from the row');
    }
}
