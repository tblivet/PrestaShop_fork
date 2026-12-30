<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace Tests\Unit\Adapter\Language;

use PHPUnit\Framework\TestCase;
use PrestaShop\PrestaShop\Adapter\Language\LanguageCopier;
use PrestaShop\PrestaShop\Adapter\Language\LanguageDataProvider;
use PrestaShop\PrestaShop\Core\Addon\Theme\Theme;
use PrestaShop\PrestaShop\Core\Addon\Theme\ThemeCollection;
use PrestaShop\PrestaShop\Core\Language\Copier\LanguageCopierConfig;
use Symfony\Component\Filesystem\Exception\IOException;
use Symfony\Component\Filesystem\Filesystem;

class LanguageCopierTest extends TestCase
{
    public function testTheSummaryComesBeforeTheFilesNotCopied(): void
    {
        $dataProvider = $this->createMock(LanguageDataProvider::class);
        $dataProvider->method('getFilesList')->willReturn([
            '/mails/fr/account.html' => '/mails/de/account.html',
            '/mails/fr/payment.html' => '/mails/de/payment.html',
        ]);
        $filesystem = $this->createMock(Filesystem::class);
        $filesystem->method('copy')->willThrowException(new IOException('Missing file'));
        $theme = $this->createMock(Theme::class);
        $theme->method('getName')->willReturn('classic');

        $errors = (new LanguageCopier($dataProvider, $filesystem, ThemeCollection::createFrom([$theme])))
            ->copy(new LanguageCopierConfig('classic', 'fr', 'classic', 'de'));

        $this->assertCount(3, $errors);
        $this->assertSame('A part of the data has been copied but some of the language files could not be found.', $errors[0]['key']);
        $this->assertSame('/mails/fr/account.html', $errors[1]['parameters']['%source%']);
        $this->assertSame('/mails/fr/payment.html', $errors[2]['parameters']['%source%']);
    }
}
