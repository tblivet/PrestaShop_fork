<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace Tests\Unit\PrestaShopBundle\Twig\Component\Ui;

use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use PrestaShopBundle\Twig\Component\Ui\Card;
use Symfony\Component\OptionsResolver\Exception\InvalidOptionsException;

class CardTest extends TestCase
{
    public function testDefaults(): void
    {
        $this->assertEquals(
            ['title' => 'Country options', 'description' => null, 'headingLevel' => 2, 'layout' => 'header'],
            (new Card())->preMount(['title' => 'Country options'])
        );
    }

    public function testTakesTheHeadingLevelAsTwigWritesIt(): void
    {
        $this->assertSame(3, (new Card())->preMount(['title' => 'Delivery', 'headingLevel' => '3'])['headingLevel']);
    }

    public function testKeepsOtherAttributes(): void
    {
        $this->assertSame('country-options', (new Card())->preMount(['title' => 'Country options', 'id' => 'country-options'])['id']);
    }

    public function testTheTitleIsOptional(): void
    {
        $this->assertEquals(['title' => null, 'description' => null, 'headingLevel' => 2, 'layout' => 'header'], (new Card())->preMount([]));
    }

    public function testTheTitleOutside(): void
    {
        $this->assertSame('outside', (new Card())->preMount(['title' => 'Country options', 'layout' => 'outside'])['layout']);
    }

    public function testABodyOfSections(): void
    {
        $this->assertSame('sections', (new Card())->preMount(['layout' => 'sections'])['layout']);
    }

    public function testAnEmptyDescriptionIsNone(): void
    {
        $this->assertNull((new Card())->preMount(['title' => 'Country options', 'description' => ' '])['description']);
    }

    public function testOutsideNeedsATitle(): void
    {
        $this->expectException(InvalidOptionsException::class);

        (new Card())->preMount(['layout' => 'outside']);
    }

    #[DataProvider('invalidProps')]
    public function testRejectsInvalidProps(array $props): void
    {
        $this->expectException(InvalidOptionsException::class);

        (new Card())->preMount($props + ['title' => 'Country options']);
    }

    public static function invalidProps(): iterable
    {
        yield 'an empty title' => [['title' => ' ']];
        yield 'h1, the page head' => [['headingLevel' => 1]];
        yield 'h6, under its title' => [['headingLevel' => 6]];
        yield 'a level written as a decimal' => [['headingLevel' => '2.5']];
        yield 'a level written as an exponent' => [['headingLevel' => '2e0']];
        yield 'a level as a float' => [['headingLevel' => 2.0]];
        yield 'an unknown layout' => [['layout' => 'sidebar']];
    }
}
