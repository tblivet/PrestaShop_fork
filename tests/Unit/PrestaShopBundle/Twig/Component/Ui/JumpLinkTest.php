<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace Tests\Unit\PrestaShopBundle\Twig\Component\Ui;

use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use PrestaShopBundle\Twig\Component\Ui\JumpLink;
use Symfony\Component\OptionsResolver\Exception\ExceptionInterface;

class JumpLinkTest extends TestCase
{
    public function testTargetAndLabel(): void
    {
        $this->assertSame(['target' => 'tax-options_title', 'label' => 'Tax options'], (new JumpLink())->preMount(['target' => 'tax-options_title', 'label' => 'Tax options']));
    }

    #[DataProvider('provideInvalidProps')]
    public function testRejectsInvalidProps(array $data): void
    {
        $this->expectException(ExceptionInterface::class);

        (new JumpLink())->preMount($data);
    }

    public static function provideInvalidProps(): iterable
    {
        yield 'no target' => [['label' => 'Tax options']];
        yield 'no label' => [['target' => 'tax-options_title']];
        yield 'target not an id' => [['target' => '#tax options', 'label' => 'Tax options']];
        yield 'empty label' => [['target' => 'tax-options_title', 'label' => ' ']];
    }
}
