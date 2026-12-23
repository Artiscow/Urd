# ADR-0039: The UI kit

Date: 4 December 2026
Status: Accepted. Decided in BACKLOG 0.7.43.5, reopened 4 December 2026, while the look of the admin's fields and buttons (R10b on the canvas «Admin Redesign», page «Reading and use») was chosen.

## Context

The admin draws its pieces in many places. A field's look stands in four rules of `app.css` and again in `Dropdown.svelte`, `StepField.svelte`, `DatePicker.svelte` and `ColorPicker.svelte`; a button's look comes from classes such as `.ghost` that any file can put on any element; and the canvas's bars draw their own buttons and menus in the engine's plain JavaScript (`preview-edit.js`, `preview.css`). The row kit ([ADR-0016](0016-panel-language.md) decision 1) is shared and the bin is one component, yet a change to one kind of piece still has to be made in every place that draws it, and an agent building a panel reads the rules and builds the piece again.

The line under fields, rejected on 4 December 2026, was built in eight places at once and seen whole only after it was built. Nowhere could a piece be looked at by itself, in every theme and state, before a panel used it.

## Decisions

1. **Every piece of the admin used in more than one place is in the UI kit.** The UI kit is the admin's library of reusable pieces, the canvas's editing bars and menus included, in one folder, `editor/src/lib/kit/`, at three levels:
   - **controls**, the smallest things operated, each holding one value or doing one action: the button in its kinds (plain, on the accent, on the removal's red, quiet), the icon button, the text field, the search field, the number, the dropdown, the tabs, the segmented choice, the switch, the slider, the link, a menu's row, a fold's row and the card;
   - **rows**, a label beside a control: the row kit of ADR-0016, moved in;
   - **composite pieces**, built from those: the menus, the pickers (date, colour, font, icon and design), the search's list, the frames of panels and windows, the tooltip, the «?» help card, the empty state and the error line.

   A surface (a panel, or a window's content) is assembled from the kit and is not stored in it, and neither is a piece used in one place only.
2. **Each piece is built once and picked.** Each piece is one component, its look in that piece alone. A surface takes its pieces from the kit and never builds one again; a piece the kit lacks, or a new variant of one (a slider with two handles), is added to the kit first. The canvas's pieces are drawn by the engine in plain JavaScript and stay in the engine, one module each.
3. **A page shows the whole kit.** A page in `editor/kit/`, outside `template/` and opened on the local machine with one command, shows every piece of the kit by level and name, drawn by the real components, the canvas's by the engine's own code and stylesheet. It can show any of the admin's colour themes, dark and light, at both densities. Each piece stands at rest and in every state it can hold without the pointer (chosen, disabled, empty, with a value, with an error), and live, so hover, press and keyboard focus can be tried by hand.
4. **A piece is approved on the page.** A new piece, or a change to one, is shown on the page before any surface uses it, and is approved there.
5. **The page is not part of the admin.** It is never built into `template/admin/assets/` and never ships with a site.
6. **What visitors see has a library of its own.** The pieces the engine draws for a site's visitors (the blocks in their designs, the sections, the navigation and footer designs and the rest) are not in the UI kit. They get a library and a page of their own, kept apart from the UI kit so it is always clear which one a piece comes from (BACKLOG, the v0.8 stage SL «The site's library»).

## Consequences

- A test finds a piece of the kit that is missing from the page, and a piece's look written outside it; the files still building a piece of their own stand on a list that only shrinks, and 0.7.43.7 empties it as each panel moves to the new design.
- The tokens stay the source of every colour, size, corner, shadow and motion ([ADR-0038](0038-the-admins-visual-language.md) decision 1); the kit is where they are put together into pieces.
- The row kit of [ADR-0016](0016-panel-language.md) decision 1 becomes the kit's rows, and the shared pickers move into the kit with it.
- The canvas's pieces cannot use Svelte components. They share the tokens, stand on the page beside the admin's for comparison, and stay held by the tests that already find a removal or a colour drawn another way.
- `editor/ADMIN-RULES.md` gains a rule that a piece is taken from the UI kit, shown as a draft first; the rules on removals, tooltips and «Raised to press, sunk to type» then name the kit's pieces.
