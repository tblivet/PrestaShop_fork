# /ui kit — changes for others

What a rework changes for code that is not the kit: modules (classes, ids, hooks they target), the Bootstrap 4 theme, the Playwright campaigns and `ui-testing-library` (adapted in one pass at the end, `DECISIONS.md` #7), and translators. Every rework adds an entry; newest last.

Each entry: the page or component, then only the sections that apply.

- **Markup**: classes, ids and elements removed or renamed (old → new), new `data-ps-*` hooks tests can use.
- **Hooks**: moved or removed hooks.
- **Behaviour**: what a user or a test sees work differently.
- **Strings**: old → new, per domain. New strings are listed by `node ui/.ai/bin/missing-translations.mjs`.
- **Old theme**: what breaks with `PS_UI_KIT=0`.

## Login, password reset and required actions — 2026-10-30 to 2026-11-03

`Login/Ui/{login,reset_password,required_actions}.html.twig`, `Layout/Ui/login_layout.html.twig`, `LoginController`, `Form/Admin/Login/*Type`.

**Markup**
- Kit pages: Bootstrap 5 markup with the `ps-login` block; no `.alert-text`, `#login-footer` or prestakit classes. Flash alerts are `<twig:ui:Alert>` with `data-ps-ref="flash-alert"`.
- New hooks, rendered by the form types in both themes: `data-ps-ref` `login-form`, `forgot-password-form`, `reset-password-form`, `new-password`, `new-password-confirmation`, `reset-password-submit`; `data-ps-action` `show-forgot-password`, `cancel-forgot-password`, `toggle-password`; `data-ps-target="password-mismatch"`. Existing ids (`#login_form`, `#forgot_password_form`, `#forgot-password-link`, `#reset_password_new_password_first`…) are kept.
- Password feedback helper (`Helpers/password_feedback.html.twig`, also on the Employee and Customer forms): `password-strength-feedback`, `progress-container`, `progress-bar`, `password-strength-text`, `password-requirements*` and `#password-feedback` → `ps-password-feedback` BEM block with `data-ps-ref` hooks (`password-feedback`, `password-strength-bar`, `password-strength-text`, `password-requirement-length`, `password-requirement-score`) and `data-ps-state` (`met`, `unmet`, `failed`; bar `weak`, `average`, `strong`).
- Reset confirmation field: `data-invalid-password` → `data-ps-data-mismatch`.
- Kit form errors: field errors are `#<field id>_error` linked by `aria-describedby`, fields in error carry `aria-invalid="true"`; form-level errors (CSRF) are an alert `#<form id>_error`.
- Alerts (`<twig:ui:Alert>`): `role="status"` except `danger` (`role="alert"`); icon `size="lg"` (20px) centred on the first line by `.ps-alert__icon`.
- Logo `alt` is "PrestaShop" (was the shop name); social links have translated `aria-label`.

**Behaviour**
- The reset button is never disabled; an invalid submit is blocked and moves focus to the first field to fix.
- The password mismatch shows under the confirmation field when it loses focus or on submit (client), and under the confirmation field from the server (was above the fields).
- A too-long password fails the length rule and hides the strength label.
- The password field state is `aria-invalid`, no more `border-success` / `border-danger` classes (Employee and Customer forms too).
- A throttled reset request shows the same "Check your inbox" message as a sent link (was a throttle error revealing that the account exists).

**Strings** (`Admin.Login.Feature`, `Admin.Login.Notification`, `Admin.Advparameters.*`, `Admin.Notifications.Error`)
- "Log in" → "Sign in"; "Stay logged in" → "Stay signed in"; "I forgot my password" → "Forgot your password?"; new title "Sign in to your back office".
- "The employee does not exist, or the password provided is incorrect." → "The email address or password is incorrect."
- "Please, check your mailbox." + "If this email address has been registered in our store, you will receive a link to reset your password." → "Check your inbox." + "If an account exists for this email address, you'll receive a link to reset your password." + "You can request a new link every %count% hours." (or hour / minutes / minute).
- "You can reset your password every %interval% minute(s) only. Please try again later." → removed (see Behaviour).
- "The password has been changed successfully." → "Your password has been changed. You can now sign in."
- "Your password reset request expired. Please start again." → "Your reset link has expired. Request a new one."
- "An error occurred while attempting to reset your password." → "We couldn't reset your password. Try again later."
- "Password should be at least %num% characters long." (help) → "Use between %d and %d characters"; "Confirm password" → "Confirm new password"; "The confirmation password doesn't match." → "The passwords don't match." (also the server message).
- Required actions: "For security reasons, you cannot connect to the back office until you have:" → "For security reasons, do the following before you sign in:"; "deleted the /install folder" → "Delete the /install folder."; "renamed the /admin folder (e.g. %s)" → "Rename the /admin folder, for example to %s"; "SSL is activated. Please connect using the following link to [1]log in to secure mode (https://)[/1]" → "SSL is on: [1]sign in over a secure connection (https://)[/1]."; new title "Finish securing your shop".
- "SSL is activated. However, your IP is allowed to enter unsecure mode for maintenance or local IP issues." → "SSL is on, but your IP address is allowed to sign in without it, for maintenance or local access."
- CSRF error on the reset forms → "This page has expired. Try again."

**Old theme**
- The Bootstrap 4 login pages use the same form types and scripts: they get the new strings and behaviour, not the new look. Not re-checked with `PS_UI_KIT=0` since 2026-11-03.

## Flash messages component — 2026-11-03

`<twig:ui:FlashMessages>` (`Twig/Component/Ui/FlashMessages.php`, `Admin/Component/Ui/flash_messages.html.twig`) replaces `Admin/Layout/Ui/_flash_alerts.html.twig`.

**Markup**
- `Layout/Ui/_flash_alerts.html.twig` removed: include `<twig:ui:FlashMessages/>` instead.
- The alerts are now wrapped in `<div class="ps-flash-messages" data-ps-ref="flash-messages">`, which spaces them; each alert keeps `data-ps-ref="flash-alert"` and loses its bottom margin. Nothing is rendered when there is no message.
- Login SCSS targets `.ps-flash-messages` instead of `.alert` after the title.

**Old theme**
- Unchanged: `Admin/layout.html.twig` and `Layout/login_layout.html.twig` keep their own flash macros.

## Password field and the `password_widget` block — 2026-11-03

`<twig:ui:PasswordField>` (`Twig/Component/Ui/PasswordField.php`, `Admin/Component/Ui/password_field.html.twig`, `ui/src/scss/components/_password-field.scss`): a password input with its own show/hide button. The kit form theme renders every `PasswordType` through it (`password_widget` block in `ui_kit_layout.html.twig`).

**Markup**
- `Login/Ui/_password_toggle.html.twig` removed; the login and reset templates no longer write the input group or the button: `{{ form_widget(form.password) }}` renders both.
- The group gets the `ps-password-field` block, the button `ps-password-field__toggle` (plus `justify-content-center`). It holds both icons (`visibility`, and `visibility_off` with `ps-password-field__icon--shown`); CSS shows one from `aria-pressed`, and `password-toggle.js` only flips `aria-pressed` and the input type (it used to rewrite the icon found by `[aria-hidden="true"]`).
- Reset page: the password mismatch message moved out of the input group, right after it; the kit shows it through `.input-group:has(> .form-control[aria-invalid="true"]) ~ .invalid-feedback`.

**Behaviour**
- Every password field rendered by a kit form has the show/hide button, not only the login and reset pages.

## SCSS block names and the login page root — 2026-11-04

**Markup**
- Login pages: `<main class="ps-page ps-page--bg-subtle ps-page--login">` → `<main class="ps-page ps-page--bg-subtle ps-page--login ps-login">`. `ps-page--login` stays as the page wrapper's name, unstyled; the padding moved to the `ps-login` block.

## Login review: the 4 major findings — 2026-11-04

**Markup**
- Login page: the "Forgot your password?" trigger is a `<button type="button" class="btn btn-link …">` with `aria-controls` (was an `<a href="#forgotten_password">`); its id and `data-ps-action="show-forgot-password"` are kept.
- Kit form theme (`email_widget`): every email field is followed by an empty `<div class="invalid-feedback" id="<id>_client_error" role="status" data-ps-target="email-error">`, linked by `aria-describedby`.
- Password feedback helper: the strength tip is a `<p class="ps-password-feedback__tip" data-ps-ref="password-tip">` right under the "Minimum strength required" requirement, indented to its text (it was a Bootstrap popover on the field); `data-ps-data-translations` keeps the 5 strength labels, the tips moved to `data-ps-data-feedback`, keyed by @zxcvbn-ts ids. Employee and Customer forms get the same.
- Kit CSS: `aria-invalid` fields show Bootstrap's error icon, a select too (`.form-select[aria-invalid="true"]`, its red edge and the icon before its arrow, as `.form-select.is-invalid`); empty `.invalid-feedback` slots are hidden; buttons get a focus ring with a gap in the page color, then the button color at 50% (`DECISIONS.md` #29).

**Behaviour**
- Password tips show again: they never did with @zxcvbn-ts v3, whose sentences did not match the translation keys. One line, the warning (why) then the first suggestion (how), while the strength requirement is unmet. The warning is also announced.
- Below the required strength, the strength label names it: "Average (Strong required)" (new string `%s (%s required)`, `Admin.Advparameters.Feature`).
- Kit login page: an invalid email shows its message under the field and sets `aria-invalid`, on change and on a blocked submit; the Bootstrap 4 page keeps `EmailInput` (moved to `pages/login/index.ts`).
- Opening the forgot-password panel moves focus to its email field; Cancel moves it back to the trigger.


## Login review 4: every finding — 2026-11-04

`ui:Alert`, `ui:PasswordField`, kit JS (`submit-once`, `alert-dismiss-focus`, `server-error-focus`), `_icon-link.scss`, login pages, `LoginController`, `ResetPasswordType`.

**Markup**
- `ui:Alert`: root gets `ps-alert`, the text next to the icon `ps-alert__content`; no outer margin any more (`$alert-margin-bottom: 0`, kit-wide), so `mb-0` on alerts and the `.ps-flash-messages > .alert` reset are gone. Long words break inside the box; links in a message take the alert link color.
- `ui:PasswordField`: new `label` prop, set by the form theme; the button name is "Show password: <label>" (was "Show password" for every field).
- Login pages: the submit buttons are `btn-primary w-100` (`ps-login__submit` removed); `ps-login__form-group--end` → `text-end`; `ps-login__form-actions` → `d-flex flex-column flex-sm-row justify-content-sm-end gap-2` (stacked in reading order on mobile, so focus follows what is seen); layout utilities replace the logo, copyright, social and back link styles. Forms carry `data-ps-action="submit-once"`.
- Forgot panel: new intro line `ps-login__intro`, linked to the email field. Reset page: "Back to sign in" link, and an empty `#<new password id>_policy` slot (`data-ps-target="password-policy-error"`). Required actions: a "Check again" button under the alert.
- Password checklist: items align their icon with the first line (`align-items-start`); the icon really gets its 1.125em size now (the icon font used to override it), so the tip indent is 1.375rem.
- Icon links (kit-wide): the icon is sized to the text (1.25em) and stays on the first line when the text wraps.

**Behaviour**
- A focused alert shows the kit focus ring.
- Kit, every page: a busy submit button (spinner, `aria-busy`, `aria-disabled`) on `submit-once` forms, and a second submit is ignored; after the server renders a form with errors, focus goes to the first invalid field, otherwise to the danger alert in the form; closing an alert moves focus to the next focusable element.
- Expired reset link and a failed reset-link email: back on the forgot password panel (`/login?forgot_password=1`), not the sign-in panel.
- Email check: on submit, then live once shown (no message on blur that moves the button being clicked).
- New password: red only once the field is left or a submit blocked, never while typing a first value or when empty; a submit blocked by the policy says "Choose a password that meets the requirements."

**Strings** (`Admin.Login.Feature`, `Admin.Login.Notification`, `Admin.Actions`)
- Send failure: "We couldn't reset your password. Try again later." → "We couldn't send the reset link. Try again later." (the reset failure keeps the former).
- "Rename the /admin folder, for example to %s" → "…%s." with the name in `<code>`; "Check your inbox." is bold.
- Server length errors "This field cannot be shorter/longer than %limit% characters" → "Use between %min% and %max% characters."
- New: "Enter your email address and we'll send you a link to reset your password.", "Check again", "Back to sign in", "Choose a password that meets the requirements.", "Show password: %label%".

**Old theme**
- `Login/reset_password.html.twig` and the Employee and Customer forms share the password handler: the invalid state also waits for the field to be left there.

## Login review 5: code contrast, button order, email error — 2026-11-04

**Markup**
- Kit alerts: `code` takes the alert text color (Bootstrap's pink was 3.88:1 on the warning tint).
- Required actions: the alert and the "Check again" button sit in a `d-flex flex-column gap-3` stack (was `d-grid`, whose column grew with the long folder name and overflowed the card at 375 px).
- Forgot panel: the stacked buttons on mobile follow the reading order (Cancel, then Send reset link), like the focus order.

**Strings** (`Admin.Notifications.Error`)
- Sign-in and forgot password email fields: "Invalid email address." (client) and Symfony's "This value is not a valid email address." (server) → "Enter a valid email address, like name@example.com." for both.


## Kit rules #30-32 on the login pages — 2026-11-05

Kit form theme (`ui_kit_layout.html.twig`), kit JS (`form-validation.js`, `load-focus.js`, was `server-error-focus.js`), login layout and pages, login form types.

**Markup**
- Every kit form gets `novalidate` and `validate` in its `data-ps-action` (a token list now: "submit-once validate"; kit selectors use `~=`).
- Email and password fields of kit forms: one client error slot, `#<id>_client_error` with `data-ps-target="client-error"` (was `data-ps-target="email-error"` on email fields only), linked by `aria-describedby`; its words come from the field's `data-required-message` / `data-invalid-message`.
- Login panels: `h1` gets `data-ps-ref="panel-title"`. Kit login pages: `<title>` is "<page title> • <shop name>" (was the shop name); the old theme keeps the shop name.

**Behaviour**
- No browser validation bubble on kit forms: an empty required field or a malformed email gets the kit message under the field on submit, then live while typing. `login-page.ts` no longer has its own email check.
- After a submit or a redirect, focus goes to the first field in error, otherwise to the first flash message of any type (was danger alerts only), so "Check your inbox" and "Your password has been changed" are read.
- Switching between sign in and forgot password updates the document title.

**Strings** (`Admin.Notifications.Error`)
- New: "Enter your email address.", "Enter your password.", "Enter a new password.", "Confirm your new password.", and the kit default "This field is required.". Server: `NotBlank` with the same words on the forgot password email and the new password.

## Stories in sync with the Twig components — 2026-11-05

**Markup**
- Alert story: controls named after the props (`type`, `icon`, `dismissible`, content; was `variant`, `message`), docs in the Twig usage / Props / Do-Don't / States form, new state with a first sentence in `<strong>` (no title prop: emphasis is message content).
- FlashMessages story: current alert markup (`ps-alert`, `ps-alert__content`), a `types` control, the info type.
- PasswordField story: a `label` control.
- `node ui/.ai/bin/story-parity.mjs` checks that every component prop is in its story; the lint CI runs it.

## Password filled without typing, alert line breaks — 2026-11-05

**Behaviour**
- Password strength and policy (reset page, Employee and Customer forms, the Employee change-password control): checked on `input` (was `keyup`), so a paste, a password manager, a suggested password or dictation is checked too; such a password was refused as not meeting the requirements.
- Alerts: `text-wrap: pretty`, so a short last word does not sit alone on its line.
- Busy buttons (kit-wide): `data-ps-state="loading"` on the button (set by `submit-once.js`, usable by any script) lays the spinner over the label, which stays in place with a transparent text fill, so the button keeps its size and the buttons beside it do not move (the spinner used to be inserted before the label and widen the button). Shown in the Button "States" story.

## Stories show their Twig code, checked against the components — 2026-11-06

**Markup**
- Every story of a `<twig:ui:*>` component (Alert, FlashMessages, PasswordField, Layout:Stack, Layout:Cluster, Layout:Tiles) shows its Twig call under the HTML in "Show code", and the controls table shows each prop's default.
- `StoryMarkupTest` renders each story's Twig code through the real component and fails when the story HTML differs; `node ui/.ai/bin/story-markup.mjs` rewrites its snapshot after a story or template change, and `story-parity.mjs` (lint CI) fails when the snapshot is stale or a story has no Twig code.

## Login pages on the layouts — 2026-11-06

`Layout/Ui/login_layout.html.twig`, `Login/Ui/{login,reset_password,required_actions}.html.twig`, `pages/_login.scss`, the login playground mockup.

**Markup**
- `.ps-login__container` and `.ps-login__card-body` are `<twig:ui:Layout:Stack>` (gap `xl` and `md`), `.ps-login__social` a `<twig:ui:Layout:Cluster>`, grouped with `.ps-login__copyright` in a new `.ps-login__footer` (`<twig:ui:Layout:Stack gap="lg">`); each form holds a header stack (title, flash messages, form errors, intro) and a fields stack inside a `gap="lg"` stack; the forgot password buttons are a `<twig:ui:Layout:Cluster stackBelow="sm">`. Classes, ids and `data-ps-*` hooks are kept.
- The `displayAdminLogin` hook moves from under the card into it, as the card body's last block in `.ps-login__modules` (top border), printed only when a module returns content. Module markup that relied on sitting outside the card now gets the card's padding and width.
- An emptied `<twig:ui:FlashMessages>` (last alert closed, or removed by the login script) is hidden, so it no longer leaves a gap in its layout.
- `.ps-login__form` no longer lays out its children (no grid); `.ps-login__title`, `.ps-login__intro`, `.ps-login__logo-big` and `.ps-login__copyright` have no margins (titles and intro get `mb-0`).

**Behaviour**
- Spacing on the gap scale: title to first field 2rem → 1.5rem, a flash message to the first field 1rem → 1.5rem, logo to title 0.75rem → 1rem, card to copyright 2rem → 3rem, copyright to social links unchanged (1.5rem), required actions title to alert 2rem → 1.5rem.

## Icons as SVG: `<twig:ui:Icon>` — 2026-11-12

`Twig/Component/Ui/Icon.php`, `Component/Ui/icon.html.twig`, `components/_icon.scss`, `ui/icons/`, and every kit icon: Alert, FlashMessages, PasswordField, the password requirements, the login layout.

**Markup**
- Kit icons are inline `<svg class="ps-icon …">` instead of `<i>`/`<span class="material-symbols-outlined">` (back link, password toggle, password requirements) or `<svg>` from `bi:*` files (alerts, flash messages, social links).
- `<twig:ui:Alert icon="…">` takes a Material Symbols name, shown filled: `bi:x-circle-fill` → `cancel`, `bi:check-circle-fill` → `check_circle`, `bi:exclamation-triangle-fill` → `warning`, `bi:info-circle-fill` → `info`. FlashMessages uses those four.
- `ui/icons/bi/` is removed; the social logos moved to `ui/icons/brand/` (`bi:github` → `brand:github`, also in the old theme's login layout).
- PasswordField icons: `fs-5 lh-1` → `ps-icon--xl`. Password requirements render three icons (`ps-password-feedback__icon--unmet`, `--met`, `--failed`) shown by the requirement's `data-ps-state`; the kit no longer has `data-ps-ref="password-requirement-icon"` (the old theme keeps it).
- `.icon-link` rules target `.ps-icon` instead of `.material-symbols-outlined`.

**Behaviour**
- Kit pages no longer download the Material Symbols font (3.96 MB): icons show with the first paint and do not shift the layout.
- Icon sizes follow the text (em): the password toggle icon is 21px (was 20px), the requirement icons 1.25em (was 1.125em), with the tip indent following.
- Icons are drawn at weight 600 (the old font was 400); alert and flash message icons are 1.25em (20px, was 16px).
- A missing icon name fails the render (Iconify fallback off) instead of being fetched from api.iconify.design.

**Old theme**
- Unchanged, apart from the social logos' new names.

## Buttons: `<twig:ui:Button>` — 2026-11-13

`Twig/Component/Ui/Button.php`, `Component/Ui/button.html.twig`, `button_widget` in `TwigTemplateForm/ui_kit_layout.html.twig`, `components/_buttons.scss`, the login pages.

**Markup**
- Kit form buttons (`SubmitType`, `ButtonType`, `ResetType`) render `<twig:ui:Button>`: the page passes `variant` (and `size`, `icon`) to `form_widget` instead of `btn-*` classes. Ids, names and `data-ps-*` attributes are unchanged.
- Sign in and Set new password lose their `.ps-login__form-group` wrapper and `w-100`: the stack makes them full width. "Forgot your password?", "Back to sign in" and "Check again" are `<twig:ui:Button>` with the same classes.
- A button with an icon is laid out by `.btn:has(> .ps-icon)` (flex, gap); a busy button hides its icon with its label.

- Icon links with the icon before the text take `icon-link-hover-start` (the login back link): on hover the icon moves toward the start of the line instead of the end. Icon links move with `translate` instead of `transform`.

**Behaviour**
- None visible on the login pages, apart from the back link's arrow, which now moves left on hover (right in right-to-left languages, where it also stays mirrored: the hover used to undo the mirroring).

## Links: `<twig:ui:Link>` — 2026-11-13

`Twig/Component/Ui/Link.php`, `Component/Ui/link.html.twig`, the login layout and the reset password page.

**Markup**
- The login back link is `<twig:ui:Link back>`: same classes (`icon-link icon-link-hover icon-link-hover-start`) and icon.
- The copyright link is `<twig:ui:Link external>`: it gains a visually hidden "(opens in a new tab)".
- "Back to sign in" (reset password page) is a plain link with `link-secondary small`, no longer `btn btn-link p-0`: same look, 2px shorter (no button border).
- The Helpers/Icon Link story is removed: Components/Link shows icon links.

**Strings** (`Admin.Global`)
- New: "(opens in a new tab)".

## Icon buttons: `<twig:ui:IconButton>` — 2026-11-13

`Twig/Component/Ui/IconButton.php`, `Component/Ui/icon_button.html.twig`, `components/_icon-button.scss`, `ui/src/js/components/tooltips.js`, the login layout.

**Markup**
- Login social links: `link-secondary d-flex … ps-login__social-link` → `<twig:ui:IconButton variant="link" size="sm">` (`btn btn-link btn-sm ps-icon-button link-secondary`); `.ps-login__social-link` is removed. Same `aria-label`, `target` and `rel`.
- `[data-bs-toggle="tooltip"]` elements get their Bootstrap tooltip on first hover or focus, on every kit page.

**Behaviour**
- Login social links: 31px squares (were 32px), icons 17.5px (were 16px), the button focus ring.
- A tooltip that repeats its element's `aria-label` is not linked with `aria-describedby`, so screen readers read it once.

## Main menu: `<twig:ui:SideMenu>` — 2026-11-13

`Twig/Component/Ui/SideMenu.php`, `Component/Ui/side_menu.html.twig`, `components/_side-menu.scss`, `NavBar::getSections()`, `Component/Layout/nav_bar.html.twig` (kit branch in `Component/Layout/Ui/nav_bar.html.twig`).

**Markup**
- With `PS_UI_KIT=1`, Symfony pages render `<nav id="ps-side-menu" class="ps-side-menu offcanvas-md offcanvas-start">` instead of `nav.nav-bar`: `.main-menu`, `.link-levelone`, `.link-leveltwo`, `.category-title`, `.has_submenu`, `#tab-*`, `#subtab-*`, `#collapse-*`, `.menu-collapse` and the logo block are gone. Hooks for scripts and tests: `aria-current="page"` on the current link, `aria-expanded` on submenu buttons.
- A parent row is a `<button>` that opens its submenu; it is no longer a link to its first sub-page.
- `displayAdminNavBarBeforeEnd` keeps its place at the end of the menu.
- Legacy (Smarty) pages keep the old menu.
- Kit CSS: `.sidebar`, `.sidebar-heading`, `.sidebar-toggle`, `.sidebar-subnav` (`layout/_sidebar.scss`) are removed; the Components/Sidebar story is replaced by Components/SideMenu, the playground menu uses `ps-side-menu`.

**Behaviour**
- No collapsed mode yet (icons only): the menu is always expanded from md up, a drawer below md.
- Tab icons without an SVG file show `extension`; `assessment` and `payment` show `analytics` and `credit_card`.
- Core tabs take the kit icons of the playground menu, by class name in `NavBar` (the `tab` table and the old theme keep theirs): Dashboard `home` (was `trending_up`), Customers `group` (`account_circle`), Customer service `support_agent` (`chat`), Stats `monitoring` (`assessment`), Design `palette` (`desktop_mac`), Payment `payments` (`payment`), International `public` (`language`), Advanced parameters `tune` (`settings_applications`). Module tabs keep their icon.
- Items without children and sub-items take an optional `badge` (`{label, logo}`; refused on a parent): a pill after the label, with the PrestaShop mark (`brand:p-monogram`) when `logo` is true. Shown in Storybook only: `NavBar` does not pass badges yet.

**Strings** (`Admin.Navigation.Menu`)
- New: "Main menu".

## Dropdowns: `<twig:ui:Dropdown>` and `<twig:ui:DropdownMenu>` — 2026-11-16

`Twig/Component/Ui/Dropdown.php`, `DropdownMenu.php`, `Component/Ui/dropdown.html.twig`, `dropdown_menu.html.twig`, `components/_dropdown-menu.scss`.

**Markup**
- Trigger: a `<twig:ui:Button>` with a `keyboard_arrow_down` (or `_up`) icon, or a `<twig:ui:IconButton>`; no `.dropdown-toggle` class, so no icon-font caret.
- Menu: `ul.dropdown-menu.ps-dropdown-menu`, items `dropdown-item ps-dropdown-menu__item` with `ps-dropdown-menu__icon` and `ps-dropdown-menu__label`; the chosen item has `aria-current="true"` (styled like Bootstrap's `.active`, without the class), a disabled link loses its `href`; an external link says "(opens in a new tab)".
- The Components/Dropdown story (Bootstrap examples) is replaced by the component story; Components/DropdownMenu is new.

**Behaviour**
- Menus are at most 20rem wide: long labels wrap instead of stretching past the screen.

## Header: `<twig:ui:Header>` and `<twig:ui:HeaderAction>` — 2026-11-16

`Twig/Component/Ui/Header.php`, `HeaderAction.php`, `Twig/Component/Header.php` (feeds it), `Component/Ui/header.html.twig`, `header_action.html.twig`, `Component/Layout/Ui/header.html.twig`, `Layout/default_layout.html.twig`, `components/_header.scss`, `components/_header-action.scss`, `ui/src/js/components/header-search.js`.

**Markup**
- With `PS_UI_KIT=1`, Symfony pages render `<header class="ps-header">` in a `ps-layout` grid (header, side menu, `main.ps-layout__content`) instead of `#header`, `#header_infos`, `.main-header`, `#header_logo`, `#shop_version`, `#header_search`, `.component-search`, `#header-employee-container`, `.employee-dropdown`, `#header_logout`, `.mobile-layer`.
- Search: the field keeps `name="bo_query"` and posts to AdminSearch; the type picker is a `<twig:ui:DropdownMenu>` of buttons filling the hidden `bo_search_type` (hooks `data-ps-ref="header-search"`, `header-search-type`, `header-search-input`, `header-search-scope`, `data-ps-action="set-search-type"`). Below md it is a panel sliding from the top (`#ps-header-search`, Bootstrap offcanvas-md).
- Header entries are `<twig:ui:HeaderAction>`: debug mode, maintenance mode, View my shop, the employee menu (a `<button>`, not a `div`, opening a `<twig:ui:DropdownMenu>`). Modules writing to `displayBackOfficeTop` can render the same entry.
- `displayBackOfficeEmployeeMenu` links become menu items between "Your profile" and "Sign out"; an icon with no SVG file is left out. `displayBackOfficeTop` keeps its place at the end of the bar.
- Not on kit pages until their kit version: the multistore bar (quick access and notifications: see their own entries). The kit build (`theme-ui.ts`) no longer runs the old `NavBar` and `Header` scripts nor `components/header/search-form`.
- The kit build (`theme-ui.ts`) does not load select2 (it came with prestakit, which the kit does not load, with its CSS). With `PS_UI_KIT=1`, the `autocomplete` fields (`data-toggle="select2"`) are plain selects, and the 8 scripts that call `.select2()` stop with an error until their page moves to the kit: product page (feature values, specific price combinations), discount form and specific products, Design > Positions (hook a module, positions filter), order view shipping, `multiple-zone-choice`. `PS_UI_KIT=0` is unchanged.
- Kit CSS: `layout/_header.scss` (playground classes, icon font) is replaced by the component partials. Dropdown menus are as wide as their longest label (`width: max-content`, still at most 20rem). Side menu section headings start with a small `oceanblue-500` bar that marks each group. Their text is 14px (`$dropdown-font-size`), items are 30px high in a .5rem inset (`$dropdown-item-padding-y`, `$dropdown-padding-x|y`), their icons use the tertiary text color at rest, the label color when hovered, focused, chosen or disabled.
- The version is a `<twig:ui:Badge variant="oceanblue">` (`#shop_version` → `.ps-header__version`); search types show their icon as before. Everything on the dark bar (logo, field, type picker, submit, entries) has the same focus ring, the buttons' ring in white at 50% after a gap the color of the bar; its menus keep the default one. Like a Bootstrap button, hover lightens, pressed (`:active`) or open lightens more, keyboard focus adds the ring. The logo has the ring only, no hover or pressed state. The search field and its two buttons sit on a background 10% lighter than the bar (`--psk-header-search-bg`, 15% on hover and focus, 20% pressed or open); the field's clear button is a close icon in the text color.
- Storybook: Components/Header and Components/HeaderAction are new; Playground/Pages/Home is now Playground/Layout/Page, the playground header uses the new markup. Story Twig code writes array and object props as Twig literals (`{label: 'Edit'}`).

**Behaviour**
- Below md: a menu button opens the side menu, a search button opens the search panel and focuses the field; actions show their icon only (label kept for screen readers) until lg.
- Debug and maintenance modes are amber icon buttons (`<twig:ui:HeaderAction warning iconOnly>`); their tooltip, below the bar, has the mode as a bold title then what it means; their link goes to the page that turns them off. View my shop is an icon button (`iconOnly`) with its name in the tooltip. Icon buttons of the bar and the search button are square.
- The employee menu shows the first name and the last name's initial ("Marc B."); the menu opens on the full name (a `dropdown-header`).
- Between md and xl the search type button shows the chosen type's icon instead of its label (which stays its name for screen readers); elsewhere the label alone. Everywhere takes `all_inclusive`, not `search`, which the search button already shows, updated by `header-search.js` (`data-ps-ref="header-search-scope-icon"`).

**Strings** (`Admin.Navigation.Header`, `Admin.Navigation.Notification`)
- "What are you looking for?" → "Products, orders, customers…"
- "Product name, reference, etc." → "Product name or reference"
- "Name" (customer search placeholder) → "Customer name"
- "Customers" + "by name" / "by ip address" (concatenated) → "Customers by name", "Customers by IP address"
- "Searchbar", "SEARCH" → "Search"
- "Your shop is in debug mode." + "All the PHP errors and messages are displayed. When you no longer need it, [1]turn off[/1] this mode." → "All PHP errors and messages are shown. Turn debug mode off when you no longer need it."
- "Your store is in maintenance mode." + "Your visitors and customers cannot access your store while in maintenance mode." + "To manage the maintenance settings, go to Shop Parameters > Maintenance tab." → "Your shop is closed to visitors and customers. Turn maintenance mode off when you are ready."
- "Admins can access the store front office without storing their IP." → "Signed-in employees can still see it."
- "View my store" → "View my shop" (the old pages keep "View my store" until they move to the kit)
- New: "Open the menu", "Search in".

## Badge: `<twig:ui:Badge>` — 2026-11-16

`Twig/Component/Ui/Badge.php`, `Component/Ui/badge.html.twig`, `components/_badge.scss`.

**Markup**
- `<span class="badge ps-badge ps-badge--{variant}">`, variants `primary`… `dark` (subtle background, emphasis text) and the kit palette colors `oceanblue`, `purple`, `amber` (subtle background, 800 text); `ps-badge--pill`, `ps-badge--counter`, `ps-badge__icon`. Square corners unless `pill`. Font size and padding are in em (`$badge-font-size: .75em`, `$badge-padding-y|x: .25em .5em`, were `.875em` and `.5rem .75rem`): a badge follows the text around it; a counter keeps its rem size.
- Kit CSS: `.badge-counter` → `.ps-badge--counter` (used by no page yet).

## Modal: `<twig:ui:Modal>` — 2026-11-16

`Twig/Component/Ui/Modal.php`, `Component/Ui/modal.html.twig`, `components/_modal.scss`.

**Markup**
- `<div id="{id}" class="modal fade ps-modal" aria-labelledby="{id}-title">` with an `h2.modal-title.ps-modal__title` (level set by `headingLevel`), a named close button (`.btn-close`, "Close"), `.modal-body` and an optional `.modal-footer` (block `footer`). Sizes `sm`, `md`, `lg`, `xl`, `fullscreen`; centred by default; `scrollable`; `static` adds `data-bs-backdrop="static"`; `closable: false` adds `data-bs-keyboard="false"` and drops the close button.
- Kit CSS: the title is `$h5-font-size`, semibold; the header is Bootstrap's own (the close button centred on the title), its cross drawn smaller (`background-size: .75em`) in the same 32px box.
- Cancel in a dialog footer is a `link` button (quick access dialogs, Modal stories).
- No `centered` prop any more: every dialog is vertically centred.
- `headingLevel` is not set by default (was 2): the title is a `<p class="modal-title">`, not a heading of the page, still the dialog's name through `aria-labelledby`; pass 2 to 6 to make it a heading.
- New props `icon` (a round tinted badge before the title) and `variant` (`info` light blue, `success` green, `danger` red; only with an icon, none means `info`): `ps-modal__icon`, `ps-modal__icon--{variant}`. The quick access dialogs take `bookmark_add` (info) and `bookmark_remove` (danger, now at the default width).
- 24px around header, body and footer (`$modal-inner-padding: 1.5rem`), no lines between them (`$modal-header-border-width`, `$modal-footer-border-width`: 0); close buttons are darker (`$btn-close-opacity: .85`, 1 on hover), in dialogs and dismissible alerts.
- Storybook: Components/Modal is rebuilt on the component (it showed raw Bootstrap markup).

**Behaviour**
- Bootstrap modal: focus moves in and stays in, Esc closes it (unless not closable), focus goes back to what opened it.

## Quick access in the kit header — 2026-11-16

`Component/Layout/Ui/quick_access.html.twig` (kit branch of `Component/Layout/quick_access.html.twig`), `Component/Layout/Ui/quick_access_modals.html.twig`, `ui/src/js/components/quick-access.js`, `<twig:ui:Header>` block `start`, `<twig:ui:HeaderAction>` prop `align`.

**Markup**
- With `PS_UI_KIT=1`, quick access follows the logo: a `<twig:ui:HeaderAction>` menu (`data-ps-ref="quick-access"`, icon `bookmarks`) instead of `#quick-access-container`, `.quick-accesses`, `#quick_select`, `.quick-row-link`, `#quick-add-link`, `#quick-remove-link`, `#quick-manage-link`, `.js-quick-link`. Shortcuts carry `data-ps-ref="quick-access-link"` (the current page `aria-current="true"`); actions `data-ps-action="add-quick-access"`, `remove-quick-access`.
- The dialogs are `<twig:ui:Modal>` at the end of the page: `#ps-quick-access-add` (`data-ps-ref="quick-access-add"`, form `quick-access-add-form`, fields `quick-access-name`, `quick-access-new-tab`, error `quick-access-error`) and `#ps-quick-access-remove` (`data-ps-action="confirm-remove-quick-access"`), instead of `#quick-access-add-modal` and the `ConfirmModal` built by `header.ts`.
- Below sm, the PrestaShop mark (`brand:p-monogram`, named "PrestaShop") replaces the logo, so the bar keeps its buttons on one line at 375px.

**Behaviour**
- Same endpoints and data as before (`admin_quick_accesses_ajax_add|delete`, or AdminQuickAccesses without the feature flag). Adding or removing rebuilds the shortcuts in place, without reloading; the result is announced (`role="status"`) and focus goes back to the quick access button.
- An empty name is stopped by the kit form check (`data-ps-action="validate"`); a server error shows in the dialog.

**Strings** (`Admin.Navigation.Header`, `Admin.Actions`)
- "Quick Access" → "Quick access"
- "Add current page to Quick Access" → "Add this page to quick access"
- "Remove from Quick Access" → "Remove this page from quick access" (menu), "Remove from quick access?" (dialog title)
- "Manage your quick accesses" → "Manage quick access"
- "Add to Quick Access" → "Add to quick access"
- "Shortcut name is required" → "Enter a name for the shortcut."
- "Open in new window" → "Open in a new tab"
- "Are you sure you want to remove "%name%" from Quick Access?" → ""%name%" will no longer be in your quick access."
- Save → Add (the add dialog's button)
- New: "This page is now in your quick access.", "This page is no longer in your quick access."

## Notifications in the kit header — 2026-11-16

`Component/Layout/Ui/notifications_center.html.twig` (kit branch of `Component/Layout/notifications_center.html.twig`), `ui/src/js/components/notifications.js`, `components/_notifications.scss`, `Component/Ui/header.html.twig`.

**Markup**
- With `PS_UI_KIT=1`, the bell is an icon button of the header (`data-ps-ref="notifications"`, toggle `notifications-toggle`) with a `<twig:ui:Badge counter>` total (`notifications-total`), opening a panel: a row of filters that are tabs of the list (`role="tablist"`, each `role="tab"` `data-ps-action="filter-notifications"`, All then one per kind, the shown one `aria-selected="true"`, counts `notifications-count`; the list and empty state are their `role="tabpanel"`, `notifications-panel`), one list (`notifications-list`, grouped by kind under All, each group heading with the side menu's blue mark: `ps-heading-mark()` in `scss/_mixins.scss`, shared with `.ps-side-menu__heading`) and one empty state (`notifications-empty`, its sentence from the pressed filter, a kind's tip `notifications-empty-tip`). See DECISIONS.md #36 for kinds added by modules later. Gone: `#notif`, `.notification-center`, `.js-notification`, `#notifications-total`, `#orders-tab`, `#_nb_new_orders_`, `.notification-elements`, the `<script type="text/html">` templates.
- Kept for modules: `#header-notifications-container` on the bell, and `#header_infos` on the header actions. AskAI mounts its app in `#header_infos` and its button before `#header-notifications-container`: without them it does not show on kit pages.

**Behaviour**
- Keyboard, as tabs: Tab reaches the selected filter then the list; ←/→ move to the previous or next filter and show it (wrapping, reversed right to left), Home and End to the first and last. An empty panel takes the focus itself.
- Same endpoints as before (`admin_common_notifications`, `admin_common_notifications_ack`): loaded on page load, every two minutes and when the panel closes; the kinds shown while it was open are marked seen when it closes, and it opens again on All.
- Module entries (`displayBackOfficeTop`) come first in the header actions, in `.ps-header__modules` (`display: contents`) which keeps the old `.header-list.component` classes: AskAI puts its button before it.
- Lines are built with the DOM (no HTML from the server), linking to the order, the customer or the thread.

**Strings** (`Admin.Navigation.Notification`)
- "No new order for now :(" → "No new orders."
- "No new customer for now :(" → "No new customers."
- "No new message for now." → "No new messages."
- "Registered on:" + date → "Registered on %date%"
- Empty tips, kit only (the old theme keeps its own): "Have you checked your [1][2]abandoned carts[/2][/1]?[3]Your next order could be hiding there!" → "Check your [1]abandoned carts[/1]: your next order may be waiting there."; "Are you active on social media these days?" → "Share your shop on social media to bring in new customers."; "Seems like all your customers are happy :)" → "Your customers have no questions for now."
- Message status: the raw value (open, pending1…) → the Customer service labels "Opened", "Closed", "Pending 1", "Pending 2" (`Admin.Catalog.Feature`, existing)
- New: "Notifications", "Messages", "Filter notifications" (the filters' group name), "Nothing new for now."

## Buttons: the secondary is drawn like the primary's outline — 2026-11-16

`components/_buttons.scss`, DECISIONS.md #37.

**Markup**
- None: buttons keep `btn-secondary`.

**Behaviour**
- `<twig:ui:Button>` defaults to `primary` (was `secondary`): a button alone is the action of its area; pass `variant="secondary"` for the others. `<twig:ui:IconButton>`, `<twig:ui:Dropdown>` and non-submit form buttons stay `secondary` by default.
- Kit `btn-secondary` buttons (the default of `<twig:ui:IconButton>` and `<twig:ui:Dropdown>`: Cancel in the quick access dialogs and in the forgot password form, which used `outline-secondary` and now takes the default; dropdown triggers) are transparent with a black border and text, with a light grey background on hover and focus, instead of a grey fill. Screenshot tests of kit pages need new references.
- `outline-secondary` is lighter, a step below `secondary`: the fields' light border (`$border-color`) and grey text (`tint-color($gray-600, 10%)`, #6e6e6e, 5.1:1), a light grey background on hover, focus and press instead of a dark grey fill (2026-11-17).
- `link` buttons take the same weight as the others (`$btn-font-weight`, was normal).

## Switch: larger, green when on — 2026-11-16

`_variables.scss` (`$form-switch-width`, `$form-switch-color`, `$form-switch-focus-color`, `$form-switch-checked-color`, `$ps-form-switch-off-bg`, `$ps-form-switch-off-border-color`), `forms/_form-check.scss`.

**Markup**
- None: Bootstrap's `.form-switch` markup.

**Behaviour**
- Kit switches are 2.5em × 1.25em (were 2em × 1em), centred on the label's first line, a white knob; off: a dark grey track (`$gray-700`, 10.6:1 against the page); on: a green one (`--psk-success`, 5:1). Checkboxes, radios and switches take the buttons' focus ring (`$form-check-input-focus-box-shadow`: a 2px gap in the page color, then the ring). Screenshot tests of kit pages with a switch need new references.


## Alert: the type's colors, borderless — 2026-11-17

`Twig/Component/Ui/Alert.php`, `Component/Ui/alert.html.twig`, `_variables.scss` (`$ps-alert-colors`), `components/_alert.scss`.

**Markup**
- New prop `borderless` (default `false`): adds `ps-alert--borderless` after `alert-{type}`; the border is transparent, the alert keeps its size.

**Behaviour**
- Light mode, types `primary`, `secondary`, `success`, `info`, `warning`, `danger` (set through Bootstrap's `--psk-alert-*` variables from `$ps-alert-colors`):
  - the text and its links are in the body color (were the type's dark emphasis color);
  - the background is the palette's 50 shade (lighter than `-bg-subtle`);
  - the border is the type's color (was the light `-border-subtle`);
  - the icon is in the type's color (`--ps-alert-icon-color`); warning alerts are orange (new `$orange` scale, Bootstrap's `#fd7e14`; were yellow), their icon `$orange-600`, since the 500 orange is under 3:1 on its tint.
- Dark mode keeps Bootstrap's background and border, the icon takes the type's `-text-emphasis`. `light` and `dark` alerts are unchanged.
- Screenshot tests of kit pages with an alert need new references.
- Kit pages need no change: the login, password reset and required actions pages, form errors and flash messages use `<twig:ui:Alert>` and take the new colors. The quick access error alert gets the `cancel` icon like every other danger alert; its message goes into a new `data-ps-ref="quick-access-error-message"` inside it (the alert itself keeps `quick-access-error`).
- An alert with an icon carries `ps-alert--icon` instead of the `d-flex align-items-start gap-2` utilities (same layout): the utility's `!important` display beat `hidden`, so a hidden alert with an icon showed empty (the quick access error).
- `<twig:ui:Badge>` defaults to `variant="primary"` (was `secondary`). Every badge in the back office sets its variant, so none changes; a module badge without one turns from grey to the primary color.
- `<twig:ui:IconButton>`: new prop `tooltipPlacement` (`top`, `bottom`, `start`, `end`; default `top`; only with `tooltip`), rendered as `data-bs-placement` (`start` → `left`, `end` → `right`, which Bootstrap swaps in right-to-left languages); nothing is added for `top`.
- `<twig:ui:IconButton>` defaults to `primary` (was `secondary`), like `<twig:ui:Button>`. Kit pages are unchanged: the login links pass `link`, `<twig:ui:Dropdown>` passes its own variant (still `secondary`).
- `<twig:ui:Dropdown>` defaults to `primary` too (was `secondary`); no kit page relied on it.
- Icon story: the `filled` control works for every icon of the story (it only knew 4 filled files and broke on the others) and is ignored for brand logos; the Default story starts on `info`, whose filled style shows. The docs say line icons (`arrow_back`, `add`, `search`) look the same filled.
- Storybook: a Direction switch in the toolbar (Left to right / Right to left) sets `dir` on the preview page, so `flipRtl` and the kit's logical properties can be checked in RTL on any story. Bootstrap's own physical utilities do not flip with it: `ui.css` is Bootstrap's left-to-right build (DECISIONS.md #4, RTL later).
- Layouts in BEM (DECISIONS #38): `<twig:ui:Layout:Stack>`, `Cluster` and `Tiles` render their own classes instead of Bootstrap utilities: the block, then a modifier per prop away from its default (`ps-stack--gap-lg`, `ps-stack--align-start`, `ps-cluster--justify-between`, `ps-cluster--align-baseline`, `ps-cluster--nowrap`, `ps-cluster--stack-below-sm`, `ps-tiles--gap-sm`; `--list` when rendered as `ul`/`ol`, replacing `list-unstyled mb-0`). New `layout/_stack.scss` and `_cluster.scss`, `_tiles.scss` gets its gaps; one gap scale `$ps-layout-gaps` (`_variables.scss`, `Gap.php`). A layout resets the block margins of its direct children, so the `mb-0` on the Login titles and intro are gone. Same rendering (checked on the sign-in page). Anything that selected `d-flex`, `gap-*`, `flex-*` or `align-items-*` on these layouts must use their BEM classes.
- Header and side menu, after a UI review (the header now fits a 320px phone without per-width rules):
  - `<twig:ui:Header>`: no `version` prop and no `start` block any more; its blocks are `search` and `actions`.
  - The page shell's actions are all icon only, in this order: the shop state, then quick access, notifications and the employee menu.
  - Shop state: while debug or maintenance mode is on, one amber `<twig:ui:HeaderAction icon="warning" warning iconOnly>` menu, first. Each mode that is on is a link to where it is turned off, followed by what it means as a `text` item. It replaces the two amber squares. New string: "Shop state".
  - Quick access leaves the `start` block for the end of the bar, `iconOnly`; its menu does not change.
  - `<twig:ui:HeaderAction>`: `iconOnly` works on a menu too: a square, no arrow, the label its name for screen readers and in a tooltip on hover or focus, hidden while the menu is open (`tooltips.js`: the tooltip is asked for with `data-ps-action="tooltip"` on the `.dropdown` box, not on the toggle, as Bootstrap 5 keeps one component per element: a tooltip on the toggle left its menu unable to close on an outside click).
  - View my shop and the version leave the header for `<twig:ui:SideMenu>`: new `shopUrl` and `version` props, one row pinned under the menu (`ps-side-menu__footer`): View my shop (new tab, `ps-side-menu__external` icon), then the version badge, read "PrestaShop 9.3.0". The side menu is now a flex column: the body scrolls under the footer and fades just above it.
  - Menu `text` items (`dropdown-item-text` in `ps-dropdown-menu`) are smaller and grey: they explain the item above them.
  - The playground header, sidebar and page mockups show the new shell. Screenshot tests of kit pages need new references.
  - After the shell screen review (`ui/.ai/reviews/shell.json`):
    - Quick access: the remove dialog names the shortcut alone (`data-ps-data-name` on each link), not its hidden "(opens in a new tab)"; a failed removal shows a danger alert (announced) above the question instead of replacing it; Add and Remove stay focusable while they wait (busy spinner, `aria-busy`, `setButtonBusy()` exported from `submit-once.js`) instead of being disabled, which dropped the keyboard focus. The dialogs lay out their content with `<twig:ui:Layout:Stack>` (no `mb-3` / `mb-0`).
    - New `ps-scroll-fade` (`_scroll-fade.scss`, `scroll-fade.js`, story Helpers/Scroll Fade): on a box that scrolls (`ps-scroll-fade--x` or `--y`, with `data-ps-action="scroll-fade"`), an end fades out while content is hidden there and fades back in once scrolled to it (`data-ps-state` `more-before` / `more-after`, a mask, the box's borders never fade, RTL, reduced motion). Used by the notification filters and list and by the side menu body, whose footer loses its fixed gradient: the menu now fades only while links are hidden below.
    - Notifications: one list per kind, named by its heading under All (`ps-notifications__items`, `aria-labelledby`), instead of `role="presentation"` headings inside the list (axe "list"); the list box is a `div` without utilities. The bell's count is smaller (`1rem`, `.625rem` text) so the bell stays visible.
- `<twig:ui:HeaderSearch>` on phones: the search type and search buttons keep the field's border on hover and press (a `.btn` without variant made it transparent, showing the white panel) and take the light grey hover of the secondary buttons; from md up, on the dark bar, their states are set the same way (`--psk-btn-*` variables instead of hover, active and focus rules, which Bootstrap's `.btn:first-child:active` outranked).
- `<twig:ui:HeaderSearch>` on phones: the panel has a close button (Bootstrap `btn-close`, below md only, `data-bs-target` as `offcanvas-md` is not the `.offcanvas` Bootstrap looks for); the search type shows its icon below xl (was between md and xl only), so the field keeps the width.
- `<twig:ui:Modal>` is `scrollable` by default (was not): a long body scrolls inside, the title and the buttons stay in view; `:scrollable="false"` for the old behaviour. The quick access dialogs get `modal-dialog-scrollable`; their content is short, so they look the same.
- New `<twig:ui:HeaderSearch>` (`HeaderSearch.php`, `header_search.html.twig`, `_header-search.scss`, a story): the header search, taken out of `<twig:ui:Header>`. Its props are the old `search` keys: `action`, `query`, `type`, `types`. Same markup and behaviour; its classes move from `ps-header__search*` to their own block: `ps-header-search`, `__form`, `__input`, `__scope`, `__scope-icon`, `__scope-label`, `__submit`, `__toggle`. The `data-ps-ref` hooks and `#ps-header-search` do not change.
- `<twig:ui:HeaderSearch>`: `types` is required, with at least one type, as the back office always gives them; the search without a type menu (and its "Search" placeholder) is gone.
- `<twig:ui:Header>`: no `search` prop any more; three named blocks, each optional: `start`, `search` (a `<twig:ui:HeaderSearch>`), `actions` (was the unnamed content, which is no longer shown). The page shell (`Component/Layout/Ui/header.html.twig`) uses them.
- `<twig:ui:Header>`: the version, the quick access and the search are always shown, as on every back office page: `version` is required, the `.ps-header__start` box is always rendered, and the story without search and version is gone.
- `.ps-header-action__label` is cut at `6rem` (was `12rem`), from lg up: a long label or employee name ends with an ellipsis sooner; screen readers still read it whole.
- The employee menu is its own component again, like the notifications: `EmployeeDropdown` (the old header's) renders `Component/Layout/Ui/employee_dropdown.html.twig` on kit pages and gives it the employee and the module links (`getModuleItems()`, moved from `Header.php`, which now only reads the search). Same markup as before, except the avatar class: `ps-header-action__image` → `ps-employee-dropdown__avatar` (`_employee-dropdown.scss`); the root gets the old header's id `header-employee-container`.
- `<twig:ui:HeaderAction>`: no `image` prop any more, `icon` is required. The avatar, sent by the core, was the only picture, and only the employee menu needs it.
- `<twig:ui:DropdownMenu>`: `items` is optional. Without it, the menu holds its content, any markup (a short form, text), in a `<div class="dropdown-menu ps-dropdown-menu ps-dropdown-menu--content">` with Bootstrap's dropdown padding variables set to `$spacer` and a 16rem minimum width; a trigger around a form takes `data-bs-auto-close="outside"`. New item type `text` (`dropdown-item-text`), a line of plain text. The "no form inside the menu" rule of its docs is now "no long form".
- The menu and search toggles share the `ps-header-bar-button` mixin (`_mixins.scss`).
- Story Twig code binds numbers (`:type="3"`, `:headingLevel="3"`) instead of passing them as text.

## Button: busy state, label — 2026-11-20

`Component/Ui/button.html.twig`, `Button.php`, `ui/src/js/components/busy-button.js` (new), `submit-once.js`, `quick-access.js`, `_buttons.scss`. From the `ui-component-review` of Button.

**Markup**
- Every `<button>` rendered by `<twig:ui:Button>` (so `IconButton`, `Dropdown` toggles and kit form buttons too) carries `data-ps-data-busy-label` (the translated "Loading..."), read by `busy-button.js`.
- A busy button ends with `<span class="visually-hidden" role="status" data-ps-ref="busy-status">Loading...</span>`, as Bootstrap's loading buttons.
- Every kit button gets the `ps-button` BEM block beside Bootstrap's classes (`btn btn-primary ps-button`; `IconButton`: `… ps-button ps-icon-button`). Beside an icon, the label is wrapped in `<span class="ps-button__label">` (also the `Dropdown` text trigger).
- A busy button no longer has `aria-busy`: it made screen readers hold back the status inside the button. The busy state is `data-ps-state="loading"` with `aria-disabled="true"`.
- `setButtonBusy` moved from `submit-once.js` to `busy-button.js`.

**Behaviour**
- A busy button ignores clicks, Enter and Space: before, only the pointer was blocked.
- Screen readers hear "Loading..." when a button becomes busy.
- `<twig:ui:Button>` without text and without `aria-label` throws: an icon alone is `<twig:ui:IconButton>`.
- A label with no space to break at wraps instead of overflowing; a wrapped label stays against its icon.

**Strings**
- `Loading...` (`Admin.Global`), existing string.

## No dark mode in the kit — 2026-11-20

`ui/src/scss` (`_variables.scss`, `_maps.scss`, `main.scss`, `components/_buttons.scss`, `_alert.scss`, `_accordion.scss`, `_card.scss`, `forms/_form-select.scss`), `ui/.storybook/preview.js`. Applies `DECISIONS.md` #5.

**Markup**
- `ui.css` no longer reacts to `data-bs-theme="dark"`: `$enable-dark-mode: false`, the kit's dark rules and `_variables-dark.scss` are removed. Bootstrap's own `.navbar-dark` / `.navbar[data-bs-theme=dark]` component still works.

**Behaviour**
- Storybook has no Light/Dark switch anymore.

## Announcer — 2026-11-20

`Ui/announcer.html.twig` (`<twig:ui:Announcer>`), `ui/src/js/components/announcer.js`, `Layout/default_layout.html.twig`, `Layout/Ui/login_layout.html.twig`, `busy-button.js`, `quick-access.js`.

**Markup**
- New: one `<div class="visually-hidden" role="status" aria-atomic="true" data-ps-target="announcer">` at the end of `<body>` on kit pages (shell and sign-in pages), empty until a script writes in it.
- Button rendered busy: the hidden "Loading..." text has no `role="status"` any more, and its hook is `data-ps-ref="busy-text"` (was `busy-status`). A button made busy by a script gets no status inside it.
- Quick access: the hidden `data-ps-ref="quick-access-status"` region is removed; its two messages are `data-ps-data-added` / `data-ps-data-removed` on `data-ps-ref="quick-access"`.

**Behaviour**
- Scripts tell screen readers what changed with `announce(message)`, or `document.dispatchEvent(new CustomEvent('ps:announce', {detail: {message}}))` outside the kit bundle (new-theme pages, modules). The same message twice is said twice.
- A button made busy by a script says "Loading..." through the announcer; adding or removing a quick access page says its result through it.

## No icon font in the kit — 2026-11-20

`_custom.scss`, `_fonts.scss`, `_variables.scss`, `components/_breadcrumb.scss`, `_buttons.scss`, `_pagination.scss`, `components/_dropdown.scss` (removed), `ui/package.json`.

**Markup**
- Removed: the `.icon`, `.icon-filled`, `.icon-sm`, `.icon-lg` and `.material-symbols-outlined` classes, the `--icon-fill` / `--icon-wght` / `--icon-grad` / `--icon-opsz` variables and the Material Symbols font itself (`@font-face`, npm `material-symbols`). Icons are `<twig:ui:Icon>` SVGs only (`DECISIONS.md` #35); a module still writing `<span class="icon">name</span>` on a kit page shows the icon's name as text.
- Pagination arrows: `.ps-icon` instead of `.icon`.

**Behaviour**
- Breadcrumb divider: an SVG chevron (`$breadcrumb-divider`), pointing left in right-to-left pages; it was a font glyph.
- A raw Bootstrap `.dropdown-toggle` shows Bootstrap's own caret again (it was a font glyph); `<twig:ui:Dropdown>` keeps its SVG arrow.

## Button: busyLabel — 2026-11-20

`Ui/button.html.twig`, `Button.php`, `IconButton.php`, `Ui/icon_button.html.twig`.

**Markup**
- New prop `busyLabel` on `<twig:ui:Button>` and `<twig:ui:IconButton>` (not with `href`): what screen readers hear while the button is busy, in `data-ps-data-busy-label` and, rendered `loading`, in the hidden `busy-text`. Default unchanged: "Loading..." (`Admin.Global`). Pages pass a translated string ("Installing...") instead of setting the attribute.

## Alert: review fixes — 2026-11-20

`Ui/alert.html.twig`, `Alert.php`, `components/_alert.scss`, `flash_messages.html.twig`, `ui_kit_layout.html.twig` (form_errors), `Login/Ui/required_actions.html.twig`, `load-focus.js`, `alert-dismiss-focus.js`, `selectors.js`.

**Markup**
- The message is always in `<div class="ps-alert__content">`, with or without an icon. Its last paragraph or list has no bottom margin: callers drop `mb-0` (flash messages, form-level errors, required actions).
- `danger`, `warning`, `success` and `info` show their status icon when none is given (`cancel`, `warning`, `check_circle`, `info`); the icon of a status type is `role="img"` with the type as its name ("Error", "Warning", "Success", "Information"), no longer `aria-hidden`.
- Types `light` and `dark` are removed (they were outside the kit's alert colors).
- Form-level error alert: `data-ps-ref="form-error"`; load-focus.js finds it by this hook instead of `form [role="alert"]`.
- The wrapping, link, `<code>` and focus rules apply to `.ps-alert` only, no longer to every `.alert` on the page.

**Behaviour**
- Screen readers hear the type before the message ("Error, The email address or password is incorrect.").
- A focused alert (load-focus.js) has Bootstrap's focus ring and a transparent outline, so forced-colors mode shows where the focus is.

**Strings** (`Admin.Global`)
- New in the alert: "Error", "Information", "Success" ("Warning" already exists).

## Page head, showcase modal, mobile shell — 2026-11-20

`Component/Layout/toolbar.html.twig` (kit branch `Layout/Ui/toolbar.html.twig`), `<twig:ui:PageHead>`, `<twig:ui:ShowcaseModal>`, `Toolbar.php`, `Layout/default_layout.html.twig`, `Common/Grid/grid_panel.html.twig`, the 9 showcase card partials, `side_menu.html.twig`, `showcase-modal.js`.

**Markup** (kit pages only)
- The page head is `<header class="ps-page-head">`: no `.header-toolbar`, `.title-row`, `.toolbar-icons`, `#head_tabs`, `.page-head-tabs`, `.btn-floating`, no breadcrumb (`nav[aria-label="Breadcrumb"]`, `actionAdminBreadcrumbModifier` has no visible effect on kit pages). The title is still the page's `h1`; on a sub-page it is the name of their group (the menu's parent entry, e.g. "Attributes & Features"), not `layoutTitle`: a test reading the `h1` of a sub-page gets the group. An add, edit or view page under it keeps its own title. The `<title>` is unchanged.
- Toolbar buttons (`layoutHeaderToolbarBtn`) keep their id `page-header-desc-configuration-<key or imgclass>`; their non-`btn` classes, `data_attributes`, `modal_target` (now also `data-bs-toggle="modal"`), `js` (onclick) and `help` (a `title`) are kept. On a phone they are also items of the "More actions" menu (`.ps-page-head__more`), with the same attributes but the id, which stays unique on the button: a script binding a button by id does not reach its menu item.
- The title is the `h1` itself (`h1.ps-page-head__title`), no wrapper; the "More actions" menu is a `<twig:ui:Dropdown>` (`div.dropdown.ps-page-head__more`).
- Module buttons: on a kit page, `actionGetAdminToolbarButtons` is also dispatched on Symfony pages (its `controller` is `null` there: there is no legacy controller); its buttons are page actions like the others, in the "More actions" menu on a phone. A module that fails in it (expecting the controller) has its buttons left out. `displayDashboardToolbarTopMenu` (HTML) is not rendered on kit pages any more: its content could not go in the phone menu; no core module uses it.
- The sub-pages (`#subtab-<class>` links) are `nav.ps-page-head__pages` links, the current one `aria-current="page"`; the notification counters they had are gone.
- New: `layoutIcon` (a Material Symbols name) for the title's icon (when the page sets none, the icon of its menu entry from `Toolbar::KIT_TITLE_ICONS`, its group's on a sub-page; module pages have none), `layoutFluid` (true: full width, false: centred) for the page width; a page with a grid (`.ps-grid-panel`, added to `grid_panel.html.twig`) takes the full width.
- The page content is in `.ps-layout__container` inside `main.ps-layout__content`.
- `<twig:ui:DropdownMenu>`: an item's `attr.class` joins `dropdown-item ps-dropdown-menu__item` instead of making a second, ignored `class` attribute (the phone menu's "Add new product" kept no `new-product-button` and opened the full page instead of the modal).
- To do when Products moves to the kit: its "Add new product" is bound by class (`.new-product-button`, `admin-dev/themes/new-theme/js/pages/product/product-map.ts`); it becomes `data-ps-action="new-product"`, the class kept a while for modules.
- SEO & URLs: the card's "Configure index page" button is a secondary button in the modal's footer, before "Got it" (`<twig:ui:ShowcaseModal>` block `actions`).
- Showcase cards: `<twig:ui:ShowcaseModal>` (`data-ps-ref="showcase-modal"`, id `ps-showcase-<name>`) instead of `#…ShowcaseCard .helper-card`.
- Side menu: `offcanvas-lg` (was `offcanvas-md`); the header shows the monogram and the menu button under lg.

**Behaviour**
- Under 768px every page action and Help are in the "More actions" menu. Help opens in a new tab.
- Under 992px the side menu is a drawer opened by the header's menu button.
- A showcase modal opens when the page loads while its card is not closed; its close button, "Got it" or Escape record it closed for the shop, a click outside does not close it.

**Strings** (`Admin.Global`, `Admin.Actions`)
- New: "Got it" (`Admin.Actions`).

## Flash messages, skip link, page spacing — 2026-11-24

`Admin/layout.html.twig` (`session_alert`, `sidebar_right`), `Layout/default_layout.html.twig`, `layout/_layout.scss`.

**Markup** (kit pages only)
- Session messages are `<twig:ui:FlashMessages/>` (`div.ps-flash-messages[data-ps-ref="flash-messages"]`, one `.ps-alert` per type): no `.alert-text`, no `button.close[data-dismiss]`. A page that overrides `session_alert` or `content_header` keeps its own.
- New first element of the body: `a.ps-layout__skip-link[href="#main-content"]`; the content area is `main#main-content[tabindex="-1"]`.
- The page content (`.content-div`) is `.ps-layout__page`: its blocks are spaced by the layout (1.5rem). An empty box there (`#content-message-box` until a script fills it) is hidden, so it takes no gap.
- No `nav#right-sidebar` (the old theme's help sidebar) on kit pages: Help opens the documentation.

**Behaviour**
- The alerts close with their button (Bootstrap 5), each type with its icon.
- The first Tab shows "Skip to main content" over the header; it moves the focus to the page, the next Tab reaches the page head.

**Strings** (`Admin.Navigation.Header`)
- New: "Skip to main content".

## KPI — 2026-11-24

`<twig:ui:Kpi>`, `Common/Kpi/Ui/kpi_row.html.twig`, `CommonController::renderKpiRowAction`, `src/Core/Kpi/KpiData.php`, `KpiDataInterface`, `src/Adapter/Kpi/HelperKpiTrait.php` (the 15 core KPIs), `kpi.js`.

**Markup** (kit pages only: Orders, Carts, a cart, Categories, Customers, Translations)
- The row is `div.ps-kpi-row[role="region"][tabindex="0"]` (no `.card-kpis`, `.kpi-row`, `.kpi-refresh`, `.refresh-kpis`); each core KPI is `.card.ps-kpi.ps-kpi--{colour}[data-ps-ref="kpi"]`, an `a` when linked, with its id kept (`#box-conversion-rate`…): no `.kpi-container`, `.box-stats`, `.kpi-content`, `.title`, `.value`, `.subtitle`, no inline `<script>` nor `refresh_box_*()` functions. The value is `[data-ps-ref="kpi-value"]`.
- A module's KPI in the row keeps its HTML, in a tile.

**Behaviour**
- The colour is the KPI's place in the row (no more `color1`…`color4`).
- An out-of-date value is fetched on load (`data-ps-data-refresh-url`, same AdminStats endpoint); no refresh button. Until it comes the value is a Bootstrap placeholder (`.placeholder-wave`, `aria-busy`), not the cached value; if none comes, a long dash.
- On a phone the KPIs scroll sideways (the next one shows, the hidden edge fades); from md up a grid of two, three or four a line.

**Strings** (`Admin.Global`)
- New: "Key figures" (the name of the KPI row).

**PHP**
- New `KpiDataInterface::getKpiData(): KpiData`, implemented by the core KPIs; `KpiInterface::render()` is unchanged. A module's KPI can implement it to be rendered by the kit.

## KPI review fixes — 2026-11-25

`<twig:ui:Kpi>`, `kpi_row.html.twig`, `_kpi.scss`, new `_kpi-row.scss`, `kpi.js`, `KpiData`, the Kpi stories.

**Markup**
- No tooltip on a KPI any more: no `tooltip` prop, no info button (`.ps-kpi__info`, `[data-ps-ref="kpi-info"]`), no `data-bs-toggle="tooltip"` on a linked card. No core KPI of a kit page has one (only the old product KPIs did); `KpiData::$tooltip` is gone too.
- The row's modifier is its count up to four: `.ps-kpi-row--1` (new: a lone KPI, the whole width at every size, nothing to scroll), `--2`, `--3`, `--4`. Only a row of two or more is focusable (`tabindex="0"`).
- A loading value has a visually hidden "Loading..." beside its placeholder.
- A blank value is a long dash, as a missing one.

**Look**
- The row has its own partial (`_kpi-row.scss`); the card no longer sets its height (the row's grid does) nor its colour (`.card` does).
- A linked card's focus is Bootstrap's focus ring (`$focus-ring-box-shadow`), square, outside the card: the colour line stays.
- `.placeholder` looks like the back office's skeleton (new-theme `_skeleton.scss`): square, on its grey `$gray-400` (`$ps-placeholder-bg`) instead of the text colour, opaque (`$placeholder-opacity-max: 1`); the KPI's sweeps with Bootstrap's `.placeholder-wave` (instead of `.placeholder-glow`), its band's peak `$gray-300` (`$placeholder-opacity-min: .5`).

**Behaviour**
- `kpi.js` sets the value only (no tooltip); `initKpis(root = document)`, run by Storybook on each story too.

**Strings** (`Admin.Global`)
- Reused: "Loading..." (already translated).

## KPI row on real pages — 2026-11-25

From the `ui-screen-review` of the KPI row (Orders, Cart #1, Categories). `kpi.html.twig`, `kpi_row.html.twig`, `kpi.js`, `scroll-fade.js`, `_kpi.scss`, `_kpi-row.scss`, `_scroll-fade.scss`, `HelperKpiTrait`, the Kpi stories.

**Markup**
- The row has no `tabindex` in the template any more: `scroll-fade.js` makes a named region (`role="region"`) a tab stop only while it overflows (a phone), and takes it back when it does not.
- No value: `<span aria-hidden="true">—</span><span class="visually-hidden">No value</span>`, from Twig and from `kpi.js`.
- Loading: `.placeholder-wave` moved from the value to a wrapper of the placeholder (`<span class="placeholder-wave" aria-hidden="true"><span class="placeholder ps-kpi__placeholder"></span></span>`); the value carries `data-ps-data-no-value` (the translated "No value" for `kpi.js`).
- HelperKpi texts are decoded (`html_entity_decode`) into `KpiData`, and `kpi.js` reads a refreshed value as text: `&infin;%` shows `∞%`.

**Look**
- A focused scroll-fade box (`:focus-visible`) drops its mask and shows Bootstrap's focus ring inside its edge (`inset 0 0 0 $focus-ring-width $focus-ring-color`).
- `.ps-kpi__title` is a plain paragraph (its flex, for the old tooltip button, is gone).
- `.ps-kpi__value` breaks a word only when it does not fit (`overflow-wrap: break-word`, was `anywhere`): a negative figure keeps its sign.
- `_kpi-row.scss`: `--1` first, the two-a-line rule on `--2`, `--3`, `--4` only; no rule depends on its order any more.
- Values from Bootstrap: `$focus-ring-width` (set in the kit's variables) for `$ps-kpi-row-focus-room` and `$ps-page-head-focus-room`; the KPI line is `$border-widths` step 3 (`$ps-kpi-line-width: 3`).

**Behaviour**
- `scroll-fade.js`: an item focused inside a box is scrolled into view clear of the fade (`scrollIntoView` with the box's `scroll-padding`).
- `kpi.js` sets the value and removes `aria-busy` only; no class to remove.

**Stories**
- Conversion Rate's icon is `monitoring`, as on the page (`assessment` is `monitoring` in the kit).

**Strings** (core KPIs: the old theme shows them too; short, a KPI is read at a glance)
- New (`Admin.Global`): "No value".
- Abandoned Carts subtitle: "From %date1% to %date2% per unique visitors" (`Admin.Orderscustomers.Feature`) → "Yesterday" (`Admin.Global`); the window is fixed (the day before the last 24 hours). `AbandonedCartKpi` no longer takes `LanguageContext` (final, autowired).
- Average Order Value: the value is the amount only (was "%amount% tax excl.", as the refreshed value already was); its subtitle "30 days" → "30 days, tax excl." (`Admin.Orderscustomers.Feature`).
- Categories: "Average number of products per category" → "Products per category" (`Admin.Catalog.Feature`).

## Design tokens in Storybook, square radius tokens — 2026-11-25

**Look**
- The radius tokens are 0 (`$border-radius`, `-sm`, `-lg`, `-xl`, `-xxl`): `.rounded`, `.rounded-{side}` and `.rounded-{1…5}` are square, as the components already were (`$enable-rounded: false`). `.rounded-pill` and `.rounded-circle` stay round.

**Stories**
- The token and utility stories read the kit's CSS variables (`--psk-…`, the `$prefix`), not `--bs-…`: the colour, border, motion, shadow, spacing and typography previews show again.
- Design Tokens/Colors: palettes with each step's value and text contrast, the theme colours on real buttons and badges, a card for the surface and text tokens, the subtle trios as real alerts, the category colours on KPI cards and badges.
- Design Tokens/Borders: square corners, the kit's focus ring (the brand at 50%, DECISIONS #29); no dark mode mentions (DECISIONS #5).

## Side menu footer: View my shop on one line — 2026-11-25

`side_menu.html.twig`, `_side-menu.scss`, the SideMenu story and the sidebar mockup.

**Markup**
- The new tab icon (`.ps-side-menu__external`, now `size="sm"`) moved inside `.ps-side-menu__label`, after the visually hidden "(opens in a new tab)": it follows the label's last word instead of taking a column at the end of the row.
- The version is under the link, `<p class="ps-side-menu__version">PrestaShop <span class="badge ps-badge ps-badge--oceanblue">9.3.0</span></p>`: "PrestaShop" is visible text (it was only for screen readers), the number keeps its `oceanblue` badge; `.ps-side-menu__version` moved from the badge to the paragraph.

**Look**
- The footer is a centred block under a top border (`--psk-side-menu-border-color`): View my shop, then the version in small muted text with its number in a badge; .25rem between them, .5rem above and below. The label has 174px instead of 99px: View my shop fits one line in en, fr, de, es, it, nl, pl, pt, ru (it wrapped in all but en and es).

## `<twig:ui:Check>`: checkbox and switch — 2026-11-25

Step 1 of the grid's build plan (`ui/.ai/designs/grid.md`, DECISIONS #43). New `Check.php`, `check.html.twig`, `_check.scss`, the Forms/Check story and its helper `ui/src/stories/check.js`. Forms/ChecksRadios keeps Bootstrap's markup only for radios, inline checks and toggle buttons, with a note to use `<twig:ui:Check>`; its checkbox, switch and no-label examples are gone.

**Markup**
- `<div class="form-check ps-check[ form-switch][ ps-check--label-hidden]"><input class="form-check-input ps-check__input" type="checkbox" id="…"[ role="switch"]…><label class="form-check-label ps-check__label" for="…">…</label></div>`. The label is required; with `hideLabel` it is wrapped in `.visually-hidden` and becomes a 24px click target around the box (`$ps-check-target-size`). Other attributes go on the `<input>`. A missing `id` is generated (`ps-check-N`).

**Look**
- `.ps-check` has no bottom margin (Bootstrap's `.form-check` has one): a component never places itself.
- The switch's off track is set through Bootstrap's `--psk-form-check-bg` instead of `background-color` (`forms/_form-check.scss`). `components/check` is imported after the forms partials so a hidden-label switch drops the labelled switch's top margin.

**Storybook**
- The docs pages no longer show the first story twice (at the top, then in the list): `Stories` with `includePrimary: false` in `.storybook/preview.js`, so an id in it does not clash.

## `<twig:ui:EmptyState>` and `<twig:ui:Pagination>` — 2026-11-25

Step 2 of the grid's build plan (`ui/.ai/designs/grid.md`). New `EmptyState.php`, `Pagination.php`, their templates, `_empty-state.scss`, the `ps-pagination` block in `_pagination.scss`, their stories and helpers (`empty-state.js`, `pagination.js`).

**Markup**
- `<div class="ps-empty-state[ ps-empty-state--sm]">`: an optional decorative icon, the title as a heading (`headingLevel`, default 2), the content block as `.ps-empty-state__message`, the `actions` block in a centred `<twig:ui:Layout:Cluster>`.
- `<nav class="ps-pagination" aria-label="…"><ul class="pagination">`: the caller's links (page number => URL); the first, the last, the current page and its neighbours, a gap (`aria-hidden`) where pages are left out; Previous and Next (`rel="prev"`, `rel="next"`) only where they lead somewhere, never disabled; the current page `aria-current="page"` with its number for the eye and "Page 3 of 25" for screen readers; nothing for a single page.
- Components/Pagination was Bootstrap's raw markup; it is now the component's story.

- Each `<li>` is `.ps-pagination__item` (`--step` for Previous and Next, `--current`, `--gap`, `--far` for what a narrow nav hides), each link `.ps-pagination__link`. Pagination.php checks the links: the first page, the current one and its neighbours.

**Look**
- `_pagination.scss` sets Bootstrap's Sass variables (`$pagination-*` in `_variables.scss`) instead of redeclaring its CSS variables, and styles its BEM elements instead of `:has(.ps-icon)`; the `.pagination-sm` and `.pagination-lg` overrides and the unprefixed `--pagination-item-size` / `--pagination-item-px` are gone (`$ps-pagination-item-size`, `$ps-pagination-item-padding-x`). No -1px overlap between items (`$pagination-margin-start: 0`).
- The nav is a container: narrower than 24rem (`$ps-pagination-full-min-width`) it shows Previous, "Page 3 of 25", Next; wider, every page shown, the current one a circle that grows into a pill for a long number.
- The focus ring is the buttons' (DECISIONS #29): a 2px gap in the page colour, then the brand at 50%. The gap ("…") is `$gray-600`, the muted text colour.

**Strings** (`Admin.Global`)
- New: "Page %current% of %total%". Reused: "Previous", "Next".

## `<twig:ui:Pagination>`: a field to go to a page — 2026-11-25

Step 2b of the grid's build plan: the old grids had it (`paginator_jump_page`), a long list needs it.

**Markup**
- New props `jumpUrl` (the URL of any page, with `{page}`, or with `{offset}` and `perPage` for a list that pages by offset) and `perPage`. With them the nav is `.ps-pagination--jump` and ends with `<form class="ps-pagination__jump" data-ps-action="pagination-jump" data-ps-data-url data-ps-data-last[ data-ps-data-per-page] novalidate>`: the field inside its label (`Page <input name="page" inputmode="numeric" pattern="[0-9]*"> of 25`, read "Page 12 of 25") and a small `outline-secondary` Go button.

**Look**
- A page link shows its focus ring on `:focus-visible` only, as the buttons (Bootstrap rings it on `:focus`, a mouse click too).
- The nav lays out the pages and the form in a row that wraps. In a narrow nav the field takes the place of "Page 12 of 25": Previous, Next, then "Page [12] of 25 Go".

**Behaviour**
- `pagination-jump.js`: on submit, goes to the page typed, kept between 1 and the last page; something that is not a number puts the current page back, sets `aria-invalid` until the next key and the page's Announcer reads "Enter a page number from 1 to 25" (`data-ps-data-invalid-message`) at once, as an error (its alert region). Enter submits; nothing happens while typing.

**Strings**
- New (`Admin.Global`): "of %total%", "Enter a page number from 1 to %last%". Reused: "Page" (`Admin.Global`), "Go" (`Admin.Actions`).

## `<twig:ui:ConfirmDialog>` and `data-ps-confirm` — 2026-11-25

Step 3 of the grid's build plan: one confirmation for the whole kit, in place of the grid's `ConfirmModal`, `window.confirm` in link row actions, and each page's own confirm modal (INVENTORY #23). New `ConfirmDialog.php`, `confirm_dialog.html.twig`, `_confirm-dialog.scss`, `confirm-dialog.js`, the ConfirmDialog story and its helper.

**Markup**
- The kit layout (`default_layout.html.twig`, `ui_kit` branch) places one `<twig:ui:ConfirmDialog/>` after the Announcer: a `<twig:ui:Modal id="ps-confirm-dialog" class="ps-confirm-dialog" data-ps-ref="confirm-dialog" aria-describedby="ps-confirm-dialog-message">` (md size) titled "Are you sure?", an empty `.ps-confirm-dialog__message` (`data-ps-target="confirm-message"`), Cancel (link, `data-ps-ref="confirm-cancel"`) then Confirm (`data-ps-ref="confirm-accept"`).
- `<twig:ui:Modal>`: its title has `data-ps-ref="modal-title"`, for a script that renames it.
- A trigger: `data-ps-confirm="question"` on a button or a link, with `data-ps-data-confirm-title`, `data-ps-data-confirm-label` (the action's verb) and `data-ps-data-confirm-variant="danger"` when needed.

**Behaviour**
- `confirm-dialog.js` holds the trigger's click and fills the dialog (the title and the label back to their defaults when the trigger has none; a danger action red, `btn-destructive`, the focus on Cancel). Confirm submits the trigger's form with it (`requestSubmit`: its name, value and formaction go along), follows a link, or clicks a plain button again once; a link opens in its `target`. Cancel, Esc or a click outside do nothing; focus goes back to the trigger, or to the toggle of the dropdown menu it was in (the menu closes). While it asks, other triggers are held, so a double click confirms one action; a Confirm during the fade-in still closes it. Bootstrap's `show` and `shown` events carry the trigger as `relatedTarget`. A trigger does not go inside another dialog. It keeps Bootstrap's `role="dialog"`: `aria-describedby` reads the question when it opens.

**Strings**
- Reused: "Are you sure?" (`Admin.Notifications.Warning`), "Cancel" and "Confirm" (`Admin.Actions`).

## `<twig:ui:DropdownMenu>`: submit items — 2026-11-25

Step 4 of the grid's build plan: a menu item that sends a form, for a grid's status choice and row actions.

**Markup**
- New item type `submit`: `{type: 'submit', label, attr: {form, formaction, name, value}}` renders `<button type="submit" class="dropdown-item ps-dropdown-menu__item" form="…">`. `attr.form` is required (the menu sits anywhere, the form elsewhere); `href` and `external` are refused. With `data-ps-confirm` in `attr`, the page's ConfirmDialog asks first.

**Storybook**
- A modal opened on a docs page goes to `<body>` while open and back once closed (`.storybook/preview.js`): the docs box around each story clipped it.
- The Modal and ShowcaseModal stories show their dialog open in place without Bootstrap's `show` (and `fade`): a `.modal.show` with no instance made Bootstrap fail to open another modal on the same page.

## Kit form theme: range filters and dates — 2026-11-25

Step 5 of the grid's build plan. `ui_kit_layout.html.twig` (the kit pages' form theme) and `forms/_filter-range.scss`.

**Markup**
- `date_range_widget`, `integer_min_max_filter_widget`, `number_min_max_filter_widget`: `<fieldset class="ps-filter-range">` with a visually hidden `<legend>` (the filter's label, the column), then each field in `.ps-filter-range__field` with its own visually hidden label ("Start date", "End date"; "Min", "Max" from their placeholder). No Bootstrap 4 `input-group`, `col-md-*` or Material icon; the field names are the same as in the other themes, so a filter posts the same values.
- `date_picker_widget`: the browser's `<input type="date">` when the format is `YYYY-MM-DD` (what it sends), a text field otherwise; the old datepicker's `.input-group.datepicker` and its icon are not rendered on kit pages.

**Look**
- The two fields of a range share the line, as wide as each other; narrower than 6rem each (`$ps-filter-range-field-min-width`), they go one under the other.

## Menus in the top layer — 2026-11-26

**Markup**: `<twig:ui:DropdownMenu>`'s `ul` (or `div` with content) and the notifications panel get `popover="manual"`.

**Behaviour**: `dropdown-top-layer.js` shows a menu in the browser's top layer while Bootstrap shows it (DECISIONS #46): a grid row's actions, the Orders status menu, the bulk menu, rows per page and the header's menus are no longer cut by the box around them (the grid's scrolling table, its fade mask). Keyboard, Escape and an outside click close it as before.

**Look**: `.dropdown-menu[popover]` resets the browser's popover box (`inset`, `overflow`).

## `<twig:ui:Grid>`: the bulk bar, 14px tables, no vertical scroll — 2026-11-26

Second review pass on Countries.

**Markup**
- The bulk actions left the toolbar: `div.ps-grid__bulk[role=group][data-ps-ref="grid-bulk"][hidden]`, first in a new `.ps-grid__table-area` before the table, holds a second select-all `<twig:ui:Check>` (`#{id}_grid_bulk_select_all`), the count `p.ps-grid__selection` (no longer `role=status`), the "Bulk actions" `<twig:ui:Dropdown>` (now `secondary`, always enabled) and "Clear selection" (`data-ps-action="grid-clear-selection"`). The toolbar keeps the `toolbar` block and Rearrange only.
- A checked row's tint is the tertiary grey (was the light oceanblue); its blue line stays.

**Look**
- While a row is checked, the bar lies over the headings and filters, as tall as they are, edged in grey with a blue line under it; it is sticky in the scrolling content, so it follows a long list down to its end, the same look stuck or not.
- The table's text (headings, filters, cells) is 14px (`$ps-grid-font-size`).
- The table scrolls sideways only: no vertical scroll (`overflow-y: hidden` on `.ps-grid__scroll`), no height limit.

**Behaviour** (`grid-selection.js`)
- The bar shows while a row is checked; the headings' and filters' controls it covers leave the tab order (the headings stay for screen readers); the count is announced through the page's announcer on each change.
- Clear selection, or clearing from the bar's select-all, unchecks the rows and moves the focus to the headings' select-all.
- The bar's height follows the headings' (`--ps-grid-head-height`, a ResizeObserver).

**Strings**: new "Clear selection" (`Admin.Actions`).

## `<twig:ui:Grid>`: first review pass on Countries — 2026-11-26

Adjustments asked while reviewing Countries, the reference list page; every kit grid gets them.

**Markup**
- The header's count badge is `oceanblue` (was `secondary`).
- Search moved from the toolbar to the results line, after "1–50 of 241", just above the table; it is now "Filter" with the `filter_alt` icon (not the header search's magnifier). The toolbar holds the bulk actions, the `toolbar` block and Rearrange only, and is not rendered when empty.
- The filter row's first cell, when it has no filter (the select column), is a `th scope="row"` with the same `filter_alt` icon and "Filters" for screen readers.
- The table has Bootstrap's `table-hover`.

**Look**
- The title is a step smaller (`$ps-grid-title-font-size`, 1.125rem); the list actions' icon larger (`$ps-grid-list-actions-icon-size`, 1.5em); more room between Bulk actions and the selection line.
- The filter row on the tertiary background, read as one zone.
- The sorted column's arrow in a small round oceanblue badge (DECISIONS #45).
- A checked row's start line is `oceanblue-500` (was primary); a row is tinted under the pointer and while its check has the keyboard focus; a checked row keeps its own tint.
- The select column's checks are flex blocks, centred on the row's text (they sat 1.5–2px low), the heading's check centred in its cell.

**Behaviour**
- The results summary takes the focus after sorting, paging or filtering, not on a reload; the `#…_grid_results` fragment is dropped from the address once used.
- A bulk action shows its definition's icon (`setIcon()`) in the menu; none is made up for the others.

**Strings**: new "Filter" (`Admin.Actions`), "Filters" (`Admin.Global`).

## `<twig:ui:Grid>`: quick filters — 2026-11-25

Part of step 14. `Grid::getQuickFilters()`; a QuickFilter story.

**Markup**: a `FilterLinkFilterType` filter (Discounts' period) is a `div.ps-grid__quick-filters.btn-group[role=group]` in the toolbar, named by the filter, after Search: a hidden field with the current value, then one submit button per choice (`form="{id}_filter_form"`, its name and value, `aria-pressed`, the pressed one `active` with a check icon). The hidden field comes first so that the clicked button's value, sent after it, wins. The filter's own hidden field and the old `js-filter-link-field` links are not rendered.

## `<twig:ui:Grid>`: domain columns, unnamed actions, grids' own empty states — 2026-11-25

Part of step 14 of the grid's build plan. Discounts, Logs, Search aliases and Currencies now render on the kit grid.

**Markup**
- New cells: `currency_name` (the name, a "Unofficial" person mark or "(Edited)"), `employee_name_with_avatar` (`.ps-grid__person`: the picture, decorative, and the name; "N/A" without an employee), `aliases` (an inactive alias struck through and said "Disabled"), `discount_usage` ("3 / ∞", the sign read "Unlimited"). The old `employee_avatar_small`, `unofficial` Material icon are not kept.
- An action without a name (Currencies' edit) is named after its id ("Edit", "Delete", "View", "Duplicate", else the id in words): an icon button needs a name.
- A grid's own empty state: when the page gives no `empty` block, the grid looks for `Component/Ui/Grid/empty/{gridId}.html.twig` (a module may add one) before the default. Kit versions of the old `Blocks/EmptyState/*` for attachment (Files), credit_slip, supplier, discount (its Create discount opens the page's `#createDiscountModal`), customer and product, as `<twig:ui:EmptyState>` with their messages and actions; their illustrations are replaced by an icon.

**Look**: a person's picture is round, as in the header.

**Strings**: reused "Unofficial", "Edited" (`Admin.International.Feature`), "Disabled", "Unlimited", "N/A", "(opens in a new tab)" (`Admin.Global`), the empty states' own strings.

## List pages on `<twig:ui:Grid>` — 2026-11-25

Step 13 of the grid's build plan. The list pages include `Common/Grid/Ui/grid_panel.html.twig` instead of `Common/Grid/grid_panel.html.twig`: with PS_UI_KIT on it renders `<twig:ui:Grid>` when the kit has a template for every type of the grid (`Grid::renders()`, `unknownTypes()`; Twig `ui_kit_renders_grid(grid)`), the old panel otherwise and with the kit off. The switch is not in `Common/Grid/grid_panel.html.twig` itself: the native module ps_linklist overrides that template for the whole back office.

**Pages on the kit grid** (45 templates switched): Shopping carts, Credit slips, Brands (and addresses), Suppliers, Catalog price rules, Files, Features, Attributes, Monitoring (most of its grids), Merchandise returns, Order messages, Customer service, Outstanding, Addresses, Business entities, Admin API, Customer and employee sessions, Webservice, Profiles, Extra properties, Backups, Employees, Quick access, SQL Manager, Titles, Search engines, Customer groups, SEO & URLs, Contacts, Stores, Tags, Pages (CMS), Carriers, Languages, States, Email body translations, Countries, Tax rules, Zones, Taxes.

**Still on the old grid** (a column type of their own, step 14): Discounts (`discount_usage`), Logs (`employee_name_with_avatar`), Search aliases (`aliases`), Currencies (`currency_name`); and the pages that do not include the panel this way (Orders has its own kit template, Customers, Categories, Products, Image settings, Email logs, the view pages' grids).

**Behaviour**: the pages' own scripts still load; their old grid extensions find none of their classes on a kit grid and do nothing. Each page still needs its review (`ui-review`) and its UI tests updated.

## `<twig:ui:Grid>`: toggles and positions — 2026-11-25

Steps 11 and 12 of the grid's build plan. `Grid::toggleUrl()`, `getReorderField()`, `getOrderingColumnId()`, `getReorder()`, `positionUpdateUrl()`; `Grid/cell/toggle.html.twig`, `position.html.twig`, `position_handle.html.twig`; `grid-toggle.js`, `grid-position.js`; a Carriers fixture and its stories (Toggles and positions, Positions not sorted).

**Markup**
- A `toggle` cell: `<twig:ui:Check type="switch" hideLabel>` `#{id}_grid_{column}_{key}`, named by its column's heading and the row's header (`aria-labelledby`: "Status 2"), `data-ps-action="grid-toggle"`, `data-ps-data-url` (the route with `route_param_name`/`primary_field` and `extra_route_params`). The old `ps-switch`, `ps-togglable-row`, `data-toggle-url`, the two radios and their ids are not kept.
- A `position` cell: the position from 1 (`display_offset`), plain.
- The `position_handle` column (added by the presenter when the list is sorted by position): its heading "Move" for screen readers; each cell `div.ps-grid__position[data-ps-ref="grid-position"]` with `data-ps-data-id`, `-position`, `-url`, `-method`, a drag handle (`data-ps-action="grid-drag"`, hidden from screen readers) and "Move up" / "Move down" icon buttons described by the row's header, off at the page's first and last rows. The old `position-drag-handle`, `js-{id}-position`, `js-drag-handle`, `data-update-url`, the `row_{id}_{position}` row ids are not kept.
- Rearrange (`ReorderPositionsButtonType`, the position column's filter) is no longer a filter-row button: the toolbar has a link "Rearrange" (sorts by position) or, while sorted by it, "Done" (back to the first other sortable column). The old `js-btn-reorder-positions` is not kept.
- The grid's action form gets `data-ps-ref="grid-action-form"`.

**Look**
- A dragged row is faded; the handle shows the grab pointer; the handle and actions cells are as narrow as their content.

**Behaviour**
- `grid-toggle.js`: a flipped switch posts at once (`redirect: 'manual'`), busy and off meanwhile. A JSON answer `{status, message}`: the message announced, the switch flipped back on a false status; a redirect: the page reloads with its flash; any failure flips it back and announces the error. The old green and red growl messages are replaced by announcements.
- `grid-position.js`: a row moves by its handle (drag over the page's rows) or by Move up / Move down; then the page's positions are posted as before (`positions[i][rowId]`, `[oldPosition]`, `[newPosition]`, `_method` for other methods) through the action form, and the page reloads. Moves stay within the page.

**Strings**: new "The change could not be saved. Try again." (`Admin.Notifications.Error`), "Move" (`Admin.Actions`); reused "Move up", "Move down", "Rearrange", "Done" (`Admin.Actions`).

## Orders on the kit — 2026-11-25

Step 10 of the grid's build plan. With PS_UI_KIT on, `Sell/Order/Order/index.html.twig` includes `Ui/index.html.twig` and `preview.html.twig` includes `Ui/preview.html.twig`; the old markup is unchanged with the kit off.

**Markup**
- The page: the KPI row (kit), `<twig:ui:Grid :grid="orderGrid">` with the Orders empty state in its `empty` block (`<twig:ui:EmptyState icon="receipt_long">` "Manage your orders" and its message, replacing `Blocks/EmptyState/order.html.twig`), and the change-status modal as a `<twig:ui:Modal id="changeOrdersStatusModal">` (id kept): its form `#change_orders_status_form` keeps `data-bulk-inputs-id` and the `order_ids` prototype, the field labelled "Status", Cancel and Update status in the footer (`form=`). The `orders_kpi` and `order_grid_row` blocks are not rendered on the kit: a module that overrides them does not show there.
- The preview: `.ps-order-preview` (`data-role="preview-row"` kept, and `shipping-details`, `email`, `invoice-details`, `product-table`): a description list of carrier, tracking number (a new-tab link said so), shipping details, email and invoice details with kit icons, the addresses on their own lines; the products table with a hidden caption, the stock location column only when a product has one (server side), past the limit the rows `hidden` with "(N more)" (`data-ps-action="order-preview-more"`), and Open details as a kit button. `displayOrderPreview` is still rendered after it. The old `js-product-preview-more`, `js-preview-more-products-btn`, `js-cell-product-stock-location`, Material icons are not kept.
- Scripts: `order_ui.bundle.js` (`js/pages/order/order-list.ts`) replaces `order.bundle.js` and `pagination.js`; `orders.css` is not loaded.

**Look**
- `ui/src/scss/pages/_orders.scss`: the preview's details beside its products when the grid is wide enough (a container query on the grid's scrolling box), under them otherwise. The grid's preview row keeps to the visible width of the scrolling table (`_grid.scss`).

**Behaviour**
- Open in new tabs: on `ps:grid-bulk-action` (`open_tabs`), each checked order's page in a tab from the button's `data-route` and `data-route-param-name`; the browser's own alert, as before, when tabs are blocked.
- "(N more)" shows the other products and moves the focus to the first of them.

**Not done**: `order_ui.bundle.js` could not be built here (no node in the PHP container): run `make admin-new-theme` once node is back. The Orders UI tests and page objects still use the old selectors.

## `<twig:ui:Grid>`: clickable rows, status choice, preview; Orders playground — 2026-11-25

The end of step 8 (clickable rows, submit list actions) and step 9 of the grid's build plan. `Grid::rowLink()`, `choice()`, `previewUrl()`, `getPreviewColumnId()`; `Grid/cell/choice.html.twig`, `identifier.html.twig`; `grid-row-link.js`, `grid-preview.js`; the Orders fixture gets the real status choice, preview and clickable row; the Orders playground page shows the grid.

**Markup**
- A row whose first link action has `clickable_row` (Orders' View): `data-ps-action="grid-row-link"` and `data-ps-data-href`; its `clickable` columns' cells get `ps-grid__cell--clickable`. Not when the action asks first. The old `td.clickable`, `cursor-pointer` and `data-clickable-row` are not kept.
- A `submit` list action (Email logs' Erase all): a submit item sending the grid's action form to `submit_route` with the old token as the button's name and value (`{id}[_token]`), asking first with its `confirm_message`. The old `js-grid-action-submit-btn`, `data-url`, `data-method`, `data-csrf` are not kept.
- A `choice` cell (Orders' status): a `<twig:ui:Button size="sm">` in the record's colour (text dark or light by contrast, as the badge), "Status: Payment accepted" for screen readers, described by the row's header; a menu with every status as a submit item posting `value` to the column's route through the action form, the current one `aria-current`. The old `js-choice-options`, `js-dropdown-item`, `data-url`, `coloured` are not kept.
- An identifier with a `preview` (Orders): the value in `span#{id}_grid_rowhead_N` (the row's name, the `th` keeps no id), then a "Preview" `<twig:ui:IconButton>` with `aria-expanded`, `aria-controls="{id}_grid_preview_N"`, `data-ps-action="grid-preview"`, `data-ps-data-url`; each row is followed by `tr#{id}_grid_preview_N.ps-grid__preview[hidden]` spanning the columns. The old `preview-toggle`, `js-expand`/`js-collapse`, `data-preview-data-url`, `preview-row` are not kept.

**Look**
- Clickable cells show the pointer. The status button stays on one line. The preview row on the tertiary background; the toggle's arrow turns up when open.

**Behaviour**
- `grid-row-link.js`: a click on a clickable cell follows the row's link (Ctrl/Cmd, Shift or the middle button: a new tab); not on a control, nor when text is selected. The keyboard uses the action's link.
- `grid-preview.js`: the toggle shows or hides the preview row; the first open fetches it (JSON `{preview}`), the row busy with a spinner meanwhile; on failure a danger alert with Try again; once loaded, `ps:grid-preview-loaded` on the grid (`{gridId, row, previewRow}`). Several previews can be open.
- A choice posts and reloads, as before.

**Strings**: new "The preview could not be loaded." (`Admin.Notifications.Error`); reused "Preview", "Try again" (`Admin.Actions`), "Loading..." (`Admin.Global`).

## `<twig:ui:Grid>`: row and list actions — 2026-11-25

Step 8 of the grid's build plan. `Grid::getGridItems()`, `hasQueryModal()`, `rowActions()`, `Grid/cell/action.html.twig`; the fixture gets an actions column (view, invoice, delete), the list's actions and its query.

**Markup**
- The header holds the list's actions: `div.dropdown.ps-grid__list-actions`, a `<twig:ui:IconButton>` "List actions" (settings icon; the old grids' id `#{id}-grid-actions-button` kept) and a `<twig:ui:DropdownMenu>`: `link` actions to their route, Refresh list a link to the current URL, Show SQL query opens `#{id}_grid_common_show_query_modal`, Export to SQL Manager submits its form; other `simple` actions a button `data-ps-action="grid-action"` `data-ps-data-action-id` (keeps `js-{id}-grid-action`). With `display_name: false` the band stays for them, the title visually hidden. `submit` grid actions are not on kit grids yet.
- The SQL query: a `<twig:ui:Modal>` "SQL query" (lg), a form `#{id}_common_show_query_modal_form` posting `sql` (read-only textarea `#{id}_grid_query`) and `name` (the list's name) to the SQL Manager; Cancel and Export to SQL Manager. The old `#{id}_grid_common_show_query_modal` id kept.
- An `action` column: `div.ps-grid__actions`, the actions with `use_inline_display` and the first other one as `<twig:ui:IconButton size="sm" tooltip>` described by the row's header; the rest in a More actions menu (`more_vert`, fixed popper so the scroll box does not clip it). An action whose icon the kit has not goes to the menu; one that does not apply (`accessibility_checker`) is left out. Links go to their route (`route_param_name`/`field`, `extra_route_params`); submits send a hidden `form#{id}_grid_action_form` (`form`, `formaction`, `formmethod`, `name="_method"` for DELETE and other methods); both ask first with `data-ps-confirm` (static or `dynamic_message_field`) and `modal_options`. The old grids' `.js-link-row-action`, `.js-submit-row-action` and `data-confirm-*` are not kept.
- The search and reset filter (associated with the actions column) is no longer looked for in the filter row: the toolbar renders it.

**Look**
- The header is a flex row, the list actions at its end; the actions cell as narrow as its buttons; the query in the monospace font.

**Strings** (`Admin.Global`): new "List actions"; reused "More actions", "SQL query", "Export to SQL Manager" and "Cancel" (`Admin.Actions`).

## `<twig:ui:Grid>`: selection and bulk actions — 2026-11-25

Step 7 of the grid's build plan. `Grid::getBulkItems()`, `Grid/cell/bulk_action.html.twig`, `grid-selection.js`, `grid-bulk.js`; the fixture gets a selection column and three bulk actions.

**Markup**
- A `bulk_action` column: in its heading a `<twig:ui:Check hideLabel>` "Select all N rows on this page" (`#{id}_grid_bulk_action_select_all`, `data-ps-action="grid-select-all"`); in each row a `<twig:ui:Check>` named `{id}_{column}[]` (as the old grids, inside the filter form so a bulk action sends it), `#{id}_grid_select_{value}`, `data-ps-action="grid-select-row"`, named "Select 1024" by `aria-labelledby` (a hidden "Select" and the row's header). None on a row with `disabled_field` or `disableBulkCheckbox`.
- The toolbar starts with `.ps-grid__bulk`: a `<twig:ui:Dropdown>` "Bulk actions", disabled, `data-ps-ref="grid-bulk-actions"`, and a status line `p.ps-grid__selection[role=status]` (`data-ps-ref="grid-selection-count"`) "No rows selected" / "N selected". Not rendered when there is no row.
- Bulk actions as menu items: `submit` sends the filter form to its route (`form`, `formaction`, `formmethod`), with `confirm_message` and `modal_options` as `data-ps-confirm`, `-title`, `-label`, `-variant`; `button` keeps its class and attributes, `data-ps-action="grid-bulk-button"` and `data-ps-data-action-id`; `modal_form_submit` opens the page's modal (`data-bs-toggle="modal"`, `data-ps-action="grid-bulk-modal"`). `ajax` and modules' types are not on kit grids yet. The ids `#{id}_grid_bulk_action_{action}` are not kept.

**Look**
- A checked row: Bootstrap's table state tint in the light brand blue (`oceanblue-bg-subtle`) and a line on its start edge.

**Behaviour**
- `grid-selection.js`: select-all checks or clears the page's rows and shows "some" (indeterminate); the status line counts; the bulk menu is off until a row is checked; per grid, and again on load.
- `grid-bulk.js`: a bulk button dispatches `ps:grid-bulk-action` on the grid (`{gridId, actionId, ids}`); a modal form gets one input per checked row from its `[data-prototype]` block (`data-bulk-inputs-id`), as the old grids.

**Strings** (`Admin.Global`): new "Select all %count% rows on this page", "No rows selected", "%count% selected"; reused "Bulk actions", "Select" (`Admin.Actions`).

## `<twig:ui:Grid>`: the list, read only — 2026-11-25

Step 6 of the grid's build plan (`ui/.ai/designs/grid.md`). New `Grid.php`, `grid.html.twig`, the cells in `Component/Ui/Grid/cell/`, `_grid.scss`, `grid-filters.js`, the Grid story, its helper `grid.js` and its fixture `ui/src/stories/fixtures/order-grid.json`. Selection, bulk and row actions, toggles, positions and the row preview come in the next steps; no page uses it yet.

**Markup**
- `<section id="{id}_grid_panel" class="ps-grid card" data-ps-ref="grid" data-ps-data-grid-id="{id}" aria-labelledby="{id}_grid_title">`: a header with the title (`headingLevel`, visually hidden with `display_name: false`) and the count in a badge; the body with `displayAdminGridTableBefore`/`After` (same parameters as the old grids), the `before` and `toolbar` blocks, Search (`form="{id}_filter_form"`) and Clear filters (`data-ps-action="grid-reset-filters"`), the results summary `#{id}_grid_results` (`tabindex="-1"`, `data-ps-ref="grid-results"`), the filter form `#{id}_filter_form` around a scrolling region `.ps-grid__scroll` (a named `role="region"`, ps-scroll-fade) and `table#{id}_grid_table` with a hidden caption; a footer with the pagination (a field to go to a page past five pages) and rows per page (a menu of links). `embedded`: no card, no header, named by the caption.
- Headings: `th scope="col" id="{id}_col_{column}"`, a sortable one a link with `aria-sort` on the sorted one and an arrow, both ways on the others. Filters: each field with its hidden label (the column's name), a range a fieldset. Rows: one `th scope="row"` each (the identifier, else the first data or link column).
- Cells: `data` (a cut text whole for screen readers), `identifier`, `link`, `disableable_link`, `boolean` and `status` (an icon and a word), `badge` (a theme badge or the record's colour), `color` (a swatch and the value), `date_time` (`<time>`, local), `order_price`, `image`, `html`, `link_group` (named icon buttons), `severity_level`; any other type through the old grids' template (`column_content`). A page or a module overrides a cell in `Component/Ui/Grid/cell/{gridId}_{column}_{type}.html.twig`.
- Nothing yet (`is_empty_state`): the header and the `empty` block (default: an EmptyState). No match: the headings without sort links, the filters, and a small EmptyState with Clear filters. Not rendered on kit grids: `pagination_view: quicknav`, `empty_state_without_headers`, `Blocks/EmptyState/{gridId}` (the page's `empty` block replaces them).
- The kit form theme gets a `text_widget`: the global theme's `aria-label="{id} input"` no longer replaces a field's label on kit pages.

**Look**
- A page with a grid (not embedded) takes the full width (`_layout.scss`). The filter row's fields are Bootstrap's small size.

**Behaviour**
- Sorting, pages and rows per page are links on the current URL with the grid's prefix (`order[orderBy]`, `order[offset]`, `order[limit]`), as the old grids'. They and Search land on `#{id}_grid_results`, which `load-focus.js` now focuses after the reload (after an invalid field or a flash). `grid-filters.js`: Clear filters posts the reset, then goes to the list on its summary.

**Strings**
- New (`Admin.Global`): "results", "%from%–%to% of %total%", "No results match these filters", "Pages of %list%", "%limit% per page"; (`Admin.Actions`): "Clear filters". Reused: "No records found", "Search", "Yes", "No", "Deleted customer".

**Review fixes** (`ui-component-review`, 2026-11-25)
- The section is always named by its title `#{id}_grid_title`: with `embedded` or `display_name: false` a visually hidden heading and no header band (was: the caption, which an empty embedded grid did not render). The scrolling region is named "{name} table".
- No match: the small EmptyState is under the table (`.ps-grid__no-match`), not in a table row that scrolled out of sight on a phone; the summary reads "0 results" (it repeated the empty state's sentence). The header's count reads "1 result" / "N results".
- Filter fields take Bootstrap's `form-control-sm` / `form-select-sm` (a range passes `small` to its fields, `ps_filter_range` in the kit form theme) instead of sizes written by hand, which took a select's arrow room.
- A badge in the record's colour is a `<twig:ui:Badge variant="light">` with `.ps-grid__badge--ink-dark|light`: its text picked by its WCAG contrast (`Grid::inkOn()`), not by `is_color_bright`, which let some statuses fail.
- A link cell with `target="_blank"` says it opens a new tab; severity words are translated where written; Clear filters announces a failure (`data-ps-data-error`); sort links show the kit focus ring; an embedded grid's footer has room above it.

**Strings**: new (`Admin.Global`) "result", "%list% table"; (`Admin.Notifications.Error`) "The filters could not be cleared. Try again."

## Grid: row actions in one menu, a clearer summary — 2026-11-26

`Component/Ui/Grid/cell/action.html.twig`, `Grid::rowActions()`, `grid.html.twig`, `_dropdown-menu.scss`.

**Markup**
- A row's actions are all in one menu: one `more_vert` icon button labelled "Actions" (described by the row header) in `div.dropdown.ps-grid__actions`. No more inline icon buttons for the first action or `use_inline_display` ones; the "More actions" button is gone.
- Dangerous actions (an id containing `delete`, or a danger confirm) come last, after a divider.
- `Grid::rowActions()` returns a list of `<twig:ui:DropdownMenu>` items (was `{buttons, menu}`).
- New hooks: `data-ps-action="grid-apply-filters"` on the Filter button, `data-ps-ref="grid-filter-row"` on the filter row.

**Behaviour**
- The main action is reached by clicking the row (as before) or as the menu's first item: one more click with the keyboard.
- Filter (small, outlined) ends the filter row, in the actions column's filter cell (the definition's `search_and_reset`); it left the results line, where only Clear filters stays. A grid whose `search_and_reset` is on no column keeps it in the results line.
- Clear filters has the close icon, like Clear selection.
- The last row keeps its bottom border (it was cut by the scroll box).
- Enter in a filter field sends Filter (`grid-filters.js`): the browser would otherwise send the first submit button of the filter form, a bulk action or a quick filter's choice, both earlier in the page.

**Strings**
- Admin.Global: "More actions" → "Actions" (row menu button).
- Admin.Global: "%from%–%to% of %total%" → "%from%–%to% of %total% results"; with one record, "1 result".

**Old theme**: not affected.

## Grid: no results line, Clear filters in the filter row — 2026-11-26

`grid.html.twig`, `Grid::getRange()` (removed), `_grid.scss`.

**Markup**
- The results line is gone: `p.ps-grid__summary` removed; `div.ps-grid__results` only renders for quick filters, or for Filter and Clear filters when no column holds `search_and_reset`.
- `#{id}_grid_results` (with `tabindex="-1"` and `data-ps-ref="grid-results"`) is now the grid's title heading; `#{id}_grid_title` is removed and the section is labelled by `#{id}_grid_results`. The table loses `aria-describedby` (its caption names it).
- Filters applied, Clear filters is an outlined icon button like Filter (`btn-outline-primary`, `filter_alt_off`, tooltip "Clear filters", `data-ps-action="grid-reset-filters"`) in the filter row's label cell, in place of the filter icon; when the first column has a filter, next to Filter in `div.ps-grid__filter-actions`.

- Row actions' ⋮ button: `btn-outline-secondary` (was `btn-link`), the fields' light border.

**Behaviour**
- Bulk bar: over the headings' row only (the filters stay in view and in the tab order), oceanblue-bg-subtle edged in oceanblue-500 (was white, grey edges, a thick blue line); its menu and Clear selection small (`btn-sm`).
- Headings taller: `padding-block` .75rem (`$ps-grid-heading-padding-y`).
- Row checks and the filter row's icon at 1rem (`$ps-grid-control-size`), not the table's .875rem.
- Every kit menu (`dropdown-inside-click.js`): a click inside it closes it only on an item, link or button, no longer on its padding, a divider or a heading; a click outside still closes it.
- Column widths follow their headings and values: a filter text field has `size="1"` and claims no width of its own (it filled the same ~200px in every column); a filter cell is at least `$ps-grid-filter-min-width` (5rem, was 7rem). Filter stays on one line.
- Simple filter fields lose their placeholder ("Search ID" repeated the heading); their visually hidden label still names them. Ranges keep "Min" / "Max".
- Row hover lighter: Bootstrap's `$table-hover-bg-factor` .075 → .04 (kit tables).
- Sorting, pages and filters land on the title, read with its count ("Countries, 241 results").

**Strings**
- Admin.Global: "%from%–%to% of %total% results" no longer used.

## Grid: a column width hint — 2026-11-26

`Core/Grid/Column/AbstractColumn.php`, `grid.html.twig`, `_grid.scss`, `CountryGridDefinitionFactory`.

**Markup**
- Every column type takes an optional `width` option (`sm`, `md`, `lg`; unset by default, so existing definitions and their options are unchanged). The kit adds `ps-grid__heading--width-{sm|md|lg}` to its heading and `ps-grid__filter--width-*` to its filter cell: `sm` as narrow as its content (at least 3rem, its filter field too), `md` / `lg` at least 10rem / 16rem (DECISIONS #47).
- Countries: ID, ISO code and Call prefix have `width: sm`.

**Old theme**: the option is ignored.

## Pagination and the grid's pages: arrows and a field, under the table — 2026-11-26

`pagination.html.twig`, `Pagination::getItems()` (removed), `_pagination.scss`, `grid.html.twig`, `Grid::getRange()` (back), `_grid.scss`, `load-focus.js`.

**Markup**
- `<twig:ui:Pagination>`: `ul.pagination` holds Previous, `li.ps-pagination__item--position` and Next. No page numbers: `ps-pagination__item--far`, `--current`, `--gap`, `ps-pagination__number` and the `ps-pagination--jump` modifier are gone. The position is `span.ps-pagination__position[aria-current="page"]` ("Page 3 of 25") or, with `jumpUrl`, the `form.ps-pagination__jump` (now inside the list). The arrow that leads nowhere is `li.page-item.disabled[aria-hidden="true"] > span.page-link`. No container query any more (`$ps-pagination-full-min-width`, `$ps-pagination-item-padding-x` removed).
- Grid: the pages left `footer.ps-grid__footer.card-footer`; `div.ps-grid__pager > div.ps-grid__pager-bar` closes the card body: `p#{id}_grid_range.ps-grid__range`, `<twig:ui:Pagination class="ps-grid__pagination" aria-describedby="{id}_grid_range">` (always with `jumpUrl`), the rows per page `div.dropup.ps-grid__per-page`. `footer.ps-grid__footer` only renders for a page's `footer` block.
- Landing focus (`load-focus.js`): after a page left by a click, the focused title or message gets `data-ps-state="quiet-focus"` until it loses focus, and shows no ring; after a key, the ring shows. The last input is kept in `sessionStorage` (`ps-last-input`).

**Behaviour**
- Every grid: "1–50 of 241 results" at the start, "‹ Page [1] of 5 Go ›" in the middle, "50 per page" at the end; narrow, one under the other, centred (DECISIONS #48). One page: the count and the rows per page only.

**Strings**
- Admin.Global: "%from%–%to% of %total% results" used again (bottom bar); one page: "%total% results" / "1 result".

## Countries grid: review fixes — 2026-11-26

`Country/index.html.twig`, `Country/Blocks/Ui/change_countries_zone_modal.html.twig` (new), `grid-filters.js`, `load-focus.js`, `pagination-jump.js`, `grid-toggle.js`, `modal-return-focus.js` (new), `_pagination.scss`. From the ui-screen-review of Countries (ui/.ai/reviews/countries.json); the Country options card is left for its own rework.

**Markup**
- Countries, with PS_UI_KIT on: the "Assign to a new zone" bulk action opens a `<twig:ui:Modal id="changeCountriesZoneModal">` with `form#change_countries_zone_form` (kit form theme, "Zone" label) and a real submit "Update zone"; the old `bootstrap_popup` modal (a `type="button"` that only the old theme's JS sent) stays for PS_UI_KIT off.
- Pagination field: when invalid, a `span.invalid-tooltip.ps-pagination__error` (made by pagination-jump.js) shows "Enter a page number from 1 to N" under it, the field `aria-invalid` and `aria-describedby` it, until the next key.

**Behaviour**
- Clear filters on a list URL without a query string reloads the page (the redirect only changed the fragment, so the button stayed busy); the reload still lands on the grid's title (`reloadTo()`, load-focus.js).
- A toggle that fails announces the route's message or "The change could not be saved. Try again.", never a network error's text ("Failed to fetch").
- A modal opened from a menu item (list actions, bulk actions) gives focus back to the menu's toggle when it closes, instead of the page.

## Countries grid: review minor fixes — 2026-11-26

`grid.html.twig`, `Grid::getLastPageUrl()` (new), `Grid/empty/country.html.twig` (new), `pagination.html.twig`, `Country/index.html.twig`, `DeleteActionTrait`, `_grid.scss`, `_buttons.scss`, `_pagination.scss`, `_variables.scss`, `selectors.js`. Decided one by one with the product owner from the Countries review.

**Markup**
- Past the last page (an offset beyond the rows), the grid shows an empty state "This page is empty" with "Go to the last page" instead of an empty table and a pager.
- Countries' own empty state (`Grid/empty/country.html.twig`): "No countries yet", a line on what countries are for, "Add new country".
- A clickable cell carries `data-ps-ref="grid-clickable-cell"` (grid-row-link.js no longer reads the class).
- The pagination field's label is one string, "Page %current% of %total%", the field where `%current%` is (was "Page" and "of %total%" around it).
- Button: `.ps-button__label` wraps by `--ps-button-label-wrap` (balance by default); the grid sets it to `nowrap` instead of styling the label.

**Behaviour**
- One page: the rows per page stay at the end of the bar.
- Narrow grid (≤ 30rem, a phone): the bulk bar's count is smaller and Clear selection is its cross alone (its label kept for screen readers), the bar on one line.
- Countries with PS_UI_KIT on no longer loads the old grid scripts (`country.bundle.js`, the default theme's `pagination.js`).

**Strings**
- Every grid's row Delete (`DeleteActionTrait`): "Are you sure you want to delete the selected item(s)?" / "Delete selection" (Admin.Global, Admin.Actions) → "Are you sure you want to delete this item?" / "Delete item" (Admin.Notifications.Warning, existing strings). Also in the old theme; Playwright campaigns that read the old text need the new one.
- New: Admin.Global "This page is empty", "Go to the last page"; Admin.International.Feature "No countries yet", "Add the countries you sell to: customers pick one in their address, and taxes and carriers follow it."
- No longer used by the pagination: Admin.Global "Page", "of %total%".
- Countries, Zones and Customer service grids: "Export to SQL manager" → "Export to SQL Manager" (Admin.Actions, the existing string of the other grids and the kit).

## Grid column options — 2026-11-27

`AbstractColumn`, `ActionColumn`, `BadgeColumn`, `<twig:ui:Grid>`, the Bootstrap 4 grid templates (`Common/Grid/Blocks/table.html.twig`, `Columns/Content/badge.html.twig`, `business_entity_customers_count_badge.html.twig`, Product `shop_previews`, `tax_rule_grid_panel`).

**Markup**
- Kit: `ps-grid__heading--width-sm` → `--width-narrow`, `--width-lg` → `--width-wide`, `--width-md` removed; `ps-grid__filter--width-sm` → `--width-narrow`.
- Kit: the row actions column has `ps-grid__heading--end` and `ps-grid__cell--end`.
- Kit: the row header cell (`th scope="row"`) is no longer bold.

**Behaviour**
- Column option `width`: `sm | md | lg` → `narrow | default | wide` (only on this branch).
- Column option `alignment`: `start | center | end` added, default `start` (was `left`); `left`, `right`, `justify` still accepted. `ActionColumn` now has the option, default `end`; `BadgeColumn`'s default is `end` (was `right`). Code reading `getOptions()['alignment']` gets `start`/`end` where it got `left`/`right` by default.

**Old theme**
- Nothing visible: the Bootstrap 4 templates turn `start`/`end` into `text-left`/`text-right`; the action column's cell gets `text-right`, as its content already had.

## Toasts, and the Countries switch saved in place — 2026-11-27

`<twig:ui:Toast>`, `<twig:ui:ToastStack>` (new), `default_layout.html.twig`, `grid.html.twig`, `grid-toggle.ts`, `toast.ts` (new), `ToggleColumn`, `CountryController::toggleStatusAction`.

**Markup**
- Kit back office layout: `<div class="toast-container ps-toast-stack" data-ps-target="toast-stack">` at the end of the page, with a `<template data-ps-ref="toast-template" data-ps-data-type="…">` per type; a shown toast is `.toast.ps-toast.ps-toast--{type}[data-ps-ref="toast"]`, its message `[data-ps-ref="toast-message"]`.
- Kit grid: a toggle column's cells have `data-ps-ref="grid-toggle-cell"` and `data-ps-state="loading"` while their switch saves. `data-ps-ref` on a grid cell can hold several hooks: match it with `~=` (`[data-ps-ref~="grid-clickable-cell"]`).
- Kit grid: the switch being saved has `aria-disabled="true"` (no more `disabled`, no more `data-ps-state` on the switch itself).

**Behaviour**
- Kit Countries: flipping a switch no longer reloads the page; a toast says the result ("The status has been successfully updated."), or the switch flips back and a danger toast says why. Clicks on a switch being saved, or on any switch while a page reload is pending, do nothing.
- `admin_countries_toggle_status` answers `{status, message}` JSON to an `X-Requested-With: XMLHttpRequest` request; a plain POST still redirects with a flash.
- `ToggleColumn`: new `alignment` option, default `center`.
- Scripts can show a toast: `document.dispatchEvent(new CustomEvent('ps:toast', {detail: {type, message}}))`.

**Old theme**
- Nothing: the Bootstrap 4 toggle posts a form and still gets the redirect; its cell was already centred.

## Grid and Pagination: review fixes — 2026-11-27

`grid.html.twig`, `Grid/cell/{badge,choice,color}.html.twig`, `Grid.php`, `_grid.scss`, `_pagination.scss`, `grid-bulk.ts`, `grid-filters.ts`, `pagination-jump.ts`, `dropdown-inside-click.ts`, `dropdown-top-layer.ts`.

**Markup**
- Grid cells: `--psk-grid-badge-color`, `--psk-grid-choice-color`, `--psk-grid-swatch-color` → `--ps-grid-badge-color`, `--ps-grid-choice-color`, `--ps-grid-swatch-color` (no longer tied to Bootstrap's prefix).
- Grid with `display_name: false`: the header has `ps-grid__header--actions-only` (no tint, no line).
- The pagination field's error has `data-ps-target="pagination-error"`.

**Behaviour**
- `<twig:ui:Grid>` `headingLevel` takes 2 to 5 (6 is refused: its empty states' titles are one level under).
- Clear filters that fails: a danger toast says so and the button keeps the focus (was announced only).
- Kit menus: a click on their padding, a divider or a heading keeps them open; the scripts find the menu by its `popover` attribute (no longer `.dropdown-menu`).
- On a phone, the bulk bar's parts are closer; a quick filter's choices and the pagination's Go keep their words whole.

## Grid: what the employee may not do is not offered — 2026-11-27

`Grid.php`, `Grid/cell/{toggle,choice,position_handle}.html.twig`, `Grid/empty/country.html.twig`, `RouteAccessChecker` (new service).

**Markup**
- For an employee without the permission a route's `AdminSecurity` asks: its row, list and bulk actions are not rendered; with no bulk action left, no check column (`bulk_action` column, select all, row checks); a toggle column's switches are `disabled`; a choice column (Orders' status) is a badge (`ps-grid__badge`) instead of a menu; no position handles, no Rearrange.
- A grid with no usable bulk action at all no longer renders its check column, whatever the employee.

**Behaviour**
- A clickable row does not follow a link the employee may not open.
- Countries' empty state shows Add new country only with the `create` permission.

**Old theme**
- Nothing.

## Every grid switch saves in place — 2026-11-27

The toggle actions of Discounts, Suppliers, Brands (Manufacturers), Employees, Webservice keys, Order states (delivery, invoice, send email), Stores, Tax rules groups, Taxes, CMS pages and categories, States, Currencies, Carriers (status, free shipping), Zones and Languages, as Countries.

**Behaviour**
- Their routes answer `{status, message}` JSON to an `X-Requested-With: XMLHttpRequest` request (the kit's switch: no reload, a toast); a plain POST still redirects with the same flash, to the same page. Webservice: the JSON message is the first error of the list the redirect shows one flash each.

**Old theme**
- Nothing: its switches post a form.


## Grid forms are sent once — 2026-11-30

`grid.html.twig`, `submit-once.ts`.

**Markup**
- The filter form and the row action form carry `data-ps-action="submit-once"` (the filter form: `submit-once validate`).

**Behaviour**
- Filter, a quick filter, a bulk action, a row submit action, a choice or a move is sent once: further clicks before the page reloads are ignored, the clicked button (for a menu item, the menu's toggle) shows it is busy.

**Old theme**
- Nothing.

## Grid, toasts and Announcer: review fixes — 2026-11-30

`grid.html.twig`, `Grid/cell/toggle.html.twig`, `announcer.html.twig`, `toast.html.twig`, `default_layout.html.twig`, `DiscountGridDefinitionFactory`, `toast.ts`, `announcer.ts`, `grid-row-link.ts`.

**Markup**
- `<twig:ui:Announcer>`: a `div.visually-hidden[data-ps-target=announcer]` holding `[role=status][data-ps-ref=announcer-status]` and `[role=alert][data-ps-ref=announcer-alert]` (was one `role="status"` div).
- A toast's close button: `data-ps-ref="toast-close"`. The back office `<main>`: `data-ps-target="main-content"`.
- A quick filter's choices are `<twig:ui:Button>` (`ps-button`, the label in `ps-button__label` beside the check); the group is named by the filter's label, else "Filter" (was the field name, "Period filter").
- A toggle cell holds Bootstrap's spinner, `span.spinner-border.spinner-border-sm.ps-grid__toggle-spinner[aria-hidden]`, shown while it saves (was a `::after`).

**Behaviour**
- A click on a clickable row opens it again (the page's `<main tabindex="-1">` was taken for a control of the cell).
- Closing a toast with the keyboard keeps the focus: the next toast, else where it was before, else the page's content.
- A danger toast is read at once (`role="alert"`), the others politely.
- On a phone, the bulk bar stays on one line: the count wraps in its own box.
- For an employee who may not use them: without a bulk action the check column has no checks, and the Actions column's cells are empty when every row action is refused (both stay only with a filter row: Clear filters and Filter keep their place), no handle column when the rows may not move, no Export to SQL Manager (the query modal shows the query with Close), and no page head button leading to a page that would refuse them (Countries' Add new country without `create`).

**Strings**
- Admin.Catalog.Feature: new "Validity" (Discounts' period filter, read by screen readers).

**Old theme**
- Nothing: the period filter's label is not shown there.

## Countries: the options card on the kit — 2026-11-30

`Country/index.html.twig`, `Country/Blocks/Ui/options.html.twig` (new), `CountryOptionsType`, `ui_kit_layout.html.twig`, new `<twig:ui:Card>`, `<twig:ui:FormRow>`, `<twig:ui:Form>`, Twig functions `is_route_granted()` and `ui_kit_renders_form()`.

**Markup** (PS_UI_KIT=1, single shop context)
- `#country-options` is a `section.ps-card.ps-card--outside` named by its `h2#country-options_title`, a description `p.ps-card__description` under it ("Which countries your customers can choose when they enter an address.", new string, Admin.International.Help), both above a `div.card.ps-card__box` with the rows; Save in the box's `footer.card-footer` (was a `div.card` with an `h3.card-header` and a `settings` icon); no `.form-wrapper`, no `#country-options` inner div.
- The switch: `input[type=hidden][name="country-options[restrict_country_to_delivery]"][value=0]` then `input#country-options_restrict_country_to_delivery[type=checkbox][role=switch][value=1]` with its label beside it (were the radios `#country-options_restrict_country_to_delivery_0` and `_1` in `span.ps-switch`); its help `#country-options_restrict_country_to_delivery_help`.
- Save: `#save-country-options-button` kept, a `<twig:ui:Button type="submit">` in the card's footer; the form `#configuration_country_options_form` holds the card; the form `#configuration_country_options_form` is `submit-once`.
- Kit pages' `form_row` (the change zone and change order status modals): a `div.ps-form-row`, the label `label.form-label.ps-form-row__label#{id}_label` above `div.ps-form-row__control` (was Bootstrap 5's `div.mb-3`).

**Behaviour**
- An employee without the save route's rights sees the value, disabled, and "You can view these settings but not change them." instead of Save.
- In a multistore context the card keeps its old markup (its multistore controls are not on the kit yet).
- Every kit page: its blocks (`.ps-layout__page`, KPIs, grid, forms) are 2rem apart (were 1.5rem, as under the page head).

**Strings**
- Admin.International.Feature: "Restrict country selections in front office to those covered by active carriers" (Admin.International.Help) → "Only offer countries your carriers deliver to" (both themes).
- Admin.International.Help: new "Customers see only countries covered by an active carrier in their address and at checkout." (both themes).
- Admin.Notifications.Info: new "You can view these settings but not change them."

**Old theme**
- The new label and help show there too; nothing else changes.

## Countries: the form in described sections, Tiles on its area — 2026-12-01

`Country/Blocks/Ui/form.html.twig`, `Country/Blocks/Ui/options.html.twig`, new `<twig:ui:CardSection>` (`card_section.html.twig`, `components/_card-section.scss`), `<twig:ui:Layout:Tiles>` (`Layout/tiles.html.twig`, `layout/_tiles.scss`).

**Markup** (PS_UI_KIT=1, single shop context)
- Country add and edit: `#country` is an untitled `div.card.ps-card` (no title above it any more); its fields in three `section.ps-card-section` (`#country-general`, `#country-addresses`, `#country-address-format`); Active is the first field of General, Display tax label its last, each named by its `h2#{id}_title` in `header.ps-card-section__header > div.ps-card-section__intro` (sticky while the sections are side by side), the fields in `div.ps-card-section__content`. The address format row has no label (the section's title names it). A field placed in no section (a module's) shows in a last section `#country-more`.
- Country options: `#country-options` is now the `section.ps-card-section` inside an untitled `div.card.ps-card` (was `section.ps-card.ps-card--outside` with `div.card.ps-card__box`); `h2#country-options_title` kept.
- Cancel of the country form: `btn-secondary` (was `btn-outline-secondary`).
- `<twig:ui:Layout:Tiles>`: the tiles are wrapped in `div.ps-tiles-area`; the tiles element keeps its classes and attributes.

**Behaviour**
- A card section shows its title beside its fields when the card is at least 57rem wide, above them otherwise (the card's width, not the screen's).
- Tiles steps follow the width of the area they get (30rem, 45rem, 60rem), not the screen's (`md`, `lg`, `xl`).

**Strings**
- Admin.International.Feature: new "General", "Addresses" ("Address format" exists).
- Admin.International.Help: new "Whether customers can choose the country, how it is named in addresses and how prices are shown.", "What customers fill in when they enter an address in this country.", "The lines of an address, in order. Drag a line to move it; the preview shows a sample customer."
- Admin.Global: new "More settings".

**Old theme**
- Nothing: the old forms are unchanged.

## Zones and States: forms in described sections, grids aligned on Countries — 2026-12-01

`Zone/Blocks/Ui/form.html.twig`, `Locations/State/Blocks/Ui/form.html.twig`, `Locations/State/Blocks/Ui/change_states_zone_modal.html.twig`, `ZoneGridDefinitionFactory`, `StateGridDefinitionFactory`, `Ui/Form::FIELD_TYPES`.

**Markup** (PS_UI_KIT=1, single shop context for Zones)
- Zone add and edit: `form#zone-form > div.card.ps-card#zone`, one `section.ps-card-section#zone-general` (Active, then Name); `#zone-more` for a field placed in no section. Was `div.card` with `h3.card-header` "Zone".
- State add and edit: `form#state-form > div.card.ps-card#state`, sections `#state-general` (Active, Name, ISO code) and `#state-location` (Country, Zone); `#state-more` for a field placed in no section. Was `div.card` with `h3.card-header` and a `public` icon.
- Cancel of both forms: `btn-secondary` (was `btn-outline-secondary`); Save keeps `#save-button`.
- States "Assign to a new zone": `<twig:ui:Modal id="changeStatesZoneModal">`, its form `#change_states_zone_form` (was the `bootstrap_popup` modal, `.js-submit-modal-form-btn`).
- Zones and States index: `zone.bundle.js`, `state.bundle.js` and `pagination.js` no longer load with the kit (the kit grid has its own scripts); `zone.bundle.js` still loads on the old zone form (multistore store tree).

**Grids**
- States: a click on a row opens the state (`clickable_row` on Edit, as on Countries and Zones); the name column reads "State" (was "Name"), its filter "Search state"; ID and ISO code columns narrow; the Enabled filter not required; bulk "Assign to a new zone" before "Delete selected", as on Countries.
- Zones: ID column narrow.

**Kit**
- `ui_kit_renders_form()` accepts `zone_choice` and `configurable_country_choice` fields (choices the kit theme already renders).

**Strings**
- Admin.International.Feature: new "Location".
- Admin.International.Help: new "A zone groups countries and states, to set shipping costs and taxes by region.", "Whether customers can choose the state, and how it is named in addresses and on invoices.", "The country the state is in, and its zone, which sets shipping costs and taxes."
- Admin.Global: "General" (exists), "State" and Admin.Actions "Search state" (exist).
- State form: the switch reads "Active" (Admin.Global, exists), as on Countries and Zones (was "Status").

**Old theme**
- The States grid changes (row click, column name, widths, order) and the State switch label show there too; the forms' markup is unchanged.

## Locations review follow-up: grid, form theme, page head, Countries, Zones and States — 2026-12-03

`Ui/Grid` (`Grid::getBulkItems()`, `grid.html.twig`, `Grid/cell/toggle.html.twig`, `Grid/cell/bulk_action.html.twig`, `Grid/empty/zone.html.twig` and `Grid/empty/state.html.twig`, new), `components/_grid.scss`, `components/_page-head.scss`, `forms/_form-row.scss`, `forms/_form-select.scss` (removed), `_variables.scss`, `ui_kit_layout.html.twig` (`form_errors`, `label_target_id`, `translatable_shown_id` (new), `translatable_widget`), `grid-bulk.ts`, `grid-selection.ts`, `grid-toggle.ts`, `submit-once.ts`, `toast.ts`, `translatable-field.ts`, `selectors.ts`, `Common/Ui/multistore_infotip.html.twig` (new), `Component/Layout/multistore_header.html.twig` and `multistore-header.ts`, the Country, State and Zone grid definitions, the Countries, States and Orders kit modals, `Country/Blocks/Ui/form.html.twig`, `country-map.ts`, `zip-code-manager.ts`, `country/form/index.ts`, `State/add.html.twig`, `StateType`, `ZoneType`.

**Markup** (PS_UI_KIT=1)
- Grid bulk menu: the dangerous items (a delete, a danger confirm) last after a `hr.dropdown-divider`, as in a row's menu.
- Grid filter row: the actions column's cell is `td.ps-grid__filter.ps-grid__filter--action`, with its column's alignment (`--end`, `--center`): Filter stays at the end of its column with or without rows.
- Grid bulk bar: `div.ps-grid__bulk[aria-label="Selected rows"]` (was "Bulk actions", the dropdown's name too). The checks have `autocomplete="off"`. With one row, the select-all is named "Select the only row on this page".
- Grid query modal: its form has `data-ps-action="submit-once"`; its label is `label.visually-hidden` (the modal's title shows it).
- Grid toggle: the switch has `data-ps-data-busy-label="Saving..."`.
- Change zone modals (Countries, States) and the Orders status modal: the form has `data-ps-action="submit-once"` and no `data-bulk-inputs-id`; the prototype block is `[data-ps-ref="grid-bulk-inputs"]` (`grid-bulk.ts` finds it in the form, no id).
- Form theme, field errors: `div.invalid-feedback.ps-form-row__error > span.ps-form-row__message` (was `d-block` on both).
- Translatable field: each input `data-ps-ref="translatable-input" data-ps-data-locale="{iso}"` (was `data-ps-locale`), the menu `<twig:ui:DropdownMenu align="end">` (top layer, `popover`), its items `data-ps-data-locale` (was `data-ps-locale`), the label under each item's `span.ps-dropdown-menu__label`. The language shown first is the first one with an error, else the back office one (the row's label, the button and the menu's current item follow). Every language's input is described by the row's help and errors (`{id}_help`, `{id}_error`; no more `{id}_{lang}_error` that was not rendered); the inputs with an error have `aria-invalid="true"`, the shown one when the error is the row's own; the back office language's input has `aria-required="true"` when the row is required.
- Country form: `need_zip_code` has `data-ps-action="toggle-zip-code-format"`, `zip_code_format` has `data-ps-ref="zip-code-format"`.
- States add page: the multistore note is `<twig:ui:Alert type="info">` (role status) in the page's stack (`Common/Ui/multistore_infotip.html.twig`), was the old `alert alert-info` with `role="alert"`.
- Multistore header (both themes): the toggle is `button[type="button"][aria-label="Change store"][aria-expanded][aria-controls="multishop-modal"]`, the shop list `[role="dialog"][aria-label="Change store"]`, its `aria-hidden` follows the list's display; the icons are `aria-hidden="true"`; the search field has a visually hidden label (`#multishop-modal-search`).
- Zones and States grids with no row: their own empty state (`Grid/empty/zone.html.twig`, `state.html.twig`) with "Add new zone" / "Add new state" for an employee who may create one.

**Behaviour**
- A toggle saving: "Saving..." is announced; only the spinner shows, as before (DECISIONS.md #55).
- A bulk action sent from the keyboard: the focus goes to the Bulk actions button (busy), not to the page's start.
- The same toast shown again (switches flipped in a row): one toast, its time to hide starts again.
- Back to a list from the browser history: no row stays checked.
- A long unbroken value in a grid cell breaks only when it is longer than its column can be (`overflow-wrap: break-word`: the table scrolls sideways, and `anywhere` broke ordinary words mid-word); a long unbroken page title breaks instead of running under the actions (`overflow-wrap: anywhere`). The Zones grid's Zone column is `wide`.
- An invalid select keeps Bootstrap's ! icon beside its arrow: the ↕ arrow is now `$form-select-indicator` (`forms/_form-select.scss` removed).
- Checks, switches and pagination take their focus ring from `$ps-focus-ring-gap` and `$focus-ring-width` (no visible change).
- Country form: the ZIP/Postal code format field is enabled and disabled by its attribute only (no `disabled` class); on the kit, the page script no longer starts the old `TranslatableInput` and `FormSubmitButton`.

**Strings**
- Admin.International.Feature: "Change zone" (bulk item and button, was "Assign to a new zone" and "Update zone"), "Change the zone of the selected countries" / "… states" (modal titles, was "Choose a zone"); "Delete this country?", "Delete this zone?", "Delete this state?", "Delete the selected countries?", "… zones?", "… states?" (delete dialogs' titles, were "Delete item" / "Delete selection"); "No zones yet", "Group countries into zones to set shipping costs and taxes by region.", "No states yet", "Add the states of a country so customers can choose one in their address.".
- Admin.Notifications.Warning: "You can't undo this." (the delete dialogs' message on these three grids, was "Are you sure you want to delete this item?" / "… the selected item(s)?").
- Admin.Actions: the bulk delete of these three grids reads "Delete selection" (exists; was "Delete selected").
- Admin.Global, new: "Selected rows", "Select the only row on this page", "Saving...".
- Admin.Navigation.Header, new: "Change store".
- Admin.International.Help: Zone name "For example: Africa, West Coast, Neighboring countries." (was "Zone name (e.g. …)"), Zone enabled "Turn off to stop shipping to the countries in this zone." (was "Allow or disallow shipping to this zone."), State ISO code "Up to 4 letters or digits, for example CA. You can put the country code and a dash before it: US-CA." (was two strings), State country "The country the state is in. Only countries with "Ask for a state" turned on are listed." (was two strings, naming "contains states").

**Old theme**
- The grid labels, delete dialogs, help texts and the multistore header's accessibility attributes show there too; its markup and look are otherwise unchanged. Its ZIP/Postal code toggle is back to its own selector.

## Country, Zone and State forms: review fixes (card of sections, Other settings, wording) — 2026-12-02

`Ui/Card` (`layout="sections"`), `Ui/CardSection`, `card_section_rest.html.twig` (new), `Ui/Layout/Tiles`, `components/_card.scss`, `components/_card-section.scss`, `forms/_form-row.scss`, `layout/_tiles.scss`, `layout/_layout.scss`, `ui_kit_layout.html.twig` (translatable menu), `translatable-field.ts`, the Country, Zone and State `Blocks/Ui/form.html.twig`, `Country/Blocks/Ui/options.html.twig`, `CountryType`, `ZoneType`, `StateType`.

**Markup** (PS_UI_KIT=1)
- `<twig:ui:Card>` takes `layout="sections"`: `div.card.ps-card.ps-card--sections`. The card of sections styles its own body (no padding, the container of the sections) and its action bar (lined up with the fields); `_card-section.scss` no longer styles `.ps-card__body` nor `.ps-form-row__control`. The Country, Zone and State forms and the Country options card use it.
- `ps-card-section__content` also has `ps-stack` (the stack spaces the fields; was its own flex rules).
- FormRow: the field's limit is `var(--ps-form-row-control-max-width, 40rem)`; a card section sets it to `none`.
- Tiles: `div.ps-tiles.ps-tiles--{n}` (the block, its modifiers, the container) around `{as}.ps-tiles__items` (the grid, with the caller's attributes). Was `div.ps-tiles-area` around `{as}.ps-tiles.ps-tiles--{n}`. The container is now named `ps-tiles` (was `ps-tiles-area`): a page tuning `--ps-tiles-columns` writes `@container ps-tiles (…)`.
- Country, Zone and State forms: `form > div.ps-stack > [form error alert] + div.card.ps-card--sections`. An error of the whole form (`[data-ps-ref="form-error"]`) is above the card (was the first thing of General). The token is no longer rendered by hand between the sections; `form_end()` renders it with the hidden fields.
- "More settings" (`#country-more`, `#zone-more`, `#state-more`) is now "Other settings", rendered by `card_section_rest.html.twig`: only the visible fields left (a module's), nothing for hidden ones (was a section, sometimes empty, holding `form_rest()`).
- Cancel and Save at the end of the action bar (`ps-cluster--justify-end`, was `--justify-between`).
- Translatable field: its language menu is `ul.dropdown-menu.ps-dropdown-menu`, its items `button.dropdown-item.ps-dropdown-menu__item`, the shown language with `aria-current="true"` (the script moves it).
- `<twig:ui:Card>` and `<twig:ui:CardSection>` reject a `headingLevel` written `"2.5"`, `"2e0"` or a float.

**Behaviour**
- Sections side by side from a card of 60rem (was 57rem): the title's column, a 40rem field and their padding.
- Below `sm`: the content area's sides 0.75rem (was 1.5rem), on every kit page; a card's sections and its action bar 1rem (was 1.5rem).
- Tiles and a card of sections take the whole line in a row (a Cluster) instead of collapsing to no width.
- Grid list actions: only the settings button's icon is 1.5em; the menu's item icons keep their 1.25em (they were 1.5em too).

**Strings**
- Admin.Global: new "Other settings", "Settings added by your modules."; "More settings" no longer used.
- Country form: "General" and "Addresses" now in Admin.Global (exist, translated; were new in Admin.International.Feature).
- Admin.International.Feature, new: "Require a Zip/Postal code" (was "Does it need a ZIP/Postal code?"), "Require an identification number" (was "Do you need a tax identification number?"), "Ask for a state" (was "Contains states"), "Show whether prices include tax" (was "Display tax label (e.g. "Tax incl.")").
- Country, Zone and State forms: the status switch reads "Enabled" (Admin.Global, exists), as in their grids (was "Active").
- Admin.International.Help, new: "How a postal code is written in this country: N for a digit, L for a letter, C for the country's ISO code. For example, NNNNN for France or the United States, LNNNNLLL for Argentina." (was "Indicate the format of the postal code: … leave it blank.", which the required field did not allow).

**Old theme**
- The Country switch labels, the ZIP/Postal code format help and the "Enabled" label of the three forms show there too; the markup is unchanged.

## Country form: the address format builder on the kit — 2026-12-03

`<twig:ui:AddressFormatBuilder>` (`Twig/Component/Ui/AddressFormatBuilder.php`, `Component/Ui/address_format_builder.html.twig`), `ui/src/js/components/address-format-builder.ts` and `address-format-model.ts`, `Country/FormTheme/address_format_builder.html.twig`. Replaces the Vue builder on kit pages only (DECISIONS.md #13). `<twig:ui:Dropdown>` gains `hideLabel`.

**Markup**
- Kit: `div.ps-address-format-builder[data-ps-ref="address-format-builder"]` instead of `div.js-address-format-wrapper > div.js-address-format-builder` (the Vue app does not mount). The hidden field keeps its id and name (`#country_address_format`, `country[address_format]`) but loses `.js-address-format-input`; its hook is `data-ps-ref="address-format-input"`.
- Hooks tests can use: mode tabs `[data-ps-action~="address-format-mode"][data-ps-data-mode="visual|raw"]`, raw template `[data-ps-ref="address-format-raw"]`, lines `[data-ps-ref="address-format-line"]` (grip `address-format-move-line`, a toggle with `aria-pressed`: the line chosen for the next fields; the number `span.__line-number`, plain text; remove `address-format-remove-line`), fields `[data-ps-ref="address-format-chip"]` (`address-format-move-chip`, `address-format-remove-chip`), `address-format-add-line`, picker buttons `[data-ps-action~="address-format-add-field"][data-ps-data-object][data-ps-data-field]` (`aria-disabled="true"` once placed), search `address-format-search`, object tabs `address-format-object`, banner `[data-ps-ref="address-format-missing"]` with `address-format-insert-missing` and `address-format-insert-all`, Reset items `address-format-reset` (`data-ps-data-format="default|saved"`) and `address-format-clear`, preview `[data-ps-target="address-format-preview"]`, an object tab's count badge `[data-ps-ref="address-format-object-missing"]` (`address-format-object-missing-count`, `-text`), a field's separator `address-format-chip-separator`.
- Look (design review): mode tabs and object tabs are `nav nav-underline` (the object tabs in a `ps-scroll-fade ps-scroll-fade--x` row); Reset is `<twig:ui:Dropdown icon="history" hideLabel>`; lines are grid rows without an outer frame; fields are oceanblue tokens whatever their object (`firstname` for the Address's, `Country · name` for another object's, the object in secondary colour) whose × is a `<twig:ui:IconButton icon="close">` (was `.btn-close`); the banner (`.ps-address-format-builder__missing`) comes after the lines and Add line; Add line is a link button across the row; the preview and the picker have no frame, plain headings and no icons; the search has a `search` icon (`div.ps-address-format-builder__search > input.form-control-sm`).
- Order and layout (result first, toolbox second): `div.__body` (a grid: areas toolbar / lines / preview / picker) holds `div.__toolbar` (the mode tabs only, a rule under them and spacer 2 of room before the first line), `div.__lines-block` (no frame), `div.__preview` (beside the toolbar and the lines from 44rem) and the tray `div.__picker` (full width, last). `div.__main`, `div.__header` and the picker-first order are gone. The builder root carries `data-ps-state` (`idle`, `dragging-field`, `dragging-chip`, `dragging-line`).
- Headings: the lines group is named by a visually hidden "Lines" (`#{id}_lines_title`) and described by the help under Add line (`p.form-text.__help#{id}_lines_help`); the tray's head row `div.__tray-head` holds its title `p.__tray-title[data-ps-ref="address-format-picker-title"]` ("Add a field", or "Add a field to line 3"), "Add at the end instead" (`[data-ps-action~="address-format-release-line"]`, hidden unless a line is chosen) and the search; its help `#{id}_picker_help` is visually hidden. The preview's heading is a small title like the tray's, `p.__preview-title` ("Preview", then `span.__preview-note` "· Sample customer" in secondary colour, no icon), level with the mode tabs; its sheet's start edge is oceanblue-500 (was purple) and it takes the whole width when stacked (20rem beside the lines). `div.__heading`, `p.__title`, `p.__intro` and `span.__title-note` are gone.
- Reset is at the end of the Add line row (`div.__add-row`: Add line, then `<twig:ui:Dropdown class="__reset">`, a text trigger with its arrow, the label always shown; no `hideLabel`, no icon). Add line is as wide as its words (was a button across the row). Clear format's icon is `delete` (was `delete_sweep`), as the line's remove button. The preview sheet has no shadow. A pane's parts (fields to add, "Already in the format" and its list) are spaced by the pane's gap, not by margins.
- Tray: the search is Bootstrap's small input group (`div.input-group.input-group-sm.__search > span.input-group-text[aria-hidden] + input.form-control`, as the header search; was an icon laid over the field); the object tabs are folder tabs (`<twig:ui:Nav variant="tabs">`) on a white panel (`div.tab-content.__fields`), both in `div.__folder` so nothing parts the chosen tab from the panel (the tray's gap used to); each pane (`tabindex="-1"`, it takes the focus when its last field to add goes) holds `ul.__pills[data-ps-target="address-format-addable"]`, then, with no room above it, `p.__placed-label[data-ps-ref="address-format-placed-label"]` ("Already in the format", aria-hidden: each placed field says it) and `ul.__pills.__pills--placed[data-ps-target="address-format-placed"]`; the script moves a field's `li` between the two lists. A line's number is `span.__line-number[aria-hidden]`, empty: its text is a CSS counter (`::before`); the ghost line (`inert`) holds a number and `ul[data-ps-target="address-format-ghost-chips"]`.
- Drag feedback: `p.__new-line[data-ps-ref="address-format-new-line"]` (the zone that replaces Add line while a field or a token is dragged), templates `address-format-ghost-chip-template` and `address-format-ghost-line-template` (`li[data-ps-ref="address-format-ghost"]`, aria-hidden, only during a drag); `data-ps-state` `drop-into` on the line or zone under the pointer, `dragging` on the source (a picker field too), `dropped` a moment on what was dropped. The bars (`drop-before`, `drop-after`) are gone.
- `<twig:ui:Dropdown hideLabel>` (with `icon`): `div.dropdown.ps-dropdown`, the trigger a `<twig:ui:Button>` with the icon and `span.ps-dropdown__label`, visually hidden when the nearest container is under 24rem (new partial `components/_dropdown.scss`).

- Kit components and layouts instead of the builder's own markup: the footer's link is `<twig:ui:Link external>` (same `<a>`, `target`, `rel` and "(opens in a new tab)"); the Add line / Reset row is `<twig:ui:Layout:Cluster justify="between" :wrap="false">` (`div.ps-cluster.ps-cluster--justify-between.ps-cluster--nowrap`, it keeps `__add-row` for the drag rule and tests); the tray's head row a Cluster (was `div.__tray-head`); the missing alert's content a `<twig:ui:Layout:Stack gap="sm">` holding the count and a Cluster (was `div.__missing-actions`); each pane's parts a Stack gap="sm", its two lists `<twig:ui:Layout:Cluster as="ul">` (`ul.ps-cluster.ps-cluster--list`, were `ul.__pills` / `ul.__pills.__pills--placed`) and the placed group a Stack gap="xs" (was `div.__placed-group`; the hook `data-ps-ref="address-format-placed-group"` stays). No visible change.
**Behaviour**
- Spacing: the mode tabs use the Nav's own underline gap ($nav-underline-gap, 1.5rem, as the page head's sub-pages; was a builder override of 1rem); the folder tabs keep Bootstrap's tabs (no gap, the kit's link padding spacer 3 / spacer 2). In a pane, the placed fields' label and list are one group (`div.__placed-group[data-ps-ref="address-format-placed-group"]`, spacer 1 inside, spacer 2 above it: the pane's gap); an empty list of fields to add and an empty group take no room (`hidden`). The `data-ps-ref="address-format-placed-label"` hook is gone (the group carries the hook).
- Strings (kit only; the old theme's Vue builder keeps its own): "Required fields, set in [link]Customers › Addresses[/link]" (was "Required fields — managed in …") and "The format is empty. Add fields to see the preview." (was "Empty format — drag fields in to see the preview."), Admin.International.Feature, new.
- Country pages no longer load Vue on the kit: `country_form.bundle.js` (zip code, old theme's translatable fields and submit button) no longer imports the Vue address format builder (267 KB → 3.6 KB); the old theme's builder is its own entry, `country_address_format_builder.bundle.js`, loaded by `Country/create.html.twig` and `edit.html.twig` only without the kit.
- Nav: the chosen folder tab (`variant="tabs"`) is bold (was semibold); in a nav that scrolls (`scroll`), a link's focus ring is drawn inside it, so the scrolling row no longer cuts it.
- The preview sheet's start edge is one oceanblue-500 border of .25rem (was the grey border plus a blue inset band).
- "No fields match your search." sits in the panel (was under it) and also shows when the object shown has no field at all; said through the announcer once a search rests 500ms.
- While a field or a token is dragged, "Drop here to add a new line" shows right under the lines, in place of the Add line row (Add line and Reset hidden; was after that row).
- The missing-fields alert: the count on the text line beside its icon, then, in the alert's content column, `div.__missing-actions` (the field buttons, then Insert all missing) under it (was one wrapping row with the count; `div.__missing-body` is gone).
- The required mark `*` is Bootstrap's danger red (6.5:1 on white, 5.8:1 on a placed token, 6.3:1 on the tray; was the darker danger-text-emphasis).
- A placed field shows in the tray as a light oceanblue token with a check, under "Already in the format", matching its token in the lines (was plain text with a check, in place). Once a field is added from the keyboard, the focus goes to the next field to add, else to its panel (was: it stayed on the placed field).
- The tray stays with the raw template (its title "Add a field to the template", its hidden help to match): a click inserts the field's token at the cursor or over the selection, spaced from its neighbours, then the focus goes back to the text with the cursor after it (announced); a field dragged onto the text lands where dropped (the browser's text drop, `text/plain` is the token), spaced the same way. The text is read back while it is typed (once per frame), so the tray's placed fields, its tab counters and the hidden field follow it, and nothing added there is lost on going back to the lines. (It was hidden in raw mode for a while in this rework.)
- The tray's title names the line chosen; "Add at the end instead" lets it go (announced, as the grip's toggle); a click anywhere in the tray keeps the line chosen (the search used to let it go).
- Dragging is quieter: no outline on every line, only the line under the pointer (oceanblue-50, a 2px oceanblue-700 frame), the dashed ghosts and the zone for a new line. A moved token or line collapses into its ghost in the same frame (nothing jumps); the ghost row holds a copy of the moved line's fields and its landing number, the lines renumber live (CSS counter). A field from the tray is a copy and stays as it is (was dimmed). Escape or a drop outside: the ghost goes, the source comes back.
- While searching, no object tab looks chosen: the panel's top edge runs across (was: the tabs at .65 opacity).
- Clear format asks with the page's confirm dialog (was `window.confirm`).
- A line is chosen for the next fields by a click on its background (not on a field or a button) or by Enter or Space on its grip (a toggle, `aria-pressed`; ArrowUp / ArrowDown still move it); the choice is announced ("Fields will be added to line 3.", "Fields will be added at the end."), the line is tinted and its number dark. The number is plain text (was a button); a field already placed stays focusable (`aria-disabled`), so adding one from the keyboard keeps the focus.
- Fields move with the arrow keys (Left / Right in their line, Up / Down to the end of the previous or next line), lines with ArrowUp / ArrowDown on their grip; moves and insertions are announced. A line being moved opens a ghost row filled and framed (oceanblue-50, 2px dashed oceanblue-500).
- An empty format shows one empty line to drop fields into (the hidden value stays empty).
- From 44rem wide the fields to add take a 17rem column on the start side, the lines and the preview below them the rest (was a 1.15fr / .85fr split from 48rem, the preview and the fields on the end side); below 44rem: the fields to add, the lines, the preview, one under the other.
- The fields to add are one tab stop (roving tabindex): the arrow keys (left and right follow the reading direction), Home and End go from field to field of the object shown, or of every match while searching; a field already placed is reached too (inert), so a field added from the keyboard keeps the focus.
- Dragging: every line shows as a target, the line under the pointer is filled and framed, a ghost field opens where the field lands (the others make room) or a ghost row between the lines for a line; Add line becomes "Drop here to add a new line", which makes a new line of a field or a token dropped on it; what was dropped lights up 600ms (not with reduced motion). A dropped field lands where its ghost was (was: at the end of the line). Escape, or a drop outside, leaves everything as it was.
- A placed field is no longer greyed (it failed AA contrast): plain text with a green check. An object tab shows the number of its required fields missing in a warning badge (was a `*`, which meant "required" on the fields).
- The raw template is about as tall as 8 lines, so switching modes does not jump.
- The raw template is read back on blur, when the visual editor is shown again and when the form is sent; it is described by the field's error and marked invalid when there is one.

**Strings** (new, Admin.International.Feature): "Add fields to line %number%", "Remove line %number%", "Remove %field%", "Add a field", "Add a field to line %number%", "Add at the end instead", "Add a field to the template", "Click a field to insert it at the cursor, or drag it into the template.", "%field% added to the template.", "Sample customer", "Drop here to add a new line", "Lines", "Click a field to add it, or drag it onto a line.", "Drag lines and fields to reorder them, or use the arrow keys. Press Enter on a line's handle to add fields to it.", "Fields will be added to line %number%.", "Fields will be added at the end.", "%field% added to line %line%.", "%field% moved to line %line%, position %position%.", "Line moved to position %number%.". Reused: the banner's "1 required field missing:" / "{count} required fields missing:" (without the colon, for a tab's badge) and the others of `AddressFormatType::buildTranslations()`; "Remove field", "All required fields are present.", "Available fields" and "Live preview · Sample customer" are not used on the kit. "Insert all missing" stays the banner's button (not a new "Add all"). Reused: "Preview" (Admin.Actions) for the preview's title.

**Old theme**
- Unchanged: the form theme renders the Vue builder when the kit is off.

## `<twig:ui:Nav>`: Bootstrap's navs and tabs, one component — 2026-12-03

`Twig/Component/Ui/Nav.php` + `NavPane.php`, `Component/Ui/nav.html.twig` + `nav_pane.html.twig`, `ui/src/scss/components/_nav.scss` (block `ps-nav`), story "Components/Navs and tabs" (`ui/src/stories/components/Nav.stories.js`, was the raw Bootstrap story `Navs.stories.js`, "Components/Navs"). INVENTORY #15 (was "Tabs").

**Markup**
- Links: `nav.ps-nav[aria-label] > ul.nav.ps-nav__list.nav-{variant} > li.nav-item > a.nav-link.ps-nav__link`, the current page `.active` + `aria-current="page"`, a disabled link without href (`role="link" aria-disabled="true"`).
- Tabs: `div.ps-nav#{id} > ul.nav.ps-nav__list[role=tablist] > li.nav-item[role=presentation] > button.nav-link.ps-nav__link#{id}-{pane}-tab[data-bs-toggle=tab|pill][data-bs-target][aria-controls][aria-selected]`; each pane `div.tab-pane#{id}-{pane}[role=tabpanel][aria-labelledby]` (`<twig:ui:NavPane>`), in Bootstrap's `div.tab-content`. No fade.
- `variant="tabs"` adds `ps-nav--tabs`: folder tabs (body-coloured links, a grey hover with no border, `$nav-tabs-link-hover-border-color: transparent`, the chosen tab white and weight 500, joined to the panel the page puts right under it, no top edge); `--ps-nav-tabs-active-bg`, `-border-color`, `-weight` drop the chosen look.
- Modifiers on the nav: `ps-nav--sm`, `--fill`, `--justified`, `--vertical` (Bootstrap's `.flex-column` utility is not used), `--scroll` (with `ps-scroll-fade ps-scroll-fade--x` and `data-ps-action="scroll-fade"`). An item's counter: `<twig:ui:Badge>` holding `[data-ps-ref="nav-badge-label"]` (aria-hidden) and `[data-ps-ref="nav-badge-description"]` (visually hidden words). `--ps-nav-gap` tunes the underline's gap.
- Page head (`<twig:ui:PageHead>` sub-pages): `<nav class="ps-page-head__pages ps-scroll-fade ps-scroll-fade--x">` is now `<nav class="ps-nav ps-nav--sm ps-nav--scroll ps-scroll-fade ps-scroll-fade--x ps-page-head__pages">`, its list `ul.nav.ps-nav__list.nav-underline` and links `a.nav-link.ps-nav__link` (classes added, none removed; same attributes, `aria-label`, `aria-current`). `_page-head.scss` no longer sets the list's small text and one row (the nav's modifiers do).
- Address format builder: the mode tabs and the object tabs are `<twig:ui:Nav>` (`#{id}_modes`, `#{id}_objects`), their panes `<twig:ui:NavPane>`. Ids changed: `{id}_visual_tab`/`{id}_visual` → `{id}_modes-visual-tab`/`{id}_modes-visual` (raw alike), `{id}_picker_{object}_tab`/`{id}_picker_{object}` → `{id}_objects-{object}-tab`/`{id}_objects-{object}`. Removed classes: `ps-address-format-builder__mode`, `__object`, `__object-tabs` (the nav root carries `__modes` / `__objects`); the counter's refs `address-format-object-missing-count` / `-text` → `nav-badge-label` / `nav-badge-description` (the badge keeps `data-ps-ref="address-format-object-missing"`). Hooks the builder's script uses (`data-ps-action="address-format-mode|address-format-object"`, `data-ps-data-mode`, `data-ps-data-object`, `address-format-object-fields`) are unchanged.

**Behaviour**
- While the builder's picker searches, its object tabs step back (opacity .65) instead of losing their active look.

**Strings**: none new.

## Review fixes: address format builder, Nav, NavPane, Dropdown — 2026-12-07

From the Country page review and the component review of 2026-12-03 (`ui/.ai/reviews/country-form.json`, `components/*.json`).

**Markup**
- `<twig:ui:AddressFormatBuilder>`: prop `errorId` → `errors` (the field's messages). The builder renders them itself, first in the editor's column: `div#{id}_error.invalid-feedback.ps-form-row__error.ps-address-format-builder__error > span.ps-form-row__message`, the root `ps-address-format-builder--invalid`, the "Lines" group and the raw template described by it (the raw template `aria-invalid`). On the kit the Country form theme no longer renders the field's errors under the builder (`address_format_builder_errors`).
- New prop `mode` (`visual`, `raw`; default `visual`): the editor the builder opens on.
- The missing fields alert is `role="none"` (was `role="status"`); its fields are announced through the page's announcer when one goes missing.
- The object panes no longer take `tabindex="-1"`.
- The preview marks a field the sample customer has no value for: `span.ps-address-format-builder__placeholder` (its name).
- New data strings on the root: `data-ps-data-field-removed`, `-line-removed`, `-format-defaulted`, `-format-undone`, `-format-cleared`.
- `<twig:ui:Nav>`: variant `plain` removed (`tabs`, `pills`, `underline`); an item both `active` and `disabled` is refused.

**Behaviour**
- Punctuation written around a field (`city,` in the United States' format) is no longer read as part of it, as the server reads it: the token shows "city", the required field counts as placed, the format and the preview keep the comma.
- Reset "Default for this country" → "Default format", "Last saved format" → "Undo my changes" (the format the page opened with); both, and Clear format, say what they did in an info toast. Removing a field or a line is announced. After a refused save the page opens with the refused format, so the builder has no "Undo my changes" while it shows an error.
- Every kit dropdown (`dropdown-return-focus.ts`): choosing an item gives the focus back to the menu's toggle (it dropped to `<body>`).
- `<twig:ui:Nav>`: folder tabs (`variant="tabs"`) in a row always scroll (`ps-nav--scroll ps-scroll-fade ps-scroll-fade--x`, `data-ps-action="scroll-fade"`), so the chosen tab always joins its panel; with no active tab, the first one that can be chosen is active. Vertical folder tabs get their own look (rule on the end side). New `.ps-nav__panel` for the `.tab-content` folder tabs open onto.
- Storybook: pills get Bootstrap's tab instance too (arrow keys from the start); the Nav stories refuse what Nav.php refuses, their panes take the focus (`tabindex="0"`), the link stories offer no empty label.
- Once the last field of an object is added, the focus goes to the tray's search (was the panel, with no visible focus).
- A long field name with no space breaks inside its token and in the preview; the token's remove button stays visible.
- Storybook: the builders draw their lines on the docs page; Bootstrap's tabs get their instance, so the arrow keys work from the start.

**Strings**
- Admin.International.Feature: "Default for this country" → "Default format", "Last saved format" → "Undo my changes"; new "%field% removed from line %line%.", "Line %number% removed.".
- Admin.International.Notification (new): "Default format restored.", "Your changes were undone.", "Format cleared.".

**Old theme**
- Unchanged (the Vue builder keeps its own strings).

## Page width: the page head always across the content area — 2026-12-07

- `.ps-layout__container` is no longer capped: the page head spans the content area on every page. The 75rem cap and centring move to `.ps-layout__page` (the page under the head); a page with a grid, or `layoutFluid`, still takes the full width. Form and settings pages keep their centred content; their title and actions now sit where a list page has them.
- Playground: `boLayout(content, {head, fluid})` wraps the content in `.ps-layout__page` as the layout does.

## Grid: Refresh list reloads the list — 2026-12-09

- Refresh list (`common_refresh_list`) in a `<twig:ui:Grid>` header menu did nothing: its link is the list's own URL with `#{id}_grid_results`, so the browser only scrolled. The item gets `data-ps-action="grid-refresh"`, and `grid-filters.ts` reloads the page there with `reloadTo()` (load-focus.ts), the results summary focused as after any filter. A modified click (new tab) is left to the browser.
- Back from Export to SQL Manager (or any menu item that sends a `submit-once` form) through the browser history, the menu's toggle kept its spinner: `submit-once.ts` shows the toggle busy but only cleared buttons inside the form or tied to it by `form=""`. It now remembers the button it set busy and clears it on `pageshow`.
- Select all checked from the keyboard in the headings: the bulk bar covered the box, which kept the focus out of sight, and Tab went on to the filters. The focus now moves to the bar's select-all in its place, so Tab reaches Bulk actions (`grid-selection.ts`), as clearing from the bar already sent it back to the headings' box.
- The bulk bar's select-all lay 1px right of and 0.5px below the headings' one, so the box jumped when the bar showed: the bar's inline padding now takes off its border, and its height is the headings' exact one (`getBoundingClientRect()`, `offsetHeight` rounded 45.5px to 46px).
- Address format builder: its "Customers › Addresses" link, which opens in a new tab, shows the `open_in_new` icon after its text (`<twig:ui:Link external icon="open_in_new" iconPosition="end">`), as View my shop and the showcase's Learn more do; before, only screen readers were told.

## Card sections: easier to scan once stacked — 2026-12-09

- `.ps-card-section__title` is `$h5-font-size`, semibold (the page title's size, #52), a step above the fields' labels it matched (16px, 500): a section start shows in a single column too. Stacked only: side by side, the title keeps its size and weight.
- Above its content (below the 57rem container query), `.ps-card-section__header` gets a bottom line in the card's border, so the fields start where the description ends; side by side it has none.
- Reviewed by the visual designer: the rhythm (8/16/32px), the scrolling builder tabs (#56/#58) and the long preview (#57) were not the cause; the builder's sub-titles and the picker's padding at 390px were left as they are.

## Help in a side panel: `<twig:ui:HelpPanel>` — 2026-12-09

- New `<twig:ui:HelpPanel url id>` (`HelpPanel.php`, `help_panel.html.twig`, `_help-panel.scss`, `help-panel.ts`, `$ps-help-panel-width`): the page's documentation in a Bootstrap offcanvas over the page (with its backdrop), loaded on first opening; DECISIONS #60.
- `<twig:ui:PageHead help>`: Help is now a `<button>` (`data-bs-toggle="offcanvas"`, `data-bs-target="#ps-help-panel"`, `aria-controls`), no longer a link with `target="_blank"`; its tooltip moves to its box (`.ps-page-head__extra[data-ps-action="tooltip"]`). In "More actions", Help is a button item too. The panel (`#ps-help-panel`) is rendered after the `<header>`.
- New strings: "Open in a new tab" (Admin.Actions), "Documentation" (Admin.Global, the frame's title).


## Grid: Clear filters at the top of the filter row — 2026-12-10

- `.ps-grid__filter-label` (Clear filters at the start of the filter row) sits at the top of its cell like the fields, no longer in the middle of a row made two lines tall by a range filter (a min/max or date range).

## Page layout: bare content — 2026-12-11

- New: `layoutBare` (true) for a page that lays itself out (a module's app): the page head as on every page, then the page's content edge to edge, with no padding around it and no gap between its blocks (`.ps-layout__container--bare`; the content area's padding goes, the page head keeps its sides). It wins over `layoutFluid`. Storybook: Playground/Layout/Page, Bare. Example: the Wall of Fame (ps_distributionapiclient) passes `'layoutBare' => true` from its controller, a change for the module's own repository.
- `<twig:ui:Grid>` (in its card, not embedded): its room is a card section's, 1rem on a phone, 1.5rem from `sm` (was Bootstrap's 1rem at every width), its header's sides too, through the card's CSS variables (`--psk-card-spacer-x/-y`, `--psk-card-cap-padding-x`). A list and the settings card under it (Countries) line up.

## Locations: final review fixes — 2026-12-10

- Address format builder: a click or tap on a line's handle chooses the line, as Enter and Space did (a pointer click did nothing: VoiceOver, TalkBack, voice control); a drag still moves it. With the raw template, pressing a field of the tray keeps the focus in the text, so the click inserts it at the caret (it was lost on the redraw at blur). Reset is in both modes: a second Reset menu under the raw template, at the end of its row (`.ps-address-format-builder__add-row` in a new `__raw-body` inside the `__raw` pane, which takes the same grid and gap as `__visual-body`: on the pane itself, Bootstrap's `.tab-content > .active { display: block }` won and Reset touched the text). Stacked, the tray's search takes its own row under the title (it moved as the title changed); side by side as before.
- `load-focus.ts`: a page with both a flash message and a grid fragment (a refused filter, `#state_grid_results`) drops the fragment and keeps the message in view, so the browser no longer scrolls to the grid away from the error (DECISIONS #31).
- `.ps-alert`: `overflow-wrap: anywhere` (was `break-word`), so a long word no longer widens a grid or a flex row holding the alert (the flash messages at 375px).
- `<twig:ui:Grid>`: "No results match these filters" and "This page is empty" are the size of the empty state (no `ps-empty-state--sm`), each with a sentence saying what to do, and their button filled (Clear filters, Go to the last page; were `outline-secondary`).
- `grid-position.ts`: back to a list through the browser history while a move was being sent, the page reloads (it stayed locked, Move up and Move down doing nothing).
- HelpPanel: Escape from inside the documentation frame is documented as a limit (DECISIONS #60).
- Tests: the Zones and States empty states, with and without the create right, beside Countries'.
- `<twig:ui:Grid>`: with no filter applied, the filter row's icon is centred on the first line of fields, as Clear filters is (it sat at the top of the cell since the label went to `vertical-align: top`).
- Kit form theme: a text field the server requires (a `NotBlank`) is checked empty on submit, with the server's words: `RequiredMessageExtension` gives the view its translated `NotBlank` message (`required_message`), `text_widget` adds the client error slot only then (not in a TranslatableType). The generic client message is now "This field cannot be empty." (was "This field is required."), the one 48 core forms already send.
- Kit form rows: a field's errors come right under it, then its help (was help then errors), and `aria-describedby` reads them in that order, as the client check already did; the address format builder's editors too.
- `grid-filters.ts`: Enter on a grid's box (a row's selection, a status switch) does nothing; it sent the form's first submit button, the first bulk action (Countries: Enable selection, which enabled the checked rows). Enter in a filter field sends Filter also when Filter is over the table, not in the filter row (it sent the bulk action too).
- `<twig:ui:Pagination>`: the arrow that leads nowhere is greyed out more clearly (`$pagination-disabled-color` `$gray-400`, was `$gray-600`; border `$gray-200`, was `$gray-300`), no `not-allowed` cursor. Its Go button is `secondary` (was `outline-secondary`).
- States and address format forms: their `NotBlank` without a message (a state's ISO code, country and zone; the address format) say "This field cannot be empty." (Admin.Notifications.Error), as the state's name, instead of Symfony's "This value should not be blank.": one message for an empty field on every Locations form, client and server.
- `<twig:ui:PageHead>`: 1rem above and under the title on a phone (`$ps-page-head-padding-block-xs`), 1.5rem from `sm` up, as the content area's sides.

**Strings**
- Admin.Global (new): "Try other filters, or clear them to see the whole list.", "The list has fewer results than when this page was opened.".
- Countries, Zones and States messages: every flash ends with a period, and one outcome gives one string on the three pages. Admin.Notifications.Success: "Successful creation" → "Successful creation.", "Successful deletion" → "Successful deletion.", "Successful update" and "Update successful" (options save, zone and state edit) → "Successful update.", a States bulk delete "Successful deletion" → "The selection has been successfully deleted.". Countries errors: "An error occurred when updating the status for one or several countries." and "Failed to update country status." → "An error occurred while updating the status.", "An error occurred while deleting one or several countries." → "An error occurred while deleting this selection.", "Failed to update country." → "An error occurred while attempting to save.", "Failed to update country. An unexpected error occurred." → "An unexpected error occurred.", "Country cannot be deleted." → "An error occurred while deleting the object." (Admin.International.Feature → Admin.Notifications.Error). Zones: "An error occurred while editing the zone." (Admin.International.Notification) → "An error occurred while attempting to save.". A missing zone or country: "The object cannot be loaded (or found)." → "This zone does not exist." / "This country does not exist.". All existing and translated, except one new string: Admin.Notifications.Error "The object cannot be loaded (the identifier is missing or invalid)." (with the period). UI tests expecting "Update successful" or "Successful deletion" on these pages are not updated (the rework breaks the UI tests anyway).

## Shop Parameters > General > Preferences — 2026-12-14

`ShopParameters/Blocks/Ui/preferences_form.html.twig` (new), `preferences.html.twig`, `PreferencesController`, `Form/Admin/Configure/ShopParameters/General/PreferencesType`.

**Markup**
- Kit page: one `<twig:ui:Card id="preferences" layout="sections">` in `<twig:ui:Form id="configuration_form">`, sections `#preferences-security`, `#preferences-pricing`, `#preferences-catalog`, `#preferences-back-office` (the back office KPIs switch), `#preferences-multistore` (and `#preferences-more` for fields added by modules), Save `#form-preferences-save-button` in the card's footer; no `.card-header`, `.card-footer` or `#configuration_fieldset_general`. An employee who may not save reads the values disabled, with a note instead of Save.
- Kit forms render an `EnumType` field as a select (`enum` in `Form::FIELD_TYPES`): with the improved B2B flag on, Shop mode is in Catalog.

**Strings** (Admin.Shopparameters.Help unless said)
- New section descriptions: "Secure connections, protection of your shop's forms, and the HTML allowed in text fields.", "How prices are rounded, on each product and on the order total.", "What customers can browse in your shop besides products.", "What the back office pages show.", "Run several shops from this back office.".
- Admin.Shopparameters.Feature "Please click here to check if your shop supports HTTPS." → "Check whether your shop supports HTTPS"; "If you want to enable SSL on all the pages of your shop, activate the "Enable on all the pages" option below." → "To turn on SSL, open this page over HTTPS (https://)." (the option it named does not exist).
- Field help, in both themes: Enable SSL "Enables or disables SSL encryption (https://) for your shop. This is a security standard…" → "Encrypts the connection to your shop (https://). Keep it on, unless a technical issue prevents it."; front office security "Enable or disable token in the Front Office to improve PrestaShop's security." → "Adds a token to front office actions, such as adding a product to the cart, so other sites cannot trigger them."; Shop mode "Choose which features are enabled in your shop: B2C only, B2B only, or both." → "Which features your shop uses: B2C only, B2B only, or both."; iframes "Allows the use of iframes in rich text fields…" → "Lets rich text fields, such as product descriptions, embed iframes for videos or other external content. Keep it off unless you need them."; HTMLPurifier "Cleans the HTML content in rich text fields before saving. It is recommended…" → "Cleans the HTML of rich text fields before saving, so only safe and valid content is stored. Keep it on."; round mode "You can choose among 6 different ways of rounding prices…" → "How a price is rounded when it has more decimals than its currency. The recommended mode suits most shops."; round type "You can choose when to round prices: either on each item, each line or the total (of an invoice, for example)." → "When prices are rounded: on each item, on each line, or on the total of an order."; suppliers, brands "Enables or disables the suppliers (brands) listing in your shop. When disabled…" → "Shows the list of suppliers (brands) in your shop. When off, they are also removed from the sitemap and related sections."; best sellers → "Shows the best sellers page in your shop. When off, the page and its links are also removed from the sitemap and related sections."; Multistore "The multistore feature allows you to manage several front offices from a single back office…" → "Once on, you manage your shops from Advanced Parameters > Multistore.".
- Labels (Admin.Shopparameters.Feature, both themes): "Allow iframes on HTML fields" → "Allow iframes in rich text fields", "Use HTMLPurifier Library" → "Use HTMLPurifier library".
- Admin.Notifications.Success: "Successful update" → "Successful update." after a save.

## Multistore context — 2026-12-14

`Twig/Component/Ui/MultistoreHeader.php`, `Component/Ui/multistore_header.html.twig`, `Component/Layout/Ui/multistore_header.html.twig` (new), the `ui_kit` branch of `Component/Layout/multistore_header.html.twig`, `MultistoreHeader::$sideMenu`, `Layout/Ui/toolbar.html.twig`, `Layout/Ui/nav_bar.html.twig`, `Ui/side_menu.html.twig`, `ui/src/js/components/multistore-header.ts`.

**Markup**
- Kit pages: `<twig:ui:MultistoreHeader>` (`ps-multistore-header`) replaces the old bar; the root keeps `#header-multishop`, `.header-multishop` (unstyled), `data-shop-id` / `data-group-id` / `data-all-shops` and `data-checkbox-notification`. Not on kit pages: `.header-multishop-*`, `#multishop-modal`, `#multishop-modal-search`, `js-multishop-*`, `multishop-modal-*`, `first-group-item`, `product-shops-action`, `data-header-color-notification`, the inner blocks `multishop_header_right`, `search_shops`, `all_shops_item`, `shop_group_item`, `shop_item`, and `multistore_header.bundle.js`. The old theme keeps all of them.
- The band and the page head are in `.ps-layout__head`. The switcher is `#ps-multistore-switcher` (`data-ps-ref="multistore-switcher"`), a row's link `data-ps-action="multistore-switch"`, the filter `data-ps-action="multistore-filter"`. The side menu's footer has a `shop` block around View my shop, which multistore fills: in a shop context one link, the shop's coloured icon and name (`aria-label` "View %name% (opens in a new tab)"); otherwise `.ps-side-menu__context` (the band's context line), then View my shop.
- UI tests map: open → `#header-multishop [aria-controls="ps-multistore-switcher"]`; a shop → `#ps-multistore-switcher [data-ps-action~="multistore-switch"]` by its name; the context's name → `.ps-multistore-header__name`; its colour → `--ps-multistore-color` on the root's style; View my shop → `.ps-multistore-header__view-shop`; Select shops (product page) → `.ps-multistore-header__actions a[target=_blank]`.

**Behaviour**
- The colour is a stripe and a square, never behind text. No colour: "Set a color" for an employee who may set one (was a dismissible notice).
- The switcher filters as you type, on every word, without the server search (`admin_shops_search` is no longer called on kit pages); it lists only what the employee may use, deleted shops left out, inactive ones with a badge.
- A page locked to all shops (`controllers_all_shop_context`) says so and has no switcher; an employee with nothing else to switch to neither.
- `ps-band` mixin (`_mixins.scss`): the page head's band, shared with the multistore band.
- The band's context starts with its icon (`storefront`, `stacks`, `apps`, size `lg`) in the shop's or group's colour (`.ps-multistore-header__icon--color`), its OKLCH lightness capped at 0.6 so a light colour stays visible (hue kept); grey with no colour. No swatch in the band nor in the switcher, and no words "Shop" / "Shop group" before the name: the icon says it (`storefront` / `stacks`, its accessible name "Shop" / "Shop group" in the band; the switcher's rows show their own coloured icon, `.ps-multistore-header__row-icon--color`). The side menu shows the band's context line (same icon, same name, centred), merged with View my shop in a shop context so the storefront icon is not repeated (the link is the side menu's own `.ps-side-menu__link`, 37px like the menu's links: `.ps-side-menu__external` loses its block margin, which made every link with a new tab icon 1.4px taller); `.ps-side-menu__context-text` and the swatch (`.ps-multistore-header__swatch`) are removed. `line-height: 1` on the context and its sentence. View my shop is no longer in the band (`.ps-multistore-header__view-shop` removed): the side menu's footer has it, and `viewUrl` feeds only `sideMenu`. The band keeps the height of Change on a locked page (`__summary` at least `$input-height-sm`), and a lock sentence that wraps keeps its padlock on its first line. In the side menu, the context line has the box of the link under it (37px rows), and the footer's link is one flex row, centred: `.ps-side-menu__icon`, `.ps-side-menu__label` (the text only), `.ps-side-menu__external`, its name an `aria-label` "View my shop (opens in a new tab)" (was: the new tab icon and a `.visually-hidden` " (opens in a new tab)" inside the label).
- The switcher's current row (All shops, a group or a shop) is not a link any more: its name is `.ps-multistore-header__label--current`, followed by a "Current" badge (`oceanblue`), with the headings' mark (`ps-heading-mark`, oceanblue) at its start (`.ps-multistore-header__entry--current`, `.ps-multistore-header__group-title--current`). Was: a link with `aria-current="true"` and a check icon (`.ps-multistore-header__current`, removed). The panel scrolls to `data-ps-target="multistore-current"` when it opens. The lock sentence's text is in `.ps-multistore-header__lock-text`, beside its padlock.
- Below `md` the band is one line, the context and Change: the scope sentence (still Change's description) and View my shop (in the side menu) show from `md`.

**Strings** (Admin.Navigation.Header, new): "Shop context", "All shops", "Shop group", "Shop", "Changes apply to all shops.", "Changes apply to every shop in this group.", "Changes apply to this shop only.", "This page applies to all shops: its settings are the same in every shop.", "You can only work in this group.", "You can only work in this shop.", "Set a color", "Set a color for %name%", "Change", "Change shop context" (the button's name and the switcher's title), "The page reloads for the shop or group you choose.", "Filter by shop or group name", "%shown% of %total% shown", "%total% shops and groups", "No shop or group matches your search.", "Clear search", "%name%, shop group", "View my shop (opens in a new tab)", "View %name% (opens in a new tab)", "Configure the URL of %name%", "Select shops (opens in a new tab)", "No URL", "Select shops", "Current" (the switcher's current row). Names that add words to a visible label are whole `aria-label`s with a placeholder, not a hidden fragment of a sentence. "View my store" → "View my shop" in the bar; "Select stores" → "Select shops"; "All stores" → "All shops" on kit pages.

## Page layout: the head outside the page's container — 2026-12-14

`Layout/default_layout.html.twig`, `Layout/Ui/toolbar.html.twig`, `_layout.scss`, `_page-head.scss`, `_multistore-header.scss`.

**Markup**
- `main.ps-layout__content` holds `.ps-layout__head` (the multistore band and the page head), then `.ps-layout__container` (was: the head inside the container). `displayDashboardTop` now opens the container, under the head (was: after the page head, in the toolbar's output).

**Behaviour**
- The content area has no padding: the head's bands keep its sides themselves (`.75rem`, `1.5rem` from `sm`) and the container holds the room on top, on the sides and at the bottom. The bands are a plain background and border (the `ps-band` border-image mixin is gone). Bare pages (`layoutBare`) only drop the container's padding.

## Page layout: one body under the head, no legacy wrappers — 2026-12-14

`Layout/default_layout.html.twig`, `_layout.scss`, `playground/layout/bo-layout.js`. Decision: `DECISIONS.md` #62.

**Markup**
- `main.ps-layout__content` holds `.ps-layout__head`, then `.ps-layout__body` and the page's content straight in it. Removed on the kit: `.ps-layout__container` and `.ps-layout__page` (both are `.ps-layout__body` now), `div#main-div` and `div.content-div` (with its `-notoolbar` and `with-tabs` modifiers). Modifiers: `.ps-layout__body--fluid`, `--contained`, `--bare` (were `.ps-layout__container--*`).
- `displayDashboardTop` is in the body with the page's blocks: centred like them (was: the container's full width).

**Behaviour**
- One gap of 2rem between every block of the body, the hook included (was: 1.5rem under the hook, 2rem between the page's blocks). The body is 75rem wide inside its padding, as before.

**UI tests**: `#main-div` and `.content-div` are not in the ui-testing-library; a test that relied on them targets `#main-content` or `.ps-layout__body`.

## Multistore in kit forms — 2026-12-14

`ui_kit_layout.html.twig` (`form_row`, `shop_choice_tree_*`), `Component/Ui/multistore_field.html.twig`, `multistore_shops.html.twig`, `shop_tree.html.twig`, `card_section_rest.html.twig`, `form_row.html.twig`, `dropdown_menu.html.twig`, `multistore_header.html.twig`, `Component/Layout/Ui/multistore_header.html.twig` and `toolbar.html.twig`, `Common/Ui/multistore_infotip.html.twig` (removed), `Component/MultiShop/dropdown.html.twig`, `Layout/core_javascript.html.twig`, `default_layout.html.twig`, `State/add.html.twig` and `edit.html.twig`, Country and Zone `index`, `create`, `edit`, `Form.php`, `FormRow.php`, `ZoneType.php`, `CountryType.php`, `Toolbar.php`, `MultistoreHeader.php` (`sharedPage`, `sharedExceptMarked`), `AbstractMultistoreHeader.php`, `EditCountryHandler.php`. Decision: `DECISIONS.md` #63.

**Pages now on the kit with multistore**: Countries (options card), Country create and edit, Zone create and edit; the band says what State, Zone and Country pages change.

**Markup** (kit rows only; `PS_UI_KIT=0` unchanged)
- A setting with its `multistore_<field>` box: one `.ps-form-row` holding `.ps-multistore-field` (`data-ps-ref="multistore-field"`, `data-ps-state` inherited / own / reverting): `.ps-multistore-field__toggle` with the box (`<twig:ui:Check>`, `data-ps-action="multistore-override"`, ids and name kept: `#<form>_multistore_<field>`) and its hint as its second line (`p.ps-multistore-field__hint#<field id>_multistore_hint`), then, apart, `fieldset.ps-multistore-field__control#<field id>_multistore_control` (`data-ps-ref="multistore-field-control"`) around the field; the field's help after it. Not rendered on kit rows: `.multistore-checkbox`, `.md-checkbox`, the field's own `disabled` (its fieldset carries it).
- A switch's row is `.ps-form-row.ps-form-row--switch` (`<twig:ui:FormRow switch>`, set by the kit theme for a SwitchType): its help starts under the switch's label, also inside `.ps-multistore-field`. The help's indent no longer reads `.form-switch + .ps-form-row__help`.
- The shops with their own value: `.form-text.ps-multistore-shops` under the help, "Saving does not change this setting for:" then the shops as links to their context (`<twig:ui:Link>`; an empty URL counts as none); past 3 shops their count and a `<twig:ui:Dropdown>` "Show the shops" (items `.ps-multistore-shops__item` with `--ps-multistore-color`, group headings `.dropdown-header.ps-dropdown-menu__heading`). Its place under the field is set by the row (`.ps-form-row__control > .ps-multistore-shops`). Not rendered with the kit: `.js-multistore-dropdown`, `.multistore-dropdown-*`, `#dropdownMenuButton4`, the search field; `multistore_dropdown.bundle.js` is not loaded with the kit. An old-theme form shown on a kit page gets the kit sentence in its row.
- Shop association: `fieldset.ps-shop-tree#<form>_shop_association` (the id moves to the fieldset, `aria-describedby` its errors and help; its legend a label with a storefront icon, the groups indented under it), `fieldset.ps-shop-tree__group` per group whose heading is its unposted `data-ps-action="shop-tree-all"` box (labelled with the group's name, named "All shops in %group%") and a `ps-shop-tree__count` "2/3", shops `#<form>_shop_association_<id shop>`, `name="<form>[shop_association][]"` as before, in a "Shops" card section (`#<card id>-shops`). Not rendered: `.js-choice-tree-container`, `.js-toggle-choice-tree-action`, `ul.choice-tree`, Expand / Collapse. Without multistore the row is `<div hidden>`, still posting the ticked shops.
- The band: a page of what every shop shares (State add and edit, the States and Zones lists) sets `{% set multistoreShared = true %}`: the lock "Changes on this page apply to all shops." and Change stays (only "nothing else to switch to" hides it). Country and Zone pages set `{% set multistoreSharedExceptMarked = true %}`: in a shop or group context the scope sentence is "Changes on this page apply to all shops, except the settings marked for this shop." (or group). A page that forces All shops (Languages) says in the switcher "This page stays on All shops. The other pages open in the shop or group you choose." (`staysOnAllShops`). The scope sentence shows at every width (under the context's name on a phone); the padlock is the context icon's size and gap. `Common/Ui/multistore_infotip.html.twig` is removed.
- The switcher: "%total% shops and groups" counts every group and shop it lists (the current one and a shop with no URL too, not All shops), on load and while filtering. An inactive shop has its Inactive badge and no View link (its front office sends visitors to the default shop), and in its own context the side menu shows its line without a link. "Set a color" checks the AdminShopGroup rights in a shop context too (there is no AdminShop tab, so it never showed).
- Every `.ps-check__label` breaks a long word (`overflow-wrap: anywhere`); a menu heading wraps like its items. The "Required" mark of a row and of the shop tree also carries Bootstrap's `.form-text`.
- Shared: the `ps-multistore-colored-icon` mixin (`_mixins.scss`); `.ps-dropdown-menu__icon` reads `--ps-dropdown-menu-icon-color`; `MultistoreHeader::hex()` is public.

**Behaviour**
- Ticking the box enables the field and announces "You can now change this setting for this shop."; unticking disables it again (nothing of it is posted), shows the shared value it goes back to (`multistore_shared_value`, from `MultistoreCheckboxEnabler`; else the value the page opened with), and announces the hint it now shows; ticking it again brings back the field's own value, as the user left it. Back navigation keeps the fieldset in step with a restored box. The kit's client check skips a disabled field (a setting left shared is not posted).
- A group's box ticks or unticks its shops (a disabled one stays), shows the mixed state when only part are ticked, and its count follows. A long group name wraps in its label: the count and the fold button stay on its line. Each group folds (`button.ps-shop-tree__toggle`, Bootstrap's collapse on `ul.collapse.ps-shop-tree__shops`, named "Shops in %group%"): open on load when part of it is ticked.
- Saving a country removes it from the shops unticked in its tree (`EditCountryHandler` calls `associateWithShops()`, as Zone); the shops of a disabled group, which the tree does not list, keep it (`CountryRepository::getShopIdsOutsideActiveGroups()`).
- The State controller's `multistoreInfoTip` is no longer read on the kit.
- `ui/.ai/bin/seed.php`: `up multistore --count=N --edge` (from 3 shops, the last one inactive and the one before without a URL; the Multistore menu entry turned on, as Preferences does), `up multistore-overrides --count=N` (the last N shops with their own "Only offer countries your carriers deliver to"). `missing-translations.mjs` reads a domain set in a variable of the same template.

**UI tests**: the multistore checkbox is `#<form>_multistore_<field>` with a visible label; the field is enabled through its fieldset (`#<field id>_multistore_control:disabled`); the shops menu is `.ps-multistore-shops button`; the tree's shops are `#<form>_shop_association_<id>`.

**Strings** (new; Admin.Global unless said): "Use a different value for this shop", "Use a different value for this group", "Use a different value for this shop: %setting%", "Use a different value for this group: %setting%", "This shop uses the value shared by its group or by all shops.", "This group uses the value shared by all shops.", "This shop has its own value.", "This group has its own value.", "This shop goes back to the shared value when you save.", "This group goes back to the shared value when you save.", "You can now change this setting for this shop.", "You can now change this setting for this group.", "Saving does not change this setting for:", "Saving does not change this setting for %count% shops.", "Show the shops", "%name% (inactive)", "%name% (no URL)", "%name% (inactive, no URL)", "All shops in %group%", "Shops in %group%", "Shops" (exists in Admin.Navigation.Menu), "Choose the shops where this item is available.". Admin.Navigation.Header: "Changes on this page apply to all shops.", "Changes on this page apply to all shops, except the settings marked for this shop.", "Changes on this page apply to all shops, except the settings marked for this group.", "This page stays on All shops. The other pages open in the shop or group you choose.". Replaced on kit pages: "Customized" / "Inherited", "Search store name", "Group %name%", the State add infotip "Note that this feature is only available in the "all stores" context…". Band lock: "This page applies to all shops: its settings are the same in every shop." → "Changes on this page apply to all shops.". Zone: "Store association" → "Shop association" (existing string); Country: the field had no label (its name showed, untranslated), now "Shop association".

## Taxes list: options card — 2026-12-16

`Tax/index.html.twig`, `Tax/Blocks/Ui/options.html.twig` (new), `TaxOptionsType.php`, `ui/src/js/components/field-dependency.ts` (new), `stories/forms/FieldDependency.stories.js` (new).

**Markup** (kit only; `PS_UI_KIT=0` keeps `Tax/Blocks/tax_options.html.twig`)
- The options are a kit settings card, `form#tax-options-form` (was `form[name=form]` around `.card`), in two sections: `#tax-options` (Enable tax, Display tax in the shopping cart, Address used for tax) and `#tax-options-ecotax` (Use ecotax, Ecotax rule); Save is `#save-tax-options-button` (was `#form-tax-options-save-button`). Field names and ids are kept (`form[enable_tax]`, `#form_enable_tax`…).
- Not rendered on the kit: `.js-enable-tax`, `.js-display-in-cart`, `.editEcoTaxRuleGroup`, `.form-wrapper`. `tax.bundle.js` and `pagination.js` are not loaded with the kit (the grid's scripts are the kit's).
- New hooks: the rows of Display tax in the shopping cart and Ecotax rule carry `data-ps-ref="field-dependent"` and `data-ps-data-controlled-by` (the switch's id); the Ecotax rule row also `data-ps-data-effect="hide"`.

**Behaviour**
- Display tax in the shopping cart is disabled while tax is off, the Ecotax rule row hidden while ecotax is off (`field-dependency.ts`, a kit behaviour any form can use through `row_attr`). The Ecotax rule row is rendered hidden when ecotax starts off.
- The multistore band says "Changes on this page apply to all shops, except the settings marked for this shop." (`multistoreSharedExceptMarked`).
- Read-only (no right to save): each section's rows are in a disabled `fieldset.ps-form-fields`, labels at full colour, nothing operable, multistore boxes and dependent rows included.
- Kit: a long word in a card section title breaks (`.ps-card-section__title`, `overflow-wrap: anywhere`).
- The grid's bulk actions have icons, as on Locations: Enable selection `check_circle`, Disable selection `cancel`, Delete selection `delete` (`TaxGridDefinitionFactory`).
- The delete confirmations are worded as on Zones (`TaxGridDefinitionFactory`).
- Core fix, both themes: the Enable tax box of a shop or group context follows `PS_TAX` (was `PS_USE_ECOTAX`, the ecotax's).

**UI tests**: the Save button is `#save-tax-options-button`; the old `.js-enable-tax` checks target `#form_enable_tax`.

**Strings** (Admin.International.Help unless said): "Select whether or not to include tax on purchases." → "Add tax to the prices customers pay."; "Select whether or not to display tax on a distinct line in the cart." → "Show the tax on its own line in the cart. Available when tax is enabled."; "If you disable the ecotax, the ecotax for all your products will be set to 0." → "Turning it off sets the ecotax of every product to 0."; "Define the ecotax (e.g. French ecotax: 20%)." → "The tax rule used for the ecotax."; Admin.International.Feature: "Based on" → "Address used for tax", "Ecotax" (the rule's label) → "Ecotax rule". New: "Whether prices include tax, and which address sets the tax rate.", "A tax on products that must be recycled, added to their price.". Admin.Notifications.Success: the options saved flash "Update successful" → "Successful update." (as the other pages). The grid, as on Zones: the bulk action "Delete selected" → "Delete selection" (Admin.Actions); the delete dialogs' titles "Delete item" → "Delete this tax?" and "Delete selection" → "Delete the selected taxes?" (Admin.International.Feature, new), their messages "Are you sure you want to delete this item?" and "Are you sure you want to delete the selected item(s)?" → "You can't undo this." (Admin.Notifications.Warning).

## Tax add and edit — 2026-12-16

`Tax/create.html.twig`, `Tax/edit.html.twig`, `Tax/Blocks/Ui/form.html.twig` (new), `TaxType.php`, `ui_kit_layout.html.twig` (`form_widget_with_unit`, `number_widget`, `integer_widget`), `UnitTypeExtension.php`, `stories/form-row.js`, `FormRow` story WithUnit.

**Markup** (kit only; `PS_UI_KIT=0` keeps `Tax/Blocks/form.html.twig`)
- The form is a kit card, `form#tax-form` > `section.card#tax`, one section `#tax-general` (Enabled, Name, Rate), Cancel and Save (`#save-button`, kept) in its action bar. Not rendered on the kit: the Bootstrap 4 `.card` with `h3.card-header`, `.form-wrapper`, the `.d-inline-flex` and `.float-right` footer, the multistore infotip of the add page. Field names and ids are kept (`tax[name][1]`, `#tax_rate`, `#tax_is_enabled`).
- Kit form theme: a field with the `unit` option is in Bootstrap's `.input-group`, the unit a `span.input-group-text#<field id>_unit` after the field (before it with `prepend_unit`), added to the field's `aria-describedby`; text, number and integer fields. `tax.bundle.js` is loaded only with the old form.

**Behaviour**
- The rate shows its unit, "%". An invalid field in an input group stays above its neighbours (z-index 4, Bootstrap's), so its red edge shows; the unit comes first in the field's `aria-describedby`. The multistore band says "Changes on this page apply to all shops." (`multistoreShared`), as the add page's infotip did.
- Core, both themes: `UnitTypeExtension` also extends `TextType` (the old theme renders a unit on numbers only, so nothing shows there).

**UI tests**: the Save button keeps `#save-button`; the card's header and footer classes are gone.

**Strings**: Admin.International.Help: "Tax name to display in carts and on invoices (e.g. "VAT")." → "The name shown in carts and on invoices, for example "VAT"."; "Format: XX.XX or XX.XXX (e.g. 19.60 or 13.925)" → "Up to 3 decimals, for example 19.6 or 13.925.". The status label "Enable" (Admin.Actions) → "Enabled" (Admin.Global, as Zone). New: "The tax as customers see it in carts and on invoices, and its rate.". Messages, as on Countries, Zones and States: Admin.Notifications.Success "Successful creation" → "Successful creation.", "Successful update" → "Successful update.", "Successful deletion" → "Successful deletion.", the bulk delete "Successful deletion" → "The selection has been successfully deleted."; Admin.Notifications.Error "This field cannot be longer than %limit% characters" → with a period, "This field is invalid, it must contain numeric values" (the rate) → "Enter a number, for example 19.6." (new); a missing tax "The object cannot be loaded (or found)." → "This tax does not exist." (Admin.International.Feature, new). Left as on Countries: the default language error of the name and the expired form message.

## Tax rules list — 2026-12-17

`TaxRulesGroup/index.html.twig`, `Component/Ui/Grid/empty/tax_rules_group.html.twig` (new), `TaxRulesGroupGridDefinitionFactory.php`, `TaxRulesGroupController.php`.

**Markup** (the list was already the kit grid)
- `tax_rules_group.bundle.js` and `pagination.js` are not loaded with the kit (the grid's scripts are the kit's).
- With no tax rules group at all, the grid shows its own empty state, "No tax rules yet", with Add new tax rules group for an employee who may create one.

**Behaviour**
- The multistore band says "Changes on this page apply to all shops." (`multistoreShared`, as on Zones).
- A click on a row opens the group's edit page (`clickable_row`, as on Taxes and Locations); the ID column is narrow and the Name column wide.
- The bulk actions have icons: Enable selection `check_circle`, Disable selection `cancel`, Delete selection `delete` (`DECISIONS.md` #64).
- A failed bulk delete or status change says the sentence alone: the list of ids glued after it is gone (was "…selection.: 1, 2").

**Strings**: Admin.Notifications.Success: "Successful deletion" → "Successful deletion."; the bulk delete flash "Successful deletion" → "The selection has been successfully deleted.". Admin.International.Feature (new): a missing group "The object cannot be loaded (or found)." → "This tax rules group does not exist."; "No tax rules yet", "Group the tax rates of each country so a product gets the right tax wherever it ships.". The grid, as on Zones: "Delete selected" → "Delete selection" (Admin.Actions); the delete dialogs' titles "Delete item" → "Delete this tax rules group?" and "Delete selection" → "Delete the selected tax rules groups?" (Admin.International.Feature, new), their messages → "You can't undo this." (Admin.Notifications.Warning). Left as on Zones: "An error occurred while deleting the object.".

## Tax rules group add and edit — 2026-12-17

`TaxRulesGroup/create.html.twig`, `TaxRulesGroup/edit.html.twig`, `TaxRulesGroup/Blocks/Ui/form.html.twig` (new), `Component/Ui/Grid/empty/tax_rules.html.twig` (new), `TaxRulesGroupType.php`, `TaxRulesGroupController.php`, `TaxRuleGridDefinitionFactory.php`.

**Markup** (kit only; `PS_UI_KIT=0` keeps `TaxRulesGroup/Blocks/form.html.twig` and its rules list)
- The form is a kit card, `form#tax-rules-group-form` > `section.card#tax-rules-group`: a section `#tax-rules-group-general` (Enabled, Name), the shop tree in the "Shops" section (multistore), Cancel and Save (`#save-button`; was "Save and stay", `#save-and-stay-button`) in its action bar. Not rendered on the kit: the Bootstrap 4 `.card` and its Material icon, `.form-wrapper`.
- On the edit page, the group's rules are a kit grid under the card (`tax_rules`, the existing `TaxRuleGridDefinitionFactory`, filtered on the group; its filters post to `admin_tax_rules_search`). The old JS list is not rendered on the kit: `#tax-rules-list-container`, `#tax-rules-list-table`, `#tax-rule-tr-template`, `.js-edit-tax-rule-btn`, `.js-delete-tax-rule-btn`; nor its edit modal. `tax_rules_group_form.bundle.js` and `tax_rules.bundle.js` are not loaded with the kit.
- A group with no rule shows the grid's empty state, "This group has no tax rules yet", with Add new tax rule.

**Behaviour**
- Add new tax rule is a page head action (edit page, kit only); a rule is added and edited on its own page (`admin_tax_rules_create`, `admin_tax_rules_edit`), not in a modal.
- A click on a rule's row opens its page; Delete and the bulk Delete selection reload the group with a flash (the row delete still answers JSON to the old list's XHR).
- The multistore band says "…except the settings marked for this shop." (`multistoreSharedExceptMarked`, as for a zone).
- Cancel goes back to the tax rules list (was the taxes list).
- `TaxRulesGroupType` is built without its `tax_rules` field on the kit (`show_tax_rules_list` false): the grid lists the rules.
- The rules grid sorts by Country and State (its column and filter ids are now `country_name` and `state_name`, the query's aliases; `country` and `state` failed with an SQL error once the grid was used).
- A group's grid reads only its URL (the search redirect, the sort and page links carry its filters, sort and page), never what the employee saved: every group shares one filter id (`tax_rules`), so the filters, sort and rows per page chosen on another group no longer apply to this one.
- An empty name is refused with "This field cannot be empty." under the field (was a server error: the field had no `NotBlank`).

**UI tests**: Save is `#save-button`; the rules are the `tax_rules` grid (`#tax_rules_grid`…), its Country and State filters `tax_rules[country_name]` and `tax_rules[state_name]`, rows open the rule's page, no modal.

**Strings**: Admin.Global: "Enable" → "Enabled" (the status label, as on the other forms), "Store association" → "Shop association" (label and its required message). Admin.Navigation.Menu: the create title "New tax rule" → "New tax rules group", the edit title "Editing tax rule %value%" → "Editing tax rules group %name%". Admin.Notifications.Success: "Successful creation" → "Successful creation.", "Update successful" → "Successful update.", a rule's "Successful deletion" → "Successful deletion.", the rules' bulk delete "Successful deletion" → "The selection has been successfully deleted.". The rules grid, as on Zones: "Delete selected" → "Delete selection", dialogs "Delete this tax rule?" and "Delete the selected tax rules?" (Admin.International.Feature, new) with "You can't undo this.". New (Admin.International.Feature): "Add new tax rule" (page head), "This group has no tax rules yet", "Add a rule to set the tax for each country or state."; Admin.International.Help: "A tax rules group sets the tax of each country for the products it is given to.". Admin.Actions: "Save and stay" → "Save".

## Tax rule add and edit — 2026-12-17

`TaxRulesGroup/create_tax_rule.html.twig`, `TaxRulesGroup/edit_tax_rule.html.twig`, `TaxRulesGroup/Blocks/Ui/tax_rule_form.html.twig` (new), `TaxRuleType.php`, `TaxRulesGroupController.php`, `Twig/Component/Ui/Form.php`, `ui/src/js/components/dependent-choices.ts` (new), `selectors.ts`, `main.ts`, `stories/forms/DependentChoices.stories.js` (new), `TwigTemplateForm/ui_kit_layout.html.twig`, `ui/src/js/components/character-count.ts` (new), `scss/forms/_character-count.scss` (new), `stories/forms/CharacterCount.stories.js` (new), `translatable-field.ts`, `.storybook/preview.js`, old theme `js/pages/tax-rules/index.ts` and `form.ts`.

**Markup** (kit only; `PS_UI_KIT=0` keeps `TaxRulesGroup/Blocks/tax_rule_form.html.twig`, and its light display for the old modal)
- The form is a kit card, `form#tax-rule-form` > `section.card#tax-rule`: a section `#tax-rule-address` (Country, State, Zip/Postal code), a section `#tax-rule-tax` (Tax, Behavior, Description), Cancel (back to the group) and Save (`#save-button`) in its action bar. Not rendered on the kit: the Bootstrap 4 `.card`, its "payments" Material icon and "Tax Rule" heading, `.form-wrapper`, the form's `data-states-url`. `tax_rules_form.bundle.js` is not loaded with the kit.
- The State row is `[data-ps-ref="dependent-choices"]` (`data-ps-data-controlled-by` the country's id, `data-ps-data-url` the states route with `{value}`, `data-ps-data-value-key="id_state"`, `data-ps-data-label-key="name"`, `data-ps-data-loaded-for`, `data-ps-data-error-message`), rendered `hidden` when the country has no state (or All countries); a failed load adds `div.invalid-feedback#tax_rule_state_load_error` (`data-ps-ref="dependent-choices-error"`).
- Kit: `Form::FIELD_TYPES` takes `country_choice` (`CountryChoiceType`, a choice), `textarea`, `text_with_length_counter` and `text_with_recommended_length`.
- Kit: a `TextWithLengthCounterType` (a limit, `max_length`) or a `TextWithRecommendedLengthType` (a length advised, `recommended_length`) is its text field or text area, then `div.form-text.ps-character-count#{id}_count` (`data-ps-ref="character-count"`, `data-ps-data-for` the ids it counts), in its `aria-describedby`. A limit: "6/100" (`aria-hidden`) and a hidden "Characters left: 94." (`data-ps-data-message`), `data-ps-state="full"` at the limit; it replaces the old input group with the characters left (`.js-text-with-length-counter`, `.js-countable-text`, `.js-countable-input`, `data-max-length`). A length advised: "6 of 70 characters used (recommended)" (`data-ps-data-recommended`), `data-ps-state="over"` past it; it replaces `small#{id}_recommended_length_counter`, `.js-recommended-length-input`, `.js-current-length`, `data-recommended-length-counter`. As the `type` of a `TranslatableType`: one count under the group, of the language shown, `data-ps-data-for` listing every language's field. A `maxlength` alone shows no count. The rule's Description is a `TextWithLengthCounterType` of 100 characters (the server's limit); the old page shows its old counter, now initialised.

**Behaviour**
- Kit: new `character-count.ts` (story Forms/CharacterCount). The count follows the user's typing and, for a translatable field, the language shown (`translatable-field.ts` dispatches `ps:translatable-shown`). From a fifth of a limit left, or past a length advised, what it says is announced politely once the user pauses. The rule's Description shows it: the old page refused more than 100 characters only on save.
- Storybook initialises `translatable-field.ts`, `dependent-choices.ts` and `character-count.ts`: the DependentChoices stories did not load the states.
- Kit: new `dependent-choices.ts` (story Forms/DependentChoices). A row whose select lists the choices of another field's value: when that field changes, the choices load again (meanwhile the select keeps only its empty first option and is disabled, the row `aria-busy`), then the row is hidden while there are none; a failed load (lost connection, expired session) keeps the row shown, the select `aria-invalid` with "The states could not be loaded. Choose the country again." under it, read at once; a newer change wins over a load still running; back from the history with another value restored, they load again. The old script hid the State row by its `.form-group`, which kit rows do not have: State showed with All only for a country without states.
- The multistore band says "Changes on this page apply to all shops." (`multistoreShared`: a rule belongs to its group).
- Behavior has its help again (the old page explained the three behaviours; the Symfony form had lost it), naming the choices as the select shows them.
- A rule that does not exist (its edit URL) says "This tax rule does not exist." on the group's page (was "The object cannot be loaded (or found).").
- An invalid Zip/Postal code is said under its field, translated (was above the form, untranslated: the violation's path `zipcode` did not match the form's array data, now `[zipcode]`).

**UI tests**: Save is `#save-button`; the State row is hidden for a country without states (it used to show, with All only).

**Strings**: Admin.Navigation.Menu: "Edit tax rule" → "Editing tax rule". Admin.Notifications.Success: "Successful creation" → "Successful creation.", "Update successful" → "Successful update.". The Zip/Postal code error is now translated (Admin.International.Notification, existing string). New: Admin.Global "Address" and "Tax" reused as section titles; Admin.International.Help: "The addresses this rule applies to.", "The tax charged on these addresses.", "When several rules match an address: %tax_only% charges only the tax of this rule, %combine% adds the rates (10% + 5% = 15%), %one_after_another% charges each tax on the price with the previous one (100 + 10% = 110, then + 5% = 115.50)." (the placeholders are the choices' own labels); Admin.International.Notification: "The states could not be loaded. Choose the country again."; Admin.International.Feature: "This tax rule does not exist." (was Admin.Notifications.Error "The object cannot be loaded (or found)."); Admin.Global: "Characters left: %count%." (the kit's character count); the length advised reuses Admin.Catalog.Feature "[1][/1] of [2][/2] characters used (recommended)".

## What pages share — 2026-12-18 to 2026-12-22

Every page on the kit gets these from the components; `DECISIONS.md` #66 to #73.

**Markup**
- Buttons (#66): an empty state's buttons are `btn-sm` and carry an icon, and its own icon no longer has `ps-icon--xxl` or `ps-icon--lg` (its size comes from the state); Clear filters has `filter_alt_off` everywhere (was `close` in two places), Add `add` (was `add_circle` in a grid's actions). On Products' empty state, Create new product comes after Import (was before).
- Card: the footer carries `data-ps-ref="card-action-bar"`, `data-ps-action="sticky-state"` and `data-ps-data-sticky="bottom"`, and `data-ps-state="stuck"` while it sticks. A script adds an empty line beside it (`.ps-sticky-sentinel`): do not count the footer's siblings.
- Form (`<twig:ui:Form>`): `data-ps-action` also holds `track-changes`, with `data-ps-data-leave-title`, `-leave-message` and `-leave-label`; `data-ps-state="changed"` while something is not saved (with `loading` once sent: test one word, not the whole value), `data-ps-data-unsaved` when the server refused it. The status in the action bar is `p.ps-form-changes[data-ps-ref="form-changes-status"]`, from `template[data-ps-ref="form-changes-template"]`. New prop `trackChanges` (default true).
- Grid: rows carry `data-ps-ref="grid-row"`.
- Page head: on the edit pages of Countries, States, Zones, Taxes and Tax rules groups, the `h1` is the item's name followed by a `<twig:ui:Badge>` (Enabled or Disabled). `<twig:ui:PageHead>` gets `status`; a template sets `layoutHeading`, a controller `layoutStatus`.
- Multistore band: `.ps-multistore-header` is now before `.ps-layout__head`, not inside it, with `ps-multistore-header--sticky`. New prop `sticky`.
- New `<twig:ui:JumpLink>` (`.ps-jump-link`, its link `.ps-jump-link__button`) around the lists of Taxes and Countries.

**Behaviour**
- A card's action bar stays at the bottom of the view while its card goes on below; the multistore band stays at the top.
- With a change not saved, a link of the page opens the confirm dialog, and a reload, Back or closing the tab the browser's own. A field a module's script changes once the employee has started using the page counts as a change; what scripts set up on load does not.
- A toast has its alert's colours. A grid row turns green for about 1.5 seconds once its switch is saved.
- Links to a part of the page scroll smoothly (at once with reduced motion), and what they reach lands under the stuck bars. A module's own bar stuck to the top uses `inset-block-start: var(--ps-sticky-top, 0)`.
- An employee who chooses to stay on the page finds it usable: the document gets a `ps:leave-cancelled` event, for a script that had locked something while leaving.
- Toasts show above an action bar in view.
- The bulk bar of a grid added after the page loaded gets its height.

**UI tests**
- On the edit pages of Countries, States, Zones, Taxes and Tax rules groups, the `h1` no longer holds "Edit: " or "Editing…"; the document title does. A tax rule keeps its title.
- A test that leaves a changed form without saving must answer the dialog.
- After a click on a jump link, wait for the scroll to end.

**Strings**
- New: "Unsaved changes" (Admin.Global), "Leave this page?" and "Your changes are not saved. They will be lost if you leave." (Admin.Notifications.Warning), "Leave page" (Admin.Actions).
- Admin.Navigation.Header: "Changes on this page apply to all shops." → "Changes apply to all shops."; "Changes on this page apply to all shops, except the settings marked for this shop." → "Changes apply to all shops, except settings marked for this shop." (the same for "this group"); "Changes apply to every shop in this group." → "Changes apply to all shops in this group.".

## Localization: the Languages and Currencies lists — 2026-12-23

`Language/index.html.twig`, `Currency/index.html.twig`, `Currency/Blocks/Ui/exchange_rates_modal.html.twig`, their grid definitions and controllers.

**Markup**
- The exchange rates card under the list is now a modal, `#exchange-rates-modal`, opened by "Update exchange rates" in the page head. Its form is `#exchange-rates-form`; the button that sends it keeps `#update-exchange-rates-button`. A test opens the modal first. An employee who may not update the rates sees neither.
- `language.bundle.js`, `currency.bundle.js` and `pagination.js` are no longer loaded on the two lists. With the second one goes the Ajax save of a `.js-live-exchange-rate` switch, a field the core removed: a module that adds it back saves it with its own script.
- The template blocks `language_listing`, `exchange_rates_block` and `currency_settings` are only in the old markup.

**Behaviour**
- Bulk actions have icons (#64). Deleting asks "Delete this language?" or "Delete this currency?". For a language, the confirmation says its content is deleted (it was in the list of advice under the grid).
- Languages: the multistore tip is gone, the band says it. Currencies: the band says "Changes apply to all shops.", and with a shop or a group selected the modal says that only their rates are updated.
- The Currencies grid no longer declares its delete action twice.

**Strings**
- Admin.Notifications.Success: "Successful creation", "Successful update" and "Successful deletion" → the same with a period.
- Admin.International.Feature: "Exchange rate" (title) → "Update exchange rates"; the button "Update" → "Update rates"; "Live exchange rates" is no longer shown.
- Admin.International.Help: new, the modal says that the rates entered by hand are replaced.
- Admin.International.Notification: "Only active languages are available to customers in the front office. […]" and "If you switch from a single-language shop to a multi-language setup, […]" → one message, "Customers only see enabled languages, but you can edit content in all of them. Enabling a second language may change your shop's URLs, depending on your URL settings."; "When you delete a language, […]" → "All the content in this language will be deleted. You can't undo this." (and "these languages"), in the confirmation.
- Admin.International.Help: "Check the [a]developer documentation[/a] for setup instructions." → "Learn how to update rates automatically".

## Localization: the Localization page — 2026-12-23

`Localization/index.html.twig` and `Localization/Blocks/Ui/*.html.twig`, `ImportLocalizationPackType`, `LocalizationController`, the kit form theme.

**Markup**
- Each form is a kit card, `#localization-import-form`, `#localization-configuration-form`, `#localization-units-form` and `#localization-advanced-form`. The buttons `#form-import-localization-save-button` and `#form-configuration-save-button` keep their ids; new `#form-local-units-save-button` and `#form-advanced-save-button`. Field ids do not change.
- A form the kit cannot render whole (a module's field) keeps its old card; the others stay on the kit.
- `localization.bundle.js` is no longer loaded with the kit.
- New in the kit: `<twig:ui:CheckGroup>`, which the form theme renders for any `ChoiceType` with `expanded` and `multiple`, and `data-ps-ref="change-warning"` (`change-warning.ts`).

**Behaviour**
- An import with nothing ticked, or an expired token, shows the page again with the error on the form (status 422, on the `import-pack` URL, which a GET sends back to the page). It was a flash after a redirect, and the token was not checked.
- Currencies: the exchange rates modal speaks of the selected shops only with multistore on; it did on a single shop too.
- Changing the default currency no longer opens a browser `alert()`: a warning shows under the field until the value is back or saved.

**Strings**
- Admin.Notifications.Success: "Update successful" → "Successful update."
- Admin.International.Feature: "Change the behavior of the price display for groups" → "Price display for customer groups (tax included or excluded)"; new "Country and time zone" and "Importing...", said to screen readers while the import runs.
- Admin.International.Help: "If set to yes then the localization pack will be downloaded from prestashop.com. […]" → "Downloads the pack from prestashop.com. When off, the file in your shop's localization folder is used."; new, the description of each section, "Adding a new language can take a minute or more." for the import, and with a shop or a group selected: "States, taxes and price display always apply to all shops."
- Admin.International.Notification: "Before changing the default currency, […]" (never translated) → "Your prices are not converted: after this change, you need to update the price of each product and combination. Turn on maintenance mode first."
- Admin.Notifications.Info: new "You don't have permission to import a localization pack."

## Localization: the Geolocation page — 2026-12-23

`Geolocation/index.html.twig` and `Geolocation/Blocks/Ui/*.html.twig`, the three form types, `<twig:ui:CheckGroup>`, the kit form theme.

**Markup**
- Each form is a kit card, `#geolocation-by-ip-form`, `#geolocation-options-form` and `#geolocation-whitelist-form`, each with its own save button (`#form-geolocation-by-ip-save-button`, `#form-geolocation-options-save-button`, `#form-geolocation-whitelist-save-button`). Field ids do not change. A form the kit cannot render whole keeps its old card.
- A `MaterialChoiceTableType` is a `<twig:ui:CheckGroup selectAll>` in the kit theme: `.choice-table` and `.js-choice-table-select-all` are gone, "Select all" is `[data-ps-action="check-all"]` and has a count. `geolocation.bundle.js` is no longer loaded with the kit.
- `<twig:ui:ShopTree>` shares that script (`shop-tree.ts` is now `check-all.ts`): `data-ps-ref="shop-tree-group"` and `"shop-tree-count"` → `"check-all-group"` and `"check-all-count"`, `data-ps-action="shop-tree-all"` → `"check-all"`, `data-ps-ref="shop-tree-shop"` is gone.

**Behaviour**
- "Select all" shows when only part of the countries are ticked. The list still scrolls in its own box.

**Strings**
- Admin.Notifications.Warning: "Since December 30, 2019, you need to register for a [1]MaxMind[/1] account […]" → "Geolocation needs the GeoLite City database. […]", with the file's name and its folder. The old theme keeps the old one.
- Admin.Notifications.Success: "Update successful" → "Successful update."
- Admin.International.Feature: "Select the countries from which your store is accessible" → "Countries that can access your shop"; new "Get the database from MaxMind".
- Admin.International.Notification: "Country selection is invalid." → "Select at least one country."
- Admin.International.Help: the two help boxes of the cards' titles → the sections' descriptions, "These settings apply only when geolocation is on." and "These addresses can always access your shop, for example those of Google's bots."; new "Finds the country of your visitors from their IP address." and, under the whitelist, how to write a range.

## Localization: the language form — 2026-12-23

`Language/create.html.twig`, `Language/edit.html.twig`, `Language/Blocks/Ui/form.html.twig`, `LanguageType`, `LanguageController`, the kit form theme.

**Markup**
- `#language-form` holds one card with the sections General, Display, Images and Shops. `#save-button` and the field ids do not change. A form with a field the kit cannot render keeps its old card.
- New in the kit: `<twig:ui:FileField>`, which the form theme renders for any `FileType` (`.custom-file` is gone), and a `TextPreviewType` as a read-only `input.form-control` (it was a hidden input and a `.text-preview`). A file field with a `download_url`, or a preview with a prefix, a suffix or HTML, keeps the form on its old markup.
- `language.bundle.js` and `pagination.js` are no longer loaded with the kit.

**Behaviour**
- Creating a language without its flag or its "No-picture" image says so under the field, in both themes. The browser alone checked it: without its check, the page failed with an error 500.
- On edit, the current flag and "No-picture" image show above their field, in a frame of 4rem (12rem wide at most). The locale shows on edit only: the server works it out.
- Every read-only field of the kit has the fill of a disabled one, and is not marked "Required".
- The edit page is titled with the language's name and its status.

**Strings**
- Admin.Global: "Store association" → "Shop association"; "Status" → "Enabled"; new "Current image".
- Admin.International.Feature: "RTL language" → "Right-to-left language".
- Admin.International.Help: "Activate this language." → "Customers can choose this language in your shop."; "Enable if this language is read from right to left." and "(Experimental: your theme must be compliant with RTL languages)." → "Your theme must support right-to-left languages."; "Short date format (e.g., Y-m-d)." → "PHP date format, such as Y-m-d for 2026-12-31." and the same for the full one; "Upload the country flag from your computer." → "Shown next to the language."; "Image is displayed when no picture is found." → "Shown when a product, a category or a brand has no image."; the locale's help → "Set from the language. You cannot change it."; new "GIF, JPG, PNG or WebP.", "Leave empty to keep the current image." and the sections' descriptions.
- Admin.Notifications.Error: new "Choose an image."

## Localization: the currency form — 2026-12-23

`Currency/create.html.twig`, `Currency/edit.html.twig`, `Currency/Blocks/Ui/form.html.twig`, `CurrencyType`, `CurrencyController`, `PriceFormatPreview` (new), the kit form theme.

**Markup**
- `#currency_form` holds one card with the sections General, Price display, Exchange rate and Shops. The field ids, `#save-button` and `#currency_reset_default_settings` do not change.
- With the kit, `currency_form.bundle.js` is not loaded: no Vue app (`#currency_formatter`), no table of languages, no "Customize symbol and format" modal, no `#currency_loading_data_modal`. `currency-form.ts` (ui.js) fills the form.
- In both themes, `currency_transformations_<language>` is a `<select>` (it was a hidden input), with the same values.
- Kit: `checkbox_widget` renders `<twig:ui:Check>`. `field-dependency.ts` has a new effect, `hide-when-on`. The browser's required check skips a row it hides. `load-error.ts` is shared by `dependent-choices.ts` and `currency-form.ts`: the message under the select no longer has a `dependent-choices-error` hook.

**Behaviour**
- Symbol and Format are two fields per language in the page. Each format is a real price, and follows the symbol typed. Empty, they mean the language's own.
- On add, "My currency is not in the list" replaces the list with the ISO code. A line says the data is loading, a failure is said under the list and empties the form.
- The server creates the currency chosen in the list, whatever the ISO code field holds: after a failed load, the old form could create the one chosen before. With nothing chosen, it says "Choose a currency."
- "Restore default settings" asks first.
- The edit page is titled with the currency's name and its status.

**Strings**
- Admin.Global: "Status" → "Enabled"; "Store association" → "Shop association"; "Select a currency" (Admin.International.Feature) → "Currency".
- Admin.International.Feature: "Create an alternative currency" → "My currency is not in the list"; new "Choose a currency", "Format", "Price display", "%price% (default)", "Symbol on the left" and its three variants, "Loading the name and the exchange rate...", "Restore default settings?".
- Admin.International.Help: the help of the list, the ISO code and the exchange rate reworded; new help for the symbol, the decimals and the sections.
- Admin.International.Notification: new "The currency data did not load. Choose the currency again.", "The default settings did not load. Try again.", "The default settings are filled in. Save to apply them." and the question of "Restore default settings".
- Admin.Notifications.Error: new "Choose a currency."

## Localization: fixes of the full tour — 2026-12-23

`ui_kit_layout.html.twig`, `LocalUnitsType`, `AdvancedConfigurationType`, `LocalizationConfigurationType`, `CurrencyType`, `LanguageType`, `LocalizationController`, `CurrencyController`, `_grid.scss`.

**Behaviour**
- A required number field is checked empty on submit, as a text field (`checked_field` block of the kit form theme).
- In both themes, the server refuses an empty unit, an empty server language or country, and empty decimals of a currency. Before, the units answered "Successful update." without saving, and empty decimals were saved as 0.
- The default currency says Required.
- A grid image is limited in height too (3rem), so a tall flag does not make its row taller.

**Strings**
- "This field is invalid." under a language's image → "Choose a GIF, JPG, PNG or WebP image."
- "You cannot disable the default currency" → "You cannot disable the default currency."
- "The default language used in your shop." → "Used when the visitor's language is not available."
- "Set browser language as default language." → "Shows your shop in the language of the visitor's browser."
- "The default country used in your shop." → "Used when the visitor's country is unknown."
- "Set country corresponding to browser language." → "Finds the country from the language of the visitor's browser."
- "The default currency used in your shop." → "Your prices and exchange rates are based on it."
- "The default weight unit for your shop (e.g. "kg" for kilograms, "lbs" for pound-mass, etc.)." → "For example, kg or lb."
- "The default distance unit for your shop (e.g. "km" for kilometer, "mi" for mile, etc.)." → "For example, km or mi."
- "The default volume unit for your shop (e.g. "L" for liter, "gal" for gallon, etc.)." → "For example, L or gal."
- "The default dimension unit for your shop (e.g. "cm" for centimeter, "in" for inch, etc.)." → "For example, cm or in."
- "The ISO 639-1 identifier for the language of the country where your web server is located (en, fr, sp, ru, pl, nl, etc.)." → "Two-letter ISO code, such as EN or FR."
- "The ISO 3166-1 alpha-2 identifier for the country/region where your web server is located, in lowercase (us, gb, fr, sp, ru, pl, nl, etc.)." → "Two-letter ISO code, such as US or FR."
- "Downloads the pack from prestashop.com. When off, the file in your shop's localization folder is used." → "From prestashop.com. When off, your shop's localization folder is used."
- "Please select at least one item to import." → "Select at least one item to import."
- "This option allows you, among other things, to restrict access to your shop for certain countries. See below." → "Lets you limit access to your shop by country."
- "Enter one address per line. To allow a range, enter the start of its addresses, such as 66.249.64. Ranges with a slash do not work." → "One address per line. For a range, enter only its start, such as 66.249.64, without a slash."
- "Two-letter ISO code (e.g. FR, EN, DE)." → "Two-letter ISO code, such as EN or FR."
- "IETF language tag (e.g. en-us, pt-br) in lower case." → "For example, en-us or pt-br."
- "The value of 1 unit of your default currency in this currency. For example, 1.20 if 1 EUR is 1.20 USD." → "The value of 1 unit of your default currency. For example, 1.20 if 1 EUR is 1.20 USD."
- "Prices and cart totals are rounded to this number of decimals." → "Used to round prices and cart totals."
- "This field is invalid, it must contain numeric values" → "Enter a number."
- "Please enter a positive value" and "This field is invalid" (decimals) → "Enter a whole number."; the empty exchange rate → "This field cannot be empty."

## Localization: fixes of the screen review — 2026-12-28

The Localization, Languages, Currencies and Geolocation pages, `<twig:ui:FlashMessages>`, `<twig:ui:ShopTree>`, the kit form theme.

**Markup**
- A flash message is a `<div class="ps-flash-messages__message">` in its alert (was a `<p>`, which cannot hold a list).
- A group of checkboxes or a shop tree in error has `aria-invalid="true"` on each box, so the page starts on the first one. `<twig:ui:ShopTree>` has a new prop, `invalid`.
- The currency form: "Loading the name and the exchange rate..." takes the place of the list's help while it loads (`data-ps-ref` `currency-help`, `currency-loading`).
- The languages list: the Flag column has the `narrow` width.
- `<twig:ui:ShopTree>` says "(inactive)" after the name of a shop turned off (new key `active` of a shop, also in `ShopTreeChoiceProvider`), on every form with a shop association.
- A translatable field: the language on its button is in `.ps-translatable__current`. The field no longer moves when another language is shown.

**Behaviour**
- Save is busy while the data of a currency loads. Screen readers hear when the fields are filled in.
- The currency list says Required. The hidden ISO code no longer shows an old error once its box is ticked.

**Strings**
- "Geolocation behavior for restricted countries" → "Visitors from countries not selected below"; "Geolocation behavior for other countries" → "Visitors whose country is unknown".
- "Oops... it looks like this ISO code already exists. If you are: …" → "%isoCode% is the code of an official currency. Choose it in the list, or enter another code."
- "The %s field is not valid" (currencies) → "The %s field is invalid."
- "The object cannot be loaded (or found)." → "This language does not exist." / "This currency does not exist."
- "%currency% is the default currency for shop %shop_name%, and therefore cannot be removed from shop association" / "… cannot be disabled" → "%currency% is the default currency of %shop_name%. You cannot remove it from this shop." / "… You cannot disable it."
- "You cannot delete the default currency" → "You cannot delete the default currency."
- "An error occurred while deleting this selection.: …" / "An error occurred while updating the status.: …" (currencies) → "These currencies were not deleted: %names%." / "The status of these currencies was not updated: %names%."
- "You must select at least one element to delete." (languages) → "You must select at least one item to perform a bulk action."
- "%s is invalid" and "This field is invalid." on the language and currency forms → "Remove these characters: < > { }", "Remove these characters: < >", "Enter a two-letter code, such as EN.", "Enter a language code, such as en-us.", "Enter 2 or 3 letters."
- "This value should be greater than %value%" → "Enter a number greater than %value%."; the two limits of the decimals → "Enter a whole number from %min% to %max%."
- "Could not display symbol and format customization:" and the technical message (kit) → "The price previews did not load. You can still choose a format by its name."
- "Invalid whitelist" → "Remove the HTML code from the whitelist."; "The geolocation database is unavailable." → "Geolocation is still off: the GeoLite City database is missing. Add it, then try again."
- "Importing a new language may fail without the OpenSSL module. …" → "Importing a new language may fail: the OpenSSL extension of PHP is off. Turn it on, or ask your hosting provider."
- "Your .htaccess file must be writable." → "Your shop cannot change its .htaccess file. Make the file writable, or ask your hosting provider."
- "The language customers see first." → "How your shop chooses the language of each visitor."; "Learn how to update rates automatically" → "Learn how to automate updates".
- New: "The name, symbol, decimals and exchange rate are filled in."

## Translations page — 2026-12-28

`Improve/International/Translations/translations_settings.html.twig`, its cards in `Blocks/Ui/`; `TranslationsController`, `<twig:ui:Form>`, `field-dependency.ts`, `ui_kit_layout.html.twig`.

**Markup**
- One kit card per form: `#translations-modify-form`, `#translations-add-update-form`, `#translations-export-form`, `#translations-copy-form`. The field names and ids are kept, `#form-export-language-button` too. The `js-*` classes of the rows (`.js-email-form-group`, `.js-theme-form-group`, `.js-module-form-group`) are gone: a row that depends on a list has `data-ps-ref="field-dependent"` and `data-ps-data-when="{list id}={value}"`.
- Export: the three radios (`core_type`, `themes_type`, `modules_type`) are one list, `#translations-export-type` (`core`, `themes`, `modules`); each choice posts the field its radio did.
- `translation_settings.bundle.js` is not loaded once the kit renders the Modify and Export forms.
- `<twig:ui:Form>` has a `download` prop, for a form whose answer is a file: its button does not wait.
- A required list with an empty first option is checked on submit, where the server checks it (a `NotBlank`) or the page gives its words (`required_message`).

**Behaviour**
- Export is no longer disabled until something is chosen: the field to fill says so, and the server refuses an export with no box ticked, as before.
- Modify without a language says "Select a language." (both themes; it failed before).

**Strings**
- "Type of translation" stays. "Select the type of email content" → "Email content"; "Select your theme" → "Theme"; "Select your module" → "Module"; "Select your language" and "Please select the language you want to add or update" → "Language".
- "Add / Update a language" → "Add or update a language"; its button → "Add or update". "Copy" (title) → "Copy translations"; "From", "To" → "Source language", "Source theme", "Destination language", "Destination theme".
- "Warning: This will replace all of the existing data inside the destination language." → "The copy replaces the older files of the destination language. Translations made in the editor are not copied."

## Rich text field and email translations — 2026-12-28

`rich-text.ts` (new), `_rich-text.scss` (new), `ui_kit_layout.html.twig` (`formatted_textarea_widget`), `EmailBodyTranslation/{index,edit}.html.twig` and `Blocks/`, `EmailBodyTranslationController`, `EmailBodyTemplateDefinitionFactory`, `EmailBodyTemplateFilterFormFactory` (new). Story Forms/RichText.

**Markup**
- A `FormattedTextareaType` is `textarea[data-ps-ref="rich-text"]`, without the `autoload_rte` class. TinyMCE keeps its own icons, not Material Icons. `span.currentLength` and `span.maxLength` → the kit's count (`#<field id>_count`), not shown for a limit over 21844 characters.
- Email form: `#email-body-template-form`, one card with the sections `#email-body-template-html` and `#email-body-template-text`. The field ids and `#save-button` are kept. `email_body_translation.bundle.js` and `email_body_translation_form.bundle.js` are not loaded with the kit on.

**Hooks**
- `initTinyMCE`, `tinymceEditorSetup` and `window.defaultTinyMceConfig` work as before.

**Behaviour**
- Kit: an email keeps its doctype, its head and its Outlook comments when it is saved. The old page still loses its head.
- An email not changed is saved as it was, and its form follows unsaved changes.
- List: the address of the search and of Clear filters comes from the server, in the language listed (both themes). A script of the page set them before.

**Strings**
- "Email body templates — %locale%" → "Email body templates: %language%", with the name of the language.
- Kit: the note on `%d` and `%s`, which emails do not use → "Keep the words in braces, such as %example%. They are replaced when the email is sent.", the example in a `<code>`
- Kit: "HTML content", "Text content" (titles) → "HTML version", "Text version". The fields keep their labels.
- The alignment button of TinyMCE has a name, "Alignment" (both themes).

## Translation editor — 2026-12-28

`<twig:ui:TranslationEditor>`, `translation-editor.ts`, `_translation-editor.scss` (new), `form-changes.ts` (`trackOwnForm`), `Translations/overview.html.twig`, `TranslationsController::overviewAction`. Story Components/TranslationEditor.

**Markup**
- Kit: `#translations-app`, `window.data` and `translations.bundle.js` are gone from the page, with the Vue app's classes. Hooks: `data-ps-ref` `translation-editor`, `translation-search-input`, `translation-title`, `translation-field`, `translation-input`, `translation-missing`, `translation-save`, `translation-leave`; `data-ps-action` `translation-domain`, `translation-toggle`, `translation-expand`, `translation-collapse`, `translation-page`, `translation-go`, `translation-remove-term`, `translation-reset`.

**Behaviour**
- Kit: Save and the pages are in one bar, always in view (they were above and below the list).
- Kit: the domain is in the title of the list, not under each field. Reset shows only on a field that has something to reset.
- Kit: a refused translation keeps its text, with the reason under it. The old page says that everything is saved.
- Kit: the buttons of the leave dialog work (they did nothing), and leaving the page with unsaved changes asks too.
- Kit: Reset works on a module's translations.
- Kit: a translation of a core theme (Hummingbird, Classic) is saved without the theme's name, as the API reads it. The old page saves it with the name, then no longer shows it and cannot reset it.
- Kit: Save and Reset are hidden from an employee who can only read.
- Both themes: without a type or a language, the address goes to the Translations page.

**Strings**
- Kit: the title of the page says what is translated and the language, as "Back office translations: Français (French)".
- Kit: new messages, see `missing-translations.mjs`.

**Old theme**
- Its Vue editor is unchanged.

## Translations: fixes of the screen review — 2026-12-28

`translation-editor.ts`, `_translation-editor.scss`, `modal-return-focus.ts`, `sticky-state.ts`, `rich-text.ts`, `_pagination.scss`, `ui_kit_layout.html.twig`, `EmailBodyTemplateDefinitionFactory`, `EmailBodyTemplateGridDataFactory`.

**Every kit page**
- A modal opened by a script gives the focus back to the element that had it.
- A required list whose first choice is empty (not a placeholder) shows its `required_message` under the field.
- The toasts stay above the action bar when it grows (`--ps-sticky-bottom` follows its height).

**Translation editor**
- Its arrows are those of the pagination (`.page-link.ps-pagination__link`), greyed out where they lead nowhere. A number out of the pages goes to the nearest one, something else shows a message.
- The API puts the missing translations first. Once those of a page are saved, Next shows the ones that took their place: the old page skips them.
- In a search, the tree shows only the domains with a result, open, with their number of results.
- A field is as tall as its text, from one line. The Missing badge follows the text.
- No result is an `EmptyState`. The bar is hidden while a domain loads. An employee who can only read is told so.
- The document title names the type and the language.
- Hooks: `translation-group` is gone; new `translation-page-error` and `translation-none-text`.

**Email translations**
- Both themes: Source is "Core" or "Module" (was `core`, `module`), HTML and TXT are Yes or No (were ✓ and ✗). The grid's records have `source_label`, no more `has_html_label` nor `has_txt_label`.

**Strings**
- "You must select at least one translation type to export translations." → "Select what to export." (both themes, `Admin.International.Notification`)
- "Keep the same arguments as the original (%d, %s…), and no HTML that runs a script." → "Keep the codes of the original text, such as %d or %s. Scripts are not allowed."
- New: "No translations found", and the help of the export's theme list when the shop has only the core themes.

## Shop band on the pages that force All shops — 2026-12-28

`<twig:ui:MultistoreHeader>`, `MultistoreHeader.php`. Pages of `prestashop.controllers_all_shop_context`: Languages, Translations, Order statuses, Security, Profiles, Permissions, Feature flags, Catalog price rules.

**Markup**
- `#ps-multistore-switcher` and its Change button are not on these pages, as before the kit.

**Behaviour**
- The band names the shop or group chosen before, which the other pages stay on. Change stays on the pages where the shop is kept but its data is shared (Currencies, Zones, Taxes).

**Strings** (`Admin.Navigation.Header`)
- New: "This page always applies to all shops.", "This page always applies to all shops. The other pages stay on %name%."
- Removed: "This page stays on All shops. The other pages open in the shop or group you choose."

## "Back to translations" in the page head — 2026-12-28

The translation editor, the list of the email translations, `_icon-link.scss`.

**Markup**
- Kit: "Back to translations" is the main button of the page head (`layoutHeaderToolbarBtn`, `#page-header-desc-configuration-translations`); it was a link at the top of the page's content.
- An icon link is as wide as its text, never as its container.

## Card header height — 2026-12-28

`_card.scss`, `_grid.scss`, `<twig:ui:TranslationEditor>`.

- The header of a card and of a grid is at least as tall as with a button in it, so the cards and the grids of the back office have the same header.
- Tooltips: the tooltip of a button that its own click hides goes away with it.
- Translation editor: the Missing badge follows the last word of the original text. Restore default is under the field, so a long text has the whole width.
- Translation editor: another category, page or search with changes not saved asks "Discard changes?" (new strings: "Your changes are not saved. They will be lost if you continue.", "Discard changes"); only a link of the page asks "Leave this page?".
- Translation editor: a "Show only missing" box (`translation-only-missing`) on a line of its own keeps the categories and the texts with a missing translation. Expand all and Collapse all are one icon button with a tooltip in the header of Categories, as the List actions of a grid: Collapse all shows once every category is open.
- Translation API: the texts of a domain whose name holds a hyphen (`ModulesPsgdprPersonaldata.addresses-tab`) come; the list was empty.
- Translation editor: the totals show what is missing in the colour of the Missing badge, and arrows part the names of the domain in the title (were `>`).
- Translation editor: a word searched or removed shows at once, with "Loading..." for its results and the tree faded (`data-ps-state="loading"`, `inert`) until the answer.
- Translation editor: the pages, with the field to go to one, are above the texts and under them, the same and at the end of the line; the domain's totals are at its start (`ps-translation-editor__bar`), on both lines when there are several pages. This line stays while the texts load. They left the card's footer, which holds Unsaved changes and Save; an employee who can only read has no footer. `[data-ps-ref="translation-pages"]` and what it holds are now there twice; `ps-translation-editor__save` is gone.
- Translation editor: the domain's title is in the header of the card, as Categories beside it, and shows at the click, before the texts. `[data-ps-ref="translation-title"]` is a `span` in the heading.
- Translation editor: the search is in a card over both columns (`ps-translation-editor__search` is now this card), "Search translations" in its header names the field, its button without an icon. The words searched are at the start of a line, "29 results" at its end; screen readers still hear the whole sentence. A long word searched is cut on one line. New strings: `%d results`, `1 result`; `e.g. "Order confirmation"` (was `Word or expression, e.g. "Order confirmation"`).
- Translation editor: in a search, the categories show how many translations are missing, as without a search (were the number of results).
- `<twig:ui:Card>`: a `title` block, for markup in place of the title's text.
- Translation editor: while the domains load with none on screen (page opened, Try again, after a search without results), their shape shows (Bootstrap's `.placeholder-wave`, as the KPIs). The texts of a domain do the same, in place of the spinner.
- Translation editor: the dialog on changes not saved is the one of every kit form: "Leave this page?", Cancel (focused) and Leave page in red. Save and Leave anyway are gone (`translation-leave-anyway`, `translation-leave-save`); `translation-leave-accept` is new.
- Translation editor: Restore default (was Reset) and the Missing badge keep their place while they are hidden, so typing never moves a field.
- Translation editor: saves and Restore default go to the server one at a time, and a move asked meanwhile waits for them. Next stays on a page partly filled while missing texts moved up to it. A translation of only spaces counts as empty.
- Translation editor: with Show only missing and nothing missing, the page says so (`[data-ps-ref="translation-complete"]`) instead of "No translations found". Signed out, a failed load says it above Try again, without a toast. After a search that failed, the tree stays faded until Try again.
- Translation editor: a word searched is a `<twig:ui:Button>`: `[data-ps-ref="translation-term"]` is now inside its `ps-button__label`.
- `<twig:ui:EmptyState>`: a long word in its message wraps in the card.
- New strings: "No missing translations", "Uncheck "Show only missing" to see all the translations.", "Some translations were not saved. Try again.", "Your translation was removed. This text has no default translation.". "There are no missing translations." is gone.
- Rich text field: the buttons of the bar are no longer blue under the pointer or when they are on. One that is on, or whose menu is open, has a line under it. The thick outline after a click is gone; the keyboard's is thinner, inside the button.
- Rich text field: reached with Tab, it shows how to go to its toolbar; screen readers have it after the field's name. New string: "Press %keys% to reach the toolbar.".
- Rich text field: TinyMCE's windows (link, image, video, table, source code) look like the kit's modals: same width, spacing, close button and fields, the labels above, Cancel before Ok. They are centred and no longer move.
- `<twig:ui:FlashMessages>`: past five messages of a type, the first three show and "Show 75 more" opens the others (`.ps-flash-messages__rest`, `[data-ps-ref="flash-rest"]`), "Show less" at the end of the list closes them. A UI test that reads the fourth message of a long list opens it first.
- Copy translations: the card says what the copy does (emails and old translation files, only over older files, not the translations of the editor). After a partial copy, "A part of the data has been copied…" is the first message, not the last.
- New strings: "Show %count% more", "Show less", "Only for the old language file of the theme.".
- `<twig:ui:Button>`: new prop `truncate` (`ps-button--truncate`), one line cut with an ellipsis, for a text the button does not choose. The words searched in the translation editor use it (`.ps-translation-editor__term` is gone).
- `<twig:ui:Check>`: `--ps-check-label-font-size`, set around it, sizes its label.
- Translation editor: a search without results has a Clear search button (`data-ps-action="translation-clear-search"`). New string: "Clear search" (`Admin.Actions`).
- Translation editor: a group of the tree opens with Bootstrap's collapse (`data-bs-toggle="collapse"`, `aria-controls`); `data-ps-action="translation-toggle"` is gone, every line of the tree is `[data-ps-ref="translation-node"]`. The form has no `empty` state: its action bar is `hidden`.
- Translation editor: after a save, "Successful update." as on every page (was "The translations were saved.").
- Email edit page: the help about `%d` and `%s` is replaced by one about the words in braces, the only codes an email has.
- Grids: the icon of a No or a Disabled (`ps-grid__state--off`) is grey, not red: it is a fact, not an error. The text of these cells lines up with the rest of the row.

**Strings** (both themes, to translate again)
- "Domains" → "Categories" (kit only).
- "Reset" → "Restore default", "The translation was reset." → "The default translation was restored.", "The translation was not reset. Try again." → "The default translation was not restored. Try again." (kit only).
- "Search a word or expression, e.g.: "Order confirmation"" → "Word or expression, e.g. "Order confirmation"".
- "Front office Translations" → "Front office translations", "Installed modules translations" → "Installed module translations": the UI tests choose the type by these words.
- "The translations have been successfully added." → "The language was added." for a new language, "The translations are up to date." for one already there.
- "Copies data from one language to another." → "Copy the emails and the old translation files of one language to another.", "Language files must be complete to allow copying of translations." → "Its files must be complete." (kit only).
- "The translation was successfully copied." → "The translations were copied."
- "An error has occurred, this module does not exist: %s" → "This module does not exist: %s. Select another one."
- "Email template "%template%" has been successfully updated." → "Successful update."
- "Edit email template: %template% (%locale%)" → "Edit email template: %template% (%language%)", with the language's name.
- "The email template content is invalid. JavaScript is not allowed in HTML email templates." → "The email template was not saved. Remove the JavaScript from the HTML version."
- "An error occurred while processing the email template." → "The email template was not saved. Try again."

## Tests of the components checked — 2026-12-30

- `node ui/.ai/bin/test-parity.mjs` checks that every `<twig:ui:*>` component has a test and that each of its props is in one; the lint CI and `ci-checks.mjs` run it.
- Alert story: the docs name `<twig:ui:FlashMessages>` for a list of messages.

## Shops, the last section of a form — 2026-12-30

- Edit forms of the kit, in multistore: the "Shops" section (`#…-more-shops`) comes after "Other settings" (`#…-more`), the fields modules add. It was before. Without such a field, nothing changes.

## Shop band's lock, read-only employees — 2026-12-30

- Shop band, on a page that edits what every shop shares (`multistoreShared`): the lock (`.ps-multistore-header__lock`) shows only where a shop or a group is chosen. With All shops, the same sentence has no lock (`.ps-multistore-header__scope`), as on the other pages.
- Grids: a cell's link the employee may not open is its text only.
- Languages (both themes): the name is no longer a link, as in the other International lists. The row and its Edit action open the edit page.
- Preferences: an employee who may not save sees the fields disabled, as on the other settings pages. Each section's fields are in a `fieldset.ps-form-fields`.
- "Other settings", the fields modules add, are disabled too in a settings form the employee may not save (`readOnly` of `card_section_rest.html.twig`).
