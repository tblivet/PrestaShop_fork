<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace Tests\Unit\Core\Localization\Currency;

use PHPUnit\Framework\TestCase;
use PrestaShop\PrestaShop\Core\Localization\Currency\PatternTransformer;
use PrestaShop\PrestaShop\Core\Localization\Currency\PriceFormatPreview;
use PrestaShop\PrestaShop\Core\Localization\Specification\NumberSymbolList;
use PrestaShop\PrestaShop\Core\Localization\Specification\Price;

class PriceFormatPreviewTest extends TestCase
{
    public function testEachFormatIsAPriceOnceWithThePlaceOfItsSymbol(): void
    {
        $this->assertSame([
            '' => '¤12,345.67',
            'leftWithSpace' => "¤\u{00A0}12,345.67",
            'rightWithSpace' => "12,345.67\u{00A0}¤",
            'rightWithoutSpace' => '12,345.67¤',
        ], $this->getPrices('¤#,##0.00', 2));
    }

    public function testThePriceHasTheDecimalsOfTheCurrency(): void
    {
        $this->assertSame('¤12,346', $this->getPrices('¤#,##0.00', 0)['']);
    }

    /** @return array<string, string> */
    private function getPrices(string $pattern, int $decimals): array
    {
        $symbols = new NumberSymbolList('.', ',', ';', '%', '-', '+', 'E', '×', '‰', '∞', 'NaN');
        $specification = new Price($pattern, '-' . $pattern, ['latn' => $symbols], $decimals, $decimals, true, 3, 3, Price::CURRENCY_DISPLAY_SYMBOL, '$', 'USD');

        return (new PriceFormatPreview(new PatternTransformer()))->getPrices($specification, $pattern);
    }
}
