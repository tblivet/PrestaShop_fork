<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace Tests\Unit\PrestaShopBundle\Twig\Component\Ui;

use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use PrestaShopBundle\Twig\Component\Ui\HelpPanel;
use Symfony\Component\OptionsResolver\Exception\InvalidOptionsException;
use Symfony\Component\OptionsResolver\Exception\MissingOptionsException;

class HelpPanelTest extends TestCase
{
    public function testDefaults(): void
    {
        $this->assertEquals(['url' => 'https://docs.example', 'id' => 'ps-help-panel'], (new HelpPanel())->preMount(['url' => 'https://docs.example']));
    }

    public function testKeepsExtraAttributes(): void
    {
        $this->assertSame('x', (new HelpPanel())->preMount(['url' => 'https://docs.example', 'data-ps-x' => 'x'])['data-ps-x']);
    }

    public function testRequiresAUrl(): void
    {
        $this->expectException(MissingOptionsException::class);

        (new HelpPanel())->preMount([]);
    }

    #[DataProvider('provideInvalidProps')]
    public function testRejectsInvalidProps(array $data): void
    {
        $this->expectException(InvalidOptionsException::class);

        (new HelpPanel())->preMount($data);
    }

    public static function provideInvalidProps(): iterable
    {
        yield 'blank url' => [['url' => ' ']];
        yield 'url not a string' => [['url' => ['https://docs.example']]];
        yield 'an id with a space' => [['url' => 'https://docs.example', 'id' => 'help panel']];
        yield 'an id starting with a digit' => [['url' => 'https://docs.example', 'id' => '1help']];
    }
}
