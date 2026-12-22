<?php
/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

declare(strict_types=1);

namespace Tests\Integration\PrestaShopBundle\Twig\Component\Ui;

use PHPUnit\Framework\Attributes\After;
use PHPUnit\Framework\Attributes\Before;
use PrestaShop\PrestaShop\Core\Feature\TokenInUrls;

/**
 * The security token added to back office URLs depends on the environment (a local shop may turn it off): off for the
 * tests that compare a component's links, so they pass everywhere.
 */
trait NoTokenInUrls
{
    private string|false $tokenInUrls = false;

    #[Before]
    protected function turnTokenInUrlsOff(): void
    {
        $this->tokenInUrls = getenv(TokenInUrls::ENV_VAR);
        putenv(TokenInUrls::ENV_VAR . '=' . TokenInUrls::DISABLED);
    }

    #[After]
    protected function restoreTokenInUrls(): void
    {
        putenv(false === $this->tokenInUrls ? TokenInUrls::ENV_VAR : TokenInUrls::ENV_VAR . '=' . $this->tokenInUrls);
    }
}
