/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */
import '../scss/main.scss';
import * as bootstrap from 'bootstrap';
import initAddressFormatBuilders from './components/address-format-builder';
import initAlertDismissFocus from './components/alert-dismiss-focus';
import initAnnouncer from './components/announcer';
import initBusyButtons from './components/busy-button';
import initChangeWarnings from './components/change-warning';
import initCharacterCount from './components/character-count';
import initConfirmDialog from './components/confirm-dialog';
import initPasswordToggle from './components/password-toggle';
import initDropdownInsideClick from './components/dropdown-inside-click';
import initDropdownReturnFocus from './components/dropdown-return-focus';
import initDropdownTopLayer from './components/dropdown-top-layer';
import initCurrencyForm from './components/currency-form';
import initDependentChoices from './components/dependent-choices';
import initFieldDependencies from './components/field-dependency';
import initFlashMessages from './components/flash-messages';
import initFormValidation from './components/form-validation';
import initGridBulk from './components/grid-bulk';
import initGridFilters from './components/grid-filters';
import initGridPosition from './components/grid-position';
import initGridPreview from './components/grid-preview';
import initGridRowLink from './components/grid-row-link';
import initGridSelection from './components/grid-selection';
import initGridToggle from './components/grid-toggle';
import initHeaderSearch from './components/header-search';
import initHelpPanel from './components/help-panel';
import initKpis from './components/kpi';
import initNotifications from './components/notifications';
import initModalReturnFocus from './components/modal-return-focus';
import initMultistoreFields from './components/multistore-field';
import initMultistoreHeader from './components/multistore-header';
import initCheckAll from './components/check-all';
import initPaginationJump from './components/pagination-jump';
import initQuickAccess from './components/quick-access';
import initRichText from './components/rich-text';
import initScrollFade from './components/scroll-fade';
import initStickyState from './components/sticky-state';
import initFormChanges from './components/form-changes';
import initShowcaseModals from './components/showcase-modal';
import focusOnLoad from './components/load-focus';
import initSubmitOnce from './components/submit-once';
import initToasts from './components/toast';
import initTooltips from './components/tooltips';
import initTranslatableFields from './components/translatable-field';
import initTranslationEditors from './components/translation-editor';
import registerJqueryPlugins from './compat/jquery-plugins';

// Single Bootstrap instance shared with the back-office bundles.
window.bootstrap = bootstrap;

registerJqueryPlugins(bootstrap);
initAnnouncer();
initToasts(bootstrap.Toast);
initPasswordToggle();
initTranslatableFields();
initFormValidation();
initHeaderSearch();
initHelpPanel();
initMultistoreHeader();
initMultistoreFields();
initDependentChoices();
initCurrencyForm();
initCharacterCount();
initFieldDependencies();
initChangeWarnings();
initCheckAll();
initQuickAccess(bootstrap.Modal);
initModalReturnFocus();
initPaginationJump();
initConfirmDialog(bootstrap.Modal, bootstrap.Dropdown);
initDropdownTopLayer(bootstrap.Dropdown);
initDropdownInsideClick();
initDropdownReturnFocus();
initGridFilters();
initGridBulk();
initGridPosition();
initGridPreview();
initGridRowLink();
initGridToggle();
document.addEventListener('DOMContentLoaded', initGridSelection);
// The bell is rendered after this script (in <head>)
document.addEventListener('DOMContentLoaded', initNotifications);
initBusyButtons();
initSubmitOnce();
initAlertDismissFocus();
initFlashMessages();
initTooltips(bootstrap.Tooltip);
// The script loads in <head>: the boxes are not there yet
document.addEventListener('DOMContentLoaded', initScrollFade);
document.addEventListener('DOMContentLoaded', initStickyState);
document.addEventListener('DOMContentLoaded', () => initShowcaseModals(bootstrap.Modal));
document.addEventListener('DOMContentLoaded', () => initKpis());
document.addEventListener('DOMContentLoaded', () => initAddressFormatBuilders());
document.addEventListener('DOMContentLoaded', () => initRichText());
document.addEventListener('DOMContentLoaded', () => initTranslationEditors(bootstrap.Modal));
// After the scripts that set fields on load (the address format builder): what the page opened with
document.addEventListener('DOMContentLoaded', initFormChanges);
// The script loads in <head>: wait for the page
document.addEventListener('DOMContentLoaded', focusOnLoad);
