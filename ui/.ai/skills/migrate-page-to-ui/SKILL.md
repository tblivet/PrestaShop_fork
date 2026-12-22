---
name: migrate-page-to-ui
description: >
  Moves one Symfony back-office page from Bootstrap 4 + prestakit onto the /ui kit behind the
  PS_UI_KIT toggle: Ui/ template, page example to start from, _ui webpack entry, BS4→BS5 markup, BEM and
  data-ps hooks, UI test impact. Trigger: "migrate {page} to the ui kit", "port {page} to /ui".
argument-hint: "[page route or template]"
needs: [create-ui-component]
produces: "Ui/ page template + _ui entry, with the old page untouched"
---

# Migrate a back-office page to the /ui kit

Read `.ai/Component/UiKit/CONTEXT.md` (toggle, `Ui/` templates, webpack groups, page examples) and `ui/.ai/CONVENTIONS.md` (classes, hooks, state, shared markup, accessibility). The reference is the closest page of Storybook's **Pages** section (`ui/src/stories/pages/`; the table is in `CONVENTIONS.md`, "Build a page").

## 1. Audit the current page

List, with file paths: the templates and blocks it renders, the shared helpers and form themes it includes, its webpack entry and the components it initialises, every jQuery / Bootstrap 4 plugin call, and the selectors the UI tests use on it (search `tests/UI/campaigns` and `PrestaShop/ui-testing-library` for its classes and ids), and the hooks it renders. For a grid, list its bulk and row actions without an icon, and an Edit action without `clickable_row`: both are set in the definition (`ui/.ai/DECISIONS.md` #64). A shop association field (`ShopChoiceTreeType`) is `required` exactly when it has a `NotBlank` constraint (#65). UI tests are adapted at the end of the project: the selectors do not block a rename, they go in `ui/.ai/CHANGELOG-UI.md`. Check `ui/.ai/INVENTORY.md` for the kit components the page should use, and list the form field types it renders: each one needs its block in `ui_kit_layout.html.twig` ("Form theme" table). A missing one is built first, block and component together. Name the page example it starts from, and what the page has that the example does not. This audit is the plan of `ui-rework` checkpoint 1.

## 2. Start from the example

- **The page fits an example**: no mockup. Copy the example's template ("Show code") and follow its docs for the controller. Checkpoint 2 of `ui-rework` is the example, with the differences found in the audit.
- **A part is missing from the kit**: `create-ui-component` first, its story is the reference.
- **The page fits no example** (a dashboard, a wizard): a mockup story in `ui/src/playground/pages/{page}/{page}.stories.js`, built from the component builders of `ui/src/stories/`, never from hand-written HTML. Show it and wait for approval.

## 3. Template

`src/PrestaShopBundle/Resources/views/Admin/{Section}/Ui/{page}.html.twig`, selected with `{% extends ui_kit ? … %}`; the `Ui/` template has its own block names so the old ones stay unused. Mirror the example or the mockup; only content comes from PHP. A page that keeps one template for both themes, as Zones and Countries do, puts the kit's markup in `{% if ui_kit %}` and its form in `Blocks/Ui/`. Set what `CONVENTIONS.md` "Build a page" lists: title and status, multistore sentence, jump link. A page outside the back office's frame, or with styles of its own, has a root that carries `ps-page ps-page--{page} ps-{page}`, and its styles go on `ps-{page}` in `ui/src/scss/pages/_{page}.scss` (one block, sub-block partials or a `$selectors` map depending on its size, see `CONVENTIONS.md`). Render a form with `<twig:ui:Form :form="…">` (the kit form theme, changes followed, sent once), inside `{% if ui_kit and ui_kit_renders_form(form) %}…{% else %}` the old markup `{% endif %}`: a form the kit cannot render whole keeps its old one. Only the sign-in pages use the form theme directly, ended with `form_end()`. An edit or settings form is one `<twig:ui:Card layout="sections">` of `<twig:ui:CardSection>`s (`DECISIONS.md` #54): the status switch first in General, each field placed with `form_row()`, then `card_section_rest.html.twig` (a last "Other settings" section for the visible fields left) inside the card, and a unit test that fails when a field of the form type is in no section (`KitFormSectionsTest`); a form of one section keeps `form_widget(form)`.

Bootstrap 4 → 5 changes to apply on the way:

| BS4 | BS5 |
|-----|-----|
| `data-toggle`, `data-target`, `data-dismiss` | `data-bs-toggle`, `data-bs-target`, `data-bs-dismiss` |
| `ml-*` / `mr-*`, `pl-*` / `pr-*`, `float-left` / `float-right`, `text-left` / `text-right` | `ms-*` / `me-*`, `ps-*` / `pe-*`, `float-start` / `float-end`, `text-start` / `text-end` |
| `sr-only` | `visually-hidden` |
| `form-group`, `form-row` | `mb-3`, `row g-2` |
| `custom-select`, `custom-control custom-checkbox`, `custom-switch` | `form-select`, `form-check`, `form-check form-switch` |
| `badge-{color}` | `text-bg-{color}` |
| `close` + `&times;` | `btn-close` with a translated `aria-label` |
| `input-group-append` / `-prepend` | children directly in `input-group` |
| Material Icons `<i class="material-icons">name</i>` | `<twig:ui:Icon name="name"/>`, an inline SVG (no icon font, `DECISIONS.md` #35) |

## 4. Page JS

Add `{page}_ui` in `admin-dev/themes/new-theme/.webpack/common.js` under the "only loaded while PS_UI_KIT is on" group, and note the replacement on the old entry. Replace jQuery plugin calls with `bootstrap.*` classes, and bind to `data-ps-*` hooks through a `*-map.ts`. A shared script that gets in the way is forked for the kit rather than made to serve both themes. Add the page's scripts to `uiKitFiles` in `admin-dev/themes/new-theme/.eslintrc.js` so the selector lint applies. A page with multistore settings drops `initComponents(['MultistoreConfigField'])` from its `_ui` entry: the kit theme's `<twig:ui:MultistoreField>` and its `multistore-field.ts` do it (DECISIONS.md #63).

## 5. Verify and record

Apply the done gates and the record step of the `ui-rework` skill (builds, lints, tests, Storybook parity, `ui-screen-review` with seed scenarios, `CHANGELOG-UI.md`, strings to translate, `PROGRESS.md`, tracker). The old page with `PS_UI_KIT=0` may break on the feature branch; note it in `CHANGELOG-UI.md` when it does.
