# /ui kit — decision log

What the back office rework has decided, so nobody (person or AI) re-opens it by accident. Newest last. To change a decision, add a new entry that replaces it and mark the old one **Replaced by #n**.

Format: number, date, decision, why, alternatives left aside.

## 1. Bootstrap 5.3, not 6 — 2026-10

Why: Bootstrap 6 is not released; the kit has to ship. Left aside: waiting for 6.

## 2. Storybook is the reference — 2026-11-02

The kit components and the page mockups in Storybook (`ui/src/stories`, `ui/src/playground`) are the design system. AI proposes from them, a person validates; a page is checked against its story or mockup.
Why: the team is developers and integrators, no designer owns Figma files. Left aside: Figma first, AI-only mockups.

## 3. Markup: BEM `ps-`, utilities, `data-ps-*` — 2026-11-02

A `ps-` BEM class for what an element is, Bootstrap utilities for layout and spacing (replaced by #38: layout and spacing go in BEM partials too), `data-ps-*` for JS (Hummingbird vocabulary). Runtime state is ARIA first, else `data-ps-state`; modifiers only for fixed variants. Rules in `CONVENTIONS.md`.
Why: renaming a class never breaks a script, moving a hook never changes the look, state is announced.

## 4. Logical properties only, RTL later — 2026-11-02

Only logical properties and values, enforced by stylelint. RTL itself is not reviewed or fixed for now, and screen reviews leave it out.
Why: RTL later without rewriting styles. Left aside: reviewing RTL now.

## 5. No dark mode — 2026-11-03

The back office has no dark mode: it is not reviewed, fixed or built.
Why: not a back office need, and it does not exist today.

## 6. No visual regression tests — 2026-11-02

Why: the UI changes constantly during the rework; screenshots would churn.

## 7. UI tests adapted at the end — 2026-11-02, refined 2026-11-03

The Playwright campaigns and `ui-testing-library` are adapted in one pass when the rework is done, from `CHANGELOG-UI.md`. Locators: roles and labels first, then `data-ps-ref` hooks; never classes, ids or exact copy text.
Why: everything moves meanwhile; one clean pass beats a hundred patches.

## 8. Scope: Symfony pages and the shared shell — 2026-11-03

The rework covers Symfony/Twig pages and the shared shell (header, sidebar, toolbar) that legacy pages render too. Legacy AdminController pages move to the kit when they move to Symfony.
Left aside: re-skinning HelperList / HelperForm / Smarty.

## 9. Components first, then pages — 2026-11-03

Order: inventory of patterns (`INVENTORY.md`), the components, then pages, most used first (Orders, Products, Customers).
Left aside: page by page; simplest pages first.

## 10. Twig components for back office patterns only — 2026-11-03

**Replaced by #23.**

`<twig:ui:*>` components wrap back office patterns (page header, form row, empty state, grid), not Bootstrap primitives. A pattern becomes a component once it appears on a second page.
Left aside: a component for everything; rule of three.

## 11. One page template — 2026-11-03

Every kit page renders in one page template with fixed slots: title, breadcrumb, actions, tabs, content. No page builds its own header or toolbar. Designed through the `ui-component-design` workflow.
Left aside: one layout per page type; free composition.

## 12. A new grid component — 2026-11-03

A new `<twig:ui:Grid>` designed from scratch (listing, filters, bulk and row actions, pagination, empty state), designed through the `ui-component-design` workflow. The old grid blocks stay for pages not on the kit.
Left aside: re-skinning the Grid Twig blocks; per-page grids.

## 13. Behaviour in vanilla JS on `data-ps-*` — 2026-11-03

Small ES modules bound to `data-ps-*` hooks and Bootstrap 5 JS. Vue stays only for the existing rich apps.
Left aside: Stimulus, Live Components, keeping page logic in new-theme TypeScript only.

## 14. Desktop first, usable on mobile — 2026-11-03

Designed for 1280 px and wider, fully usable at 375 px (no page scroll sideways, touch targets); a dense grid may scroll inside its own box.
This is the design priority, not how CSS is written: kit and page SCSS is mobile first like Bootstrap (`media-breakpoint-up`), see "Classes" in `CONVENTIONS.md` (2026-11-06).

## 15. The old theme may break on the feature branch — 2026-11-03

Kit work does not have to keep `PS_UI_KIT=0` working. Shared code that gets in the way is forked for the kit. Breaks go in `CHANGELOG-UI.md`.
Why: the Bootstrap 4 theme goes away with the rework; keeping both alive doubles the cost.

## 16. AI works with three checkpoints — 2026-11-03

On a rework, AI stops for approval after the plan, after the story or mockup, and before committing. It implements and verifies alone in between (`ui-rework` skill).
Left aside: end to end; step by step pairing.

## 17. One feature branch — 2026-11-03

Work accumulates on `feat/introduce-new-ui-kit` behind `PS_UI_KIT`, merged in large chunks.
Left aside: one PR per page; stacked PRs.

## 18. Done gates — 2026-11-03

A page or component is done when: builds and lints pass, its tests pass (Twig component unit and render tests; PHP integration tests for changed form types and controllers; Behat untouched), Storybook matches the page, and the `ui-screen-review` workflow leaves no blocker or major finding (or each one is accepted here with a reason). Minor findings and suggestions are non-blocking, badged so in the report: fixed when cheap, otherwise left open without an entry here, so a good page is not held back by polish.

## 19. Wording by AI to the tone of voice — 2026-11-03

AI rewrites strings to the PrestaShop tone of voice when it reads better; the developer approves the list at the plan checkpoint. New strings are fine and listed with `missing-translations.mjs`; nobody rewords only to reuse an old key.
Left aside: a content team gate; keeping wording.

## 20. Hooks stay in place — 2026-11-03

Hooks keep their place in the page; one moves only when the new layout makes its old place meaningless, with a `CHANGELOG-UI.md` entry for module developers.

## 21. Two review levels — 2026-11-03

A quick `ui-review` while working; the full `ui-screen-review` workflow (about 30 min, 850k tokens on the login page) once per page at the end, with `ui-seed` data scenarios.

## 22. Tracking in the repository and the tracker — 2026-11-03

The BO UI tracker artifact is the board. In `ui/.ai/`: this log, `INVENTORY.md` (backlog), `PROGRESS.md` (generated: coverage, component adoption, open findings), `CHANGELOG-UI.md` (what changed for others), `reviews/*.json` (last review per page).

## 23. Components for everything the back office uses, built to be flexible — 2026-11-03

Replaces #10. Templates use `<twig:ui:*>` components for the Bootstrap elements the back office uses too (button, icon button, badge, breadcrumb, pagination, modal…), not only for back office patterns. Each component is complete enough that nobody falls back to raw markup: see "Component API" in `CONVENTIONS.md`. A missing variant is added to the component, with its story, rather than written by hand in a page. Back office patterns still become components once on a second page.
Why: one way to write each element harmonizes the back office and keeps it maintainable: a fix or an a11y rule lands once. Left aside: patterns only (#10), plain Bootstrap markup in templates.

## 24. Components and layouts are separate — 2026-11-03

A **component** (`<twig:ui:Button>`, `<twig:ui:Alert>`, `<twig:ui:Grid>`…) is one element: its look, content, states and behaviour, whatever its size. It never says where it sits: no outer margin, no position, no width taken from its context. A **layout** (`<twig:ui:Layout:*>`: the page template, stacks, rows of actions, columns, form sections) places components: spacing between them, alignment, wrapping, columns, how they stack on small screens. A layout never styles or changes the components it holds, and a component never contains a layout decision. Rules in "Components and layouts" of `CONVENTIONS.md`.
Why: the same button then works in a toolbar, a modal footer or a form without variants per context, and a layout change never breaks a component. Left aside: components with placement props (`align`, `margin`), spacing utilities on components in pages.

## 25. One kit form theme renders every field type with kit components — 2026-11-03

`TwigTemplateForm/ui_kit_layout.html.twig` (extends Symfony's `bootstrap_5_layout`) gets a Bootstrap 5 version of every visible form block: rows, labels, help, errors, the standard Symfony widgets and PrestaShop's own types (switch, translatable fields, choice tree, choice table, money, date picker, entity search, multistore checkbox…), today drawn in Bootstrap 4 by `prestashop_ui_kit_base.html.twig`. Each block only maps the field to a kit component (`ui:FormRow`, `ui:Switch`, `ui:TranslatableField`, `ui:ChoiceTree`…), which owns the markup and its story. Internal blocks (attributes, names, CSRF, collection prototypes) stay inherited. The Bootstrap 4 themes stay for pages not on the kit and go with them. The block list and its components are in `INVENTORY.md`, "Form theme".
Why: forms are most of the back office and their markup comes from PHP form types, not templates; this is the only place where the kit can control them, once for every page. Left aside: copying all Symfony blocks; keeping prestakit markup for PrestaShop types.

## 26. SCSS partials name their block with `$component-name` — 2026-11-04

Every `ps-` partial starts with `$component-name: ps-{block};` and writes `.#{$component-name} { … }`, as the 82 partials of Hummingbird do. No selector maps (`$selectors: (…)`). Stylelint checks the variable's value and the nested `&__` / `&--` names, since it cannot read interpolated selectors.
Why: the same habit in the front and the back office, the block name written once. Left aside: one map of selectors per page; literal class names (searchable, but the name repeated in every nested full selector).

## 27. Page wrappers name their page — 2026-11-04

The root of every page carries `ps-page ps-page--{page} ps-{page}` (`<main class="ps-page ps-page--login ps-login">`). `ps-page--{page}` says which page wrapper this is, even with no styles; the page's styles go on its own block `ps-{page}`.
Why: `ps-login` alone does not say it is the page wrapper (it could be a form or a widget); the modifier makes it explicit. Left aside: the page block alone; renaming page blocks `ps-{page}-page`.

## 28. Pages pick one block, sub-block partials or a selector map — 2026-11-04

Refines #26 for `ui/src/scss/pages/` only: a page is one block by default (parts as flattened elements), split into one partial per sub-block when a part has its own elements, or uses a `$selectors` map of its own blocks when one partial reads better. Components and layouts keep one block and `$component-name`. Stylelint checks the map values. Rules in `CONVENTIONS.md`, "Classes".
Why: unlike a component, a page can style many parts and sub-parts; one fixed form does not fit every page size.

## 29. Button focus rings use the button color at 50% — 2026-11-04

Every `.btn` focus ring is a 2px gap in the page color, then the button's own color at 50% (`rgba(var(--bs-btn-focus-shadow-rgb), .5)`, `components/_buttons.scss`), warning and light included. Other focus rings use `$focus-ring-color`, the brand at 50% (3.3:1 on white).
Why: a ring that matches its button, as Bootstrap does; the gap keeps it apart from a dark button. Accepted trade-off: on white these rings are 1.8:1 to 2.8:1, under the 3:1 of WCAG 1.4.11; reviews should not report it again. Left aside: one dark ring for every button (8.9:1); the button color at 100% (3.8:1 to 12.5:1, yellow excepted).

## 30. Kit forms report their own errors, never the browser's bubbles — 2026-11-05

Every kit form has `novalidate` (the kit form theme's `form_start`). The kit checks what the browser would on submit (`ui/src/js/components/form-validation.js`: empty required field, malformed email; more as field types join the form theme), and writes a translated message into the field's client error slot, linked by `aria-describedby`, with `aria-invalid` on the field and focus on the first one to fix. The words come from the field's `data-required-message` and `data-invalid-message`; the server checks the same rules with the same words (`NotBlank`, `Email` messages).
A text field is checked only when the server requires it (a `NotBlank` on the field), with that constraint's message, translated as the validator does (`RequiredMessageExtension`, `required_message`): one source for the words, and no client check the server would not make (Symfony fields are `required` by default, even when an empty value is accepted). Updated 2026-12-10.
Why: the browser bubble is in the browser's language, not the page's, disappears on its own, cannot be read again, is cut off on phones, and looks unlike every other error of the kit. Left aside: keeping native validation and styling `:invalid` (still the browser's words and timing).

## 31. After a redirect, focus goes to the flash message — 2026-11-05

A page reached by a redirect that shows a flash message (`<twig:ui:FlashMessages>`) moves focus to the first one, whatever its type (success, info, warning, error), made focusable with `tabindex="-1"`; a field in error still comes first. `ui/src/js/components/load-focus.js` does it on every kit page.
Why: a message rendered with the page sits in a live region that already exists, so screen readers do not announce it; "Your password has been changed" or "Check your inbox" is the outcome of the user's action and must be read. Left aside: announcing through a live region filled after load (unreliable timing across screen readers).

## 32. Every page has its own document title — 2026-11-05 (an edit page's title: #70)

The `<title>` names the page, then the shop: "Sign in to your back office • Maison Dupont", "Reset your password • Maison Dupont", "Orders • Maison Dupont" (the separator of the other back office pages). It is the page's `h1` text; a script that switches panels in place (sign in / forgot password) updates `document.title` too.
Why: the title is the first thing a screen reader reads and what a browser tab or history shows; pages that share one cannot be told apart (WCAG 2.4.2). Left aside: the shop name alone (today), the page name alone (several shops open in tabs).

## 33. Screen reviews stay on the front end and converge — 2026-11-05

`ui-screen-review` and the `ui-review` skill report what the user sees and does, caused by Twig, SCSS, kit components and their JS, accessibility or wording. Back-end and business-flow ideas (when a token is checked, where a redirect goes) go to a short "out of scope" list, not to findings. A page already reviewed gets a follow-up review: its open findings are re-checked, fixes listed in `CHANGELOG-UI.md` must hold, and only new blockers and majors are added; `fresh: true` starts a full review again.
Why: each full run dug deeper into PHP and flows and found new minor issues, so a page never closed; the rework is about the UI. Left aside: a fixed number of runs per page; reviewing back end and front end together.

## 34. No columns layout: equal items use Tiles, a main + side split belongs to the page — 2026-11-05

The kit has three placing layouts: `ui:Layout:Stack` (one under another), `ui:Layout:Cluster` (side by side, wrapping) and `ui:Layout:Tiles` (equal items, more per line as the width grows; not "Grid", which names the listing component in PrestaShop and its modules). There is no `ui:Layout:Columns`: a main + side split is placed by the page, or by the layout that needs it (the page template first), with the Bootstrap grid, following the rules kept in `INVENTORY.md` #11. All layouts share one gap scale, `none` to `xl` (Bootstrap spacers 0 to 5), with their own default. A cluster has no slots: groups in a row are nested clusters.
Why: every main + side split found is the page's own structure (order and customer views, permissions, import), never a split inside a block, and the remaining uses are equal items; a generic Columns kept naming problems (a narrow "main" with `1-2`) and let each page pick its breakpoint again. Left aside: Columns with main and side blocks; neutral first/second columns; more ratios.

## 35. Icons are SVG files, every Material Symbol ships, nothing is fetched — 2026-11-12

Kit templates draw every icon with `<twig:ui:Icon>`: an inline SVG from `ui/icons/` (`ux:icon` underneath), sized in `em` by the text around it (`xs` to `xxl`) and centred on its capital letters. The whole Material Symbols set (outlined, and `-fill` for the `filled` prop) is committed in `ui/icons/material-symbols/`, synced from npm `@material-symbols/svg-600` (weight 600, picked by eye: 400 looked thin beside IBM Plex Sans at 16–20px) by `ui/.ai/bin/sync-icons.mjs`; brand logos sit in `ui/icons/brand/`. Bootstrap Icons are gone. The Iconify fallback of `ux_icons` is off: a missing icon fails the render instead of being downloaded.
Why: the Material Symbols font weighed 3.96 MB for three icons on the login page, showed nothing (then the icon's word) until it loaded and shifted the layout when it arrived; an SVG is in place with the first paint, and a page only reads the icons it uses. The full set ships so core pages and modules can use any icon (a module cannot add files to `ui/icons`), for about 1.2 MB in the release zip. Left aside: keeping the font with a fixed box, preload and subsetting (still a build step and a wait); only committing the icons in use (modules stuck); Iconify on demand (a shop server calling an outside API while rendering).

## 36. Header notifications: one list with filters; kinds from modules come later, as sources — 2026-11-16

The kit header's notifications are one list of what is new, with a row of filters (All, then one per kind) instead of tabs, a generic line (the kind's icon, a title, a details line, a link) and one empty state whose sentence comes from the pressed filter (a kind may add a tip). Today the kinds are the three of the core (orders, customers, messages), described once in `Component/Layout/Ui/notifications_center.html.twig`, read from the existing `admin_common_notifications` endpoint; `notifications.js` only knows how to word each kind's line. The old theme keeps its tabs and endpoint.
Why: tabs stop fitting at four or five in a 26rem panel, and every kind hard-coded in the markup and the script makes the next one a core change. A filter row scrolls sideways when kinds outnumber the width, and a generic line and empty state work for any kind.
Later, so modules can add kinds (not built yet): a `NotificationSourceInterface` (key, label, icon, empty sentence and tip, new items as {title, details, url, date, icon}, count, mark seen), the core's three kinds as sources, sources added as tagged Symfony services or through a hook (`actionBackOfficeNotificationSources`) for classic modules, one endpoint returning every source in that generic shape, and seen marked per source key. The panel then renders the filters and lines from the response alone, and `LINES` in `notifications.js` goes away. Left aside: tabs (do not scale), a module hook rendering its own markup in the panel (breaks the generic list and its keyboard order).

## 37. The secondary button is drawn like the primary's outline, with a light grey hover — 2026-11-16

`btn-secondary` (the default of non-submit form buttons; `<twig:ui:Button>`, `<twig:ui:IconButton>` and `<twig:ui:Dropdown>` default to `primary`: a button alone is the action of its area) is transparent with the primary color for border and text; hover and focus lay a light grey under it (`$gray-300`, `$gray-400` pressed) instead of filling it (`components/_buttons.scss`). The markup keeps `btn-secondary`; `outline-primary` stays as a variant (it fills black on hover).
Why: next to a filled primary button, the grey fill of Bootstrap's secondary pulled the eye almost as much and read as dated or disabled; an outline in the primary color makes the pair read as one filled, one outlined. A black fill on hover (the `outline-primary` behaviour) made the secondary look like the primary under the pointer, so it only greys. `outline-secondary` is kept for minor actions, lighter still: the fields' light border and grey text, a light grey hover. Left aside: switching each template to `outline-primary` (every page to touch, and the default would still be grey).

## 38. Every style has one owner, its BEM partial; utilities only for Bootstrap behaviour — 2026-11-18

Bootstrap first means Bootstrap's components and values, not its utility classes. A style belongs to the first owner that fits:
1. a Bootstrap component, in the markup and tuned by its variables;
2. a kit component's own look and inner layout, in its BEM partial;
3. the arrangement of several elements, in a generic layout (`ps-stack`, `ps-cluster`, `ps-tiles`) with size modifiers (`ps-stack--gap-lg`);
4. a page's one-off arrangement, in the page's block.

The rules are written with Bootstrap's values (`var(--#{$prefix}…)`, `$spacers`, `media-breakpoint-*`, its mixins). Utilities stay in the markup only for what is Bootstrap behaviour: `visually-hidden`, a `d-{bp}-none` that follows an `offcanvas-{bp}`. This applies to layouts too: Stack, Cluster and Tiles render their own classes instead of `d-flex gap-3 align-items-*`. Rules in "Bootstrap first" of `CONVENTIONS.md`.
Why:
- templates say what an element is, not how it is drawn;
- one component's styles live in one file instead of being split between Twig, story, mockup and tests;
- utilities are `!important`, so a theme, a module or a page cannot override them;
- the kit's utilities compile to physical properties (`ms-auto` is `margin-left`), against #4.
Left aside: utilities for page layouts (a page would mix two systems), and keeping utilities inside layouts (the DOM stays heavy and they still cannot be overridden). Stack, Cluster, Tiles and the utilities left in templates are migrated in a separate change.

## 39. Accessibility is audited against the RGAA; WCAG 2.2 additions are kept ahead — 2026-11-20

The kit's accessibility reference is the RGAA in force (4.1.2, built on WCAG 2.1 AA; a version 5 on WCAG 2.2 is announced). Reviews cite the RGAA criterion and its WCAG equivalent (`RGAA 7.1 / WCAG 4.1.2`); axe runs with the WCAG 2.1 A/AA rules, the RGAA base, and once more with the 2.2 rules reported apart. WCAG 2.2 criteria the RGAA does not cover yet (target size, focus not obscured…) stay kit rules in `CONVENTIONS.md` but a review reports them at most as minor.
Why: PrestaShop is audited in France against the RGAA, and its criteria map one to one to WCAG, so a finding reads for both audiences. Keeping the 2.2 additions means no catch-up when RGAA 5 lands.
Left aside: WCAG 2.2 AA as the blocking reference (stricter than what the shop is audited against), RGAA only (would drop rules the kit already follows).

## 40. The page head: title and icon, sub-pages on a band, actions with icons; no breadcrumb — 2026-11-20

Replaces the slots of #11. Every kit page starts with `<twig:ui:PageHead>`, rendered by the layout from the page's data (`layoutTitle`, `layoutIcon`, `layoutHeaderToolbarBtn`, the help link, the menu): a compact title (the size of a section title) with an optional icon; on a page with sub-pages the title is the name of their group in the menu ("Attributes & Features", over Attributes | Features), the same on each of them; a page under a sub-page (add, edit, view) keeps its own title ("New attribute") over the same sub-pages (`MenuBuilder::isTabPage()`: the request is not the tab's link, or its action is not a list or options); the page's own name stays in the browser tab; its icon is the group's too; every core page has a title icon by menu entry in `Toolbar::KIT_TITLE_ICONS` (the group for a sub-page, the page's own entry otherwise, or its group's when the group has only it left, its other pages disabled; a page named as its side menu entry has the same icon, `NavBar::KIT_ICONS`; all of them in Playground/Layout/Page titles), module pages none, `layoutIcon` only to override it (2026-11-24); the sibling sub-pages of the menu as links on the bottom edge of a white band, scrolling sideways with a fade when they do not fit, before the actions in the markup so the keyboard reaches them first; the page actions as small buttons, each with its icon and label, the main one first and filled; a module adds one with `actionGetAdminToolbarButtons` on any page, not HTML (`displayDashboardToolbarTopMenu` is not rendered: HTML could not go in the phone menu); Help as an icon button, its tooltip under it; it opens the page's documentation in a side panel (`<twig:ui:HelpPanel>`, 2026-12-09), not a new tab. Under the md breakpoint every action and Help go in one "More actions" menu at once. No breadcrumb. The page head spans the whole content area on every page (2026-12-07: from the Countries grid to a country's form, the title and actions no longer move); the page under it is centred (75rem) or full width: a page with a grid takes the full width, `layoutFluid` overrides it; `layoutBare` (2026-12-11) leaves a page that lays itself out (a module's app, as the Wall of Fame) its content edge to edge, under the same page head. The side menu, its monogram and its hamburger switch to the mobile drawer under lg (992px).
Why: the breadcrumb repeated the side menu and took a line; the sub-pages looked like tabs but are links to other pages; a title the size of a page heading took room for little. Shopify and the kit's header keep the top of a page compact. Today a page has at most three toolbar buttons (configure a module) plus Help, and four sub-pages (International > Localization), so one row and one menu hold them.
Left aside: the breadcrumb; the current sub-page as the title (it repeated the underlined link and changed from one sub-page to the other), a title menu to switch sub-pages (hides them), no visible title over the sub-pages (no h1); the sub-pages as segmented buttons, pills, plain text, folder tabs, a title menu, a line above the title or a side rail (tried in the playground, 2026-11-20); folding the actions by the head's own width (container query), which made the menu change while resizing.
Accepted (review 2026-11-24): Help's tooltip does not close with Escape while hovered; Bootstrap's tooltip behaviour, left to it.

## 42. A KPI is a card coloured by its place in the row, from the KPI's data — 2026-11-24

A kit page renders its KPI row (`CommonController::renderKpiRowAction`) as `<twig:ui:Kpi>` cards in `.ps-kpi-row` (up to four a line; on a phone they scroll sideways with ps-scroll-fade, each 80% of the width so the next one shows), each core KPI giving its data (`KpiDataInterface`, `KpiData`; the 15 `HelperKpi` KPIs through `HelperKpiTrait`, their HTML unchanged for the old theme). A KPI's colour is its place in the row: oceanblue, purple, amber, green, as a line on the card's top edge and the tint of its icon square; the line steps weigh the same on white (600, green 300). A linked KPI is a link card; an out-of-date value is fetched on load (`kpi.js`), a placeholder (Bootstrap `.placeholder`) standing for it meanwhile instead of the cached value, which may be stale or broken ("tax excl." alone); a long dash when there is none. A module's KPI (HTML only) keeps its HTML in its tile.
Why: the legacy KPIs were raw HTML with their own jQuery script, not themable; colour tells the figures of a row apart (the visual review found the tint alone too faint, the line alone unbalanced at the 500 steps).
Left aside: the refresh button (an out-of-date value refreshes itself, reloading the page does the rest); the d3 sparkline (no core KPI uses it); a KpiRow component (the row is markup of kpi_row.html.twig); `<twig:ui:Layout:Tiles>`, which stacks them one per line on a phone; a tinted card, a top line alone (playground, 2026-11-24).
Review (2026-11-25): a lone KPI takes the whole width at every size, a row scrolls from two KPIs. No tooltip: no core KPI of a kit page has one (only the old product KPIs), so the prop, its info button and its touch and Escape issues went. The placeholder is the back office's skeleton: Bootstrap's `.placeholder-wave` on its grey (`$gray-400`, the band's peak `$gray-300`, as new-theme `_skeleton.scss`), square. Accepted: it moves under reduced motion as Bootstrap's does (Bootstrap does not stop it); an unbreakable title may overflow on a phone (real titles have spaces).
Page review (2026-11-25): a module's KPI without `KpiDataInterface` keeps its own HTML, unstyled; the module adapts by giving its data (no tile around HTML it styles itself). The row is a tab stop only while it scrolls; focused, it shows whole with Bootstrap's ring inside its edge. Accepted: cards on different lines of the 2×2 grid keep their own heights; a value wraps rather than being cut (no line clamp: a cut figure misleads).

## 41. A page introduction opens once in a modal and never again once closed — 2026-11-20

The showcase cards (9 pages: attributes, features, categories, monitoring, customers, employees, SEO URLs, CMS pages, carriers) are `<twig:ui:ShowcaseModal>` on kit pages: a static modal that opens when the page loads while the card is not closed, with the illustration, the text and a link to the documentation. Its close button, "Got it" or Escape record it closed (`admin_close_showcase_card`), for the whole shop as before; a click outside does not close it, so nobody dismisses it for good by accident.
Why: the card pushed every listing down on every visit until someone closed it, and its close was a clickable `<i>`. A modal says it once, then gets out of the way.
Left aside: a button to reopen it (the content is in the documentation), storing the closing per employee (a back-office change).

## 43. The grid: Bootstrap markup over the presented grid, native forms, kit-layer PHP only — 2026-11-25

`<twig:ui:Grid :grid="…"/>` renders the array the page already gets from `GridPresenter`, unchanged, with Bootstrap's card, table, pagination, dropdowns and modals. Sorting, paging and rows per page are links; row, bulk, status and position actions are native submit buttons (`form`, `formaction`) on one hidden form, so no request is built in JS; a few `data-ps-*` modules do only what HTML and Bootstrap cannot (selection count, confirm dialog, async toggles, row preview, drag reordering with Move up / Move down buttons, clickable rows), the same on every page instead of per-page grid extensions. Core/Grid, the presenters, the controllers and the definitions are untouched: the PHP is the kit's own component classes (`Grid`, `Check`, `EmptyState`, `Pagination`, `ConfirmDialog`) and a `submit` item type in `DropdownMenu`. One `ui:Check` with `type: checkbox|switch`; at 375 the filter row scrolls with the table, no sticky columns in v1; `quicknav` pagination and `empty_state_without_headers` are ignored on kit pages; per-grid empty states move into each page's `empty` block. The full design, its 14 build steps and what was left aside: `ui/.ai/designs/grid.md`, from the `ui-component-design` workflow (three proposals: Bootstrap first 22.5/30, accessibility first 20.5, dense daily use 17.5; ideas grafted from the second: a row header and named row controls, a focusable results summary, one confirm dialog).
Why: the least new code and PHP for a UI rework, every interaction works without JS first and from the keyboard, and identical grids finally behave the same.
Left aside: selection across all pages (no server contract), filter chips, a collapsible filter panel, a sticky bulk bar (no proven need yet), JSON responses for the toggle routes (a PHP change outside the UI scope).
Check review (2026-11-25): accepted, the unchecked box's `#ddd` border (about 1.4:1 on white, below 3:1): its label is visible and says what it is; a label with one unbroken word longer than the line may overflow (real labels have spaces). EmptyState and Pagination review (2026-11-25): accepted, an EmptyState title or message with one unbroken word wider than its box overflows, for the same reason.

## 44. Windows forced colours (high contrast) mode is not reviewed — 2026-11-25

Reviews do not report what forced colours mode changes (a focus ring drawn only with `box-shadow` disappearing, colours replaced by the system's). The kit follows Bootstrap there, as its buttons already do.
Why: too much for the value now; it would be handled once for the whole kit (a transparent `outline` beside every ring), not component by component.
Left aside: a transparent outline on each focus ring.

## 45. The grid's sorted column: its arrow in a round oceanblue badge — 2026-11-26

The sorted column's arrow (up or down) sits in a small round badge with the oceanblue badge's colours (the side menu's version: `oceanblue-bg-subtle`, `oceanblue-800` ink, about 6:1); the other sortable columns keep a muted both-ways arrow. The grid also marks the rest of its state in the brand blue: the count badge in the header, the line of a checked row (`oceanblue-500`, the side menu's accent).
Why: an arrow in the text colour, or a light blue arrow alone, read as a glitch rather than "sorted here"; the badge shows the active column at a glance and its direction is still the arrow's shape and `aria-sort`.
Exception: it is round in a kit without rounded corners, as the employee's picture and the pill badges are, because the shape is what is asked for.

## 46. Menus open in the browser's top layer (Popover API) — 2026-11-26

Every Bootstrap menu of the kit (`<twig:ui:DropdownMenu>`, the notifications panel) carries `popover="manual"`; `dropdown-top-layer.js` calls `showPopover()` when Bootstrap shows it and `hidePopover()` when it hides it, and makes Popper place it against the viewport (`strategy: fixed`). Bootstrap still opens, places, closes and drives it from the keyboard; `.dropdown-menu[popover]` undoes the browser's popover box.
Why: a menu inside a grid's scrolling table was cut by its `overflow`, its fade mask and its size container. In the top layer nothing around it can cut it, now or when a later style adds such a box; Shopify's admin menus do the same. Without the Popover API (before Chrome 114, Safari 17, Firefox 125) the attribute is ignored and the menu is as before.
Left aside: Bootstrap's own `popperConfig` on each toggle (`data-bs-popper-config`), now redundant where present.

## 47. Grid columns: width from their content, an optional width and alignment — 2026-11-26, revised 2026-11-27

By default a grid column is as wide as its heading and values: the filter row's text fields have `size="1"`, so they fill their cell without claiming a width (they used to split the table evenly). A definition can tune one column with two options every column type takes (`AbstractColumn`):
- `width` (`setDefined`, no default): `narrow` is as narrow as its content (an id, a code), at least `$ps-grid-column-narrow-min-width` (3rem, its filter field too); `wide` is at least `$ps-grid-column-wide-min-width` (16rem); `default`, or no option, keeps the content's width. The kit renders `ps-grid__heading--width-{narrow|wide}` and `ps-grid__filter--width-narrow`.
- `alignment` (since 2021): `start` (default), `center`, `end`, in the reading direction. `left` and `right` stay accepted for existing definitions (the kit reads them as `start` and `end`, the Bootstrap 4 templates turn `start` and `end` into `text-left` and `text-right`); `justify` is accepted but ignored by the kit. `ActionColumn` is aligned to the `end`: the row's actions button sits at the row's end. The kit renders `ps-grid__heading--{center|end}` and `ps-grid__cell--{center|end}`.
Why: content-driven widths need no rule on column names or types, and the hints stay in the definition where the data is known. Words a module developer reads without the docs (`narrow`, `wide`), rather than Bootstrap's `sm`/`md`/`lg`; logical `start`/`end` as the kit's CSS. `max-width` is not offered: browsers ignore it on table cells; long values wrap.
The row's header (`th scope="row"`, the identifier column, else the first data column) keeps the normal font weight: it is there for screen readers, not to stand out.

## 48. Pagination: Previous, a field, Next; under the grid's table — 2026-11-26

`<twig:ui:Pagination>` shows Previous, the page shown and Next, no page numbers: with `jumpUrl` the page shown is a field to go to any page ("‹ Page [3] of 25 Go ›"), without it the text "Page 3 of 25". The arrow that leads nowhere (first, last page) stays in place, disabled and hidden from screen readers. A grid always passes `jumpUrl`. Under the grid's table, inside the card's body (`ps-grid__pager`), no longer in its `card-footer` (left for a page's own `footer` block): the rows shown ("101–120 of 241 results") at the start, the pagination in the middle of the card, the rows per page at the end; under `$ps-grid-pager-wide-min-width` (the bar's own width, 40rem) one under the other, centred.
Why: one form on every list whatever its size (numbers up to five pages and a field beyond changed the bar from one grid to the next), half as many elements, nothing that overflows on a phone; the arrows go to the neighbours, the field anywhere. Proposals compared on Countries (count left and pages right, pages centred, pages left and count right with the field centred); the product owner chose this balanced form.

## 49. Kit behaviour in TypeScript — 2026-11-27

`ui/src/js` is TypeScript (`.ts`), strict (`ui/tsconfig.json`: `strict`, no emit), as new-theme is: one language for the back office's scripts. Vite and Storybook compile it as it is; `npm run typecheck` (`tsc --noEmit`) checks it and is a done gate. Bootstrap's types come from `@types/bootstrap`; `window.bootstrap` and the back office's `window.jQuery` are declared in `ui/src/js/globals.d.ts`; `selectors.ts` is `as const`. No `any`, no `@ts-ignore`; DOM lookups are narrowed (`querySelector<T>`, `instanceof`), an assertion only for what the typings do not describe (Bootstrap's private `_config`, an event's `clickEvent`). `ui/.ai/bin/story-markup.mjs` strips the types of a kit script a story imports (`typescript.transpileModule`), as Node 20 cannot.
Why: the kit's scripts were the only untyped back-office code; the conversion found no bug but makes every missing element or data attribute explicit. Left aside: JSDoc types on JavaScript (half the checks, a second convention).

## 50. Toasts for results without a reload; a list's switch saves in place — 2026-11-27 (the toast's look replaced by #67)

`<twig:ui:Toast>` (Bootstrap's toast tuned by its Sass variables: white, no border, a large shadow, the page's text size; a line in the status colour on its start edge, the status icon in that colour and saying the type, the message, a close button, the icon and the button on the message's first line; `type` success | info | warning | danger, `autohide`, `delay`; `danger` never hides by itself) is shown by scripts only, in the page's `<twig:ui:ToastStack>` that the back office layout places once (fixed at the bottom end; the screen's width on a phone): `showToast({type, message})` in the kit, the `ps:toast` event from other scripts. The stack holds a toast of each type as a template, so a shown toast is what Twig renders, translated. The message is said through the page's `<twig:ui:Announcer>`: a toast is not a live region of its own. A toast says the result of an action that did not reload the page; after a reload, a flash message (`<twig:ui:Alert>`) says it.
A grid's switch saves in place: its route answers JSON `{status, message}` to the kit's request (`X-Requested-With`), a redirect with a flash otherwise (the Bootstrap 4 theme, no script): every grid toggle route of the back office does (Countries first, then the 23 others). While it saves, the cell shows Bootstrap's small spinner over the switch (`data-ps-state="loading"` on the cell, `data-ps-ref="grid-toggle-cell"`), the switch keeps the focus (`aria-disabled`, its clicks cancelled) and takes no click; a route that still redirects locks every switch of the page until the reload, so no second request posts a flash for the next page. `ToggleColumn` is centred by default, so the spinner sits on the switch.
Why: the redirect reloaded the whole list for one switch, and a click during the reload posted again (several flashes, the state shown wrong). The loader belongs to the grid's cell, not to `<twig:ui:Check>`: a form switch saving in place will get its own when one needs it.

## 51. A grid shows only what the employee may do — 2026-11-27

`<twig:ui:Grid>` asks `RouteAccessChecker` (PrestaShopBundle\Security\Admin) for each action's route: it evaluates the `AdminSecurity` attributes of the route's controller action, as `AdminSecurityListener` does when the route is called, once a route per request. What it refuses is not offered: a row action or a list action left out (the row no longer leads to a page it may not open), a bulk action left out and, with none left, no check column; a switch disabled (the value still shown); a choice (Orders' status) shown as a badge; no handles and no Rearrange. A route without `AdminSecurity`, or rendered with no employee signed in (tests, Storybook), is granted: the action still checks when it is called. A page's own templates use `is_granted()` (Countries' empty state offers Add new country only with `create`). Revised 2026-11-30: a column with nothing usable is left out too, except the checks' and the actions' columns of a grid with a filter row, kept empty so Clear filters and Filter stay at the same place whatever the rights (the handles when the rows may not move), Export to SQL Manager needs the SQL Manager's new request page (the query modal then only shows the query, with Close), and the kit page head leaves out a toolbar button whose URL matches a route the employee may not open (`RouteAccessChecker::isUrlGranted`; a legacy URL is kept). Revised 2026-12-30: a cell's link the employee may not open is its text only.
Why: a read-only employee saw switches, Delete and bulk actions and was refused only after the click. Reading the routes' own rules needs no list of action names or permissions per grid, and follows any change to a controller's rules. Left aside: guessing the permission from the action's id (edit, delete…), not generic.

## 52. Errors are announced at once; what the grid sets on the components it places — 2026-11-30

`<twig:ui:Announcer>` holds two live regions: a polite status (`role="status"`) for results and progress, an alert (`role="alert"`) for errors. `announce(message, {urgent: true})` (`ps:announce` with `urgent`) writes in the alert; a `danger` toast does. A toast closed while it has the focus hands it to the next toast, else back to where it was before the stack, else to the page's content (`<main>`).
The grid's partial may set the components it places in two ways: through a property or option the component offers (`--ps-icon-size`, `--ps-button-label-wrap`), or, when the decision belongs to the grid itself, by a rule on the component's class scoped by a grid element. Three such rules are kept: Clear selection's label hidden when the grid is narrow (a container query on the grid's own width: Button's `hideLabel` would hide it always), a check alone in its cell centred as a block (a check without a visible label is not always centred), the switch transparent while its cell saves (the cell's state). Same for the quick filters' words kept whole (`.btn` in `ps-grid__quick-filters`).
Why: an error said after what the screen reader is reading may come too late; a success interrupting would be noise. A rule in the component is right when another page needs the same thing; a rule kept in the grid is right when only the grid knows when it applies. Each kept rule names the component's class it depends on, so renaming that class means a search, not a surprise.

## 53. Settings forms: a card, rows with the label above, the kit's switch — 2026-11-30 (the card's layout replaced by #54)

A kit page's settings form is `<twig:ui:Form :form route>` (the `<form>`, the kit theme, sent once) around a `<twig:ui:Card layout="outside">`: its title (a heading of the page) and a one-sentence description in grey under it, above the card, on the page, on every screen; Save always in the card's footer, its action bar (never at the end of a setting's line), with as much padding as the body. Its rows by `form_widget(form)`. One form and one Save per card: the PHP of the page does not change. The kit theme (`ui_kit_layout.html.twig`) renders each `form_row` as a `<twig:ui:FormRow>`: the label above the field, then its help (`form-text`) and its errors, both linked by `aria-describedby`; one column on every screen, the field no wider than 40rem (`$ps-form-row-control-max-width`); "Required" said in words. A `SwitchType` is one Bootstrap switch with its label beside it (`<twig:ui:Check type="switch">`), its help under it, lined up with the label's text, after a hidden off value: the same name and values as the old Yes/No radios, so the PHP does not change (an unchecked box sends nothing). An employee who may not save (`is_route_granted(route)`, #51): `form_widget(form, {ps_read_only: true})` puts the rows in a disabled fieldset (labels, the switch's too, at full colour) and the card's footer says "You can view these settings but not change them." instead of Save. A page renders a form this way only when `ui_kit_renders_form(form)` (`Form::renders`) says the theme has a block for every field (`Form::FIELD_TYPES`), no multistore control and no row alert or external link: otherwise it keeps its old card, so nothing a module adds is lost; each type joins the list with its block.
Why: designed with the ui-component-design workflow (three proposals judged: form system, Bootstrap first, accessibility first), then simplified with the product owner: labels above their fields are the same on every screen and in modals, with no label column to size; a switch reads as what it is; a discreet line rather than an alert for the read-only case. The title column inside the card was picked after two rounds of renderings and a look at other admins (Shopify Polaris, WooCommerce, Magento, Shopware): a titled card alone left too much empty space on a wide screen; a title column beside the card (outside it, 1fr or 16rem, or inside it, tinted) left it empty and the block lost under a grid with one setting; the title and its description above the card read as one block and need nothing for small screens; moving the settings elsewhere (a page head button, a banner, a sub-tab, inside the grid's card) was set aside, the settings stay a block of their own under the list; a single Save for the whole page in a sticky bar too, as it needs one Symfony form per page; Save at the end of the setting's line too: buttons belong in the action bar. A description fills the column: each is one more sentence to write and translate. Open: Primer, Atlassian and Carbon keep switches for settings applied at once and a checkbox with a Save button. Left aside until a page needs them: a label column layout, groups of fields inside a form, the multistore controls (F11), the unsaved-changes warning, the card's count, help tip and collapsible variants.

## 54. Edit and settings forms: one card of described sections, the status first — 2026-12-01 ("no sticky buttons" replaced by #68)

A kit edit or settings form is one untitled `<twig:ui:Card layout="sections">` (the page head names the page; under a grid the section's title names the block) whose body holds `<twig:ui:CardSection>`s: each section's title and one sentence in a column tinted with the brand's colours (the side menu's heading mark before the title), its fields beside them on the rest of the width, labels above their fields (#53), a line between sections. Side by side only when the card is at least 60rem wide (the title column plus a readable field and their padding, a container query on the card's body), stacked under that, the fields then as wide as the card; below `sm` less padding (1rem, and 0.75rem at the content area's sides). One form, one action bar in the card's footer, its buttons lined up with the fields: Cancel `secondary` then Save `primary`, both at its end; no sticky buttons, each card keeps its own. An error of the whole form above the card. Side by side, a section's title and description (`__intro`) are sticky in the tinted column, so a long section (the address format) keeps its name in view. The page template places each field with `form_row()` in its section; `card_section_rest.html.twig` ends the card: a section ("Other settings") holding the visible fields left, so a field a module adds stays in the card (hidden ones go with `form_end()`), then "Shops" (multistore), always last: the item is set first, a module's fields included, then where it is available; a test per form fails when a field of its type is in no section. A form of one section keeps `form_widget()` (Country options). Fields of equal widths side by side: `<twig:ui:Layout:Tiles>`, whose steps follow the area it gets. **The status comes first**: the switch that turns the record on or off ("Enabled", the word of the grids; "Displayed" where the grid says it) is the first field of the first section (General), never grouped with settings it does not belong to.
Why: picked by the product owner from mockups (scratchpad edit-ux, 4b) after one card with fields at 40rem left most of a wide screen empty; sections need no PHP (the form type, the data and the Save do not change), only the template's placement. The title above the card (#53) read well under a grid, not at the top of an edit page, where it repeated the page head. The status first: under "Visibility and taxes", Active read as a tax setting; whether the record is offered at all is the first thing to see and change. Left aside: sections in separate cards (several Saves), a sticky Save, numbered sections, sections without a tinted column, a field layout of unequal widths (INVENTORY #11c).

## 55. A grid switch saving shows only its spinner — 2026-12-03

While a grid's switch saves (`grid-toggle.ts`), the cell shows Bootstrap's small spinner alone: the switch under it is not shown (`opacity: 0`), so its focus ring is not drawn for that moment. A faded switch with its ring under the spinner was tried and rejected: the two overlap and look broken. Accepted (review 2026-12-02, RGAA 10.7 / WCAG 2.4.7, minor): the focus stays on the switch, which is named, and "Saving..." is announced; the ring shows again as soon as the save ends, a fraction of a second later.

## 56. Navs and tabs: one `<twig:ui:Nav>` — 2026-12-03

Bootstrap's "Navs and tabs" is one component in the kit, as in Bootstrap's documentation: `<twig:ui:Nav>` renders links (sub-pages, `aria-current="page"`) or tabs (panes of the same page, full ARIA, ids from the nav's `id`), in the styles `tabs`, `pills`, `underline` (default, the back office's look), with `fill` / `justified`, `vertical`, `scroll` (one row scrolling sideways, its focus ring drawn inside the links) and counters (`<twig:ui:Badge>`); its panes are `<twig:ui:NavPane>` placed by the page in Bootstrap's `.tab-content`. `tabs` are folder tabs (the chosen one white and bold, joined to the panel under them). Its story "Components/Navs and tabs" replaces the raw Bootstrap reference. The page head's sub-pages and the address format builder use it.
Left aside: a separate `<twig:ui:Tabs>` (INVENTORY #15 is this component), named content blocks for panes (static names, panes built in a loop).

## 57. The address format builder on the kit: Twig and TypeScript, the result first — 2026-12-03

On kit pages the country's address format is edited with `<twig:ui:AddressFormatBuilder>` (rendered by the field's form theme when `ui_kit` is on) and `ui/src/js/components/address-format-builder.ts`, not the Vue builder, which the old theme keeps unchanged (#13). Every feature of the Vue builder is kept (visual and raw modes, lines and fields moved by drag and drop and by the keyboard, the fields to add by object with a search, required fields, the preview, Reset), the form's hidden field and contract unchanged. Layout after two design reviews: the lines first (mode tabs above them, Add line and Reset under them, the missing-fields alert), the preview beside them (under them when narrow), then the "Add a field" tray (folder tabs, the fields to add then those already in the format, in light oceanblue as the fields in the lines), shown in both modes (in raw mode a field is inserted at the cursor). A dragged field or line leaves its place and a ghost shows where it lands; only the target is highlighted. Built from kit components (Nav, Button, Dropdown, Alert, Link, Layout:Cluster and Stack…); the search stays Bootstrap's input group until `<twig:ui:InputGroup>` exists.
Left aside: keeping Vue on kit pages, Stimulus or Live Components (#13), the tray on the start side or on top (the lines are the result; on a phone they come first).

## 58. Long words with no space are not broken in navs and builder errors — 2026-12-07

A `<twig:ui:Nav>` label or an address format builder error made of one long word (a German compound, a module's label, an unknown field name) is not broken: in a row it can push the page sideways on a phone, in a vertical nav it can run over the pane. Accepted (reviews 2026-12-03 and 2026-12-07, WCAG 1.4.10, major): real labels and errors have spaces, and `scroll` is there for long rows of tabs.
Left aside: `overflow-wrap: anywhere` on `.ps-nav__link` or on `.ps-form-row__message`.

## 59. Navs: the space around them is the page's — 2026-12-07

`<twig:ui:Nav>` keeps Bootstrap's own spacing: the underline gap stays `--bs-nav-underline-gap` (1.5rem, vertical too), and nothing separates a nav from the panes under it: the page places them, as with every component (#38). Accepted (component review 2026-12-07, minor): the Default, Pills and Tabs stories show the pane text right under the tabs.
Left aside: a smaller gap for vertical underline navs, a gap in the stories' chrome.

## 60. Help opens the documentation in a side panel over the page — 2026-12-09

Help (the page head's icon button, or its item in "More actions" on a phone) opens `<twig:ui:HelpPanel>`: Bootstrap's offcanvas on the end side with its backdrop, 28rem wide (the whole screen below sm), the documentation (help.prestashop-project.org, as `Core/Help/Documentation` builds it) in a frame loaded the first time it opens. The page keeps its width (no pushed layout, no container query set off) and is dimmed under the backdrop, a moment apart: read, then close; the focus stays in the panel while it is open (Bootstrap) and goes back to Help when it closes; a click on the backdrop closes it. Escape closes it, except with the focus inside the documentation: a frame from another site keeps its keystrokes, the page cannot hear them; Shift+Tab goes back to the close button (accepted, component review 2026-12-09: RGAA 7.3 met, the kit's "Escape closes overlays" not there). "Open in a new tab" in its header stays for a slow help site or a page easier to read whole.

Why: a new tab took the employee away from the page they needed help with; the old theme already showed the help beside the page. A pushed panel would have narrowed the page and reflowed it at every opening. Without a backdrop the page stayed usable, but the panel then sat over a live page with no clear way out by the mouse and no focus kept in it; the backdrop says it is a moment apart, closed by a click beside it. Bootstrap's body scrolling with the backdrop was tried: a kit page scrolls its content area (`.ps-layout__content`), not the document, so the wheel stops on the backdrop and the option did nothing; letting the wheel through the backdrop would have made a click beside the panel act on the page instead of closing it.

## 61. The shop context: a band above the page head, its line in the side menu — 2026-12-14 ("Not sticky" replaced by #68)

With multistore on, `<twig:ui:MultistoreHeader>` names the context ("UI seed shop 1" after the shop's icon, whose accessible name says "Shop"; "All shops") in a band of its own joined above `<twig:ui:PageHead>` (`ps-layout__head`), with a sentence on its scope. Its colour is a stripe on top and the context's icon (storefront, stacks), never behind text: the icon takes it with its OKLCH lightness capped (`oklch(from … min(l, .6) c h)`), so a light colour keeps its hue and 3:1 on the white band, and none leaves it grey. Change (secondary) opens the switcher, Bootstrap's offcanvas on the end side as Help (#60): a filter (every word, accents ignored), then All shops and each group with its shops, sorted by name, the current one not a link, with the headings' mark and a Current badge. A page whose changes apply to all shops gets a sentence saying so and keeps Change (for the next pages); an employee with nothing else to switch to gets a sentence saying why and no switcher. The band's only action is Change: View my shop is in the side menu's footer, which shows the context's line in its place, or in a shop context one link with the shop's icon and name that opens it.

Why: the old bar wrote white text on the shop's colour (unreadable on a light one), hid its switcher behind an unlabelled arrow, and said "store" where the kit says "shop". Not sticky: it would compete with the grid's bulk bar and the card sections' sticky intros; the side menu's line keeps the context on screen at a long form's Save from `lg`, and below `lg` the band is at the top. Design and the three proposals it came from: the `ui-component-design` run of 2026-12-14 (accessibility first, 23.5/30).

Left aside: fast keys in the switcher (Enter on the first match), a warning before switching with unsaved changes, `<twig:ui:MultistoreField>` (the per-field checkbox), the PHP defects of the old header (the colour link's missing return, the search ignoring permissions).

## 62. The page body: one element, no `#main-div` nor `.content-div` — 2026-12-14

On a kit page, `main.ps-layout__content` holds `.ps-layout__head` then `.ps-layout__body`, which carries the room around the page, its centred width (or `--fluid`, `--bare`) and the gap between its blocks. The page's content sits straight in it. The old theme's `div#main-div > div.content-div` are not rendered on the kit, even as empty hooks.

Why: three nested wrappers (container, `#main-div`, page) did the work of one, and their names did not say which did what. The rework is the moment to make the shell clean rather than keep markup only for code that reaches into it.

Known to break, for a module that targets these wrappers on a kit page (`PS_UI_KIT=1`): ps_accounts inserts its notifications in `#main-div .content-div` (`views/js/notifications.js`, falls back to `#main #content`: nothing is shown); ps_themecusto renders its own `.content-div` and gets none of the old theme's styles for it. Point modules to `#main-content` (the `main` element) or to the `displayDashboardTop` / `displayAdminAfterHeader` hooks.

Left aside: a compatibility shim; a module-facing note in the developer documentation when the kit ships.

## 63. Multistore in kit forms: the setting's own box, the shops with their own value, the shop tree, what the band says — 2026-12-14 (the band's sentences shortened by #68)

A page on the kit stays on it with multistore. The kit form theme renders a setting and its `multistore_<field>` box (MultistoreCheckboxEnabler) as one row: `<twig:ui:MultistoreField>`, a box with a visible label that says its effect ("Use a different value for this shop"), the field in a native `<fieldset disabled>` it unlocks, and a hint as the box's second line saying where the value comes from (inherited, own, going back to the shared value on save), announced once on change; the field and its help come after, apart. Unticked, the browser posts nothing of the field, so `AbstractMultistoreConfiguration` deletes the override as before. In a group or All shops context, `<twig:ui:MultistoreShops>` says under the field what saving does not change: "Saving does not change this setting for:" and the shops with their own value as links to their context (past 3, their count and a `<twig:ui:Dropdown>`, each shop's icon in its colour as in the band, #61), rendered by the kit branch of `Component/MultiShop/dropdown.html.twig`. A ShopChoiceTreeType is `<twig:ui:ShopTree>` (a label with its icon, then per group its box as its heading with how many shops are ticked, the mixed state when only part are, and a fold, open on load when part of the group is ticked; always foldable, whatever the number of shops) in a "Shops" section of the card (`card_section_rest`). A page of what every shop shares (a state) says it in the band, not in a note under it: `{% set multistoreShared = true %}` at the top of its template, the band shows its lock "Changes on this page apply to all shops." and keeps Change (a note there contradicted the band's "Changes apply to this shop only."). A page of what every shop shares but for a few settings marked for this shop (a country or a zone: its Shops section, the options card) sets `{% set multistoreSharedExceptMarked = true %}`: in a shop or group context the scope sentence says "Changes on this page apply to all shops, except the settings marked for this shop." (a country's status, name or zone is one row for every shop; "this shop only" was wrong there). A row around a switch is `<twig:ui:FormRow switch>`, so its help starts under the switch's label, also inside `<twig:ui:MultistoreField>`. Unticking a setting's box puts its field back to the value the page opened with, so the disabled field never shows a value that will not apply.

Why: the old box had no name and no label, a disabled field did not say why, the shops dropdown needed its own script (typeahead) and listed every shop, the tree was a Material tree, and the same notice had two severities and showed on create only. Designed with the ui-component-design workflow (bootstrap-first proposal, 22.5 of 30, grafts from the accessibility-first one).

Accepted: `.ps-shop-tree__toggle .ps-icon` turns the chevron from the tree's partial (an icon of `<twig:ui:IconButton>`), as the grid's sort icons do; an icon class prop on IconButton would remove both, later.

Left aside: a notice for a page that works on one shop at a time (no kit page needs it yet; build it with its first page). `modify_all_shops_*` (Product), `*_is_restricted_to_shop` and its "Check / Uncheck all" (Design > Theme), ShopSelectorType: their forms keep the old markup (`Form::renders` rejects them). Shop colour, Current and inactive in the tree, filters for large networks, a summary bar or bulk override. The other form types' "Store association" labels (Zone's is now "Shop association").

## 64. A grid's actions have icons and its rows open the edit page, set in its definition — 2026-12-17

A page moved to the kit gives an icon to each of its grid's bulk actions and row actions, with `setIcon()` in its grid definition factory. The same action takes the same icon on every page: Enable selection `check_circle`, Disable selection `cancel`, Delete selection and Delete `delete`, Edit `edit`, View `visibility`; another action takes the closest Material Symbols name. The kit never makes one up (CHANGELOG-UI.md, Grid): an action left without an icon shows its label alone, next to others that have one.

Its Edit row action also sets `'clickable_row' => true`, so a click on the row opens the edit page, as on Locations and Taxes.

Why: Locations had them, Taxes went out without icons and Tax rules without a clickable row, and no check caught either. Setting them in the definition keeps the template generic and gives the old theme the same icons.

## 65. A shop association says Required only when the object needs a shop — 2026-12-17

A form's `ShopChoiceTreeType` field is `required` (`<twig:ui:ShopTree>` then shows "Required" after its label) when, and only when, the object cannot be saved without a shop: the field has a `NotBlank` constraint (a zone, a tax rules group). An object that may belong to no shop (a country) sets `'required' => false` and has no such constraint. The mark is a label only: no checkbox of the tree gets the HTML `required` attribute, so no shop has to be ticked to submit, and the constraint says what is missing.

Why: a zone had the constraint with `'required' => false`, so its form did not say the field was required and only the save error told it.

## 66. A button's icon depends on where the button sits — 2026-12-18

A button that starts something carries its icon: the page head's actions, a grid's toolbar, an empty state's actions, Clear filters, Clear search. A button that ends a task shows its label alone: a card's action bar, a modal's footer, a confirmation. One icon per action on every page: `add` to create, `filter_alt_off` to clear filters, `open_in_new` after a link to the documentation. An empty state's buttons are small, the primary last, as Cancel then Save. `ButtonIconZonesTest` checks the footers and the empty states; the page head, the toolbars and one icon per action are checked in review.

Why: the same button had an icon on one page and none on another, and Clear filters had two icons. In a footer, where two or three buttons are read as words, an icon adds nothing.

## 67. A status looks the same everywhere, and a saved row turns green — 2026-12-21

A status (success, info, warning, danger; never primary or secondary) is its pale background, a border and a 4px line down its start edge, in an alert and in a toast (`$ps-status-types`, `$ps-status-line-width`). This replaces the white toast without a border of #50; the rest of #50 stays. The "Unsaved changes" line (#69) has the same width and the warning's colour. Section title marks keep their own width.

Colours are CSS variables: `:root` gets every palette of `$palette-scales`, and `$ps-alert-colors` points to them. Warning is the kit's own, `#ffa000` (`--psk-warning`), its icon included.

A grid row whose switch has just been saved turns the success alert's pale green for about 1.5 seconds, then fades. Nothing on an error: the switch flips back and the danger toast stays until closed.

What says a result (#50, unchanged): after a reload, a flash message at the top of the page, success included; a toast only for what updates in place.

Why: a white card in a corner went unseen, and the employee looks at the row they clicked, not at the corner.

Accepted by the product owner: the warning icon and line are at 2:1 on their background, under the 3:1 asked of UI parts. The label or the text always says the type.

Left aside: success toasts after a save that reloads the page. Built, then removed: a toast is not seen enough for the result of a save.

## 68. What stays in view while the page scrolls: the shop context and the action bar — 2026-12-21

- **A card's action bar** (its footer) sticks to the bottom of the view while its card goes on below. With several cards, each bar sticks only while its own card is in view: one Save per card, never two bars at once. This replaces "no sticky buttons" in #54.
- **The multistore band** sticks to the top on every page, whole, the same as in place. This replaces "Not sticky" in #61. Its sentences are shorter, so it keeps one line from 768px: "Changes apply to all shops." (with the lock too, on a page that edits what every shop shares, only where a shop or a group is chosen: revised 2026-12-30), "Changes apply to all shops in this group.", "Changes apply to all shops, except settings marked for this shop." (or "this group"). They replace the ones quoted in #63.
- **Its scope is never in a tooltip**: it says what a save changes, it must be read without hovering, on a phone too.

How it is built: `sticky-state.ts` sets `data-ps-state="stuck"`. A stuck surface casts a short shadow on the side content passes under (`$ps-sticky-box-shadow-up`, `$ps-sticky-box-shadow-down`), while a scroll edge fades (`ps-scroll-fade`): the shadow says "content passes under me", the fade says "there is more". The band publishes its height as `--ps-sticky-top`; anything else that sticks to the top uses `inset-block-start: var(--ps-sticky-top, 0)`. One top bar at a time: a second one would need the heights added up. An action bar in view publishes its own as `--ps-sticky-bottom`, so toasts show above it. What the keyboard or a link reaches stays clear of all of them, by a `scroll-margin` on what can be reached. Not a `scroll-padding` on the content: the focus on a button inside a stuck bar would then scroll the page. A grid's bulk bar has its own tint and border, and no shadow.

Why: on a long form, Save was out of view, and so was the band that says which shops it changes, exactly when it matters.

Known limit, accepted by the product owner on 2026-12-22: at 400% zoom on a laptop, with multistore on, the band and the action bar take most of the height and little room is left for the fields (RGAA 10.11, WCAG 1.4.10).

Left aside: a compact band once stuck (it hid the scope); a sticky grid header (#73); bars that no longer stick on a short screen.

## 69. Unsaved changes are shown, and leaving asks first — 2026-12-21

Every `<twig:ui:Form>` with a Save follows its changes (`trackChanges`, on by default). While something is not saved, its card's action bar gets an orange line and "Unsaved changes" (on a phone the line alone, the words for screen readers). Put the values back as they were and it goes away.

Leaving then asks: a link of the page through `<twig:ui:ConfirmDialog>` ("Leave this page?"), a reload, Back or closing the tab through the browser's own dialog, whose text cannot be changed. Each form is its own: saving one while another has changes still asks. A form the server refused opens with "Unsaved changes": what it shows is not saved.

Whoever chooses to stay gets the page back as it was, the button they clicked included (`ps:leave-cancelled`). Known limit: after choosing to leave, that button can be clicked again while a slow server prepares the next page.

To handle with the first file field (`INVENTORY.md` 41, `<twig:ui:FileUpload>`): a file dropped on it as the first act on the page is not seen as a change.

`:trackChanges="false"` only for a form with nothing to lose.

Why: a click in the menu lost a long form without a word.

Left aside: a list of the changed fields, saving drafts.

## 70. An edit page is titled with the item's name and its status — 2026-12-21

The title of an edit page is the item's name alone ("France", not "Edit: France"), followed by an Enabled or Disabled badge. The template sets `layoutHeading` (the name), the controller gives `layoutStatus`. The document title (`layoutTitle`) keeps the action, "Edit: France", so browser tabs stay clear. The sub-pages of the list stay. An add page sets neither, only its title.

The status is the saved one: it does not follow the switch before the save, and a refused save does not change it.

Why: the page already looks like an edit page, the word was noise before the only thing that changes; the status was only visible by reading the first field.

## 71. A list that another block follows has a link to it — 2026-12-22

A page wraps in `<twig:ui:JumpLink>` each list that something follows (its settings, another list). The link carries the title of that block ("Tax options"), floats at the bottom of the view while the block is below, then rests between the two. With several lists in a row, only the link of the list in view floats.

Lists only: their length depends on the shop's data, so what follows can be far below without a sign. Cards of settings follow one another and are seen.

Anything a link or the focus reaches in the page lands under the stuck bars (#68). The scroll is smooth unless reduced motion is asked.

Why: on Taxes and Countries, the settings under the list went unnoticed.

Left aside: an index of the page's blocks, in a column or a line. Tried in a proof of concept: too much room for what it gives.

## 72. Page examples in Storybook are the reference for a page — 2026-12-22

Storybook's **Pages** section holds five whole pages: List (Zones), List and settings (Countries), Form (States), Settings (Preferences) and Login. A page moved to the kit starts from the closest one. "Show code" gives its template, its docs tell the controller, the multistore band and what happens after Save. Tests render them with the real components (`StoryMarkupTest`, and `LoginStoryTest` with the real sign-in page), so they cannot drift from the kit. They replace the hand-written HTML mockups.

Why: once the kit is finished, whoever adds a page needs a whole page to copy, not only its parts.

Left aside: base Twig templates per kind of page. They would hide the structure and add a layer to override, for a few lines saved. Orders gets its example when its page moves to the kit.

## 73. Considered for every page, and dropped — 2026-12-22

Do not propose these again without a page that needs them.

| Idea | Why not |
|---|---|
| Checking a field when leaving it | The kit only knows the limits written in the HTML, which our forms almost never set. Reading the server's constraints worked but was too complex, for a check that can never be sure. #30 stays: required and email on submit, the server decides |
| A sticky grid header | The grid scrolls sideways in its own box, which stops a header from sticking to the page: the riskiest change for a small gain |
| Save and add another | Few pages are filled in series. The two that are, attribute values and feature values, already have the button |
| Keyboard shortcuts | Escape already closes dialogs and panels. Single keys must be possible to turn off or remap (WCAG 2.1.4), so they need a settings screen, and ⌘S takes over the browser's |
| Finding the welcome block again once closed | No page with one is on the kit yet, and the Help panel already shows the same documentation |

A new behaviour for every page goes first through the `ui-product-manager` agent, at the plan checkpoint of `ui-rework`: who needs it, how often, what already covers it. When the value is unclear, the answer is no.

## 74. A value to read in a form is a field in the look of a disabled one — 2026-12-23

A read-only field (`readonly`, a `TextPreviewType`) keeps the border and the height of the others and takes the fill of a disabled one. It is not marked "Required", and its help says why it cannot change. It is `readonly`, never `disabled`, so it can be selected and is still sent.

Why: Bootstrap's plain text (`form-control-plaintext`) looked like a lost field among bordered ones, and its `readonly` field looked editable.

## 75. The translation editor on the kit: Twig and TypeScript — 2026-12-28

On kit pages, International > Translations > Modify is `<twig:ui:TranslationEditor>` and `translation-editor.ts`, not the Vue app, which the old theme keeps unchanged. Same reasons as the address format builder (#57). The translations API is unchanged.

A form filled and saved by a script (`trackOwnForm` in `form-changes.ts`) follows its changes like the others, and asks with its own dialog, where Save is possible.

The missing translations come first in the API, so a page saved in full is filled again by the next ones: Next then loads the same page number. Original and translation stay one above the other, and pages stay at 20: side by side, long texts would wrap badly, and a longer page means more unsaved work.

## 76. No Change on a page that forces All shops — 2026-12-28

Replaces the part of #61 that kept it. On these pages (`controllers_all_shop_context`) the band has the `all_shops` lock, no switcher, and names the shop or group chosen before, which PrestaShop keeps for the other pages. A page that edits shared data in the shop's own context (`multistoreShared`) keeps Change.

Why: choosing a shop there changed nothing on screen, so the button looked broken. The old note ("your context has just switched") said that the shop was lost, which is wrong.

## 77. A long list of flash messages is folded — 2026-12-29

Past five messages of a type, `<twig:ui:FlashMessages>` shows the first three and a "Show 75 more" button (Bootstrap's collapse). The button stays at the end of the list, "Show less" once open; folding from there brings the alert back in view (`flash-messages.ts`). A controller that adds a summary adds it first.

Why: a copy of a language whose files were missing filled the screen with 78 lines, and any bulk action can do the same. In the flash messages, not in `<twig:ui:Alert>`: no other alert has a list that long.
