<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace Tests\Unit\PrestaShopBundle\Twig\Component\Ui;

use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use PrestaShopBundle\Twig\Component\Ui\CheckGroup;
use Symfony\Component\OptionsResolver\Exception\InvalidOptionsException;
use Symfony\Component\OptionsResolver\Exception\MissingOptionsException;

class CheckGroupTest extends TestCase
{
    public function testDefaults(): void
    {
        $this->assertEquals(['legend' => 'Content to import', 'required' => false, 'selectAll' => false, 'id' => null], (new CheckGroup())->preMount(['legend' => 'Content to import']));
    }

    public function testRequiresItsLegend(): void
    {
        $this->expectException(MissingOptionsException::class);

        (new CheckGroup())->preMount([]);
    }

    #[DataProvider('provideInvalidProps')]
    public function testRejectsInvalidProps(array $props): void
    {
        $this->expectException(InvalidOptionsException::class);

        (new CheckGroup())->preMount($props + ['legend' => 'Content to import']);
    }

    public static function provideInvalidProps(): iterable
    {
        yield 'an empty legend' => [['legend' => ' ']];
        yield 'a required string' => [['required' => 'yes']];
        yield 'a selectAll string' => [['selectAll' => 'yes', 'id' => 'content']];
        yield 'selectAll without an id for its box' => [['selectAll' => true]];
    }
}
