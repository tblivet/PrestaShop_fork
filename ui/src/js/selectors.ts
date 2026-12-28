/**
 * For the full copyright and license information, please view the
 * docs/licenses/LICENSE.txt file that was distributed with this source code.
 */

// JS hooks of the kit's components: data-ps-* attributes only, never CSS classes.
export default {
  // A <twig:ui:AddressFormatBuilder> (address-format-builder.ts): its hidden field, raw template, templates and parts
  addressFormatBuilder: '[data-ps-ref="address-format-builder"]',
  addressFormatInput: '[data-ps-ref="address-format-input"]',
  addressFormatRaw: '[data-ps-ref="address-format-raw"]',
  addressFormatMode: '[data-ps-action~="address-format-mode"]',
  addressFormatRawMode: '[data-ps-action~="address-format-mode"][data-ps-data-mode="raw"]',
  addressFormatLines: '[data-ps-target="address-format-lines"]',
  addressFormatLineTemplate: '[data-ps-ref="address-format-line-template"]',
  addressFormatChipTemplate: '[data-ps-ref="address-format-chip-template"]',
  addressFormatMissingTemplate: '[data-ps-ref="address-format-missing-template"]',
  addressFormatLine: '[data-ps-ref="address-format-line"]',
  addressFormatLineEmpty: '[data-ps-ref="address-format-line-empty"]',
  addressFormatChips: '[data-ps-target="address-format-chips"]',
  addressFormatChip: '[data-ps-ref="address-format-chip"]',
  addressFormatChipObject: '[data-ps-ref="address-format-chip-object"]',
  addressFormatChipSeparator: '[data-ps-ref="address-format-chip-separator"]',
  addressFormatChipField: '[data-ps-ref="address-format-chip-field"]',
  addressFormatMoveLine: '[data-ps-action~="address-format-move-line"]',
  addressFormatRemoveLine: '[data-ps-action~="address-format-remove-line"]',
  addressFormatMoveChip: '[data-ps-action~="address-format-move-chip"]',
  addressFormatRemoveChip: '[data-ps-action~="address-format-remove-chip"]',
  addressFormatAddLine: '[data-ps-action~="address-format-add-line"]',
  addressFormatAddField: '[data-ps-action~="address-format-add-field"]',
  addressFormatInsertMissing: '[data-ps-action~="address-format-insert-missing"]',
  addressFormatInsertAll: '[data-ps-action~="address-format-insert-all"]',
  addressFormatReset: '[data-ps-action~="address-format-reset"]',
  addressFormatClear: '[data-ps-action~="address-format-clear"]',
  addressFormatMissing: '[data-ps-ref="address-format-missing"]',
  addressFormatMissingCount: '[data-ps-ref="address-format-missing-count"]',
  addressFormatMissingFields: '[data-ps-target="address-format-missing-fields"]',
  addressFormatPreview: '[data-ps-target="address-format-preview"]',
  addressFormatPreviewEmpty: '[data-ps-ref="address-format-preview-empty"]',
  addressFormatPicker: '[data-ps-ref="address-format-picker"]',
  addressFormatSearch: '[data-ps-action~="address-format-search"]',
  addressFormatObject: '[data-ps-action~="address-format-object"]',
  addressFormatObjectMissing: '[data-ps-ref="address-format-object-missing"]',
  // A <twig:ui:Nav> item's counter badge: its number and the words screen readers get
  addressFormatObjectMissingCount: '[data-ps-ref="nav-badge-label"]',
  addressFormatObjectMissingText: '[data-ps-ref="nav-badge-description"]',
  addressFormatObjectFields: '[data-ps-ref="address-format-object-fields"]',
  addressFormatNoMatch: '[data-ps-ref="address-format-no-match"]',
  // The tab of the object whose fields show, the zone that makes a new line of a dropped field, the drop previews
  addressFormatActiveObject: '[data-ps-action~="address-format-object"][aria-selected="true"]',
  addressFormatNewLine: '[data-ps-ref="address-format-new-line"]',
  addressFormatGhost: '[data-ps-ref="address-format-ghost"]',
  addressFormatGhostChipTemplate: '[data-ps-ref="address-format-ghost-chip-template"]',
  addressFormatGhostLineTemplate: '[data-ps-ref="address-format-ghost-line-template"]',
  addressFormatGhostChips: '[data-ps-target="address-format-ghost-chips"]',
  // The hooks a copy in a ghost loses
  addressFormatHooked: '[data-ps-ref], [data-ps-action], [data-ps-target]',
  // The tray's title, its "Add at the end instead", and each pane's two lists: the fields to add, the placed ones
  addressFormatPickerTitle: '[data-ps-ref="address-format-picker-title"]',
  addressFormatPickerHelp: '[data-ps-ref="address-format-picker-help"]',
  addressFormatReleaseLine: '[data-ps-action~="address-format-release-line"]',
  addressFormatAddable: '[data-ps-target="address-format-addable"]',
  addressFormatPlaced: '[data-ps-target="address-format-placed"]',
  addressFormatPlacedGroup: '[data-ps-ref="address-format-placed-group"]',
  // In a line, what does not choose it: its buttons and its fields
  addressFormatLineControl: 'button, [data-ps-ref="address-format-chip"]',
  // A line or a field marked where a drag would drop (drop-before, drop-after, drop-into)
  addressFormatDropMark: '[data-ps-state|="drop"]',
  // Clicks that put a field in the format keep the line chosen for it
  addressFormatKeepsLine:
    '[data-ps-ref="address-format-line"], [data-ps-ref="address-format-picker"], [data-ps-action~="address-format-insert-missing"], [data-ps-action~="address-format-insert-all"]',
  passwordToggle: '[data-ps-action="toggle-password"]',
  // A translatable field of the kit form theme, its language menu's items and the language its button shows
  translatable: '[data-ps-ref="translatable"]',
  translatableLocale: '[data-ps-action~="translatable-locale"]',
  translatableCurrent: '[data-ps-ref="translatable-current"]',
  translatableInput: '[data-ps-ref="translatable-input"]',
  changeLanguageUrl: '[data-ps-data-change-language-url]',
  // data-ps-action can hold several behaviours ("submit-once validate")
  submitOnce: '[data-ps-action~="submit-once"]',
  validate: '[data-ps-action~="validate"]',
  clientError: '[data-ps-target="client-error"]',
  // <twig:ui:ShowcaseModal>, opened when the page loads
  showcaseModal: '[data-ps-ref="showcase-modal"]',
  kpiToRefresh: '[data-ps-ref="kpi"][data-ps-data-refresh-url]',
  kpiValue: '[data-ps-ref="kpi-value"]',
  paginationJump: '[data-ps-action~="pagination-jump"]',
  // The jump field's message, made by pagination-jump.ts
  paginationError: '[data-ps-target="pagination-error"]',
  // A <twig:ui:Grid>: its Clear filters, and the results summary its links land on
  gridResetFilters: '[data-ps-action~="grid-reset-filters"]',
  gridApplyFilters: '[data-ps-action~="grid-apply-filters"]',
  gridRefresh: '[data-ps-action~="grid-refresh"]',
  gridFilterRow: '[data-ps-ref="grid-filter-row"]',
  grid: '[data-ps-ref="grid"]',
  gridSelectAll: '[data-ps-action~="grid-select-all"]',
  gridSelectRow: '[data-ps-action~="grid-select-row"]',
  gridSelectionCount: '[data-ps-ref="grid-selection-count"]',
  gridBulk: '[data-ps-ref="grid-bulk"]',
  gridBulkActions: '[data-ps-ref="grid-bulk-actions"]',
  gridClearSelection: '[data-ps-action~="grid-clear-selection"]',
  gridBulkButton: '[data-ps-action~="grid-bulk-button"]',
  gridBulkModal: '[data-ps-action~="grid-bulk-modal"]',
  // A checked row's input, added to the bulk modal's form when it is sent
  gridBulkInput: '[data-ps-ref="grid-bulk-input"]',
  gridBulkInputs: '[data-ps-ref="grid-bulk-inputs"]',
  gridResults: '[data-ps-ref="grid-results"]',
  gridRowLink: '[data-ps-action~="grid-row-link"]',
  gridClickableCell: '[data-ps-ref~="grid-clickable-cell"]',
  // In a clickable cell, a click on one of these does not follow the row's link
  gridRowControl: 'a, button, input, select, textarea, label, [tabindex]',
  gridPreview: '[data-ps-action~="grid-preview"]',
  gridToggle: '[data-ps-action~="grid-toggle"]',
  // The cell of a toggle column: its spinner while the switch saves
  gridToggleCell: '[data-ps-ref~="grid-toggle-cell"]',
  gridPosition: '[data-ps-ref="grid-position"]',
  gridMove: '[data-ps-action~="grid-move"]',
  gridDrag: '[data-ps-action~="grid-drag"]',
  gridPreviewRow: '[data-ps-ref="grid-preview"]',
  // A grid's row, tinted for a moment once one of its switches is saved (grid-toggle.ts)
  gridRow: '[data-ps-ref="grid-row"]',
  gridActionForm: '[data-ps-ref="grid-action-form"]',
  gridPreviewContent: '[data-ps-target="grid-preview-content"]',
  gridPreviewRetry: '[data-ps-action~="grid-preview-retry"]',
  // A button or a link that asks first (confirm-dialog.ts), and the page's one <twig:ui:ConfirmDialog>
  confirmTrigger: '[data-ps-confirm]',
  confirmDialog: '[data-ps-ref="confirm-dialog"]',
  confirmMessage: '[data-ps-target="confirm-message"]',
  confirmAccept: '[data-ps-ref="confirm-accept"]',
  cardFooter: '[data-ps-ref="card-action-bar"]',
  trackChanges: '[data-ps-action~="track-changes"]',
  formChangesTemplate: '[data-ps-ref="form-changes-template"]',
  formChangesStatus: '[data-ps-ref="form-changes-status"]',
  confirmCancel: '[data-ps-ref="confirm-cancel"]',
  // A <twig:ui:Modal>'s title, a script can rename it
  modalTitle: '[data-ps-ref="modal-title"]',
  // The page's live regions (<twig:ui:Announcer>, announcer.ts): polite, and the alert for errors
  announcer: '[data-ps-target="announcer"]',
  announcerStatus: '[data-ps-ref="announcer-status"]',
  announcerAlert: '[data-ps-ref="announcer-alert"]',
  // The page's <twig:ui:ToastStack>, its template of each type and a toast's message (toast.ts)
  toastStack: '[data-ps-target="toast-stack"]',
  toastTemplate: '[data-ps-ref="toast-template"]',
  toastMessage: '[data-ps-ref="toast-message"]',
  toastClose: '[data-ps-ref="toast-close"]',
  // The page's content, where the focus goes when what had it goes away
  mainContent: '[data-ps-target="main-content"]',
  flashAlert: '[data-ps-ref="flash-alert"]',
  // A form-level error (ui_kit_layout.html.twig, form_errors): an expired token, a constraint on the whole form
  formError: '[data-ps-ref="form-error"]',
  // A field the server or the client marked invalid: its ARIA state, which form-validation.ts and the form theme set
  invalidField: 'form [aria-invalid="true"]',
  // What the keyboard can reach
  focusable:
    'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
  submitSpinner: '[data-ps-ref="submit-spinner"]',
  busyText: '[data-ps-ref="busy-text"]',
  // A button waiting for the server (busy-button.ts); a form being sent has data-ps-state="loading" too, not aria-disabled
  busyButton: '[data-ps-state="loading"][aria-disabled="true"]',
  headerSearch: '[data-ps-ref="header-search"]',
  headerSearchInput: '[data-ps-ref="header-search-input"]',
  headerSearchScope: '[data-ps-ref="header-search-scope"]',
  headerSearchScopeIcon: '[data-ps-ref="header-search-scope-icon"]',
  headerSearchType: '[data-ps-ref="header-search-type"]',
  setSearchType: '[data-ps-action="set-search-type"]',
  notifications: '[data-ps-ref="notifications"]',
  notificationsTotal: '[data-ps-ref="notifications-total"]',
  notificationsCount: '[data-ps-ref="notifications-count"]',
  notificationsList: '[data-ps-ref="notifications-list"]',
  notificationsPanel: '[data-ps-ref="notifications-panel"]',
  notificationsEmpty: '[data-ps-ref="notifications-empty"]',
  notificationsEmptyTitle: '[data-ps-ref="notifications-empty-title"]',
  notificationsEmptyTip: '[data-ps-ref="notifications-empty-tip"]',
  notificationsIcons: '[data-ps-ref="notifications-icons"]',
  filterNotifications: '[data-ps-action="filter-notifications"]',
  quickAccess: '[data-ps-ref="quick-access"]',
  quickAccessLink: '[data-ps-ref="quick-access-link"]',
  addQuickAccess: '[data-ps-action="add-quick-access"]',
  removeQuickAccess: '[data-ps-action="remove-quick-access"]',
  confirmRemoveQuickAccess: '[data-ps-action="confirm-remove-quick-access"]',
  quickAccessAdd: '[data-ps-ref="quick-access-add"]',
  quickAccessAddForm: '[data-ps-ref="quick-access-add-form"]',
  quickAccessName: '[data-ps-ref="quick-access-name"]',
  quickAccessNewTab: '[data-ps-ref="quick-access-new-tab"]',
  quickAccessError: '[data-ps-ref="quick-access-error"]',
  helpPanel: '[data-ps-ref="help-panel"]',
  helpPanelFrame: '[data-ps-target="help-panel-frame"]',
  // <twig:ui:MultistoreHeader>'s switcher (multistore-header.ts)
  multistoreSwitcher: '[data-ps-ref="multistore-switcher"]',
  multistoreFilter: '[data-ps-action~="multistore-filter"]',
  multistoreFilterClear: '[data-ps-action~="multistore-filter-clear"]',
  multistoreCount: '[data-ps-target="multistore-count"]',
  multistoreList: '[data-ps-target="multistore-list"]',
  multistoreGroup: '[data-ps-ref="multistore-group"]',
  multistoreEntry: '[data-ps-ref="multistore-entry"]',
  multistoreEmpty: '[data-ps-ref="multistore-empty"]',
  multistoreSwitch: '[data-ps-action~="multistore-switch"]',
  multistoreCurrent: '[data-ps-target="multistore-current"]',
  // <twig:ui:MultistoreField> (multistore-field.ts)
  multistoreField: '[data-ps-ref="multistore-field"]',
  multistoreOverride: '[data-ps-action~="multistore-override"]',
  multistoreFieldHint: '[data-ps-ref="multistore-field-hint"]',
  multistoreFieldControl: '[data-ps-ref="multistore-field-control"]',
  // The fields a fieldset holds
  formControls: 'input, select, textarea',
  // A form row that applies only while a switch or a checkbox is on, or a list has a value (field-dependency.ts)
  // What changing a list means, shown under it while its value is not saved (change-warning.ts)
  changeWarning: '[data-ps-ref="change-warning"]',
  fieldDependent: '[data-ps-ref~="field-dependent"]',
  notApplicable: '[data-ps-ref~="field-dependent"][hidden]',
  // A form row whose select lists the choices of another field's value (dependent-choices.ts)
  dependentChoices: '[data-ps-ref="dependent-choices"]',
  dependentChoicesField: 'select',
  // The currency form: its rows filled with a known currency's data, what it says meanwhile, and the button that restores
  // the default values (currency-form.ts)
  currencyForm: '[data-ps-ref="currency-form"]',
  currencyFields: '[data-ps-ref~="currency-field"]',
  currencyChoice: '[data-ps-action~="currency-choice"]',
  currencyNotListed: '[data-ps-action~="currency-not-listed"]',
  currencyHelp: '[data-ps-ref="currency-help"]',
  currencyLoading: '[data-ps-ref="currency-loading"]',
  currencyRestore: '[data-ps-action~="currency-restore"]',
  // The character count under a field (character-count.ts, the kit theme's character_count block)
  characterCount: '[data-ps-ref="character-count"]',
  characterCountShown: '[data-ps-target="character-count-shown"]',
  characterCountLeft: '[data-ps-target="character-count-left"]',
  characterCountCurrent: '[data-ps-target="character-count-current"]',
  // A rich text field (rich-text.ts, the kit theme's formatted_textarea_widget block)
  richText: '[data-ps-ref~="rich-text"]',
  // TinyMCE's own class: its buttons have no hook
  richTextButton: '.mce-btn[aria-label]',
  // A box that ticks all the others of its group (check-all.ts): <twig:ui:CheckGroup selectAll>, <twig:ui:ShopTree>
  checkAllGroup: '[data-ps-ref~="check-all-group"]',
  checkAll: '[data-ps-action~="check-all"]',
  checkAllBox: '[type="checkbox"]:not([data-ps-action~="check-all"])',
  checkAllCount: '[data-ps-ref~="check-all-count"]',
  quickAccessErrorMessage: '[data-ps-ref="quick-access-error-message"]',
  quickAccessRemove: '[data-ps-ref="quick-access-remove"]',
  quickAccessRemoveMessage: '[data-ps-ref="quick-access-remove-message"]',
  quickAccessRemoveError: '[data-ps-ref="quick-access-remove-error"]',
  quickAccessRemoveErrorMessage: '[data-ps-ref="quick-access-remove-error-message"]',
  // Bootstrap's own attributes: its plugins read their options from data-bs-*
  // data-ps-action="tooltip": the box of a dropdown (Bootstrap allows one component per element, so not on its toggle)
  tooltip: '[data-bs-toggle="tooltip"], [data-ps-action~="tooltip"]',
  dropdownTooltip: '[data-ps-action~="tooltip"]',
  scrollFade: '[data-ps-action~="scroll-fade"]',
  stickyState: '[data-ps-action~="sticky-state"]',
  // A kit menu (<twig:ui:DropdownMenu>, the notifications panel), beside its toggle: shown in the top layer
  dropdownMenuOfToggle: ':scope > [popover]',
  // A kit menu, from one of its items
  dropdownMenu: '[popover]',
  // What acts in a menu, so a click on it closes the menu
  dropdownAction: 'a, button, [role="menuitem"]',
  openDropdownToggle: '[data-bs-toggle="dropdown"][aria-expanded="true"]',
  dropdownToggle: '[data-bs-toggle="dropdown"]',
} as const;
