/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { shared } from '../vite.config.js';

export default defineConfig({
  ...shared,
  server: {
    // ui/, and the page templates a story shows as they are (Pages/Login)
    fs: { allow: ['..', '../../src/PrestaShopBundle/Resources/views/Admin'].map((path) => fileURLToPath(new URL(path, import.meta.url))) },
  },
});
