<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace Tests\Integration\PrestaShopBundle\Twig\Component\Ui;

use Symfony\Bundle\FrameworkBundle\Test\KernelTestCase;

class FileFieldComponentTest extends KernelTestCase
{
    public function testTheInputAlone(): void
    {
        $this->assertSame('<div class="ps-file-field"><input type="file" id="flag"></div>', $this->render(''));
    }

    public function testTheImageItReplacesComesFirst(): void
    {
        $this->assertSame(
            '<div class="ps-file-field"><div class="ps-file-field__current"><span class="ps-file-field__frame"><img class="ps-file-field__image" src="/img/l/1.jpg?1" alt=""></span><span class="ps-file-field__caption">Current image</span></div><input type="file" id="flag"></div>',
            $this->render('image="/img/l/1.jpg?1"')
        );
    }

    private function render(string $attributes): string
    {
        self::bootKernel();

        return preg_replace('#>\s+<#', '><', trim(static::getContainer()->get('twig')->createTemplate(
            '<twig:ui:FileField ' . $attributes . '><input type="file" id="flag"></twig:ui:FileField>'
        )->render()));
    }
}
