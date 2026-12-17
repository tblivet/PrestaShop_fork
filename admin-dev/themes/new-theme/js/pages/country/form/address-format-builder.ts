/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

import {initAllAddressFormatBuilders} from '@pages/country/components/initAddressFormatBuilder';

const {$} = window;

// The old theme's Vue address format builder, in its own bundle: only pages without the /ui kit load it (the kit renders
// <twig:ui:AddressFormatBuilder> and its own script)
$(() => {
  initAllAddressFormatBuilders();
});
