<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace Tests\Unit\PrestaShopBundle\Twig\Component\Ui;

use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use PrestaShopBundle\Twig\Component\Ui\TranslationEditor;
use Symfony\Component\OptionsResolver\Exception\ExceptionInterface;

class TranslationEditorTest extends TestCase
{
    private const REQUIRED = ['id' => 'editor', 'treeUrl' => '/tree', 'locale' => 'fr-FR'];

    public function testDefaults(): void
    {
        $this->assertEquals(self::REQUIRED + ['theme' => null, 'readonly' => false], (new TranslationEditor())->preMount(self::REQUIRED));
    }

    public function testKeepsTheOtherAttributes(): void
    {
        $this->assertSame('x', (new TranslationEditor())->preMount(self::REQUIRED + ['class' => 'x'])['class']);
    }

    #[DataProvider('provideInvalidProps')]
    public function testRejectsInvalidProps(array $props): void
    {
        $this->expectException(ExceptionInterface::class);

        (new TranslationEditor())->preMount($props);
    }

    public static function provideInvalidProps(): iterable
    {
        yield 'no id' => [['treeUrl' => '/tree', 'locale' => 'fr-FR']];
        yield 'an id that is not one' => [['id' => '1 editor'] + self::REQUIRED];
        yield 'no address' => [['treeUrl' => ' '] + self::REQUIRED];
        yield 'no language' => [['locale' => ''] + self::REQUIRED];
        yield 'theme not a string' => [['theme' => 1] + self::REQUIRED];
        yield 'readonly not a boolean' => [['readonly' => 'yes'] + self::REQUIRED];
    }
}
