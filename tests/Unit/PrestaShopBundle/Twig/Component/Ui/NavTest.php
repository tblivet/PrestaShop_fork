<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace Tests\Unit\PrestaShopBundle\Twig\Component\Ui;

use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use PrestaShopBundle\Twig\Component\Ui\Nav;
use PrestaShopBundle\Twig\Component\Ui\NavPane;
use Symfony\Component\OptionsResolver\Exception\InvalidOptionsException;
use Symfony\Component\OptionsResolver\Exception\MissingOptionsException;

class NavTest extends TestCase
{
    private const LINKS = ['label' => 'Attributes & Features', 'items' => [['label' => 'Attributes', 'href' => '/a', 'active' => true], ['label' => 'Features', 'href' => '/f']]];

    private const TABS = ['id' => 'order-tabs', 'items' => [['label' => 'Status', 'pane' => 'status'], ['label' => 'Documents', 'pane' => 'documents']]];

    public function testDefaults(): void
    {
        $data = (new Nav())->preMount(self::LINKS);

        $this->assertEquals(
            ['id' => null, 'variant' => 'underline', 'size' => 'md', 'fill' => false, 'justified' => false, 'vertical' => false, 'scroll' => false],
            array_intersect_key($data, array_flip(['id', 'variant', 'size', 'fill', 'justified', 'vertical', 'scroll']))
        );
        $this->assertEquals(
            ['label' => 'Features', 'href' => '/f', 'pane' => null, 'active' => false, 'disabled' => false, 'icon' => null, 'badge' => null, 'attr' => []],
            $data['items'][1]
        );
    }

    public function testResolvesABadge(): void
    {
        $data = (new Nav())->preMount(['id' => 'n', 'items' => [['label' => 'Shipping', 'pane' => 'shipping', 'badge' => ['label' => '2', 'description' => '2 required fields missing', 'variant' => 'warning', 'counter' => true]]]]);

        $this->assertEquals(
            ['label' => '2', 'description' => '2 required fields missing', 'variant' => 'warning', 'counter' => true, 'pill' => false, 'attr' => []],
            $data['items'][0]['badge']
        );
    }

    public function testTellsTabsFromLinks(): void
    {
        $nav = new Nav();
        $nav->items = (new Nav())->preMount(self::TABS)['items'];
        $this->assertTrue($nav->isTabs());

        $nav->items = (new Nav())->preMount(self::LINKS)['items'];
        $this->assertFalse($nav->isTabs());
    }

    public function testActivatesTheFirstTabThatCanBeChosen(): void
    {
        $items = (new Nav())->preMount(['id' => 'n', 'items' => [['label' => 'A', 'pane' => 'a', 'disabled' => true], ['label' => 'B', 'pane' => 'b'], ['label' => 'C', 'pane' => 'c']]])['items'];

        $this->assertSame([false, true, false], array_column($items, 'active'));
        $this->assertSame([false, false], array_column((new Nav())->preMount(['label' => 'x', 'items' => [['label' => 'A', 'href' => '/a'], ['label' => 'B', 'href' => '/b']]])['items'], 'active'));
    }

    public function testFolderTabsInARowAlwaysScroll(): void
    {
        $this->assertTrue((new Nav())->preMount(self::TABS + ['variant' => 'tabs'])['scroll']);
        $this->assertFalse((new Nav())->preMount(self::TABS + ['variant' => 'tabs', 'vertical' => true])['scroll']);
        $this->assertFalse((new Nav())->preMount(self::TABS + ['variant' => 'pills'])['scroll']);
    }

    public function testKeepsExtraAttributes(): void
    {
        $this->assertSame('ps-page-head__pages', (new Nav())->preMount(self::LINKS + ['class' => 'ps-page-head__pages'])['class']);
    }

    public function testRequiresItems(): void
    {
        $this->expectException(MissingOptionsException::class);

        (new Nav())->preMount(['label' => 'Pages']);
    }

