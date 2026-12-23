<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
declare(strict_types=1);

namespace PrestaShop\PrestaShop\Core\Localization\Currency;

use PrestaShop\Decimal\Operation\Rounding;
use PrestaShop\PrestaShop\Core\Localization\Locale;
use PrestaShop\PrestaShop\Core\Localization\Number\Formatter;
use PrestaShop\PrestaShop\Core\Localization\Specification\Price;

/**
 * Shows a price in each format a currency can take in a language (PatternTransformer), for the employee to choose one.
 */
final class PriceFormatPreview
{
    /** Shows both the thousands and the decimal separators */
    private const PRICE = '12345.67';

    public function __construct(private readonly PatternTransformer $patternTransformer)
    {
    }

    /**
     * @param string $defaultPattern the language's own pattern
     *
     * @return array<string, string> the price by transformation type, with Formatter::CURRENCY_SYMBOL_PLACEHOLDER for its
     *                               symbol; '' is the language's own format, any type that gives the same is left out
     */
    public function getPrices(Price $specification, string $defaultPattern): array
    {
        $prices = ['' => $this->format($specification, $defaultPattern)];

        foreach (PatternTransformer::ALLOWED_TRANSFORMATIONS as $type) {
            $price = $this->format($specification, $this->patternTransformer->transform($defaultPattern, $type));

            if ($price !== $prices['']) {
                $prices[$type] = $price;
            }
        }

        return $prices;
    }

    private function format(Price $specification, string $pattern): string
    {
        $patterns = explode(';', $pattern);

        return (new Formatter(Rounding::ROUND_HALF_UP, Locale::NUMBERING_SYSTEM_LATIN))->format(self::PRICE, new Price(
            $patterns[0],
            $patterns[1] ?? '-' . $patterns[0],
            $specification->getAllSymbols(),
            $specification->getMaxFractionDigits(),
            $specification->getMinFractionDigits(),
            $specification->isGroupingUsed(),
            $specification->getPrimaryGroupSize(),
            $specification->getSecondaryGroupSize(),
            Price::CURRENCY_DISPLAY_SYMBOL,
            Formatter::CURRENCY_SYMBOL_PLACEHOLDER,
            $specification->getCurrencyCode()
        ));
    }
}
