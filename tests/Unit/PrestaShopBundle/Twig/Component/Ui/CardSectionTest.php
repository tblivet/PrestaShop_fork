<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace Tests\Unit\PrestaShopBundle\Twig\Component\Ui;

use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use PrestaShopBundle\Twig\Component\Ui\CardSection;
use Symfony\Component\OptionsResolver\Exception\InvalidOptionsException;
use Symfony\Component\OptionsResolver\Exception\MissingOptionsException;

class CardSectionTest extends TestCase
{
    public function testDefaults(): void
    {
        $this->assertEquals(
            ['title' => 'General', 'description' => null, 'headingLevel' => 2],
            (new CardSection())->preMount(['title' => 'General'])
        );
    }

    public function testTakesTheHeadingLevelAsTwigWritesIt(): void
    {
        $this->assertSame(3, (new CardSection())->preMount(['title' => 'General', 'headingLevel' => '3'])['headingLevel']);
    }

    public function testKeepsOtherAttributes(): void
    {
        $this->assertSame('country-general', (new CardSection())->preMount(['title' => 'General', 'id' => 'country-general'])['id']);
    }

    public function testAnEmptyDescriptionIsNone(): void
    {
        $this->assertNull((new CardSection())->preMount(['title' => 'General', 'description' => ' '])['description']);
    }

    public function testNeedsATitle(): void
    {
        $this->expectException(MissingOptionsException::class);

        (new CardSection())->preMount([]);
    }

    #[DataProvider('invalidProps')]
    public function testRejectsInvalidProps(array $props): void
    {
        $this->expectException(InvalidOptionsException::class);

        (new CardSection())->preMount($props + ['title' => 'General']);
    }

    public static function invalidProps(): iterable
    {
        yield 'an empty title' => [['title' => ' ']];
        yield 'h1, the page head' => [['headingLevel' => 1]];
        yield 'h6' => [['headingLevel' => 6]];
        yield 'a level written as a decimal' => [['headingLevel' => '2.5']];
        yield 'a level written as an exponent' => [['headingLevel' => '2e0']];
        yield 'a level as a float' => [['headingLevel' => 2.0]];
    }
}
