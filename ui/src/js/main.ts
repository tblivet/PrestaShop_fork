/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
import '../scss/main.scss';
import * as bootstrap from 'bootstrap';
import initAlertDismissFocus from './components/alert-dismiss-focus';
import initAnnouncer from './components/announcer';
import initBusyButtons from './components/busy-button';
import initConfirmDialog from './components/confirm-dialog';
import initDropdownInsideClick from './components/dropdown-inside-click';
import initDropdownReturnFocus from './components/dropdown-return-focus';
import initDropdownTopLayer from './components/dropdown-top-layer';
import initFormValidation from './components/form-validation';
import initModalReturnFocus from './components/modal-return-focus';
import initSubmitOnce from './components/submit-once';
import initTooltips from './components/tooltips';
import initTranslatableFields from './components/translatable-field';
import registerJqueryPlugins from './compat/jquery-plugins';

// Single Bootstrap instance shared with the back-office bundles.
window.bootstrap = bootstrap;

registerJqueryPlugins(bootstrap);
initAnnouncer();
initTranslatableFields();
initFormValidation();
initModalReturnFocus();
initConfirmDialog(bootstrap.Modal, bootstrap.Dropdown);
initDropdownTopLayer(bootstrap.Dropdown);
initDropdownInsideClick();
initDropdownReturnFocus();
// The bell is rendered after this script (in <head>)
initBusyButtons();
initSubmitOnce();
initAlertDismissFocus();
initTooltips(bootstrap.Tooltip);
// The script loads in <head>: the boxes are not there yet
// The script loads in <head>: wait for the page