    #[DataProvider('provideInvalidProps')]
    public function testRejectsInvalidProps(array $data): void
    {
        $this->expectException(InvalidOptionsException::class);

        (new Nav())->preMount($data);
    }

    public static function provideInvalidProps(): iterable
    {
        yield 'no item' => [['label' => 'Pages', 'items' => []]];
        yield 'links without a label' => [['items' => self::LINKS['items']]];
        yield 'tabs without an id' => [['items' => self::TABS['items']]];
        yield 'links and tabs mixed' => [['id' => 'n', 'label' => 'x', 'items' => [['label' => 'A', 'href' => '/a'], ['label' => 'B', 'pane' => 'b']]]];
        yield 'an item with neither href nor pane' => [['label' => 'x', 'items' => [['label' => 'A']]]];
        yield 'an item with both' => [['id' => 'n', 'items' => [['label' => 'A', 'href' => '/a', 'pane' => 'a']]]];
        yield 'two active items' => [['label' => 'x', 'items' => [['label' => 'A', 'href' => '/a', 'active' => true], ['label' => 'B', 'href' => '/b', 'active' => true]]]];
        yield 'an active item disabled' => [['id' => 'n', 'items' => [['label' => 'A', 'pane' => 'a', 'active' => true, 'disabled' => true], ['label' => 'B', 'pane' => 'b']]]];
        yield 'plain variant, removed' => [self::LINKS + ['variant' => 'plain']];
        yield 'blank item label' => [['label' => 'x', 'items' => [['label' => ' ', 'href' => '/a']]]];
        yield 'a pane that is no id' => [['id' => 'n', 'items' => [['label' => 'A', 'pane' => 'a b']]]];
        yield 'an id with a space' => [['id' => 'order tabs'] + self::TABS];
        yield 'unknown variant' => [self::LINKS + ['variant' => 'cards']];
        yield 'unknown size' => [self::LINKS + ['size' => 'lg']];
        yield 'fill and justified' => [self::LINKS + ['fill' => true, 'justified' => true]];
        yield 'vertical and scroll' => [self::LINKS + ['vertical' => true, 'scroll' => true]];
        yield 'unknown badge variant' => [['label' => 'x', 'items' => [['label' => 'A', 'href' => '/a', 'badge' => ['label' => '1', 'variant' => 'red']]]]];
        yield 'item attribute not scalar' => [['label' => 'x', 'items' => [['label' => 'A', 'href' => '/a', 'attr' => ['data-ps-x' => []]]]]];
        yield 'item attribute badly named' => [['label' => 'x', 'items' => [['label' => 'A', 'href' => '/a', 'attr' => ['Data X' => '1']]]]];
    }

    public function testPaneDefaults(): void
    {
        $this->assertEquals(['nav' => 'order-tabs', 'name' => 'status', 'active' => false], (new NavPane())->preMount(['nav' => 'order-tabs', 'name' => 'status']));
    }

    #[DataProvider('provideInvalidPanes')]
    public function testRejectsInvalidPanes(array $data, string $exception): void
    {
        $this->expectException($exception);

        (new NavPane())->preMount($data);
    }

    public static function provideInvalidPanes(): iterable
    {
        yield 'no nav' => [['name' => 'status'], MissingOptionsException::class];
        yield 'no name' => [['nav' => 'order-tabs'], MissingOptionsException::class];
        yield 'a nav that is no id' => [['nav' => 'order tabs', 'name' => 'status'], InvalidOptionsException::class];
        yield 'a nav starting with a digit' => [['nav' => '1tabs', 'name' => 'status'], InvalidOptionsException::class];
        yield 'a name that is no id' => [['nav' => 'order-tabs', 'name' => 'a b'], InvalidOptionsException::class];
        yield 'non boolean active' => [['nav' => 'order-tabs', 'name' => 'status', 'active' => 'yes'], InvalidOptionsException::class];
    }
}
