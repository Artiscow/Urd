# Backlog

This is the running task list for Urd's development: concrete tasks, bug fixes and suggestions. [ROADMAP.md](ROADMAP.md) owns the phases and the goals; this list owns the concrete tasks. Move things between the sections as needed, and strike an item with `[x]` when it is done (finished items are cleared out at a release). New milestone items get a «Done when:» line with observable conditions.

Fully finished milestones (e.g. v0.a.xyz) are cleared out at the releases; see [CHANGELOG.md](CHANGELOG.md) for what was delivered. Incoming suggestions and findings are sorted straight into the milestone or the phase where they are best taken; documented limitations without a plan stand in a section of their own at the bottom.

An entry inherits the number of the backlog item the work belongs under, plus one digit for order (0.6.6.5 → 0.6.6.5.1, 0.6.6.5.2 …). The digit is added only when the milestone gets more than one commit: if the whole milestone lands in one commit, the number is the milestone's own (0.7.1), and later commits under the same milestone continue at 0.7.1.2. The phase's standing item is four-part (0.7.0.x).

How an item is written:

- A milestone or a stage opens with a short paragraph: what it is for, and the approach where one is decided. Its steps stand under it.
- A step is about one commit of work, in fixed lines: its name and what it brings; «Exists today:», what the code already holds that the step builds on, with its files; «Needs:», what must come first; and «Done when:», what can be observed. A step that builds something drawn on a design canvas also has a «Drawing:» line with the canvas, the page and the boards by name, or that it is to be drawn.
- A step is written for a reader who has never seen it: whole sentences in plain words, the thing named before what happens to it, and a word the reader may not know explained where it first stands. Each condition under «Done when» says what a person does and what they then see. A step's length follows from that; it is never shortened to fit a length, and never padded.
- A step whose «Done when» grows past a handful of conditions is split in two. Sources are named as references, not retold, and an item says nothing of where it stood before ([backlog/MOVES.md](backlog/MOVES.md) holds that).
- A delivered step is one line with its commit number; its full text stands in the phase's delivered file.

Moves between phases, old place to new: [backlog/MOVES.md](backlog/MOVES.md)

## For v0.7 «Polish + shop». Remember: read comparison/ before starting

Delivered milestones and parts of this phase: [backlog/delivered-0.7.md](backlog/delivered-0.7.md)

The order of work in what remains of the phase, as the roadmap lists the milestones:

1. **0.7.43 The admin designed again**, in the order its own list gives. Until its stages are built, no other milestone's features are started; bugs are fixed as they come (decided 28 November 2026).
2. **0.7.45 Admin features built with their panels** is not a round of its own: each of its steps is built with the part of 0.7.43 that its «Needs:» line names.
3. **0.7.42 The layers panel**, before 0.7.40, since the keyboard work of 0.7.40 builds on the layers panel's list.
4. **0.7.46 The accessibility audit in the editor**.
5. **0.7.40 The accessibility round, the admin**.

- **0.7.0 Løpende** (Norwegian for «ongoing»; the standing item of the phase, as 0.6.0 was in the phase before): the place for workflow, code reviews and maintenance that belong under no milestone; their CHANGELOG entries are numbered 0.7.0.x. The item has no «Done when» line, since it never closes.
  - [ ] The watch list of web platform features Urd may use but that are not ready yet, each with its gate, the condition that must hold before it is built: [backlog/watch-list.md](backlog/watch-list.md)

- [ ] **0.7.43 The admin designed again** ([comparison/SURVEYS.md](comparison/SURVEYS.md#designing-the-admin-how-editors-stay-calm-with-many-settings-28-november-2026) «Designing the admin»; [comparison/ELEMENTS.md](comparison/ELEMENTS.md#open) E47 to E63): the whole admin is redesigned before more features are added: its shell and panels, the element settings, the editing bars on the canvas (the live page in the editor), the pickers and its look, for the person who builds and keeps a site. Each part is drawn on a design canvas until one design is agreed, and is then built from the UI kit, the library of the admin's shared pieces that stage 0.7.43.5 builds.
  Done when: every stage below is delivered.
  Decisions and what was not taken, with the brief each part was drawn from: [backlog/0.7.43-admin-redesign.md](backlog/0.7.43-admin-redesign.md) · Delivered parts: [backlog/delivered-0.7.md](backlog/delivered-0.7.md#0743-the-admin-designed-again)
  How it is worked:
  1. The order (decided 4 December 2026): first the design of every part is agreed on the design canvas, each panel, window, menu and bar checked against the drawing chosen for it; then the UI kit (in 0.7.43.5) is built; then the stages are built in the order they stand below, every step from the kit.
  2. A part is drawn in rounds of alternatives until one is chosen, at desktop and phone width, and a later part may reopen an earlier one. Every round starts with the field check. The field is the other website builders, mapped against Urd in docs/comparison/. The check reads again the rows of those maps that the stage names, together with the research of 28 November 2026 kept outside the repo, and sets every setting and pattern the field has for the part against what is planned.
  3. What a later milestone brings to a part (later in v0.7, in v0.8, v0.9 or v1.1) is drawn with the part, in its place, marked on the canvas with its milestone, and stays hidden in the admin until that milestone builds it. What is planned for after v1.0 is drawn only as its place, without its insides (decided 29 November 2026).
  4. A step's «Done when» names what can be observed in its agreed drawing.

  The design canvases where the admin is drawn (private; a session that has been given access finds each by its name):
  - «Urd admin, the agreed design»: only the agreed designs, a page for each area of the admin. Its page «Read first» lists every part as agreed, as owing a redraw (drawn, but to be drawn again after a later decision), or as to be drawn. A step's «Drawing:» line names a page here and its boards, a board being one drawing on the page, named by its title or its code.
  - «Admin Redesign»: the working canvas, where the rounds of alternatives are drawn and the earlier rounds stand.
  - «Admin Redesign, not taken»: the designs not taken.

  - [ ] Every part agreed on the canvas (decided 4 December 2026): every part of the admin, each panel, window, menu and bar, has its design agreed on the canvas «Urd admin, the agreed design» and checked against the drawing chosen for it, before more is built.
    Needs: nothing first.
    Drawing: page «Read first», the overview of every part and the rounds in their order.
    Done when: a reader who opens the canvas «Urd admin, the agreed design» finds that its main overview, on the page «Read first», lists no part as to be drawn or as owing a redraw.

  - [ ] 0.7.43.5 **The visual language** ([comparison/ELEMENTS.md](comparison/ELEMENTS.md#open) E56, E57, E59; [comparison/CODE.md](comparison/CODE.md#open) T117; [ADR-0030](adr/0030-admin-designs.md) decision 5, [ADR-0038](adr/0038-the-admins-visual-language.md), [ADR-0039](adr/0039-the-ui-kit.md)): the admin's look and the pieces it is built from. The type sizes, the density (the height of the rows, Comfortable or Compact), the colour themes in dark and light, the words beside icons, the tooltip the admin draws itself in place of the browser's, motion and the icons all stand on shared tokens: named values for the colours, sizes, corners, shadows and motion that every part of the admin reads. The UI kit is the library every later stage takes its pieces from. The bar that E59's keyboard focus and target sizes must meet to conform to the accessibility standards is the milestone 0.7.40.
    Done when: the steps below are delivered.
    Decisions and what was not taken: [backlog/0.7.43-admin-redesign.md](backlog/0.7.43-admin-redesign.md#07435-the-visual-language) · Delivered parts: [backlog/delivered-0.7.md](backlog/delivered-0.7.md#07435-the-visual-language)
    - [x] Drawn. DELIVERED 0.7.43.5.1
    - [x] Built, first of the «Built» steps, as the foundations of the others. DELIVERED 0.7.43.5.2 to 0.7.43.5.8
    - [x] Own admin colour themes. DELIVERED 0.7.43.5.4
    - [x] The controls' look. DELIVERED 0.7.43.5.9
    - [x] Tooltips redrawn. DELIVERED 0.7.43.5.9
    - [x] One set of icons. DELIVERED 0.7.43.5.9
    - [ ] Keyboard focus shown without the two-band ring: each kind of control in the admin gets a way of its own to show that it has keyboard focus, in place of today's focus ring of two bands, a dark one and a light one, drawn around the focused control (ADR-0038 decision 4).
      Exists today: the ring of two bands on every focused control, drawn by one shared rule (`:focus-visible` in `editor/src/app.css`, its colours `FOCUS` in `editor/src/lib/admin-themes.js`) and held by `tests/admin-focus.test.mjs`.
      Needs: the drawing.
      Drawing: to be drawn; page «The look» holds «No focus ring in the admin» as decided in words only.
      Done when: each kind of control has a way to show keyboard focus that is drawn and approved, and in the built admin a control reached with the keyboard shows its focus in that way.
    - [ ] The UI kit, and a page that shows it ([ADR-0039](adr/0039-the-ui-kit.md); decided 4 December 2026): the UI kit is a library of every piece of the admin used in more than one place, the editing bars and menus on the canvas included. Each piece is built once, in `editor/src/lib/kit/`, at one of three levels (controls, rows and composite pieces), and every surface takes it from the kit and never builds it again. A page in `editor/kit/`, outside `template/`, shows the whole kit, so each piece can be seen, approved and changed by itself before a surface uses it. A panel's or a window's content is assembled from the kit and is not stored in it.
      Done when: the six steps below are delivered.
      - [ ] The kit's page: a page that shows the kit's pieces by level and name, in any of the admin's colour themes and at both densities. One command on the local machine opens it, and it is never built into the admin.
        Exists today: neither `editor/kit/` nor `editor/src/lib/kit/`; the admin's build writes `template/admin/assets/` (`editor/vite.config.js`).
        Needs: nothing first.
        Drawing: none; a piece is approved on the page itself (ADR-0039 decision 4).
        Done when: one command on the local machine opens the page. It shows every piece of the kit by level and name, in any of the admin's colour themes, dark and light, at Comfortable and Compact. Each piece stands at rest and in every state it can hold without the pointer (chosen, disabled, empty, with a value, with an error), and live, so hover, press and keyboard focus can be tried on it. A build of the admin writes the same files into `template/admin/assets/` with the page as without it.
      - [ ] The controls, the kit's first level, the smallest pieces, each holding one value or doing one action: the button (plain, on the accent colour, on the removal's red that every delete button stands on, and quiet, without a fill of its own), the icon button, the text field, the search field, the number, the dropdown, the tabs, the segmented choice, the switch, the slider, the link, a menu's row, a fold's row (the heading row that opens and closes a group) and the card.
        Exists today: the controls spread over `editor/src/lib/` (`Dropdown.svelte`, `Choice.svelte`, `StepField.svelte`) and `editor/src/lib/rows/` (`IconButton.svelte`, `SearchField.svelte`, `Fold.svelte`), their looks in `editor/src/app.css`.
        Needs: the kit's page.
        Drawing: page «The look», S1 (the sheet) and R1 to R8.
        Done when: each control named above is one component in `editor/src/lib/kit/`, and the kit's page draws each one with that component.
      - [ ] The rows, the kit's second level: the row kit of ADR-0016, the shared rows that each set a label beside a control, moved into the kit.
        Exists today: the row kit in `editor/src/lib/rows/` (`Setting.svelte`, `SwitchRow.svelte`, `SliderRow.svelte`, `NumberRow.svelte`, `SelectRow.svelte`, `ColourRow.svelte`, `ListEditor.svelte`, `CardList.svelte` and the rest), with its drag in `rows/row-drag.svelte.js`.
        Needs: the controls.
        Drawing: page «The look», S1 (the sheet) and R3.
        Done when: every row of the row kit stands in `editor/src/lib/kit/`, built from the kit's controls, and the kit's page draws each one with its own component. Every panel takes its rows from there.
      - [ ] The composite pieces, the kit's third level, built from the controls and the rows: the menus, the pickers for dates, colours, fonts, icons and designs, the search's list, the frames of panels and windows, the tooltip, the «?» help card, the empty state (what an empty list or panel shows) and the error line.
        Exists today: `DatePicker.svelte`, `ColorPicker.svelte`, `GlyphPicker.svelte`, `MarkPicker.svelte`, `DesignPicker.svelte` and `FloatWindow.svelte` in `editor/src/lib/`; `EmptyState.svelte` and `ErrorLine.svelte` in `editor/src/lib/rows/`; the drawn tooltip in the engine's `tip.js`.
        Needs: the controls and the rows.
        Drawing: the frames and the tooltip on page «The look» (S1, R5, R6); each picker on page «The pickers»; the date picker to be drawn.
        Done when: each piece named above is one component in the kit, built from the kit's controls and rows, and the kit's page draws each one with that component.
      - [ ] The canvas's pieces on the page: the editing bars and menus that the engine draws over the page on the canvas are shown on the kit's page, beside the admin's own pieces.
        Exists today: the bars and menus drawn by the engine in plain JavaScript (`preview-edit.js`, `bar-tools.js`, `dropdown.js`, `hint.js`), styled by `preview.css`.
        Needs: the kit's page.
        Drawing: page «Parts the drawings import», «The page with its selection» and «An element edited».
        Done when: the kit's page shows the canvas's pieces drawn by the engine's own code and stylesheet, each piece by its own module.
      - [ ] The kit held by a test, and its rule: a test holds the rule that a piece is taken from the UI kit and never built again, and the rule is written into AGENTS.md.
        Exists today: the tests that hold colours, corners, sizes and motion to the tokens (`tests/admin-colours.test.mjs`, `admin-corners.test.mjs`, `admin-sizes.test.mjs`, `admin-motion.test.mjs`), each with its list of files still to move.
        Needs: the five steps above; the AGENTS.md rule shown as a draft first.
        Drawing: none.
        Done when: a test finds a piece of the kit that is missing from the kit's page, and a piece's look written outside the kit; the files that still build a piece of their own stand on a list in the test that only shrinks. The rule stands in AGENTS.md.
    - [ ] Raised to press, sunk to type (R10b, chosen 4 December 2026 and reviewed against the rules and the ADRs the same day; its raised shadow R11c, chosen 9 December 2026): two looks replace the line under fields that «The controls' look» built in 0.7.43.5.9. What is pressed and has a fill of its own stands raised: lighter than the panels, with a shadow. What is typed in, and the track behind tabs and segmented choices, stands sunk: darker than the panels, with an inner shadow and a border on all four sides at a contrast of 3:1 against the panels. Placeholder text takes the theme's quiet text colour, the one for secondary text, since the browser's own grey reaches only 3.25:1 on today's fill.
      Exists today: fields filled with a hairline at 3:1 under them and an outline only while focused (`editor/src/app.css`, the tokens of `editor/src/lib/admin-themes.js`), held by `tests/admin-controls.test.mjs`.
      Needs: the UI kit, where it is built; and keyboard focus decided first, since today's focus style takes a control's shadows away while it is focused.
      Drawing: page «The look», R10 in dark and in light, the design R10b, and R11c, its raised shadow drawn live. The rule's draft: rule 2 in [AGENTS-RULES.md](AGENTS-RULES.md#2-raised-to-press-sunk-to-type).
      Done when: with the admin open in each theme, dark and light, a button, a fold's row, a card and the dropdown stand raised: a fill lighter than the panels, the raised shadow R11c draws (1 px down, 1 px soft, black at 25 %), no drawn edge, and in a light theme a faint outline within the shadow. A button on the accent or on the removal's red keeps its fill and takes the shadow. A text field, a number, the search and the track behind tabs and segments stand sunk: the well (a fill darker than the panels), the inner shadow, and a 1 px border on all four sides in the edge colour, at 3:1 against the panels and 4.5:1 under «More contrast». In its track the chosen tab stands raised and bold, and the chosen part of a segmented choice stands on the accent with the raised shadow. No control draws a line along one side, and `--urd-color-line` is gone. Placeholder text reaches 4.5:1. Every piece the step changes is shown on the UI kit's page in each theme and approved there. `tests/admin-controls.test.mjs` holds the shared controls to the two looks and finds a one-sided shadow anywhere in the admin, and `tests/admin-themes.test.mjs` computes the edge on every surface a field stands on. ADR-0016 decision 1 and ADR-0038 decisions 3 and 5 are rewritten in place, with their earlier wording in their amended files.

  - [ ] 0.7.43.1 **The shell** ([comparison/ELEMENTS.md](comparison/ELEMENTS.md#open) E49, E53, E58, E60, E61; [ADR-0030](adr/0030-admin-designs.md)): the frame every other stage is built inside. A rail of destinations stands in place of the fourteen panel tabs: a column down the left edge where each destination is an icon with its word (Pages, Add, Design, Content, Site) and opens its panel. The top bar holds the page's name, the views (Screen, Phone and Both: the page at desktop width, at phone width, or the two together), undo, the save state (whether the drafts are saved), one search across the site and Publish. The Urd settings, the owner's own settings for the admin, open in a panel docked at the side. The same shell stands at phone and tablet width, and on a deployed site a sign-in window stands before the admin. It is built in `editor/src/shell/`, one component for each part.
    Done when: the steps below are delivered, and nothing a later milestone builds shows in the shell.
    Decisions and what was not taken: [backlog/0.7.43-admin-redesign.md](backlog/0.7.43-admin-redesign.md#07431-the-shell) · Delivered parts: [backlog/delivered-0.7.md](backlog/delivered-0.7.md#07431-the-shell)
    - [x] Drawn. DELIVERED 0.7.43.1.2
    - [x] The rail of destinations and its panels. DELIVERED 0.7.43.1.3
    - [x] The top bar, the save state and the Publish menu. DELIVERED 0.7.43.1.3
    - [x] The search in the top bar. DELIVERED 0.7.43.1.4
    - [ ] The search's list as drawn: when the owner opens the search and types nothing, its list shows «Recent» and the three most used settings of what is selected, in place of the actions it shows now.
      Exists today: the search and its list (`editor/src/shell/SearchBar.svelte`, `lib/search-index.js`, `state/search.svelte.js`), whose suggestions for the selection are the actions «Change the design», «Duplicate» and «See it on the phone».
      Needs: the three settings for each kind of selection, drawn and agreed.
      Drawing: page «The shell», C4 (its list B) and W4; the three settings for each kind of selection are to be drawn.
      Done when: with a block selected, the owner opens the search and types nothing; the list shows the block's three most used settings in place of the actions, as list B of C4 draws them.
    - [ ] A setting another choice hides, in the search: some settings stay hidden until another setting is set a certain way, as the glow's strength stays hidden while the hover has no glow. The search finds such a setting, names on its row the choice that brings it, and a press on the row opens the settings at the place where the setting belongs and lights that place.
      Exists today: such a row is found, and its press opens its fold (the group the row stands in) lit, without the row (`editor/src/shell/SearchBar.svelte`, `lib/search-index.js`, `lib/menu-search.js`).
      Needs: its drawing.
      Drawing: to be drawn; page «The shell», beside the search's list (C4).
      Done when: the owner searches for a setting that another setting's choice hides, and the search lists it with the choice that brings it named on its row; a press on the row opens the settings at the row of the choice that brings it, the place the hidden setting stands under, and that place is lit.
    - [ ] The top bar in a narrow window and at a large «Text size» (the admin's own text size, set from 100 to 200 %): further fold steps for the bar, the steps at which it makes its parts smaller as the room runs out, so that it never runs past the window's edge.
      Exists today (measured 5 December 2026 in the live admin, `shell/TopBar.svelte`): the search in the middle is 340 px where the bar has room and narrows to 160 px where it has not, so the bar fits a window of 960 px at a «Text size» of 100 %; it overflows at 150 % on a window of 1366 px and narrower (1180 px and narrower before the search), and with the search on the left, 320 px beside a save state that keeps its full words, at 1180 px and narrower at 100 % and at 150 % on every width.
      Needs: the fold steps drawn.
      Drawing: to be drawn.
      Done when: with the window's width and the «Text size» set to each case measured, the bar stays inside the window: at 150 % on a window of 1366 px and narrower; and, with the search on the left, at 1180 px and narrower at 100 % and on every width at 150 %.
    - [ ] The «Urd settings» panel, where the owner's own settings for the admin stand: a panel docked at the side, as the other panels are, opened from «Urd settings» at the rail's foot. «Find a setting» stands at its top. Under it stand the six groups of «You», the person's own settings (Look, Size, Panels, Editing, Guides and grid, Language and keys), each a fold that says its values while it is closed; from 0.7.45.18 they follow the person to every computer the person signs in on. «Restore defaults» stands under the folds, then «This site» and «Grid», the settings the whole site shares, each marked «Shared». «Updates», the panel's foot row, opens the Updates window.
      Exists today: Urd settings in three bands with their groups (`lib/settings-model.js`, `settings/SettingsDialog.svelte`, `settings/SettingsBody.svelte`); the yellow mark for a new version on the gear (`lib/update-notice.js`); and a link to the Updates panel (`settings/UpdatesLink.svelte`).
      Needs: nothing first.
      Drawing: page «Urd settings», US1a to US4a and US5b1a1 (every fold open); Urd settings on a phone and a tablet is still to be drawn.
      Done when: at desktop width, the owner opens «Urd settings» and sees the panel docked at the side, Look open and the other groups closed, each closed group showing its values at its right. A press on a closed group opens it, and when the panel opens again, each group stands open or closed as the owner left it. A group holding a value of its own shows a quiet dot, and «Reset this group» in its head while it is open. After a press on «Restore defaults», one undo takes it back. When a new version of Urd is out, the yellow mark stands on «Urd settings» in the rail and on the «Updates» row.
    - [ ] The Access tab in Site: Site, the destination for the site's own settings, gets a last tab, Access, that shows who can publish the site and how that list is changed, read through a Cloudflare Pages Function of its own (round 4, agreed 12 December 2026). The tab only reads: the list is changed at Cloudflare and on GitHub, by the three steps it shows. It is not named «People», the name the site's own collection of people in Content uses.
      Exists today: Site holds the tabs Site, Legal and Plugins (`lib/destinations.js`); who signs in is the list `ALLOWED_LOGINS`, an environment variable, in the Pages settings; the latest publishes the history keeps (`template/functions/api/github/history.js`).
      Needs: nothing first.
      Drawing: page «Content and Site», AC1a.3 (the tab and its states) and AC3a.6 (on a phone), with the sheet «Round 4 · Access: what goes in»; the parts dashed in them come with 0.7.45.5 and 0.7.45.8.
      Done when: the owner opens Site and sees the tabs Site, Legal, Plugins and Access. Under «Can publish» Access lists each GitHub login on the list with when it last published, and under them the three steps of «How to change who can publish». «Owns the repository» names the owner, says whether an organisation or a person owns it, marked when a person does, and links to it on GitHub; «Who gave access» opens the organisation's audit log on GitHub, or the owner's security log when a person owns the repository; «Hand over the site» opens the setup guide's part on it. While one login alone is on the list the tab says «Only you can publish», and a notification leads there. On the local server, signed out, with GitHub not answering, with the function not set up, with a login GitHub does not know and with a person on the list who lacks write access to the repository, the tab says so in words that stand in the five admin dictionaries.
    - [ ] The person's menu gains two rows: «Who can publish», which opens Access, and «Your settings», which opens Urd settings, beside the person's name, «Signed in with GitHub», the link to the GitHub profile and «Log out».
      Exists today: the person's menu in the top bar (`shell/PersonMenu.svelte`).
      Needs: «The Access tab in Site» above, and the «Urd settings» panel.
      Drawing: page «Content and Site», AC2a, with the sheet «Round 4 · Access: what goes in».
      Done when: the owner opens the person's menu and sees «Who can publish» and «Your settings» above «Log out»; a press on each opens Access or Urd settings.
    - [ ] A page's search preview and its counts: a page's Search tab shows how the page appears as a result in a search engine, a count beside its search title and its description, and a mark while the description is missing.
      Exists today: a page's settings without a preview or a count (`panels/pages/PageSettingsDialog.svelte`, `PageSettingsFields.svelte`), and no mark for a missing description.
      Needs: «A page's settings, the four tabs» in 0.7.43.7, whose Search tab holds them.
      Drawing: page «Pages and Add», PG0b3 (the Search tab) and PG0b4 (the same with no description yet).
      Done when: the owner opens a page's Search tab and sees, under its fields, the result as a search engine draws it, as wide as the fields: the site's icon and name, the address, the title and the description cut at about 120 characters. The count at the right of each label turns to the yellow mark past 60 characters for the title and 120 for the description, and nothing is cut or refused. While the description is empty, the yellow mark stands on the tab and beside «Description», and the preview shows the page's first words. The share preview, how a link to the page looks when it is shared, waits for v0.8, which writes the share tags into the published pages.
    - [ ] The shell on a phone and a tablet: at phone width (390 px) a top bar of five things and six destinations along the bottom, and at tablet width (820 px) the destinations down the side.
      Exists today: the rail and the bar at desktop width (`shell/Rail.svelte`, `shell/TopBar.svelte`).
      Needs: nothing first.
      Drawing: page «The shell», «The shell at phone width · 390 px», «The shell at tablet width · 820 px» and W5.
      Done when: with the admin open 390 px wide, the top bar holds the page's name, the search, undo, redo and Publish; six destinations stand along the bottom, «More» the sixth; a panel opens as a sheet over the lower half of the screen; and every target is 44 px or more. With the admin open 820 px wide, the destinations stand down the side, and one panel at a time lies over the page.
    - [ ] The sign-in window: on a deployed site, the admin shows only a window with «Log in to edit» until someone whose GitHub login is on the site's list signs in.
      Exists today: the rule that only a login on the site's list signs in (0.7.43.1.1; `template/functions/api/github/login.js`, `callback.js` and `me.js`); the rune circle of «Canvas loading», the drawing shown over the canvas while a page loads (`lib/CanvasCover.svelte`, 0.7.43.5).
      Needs: nothing first.
      Drawing: page «The shell», W6 to W8.
      Done when: on a deployed site, the admin shows only «Log in to edit» while no one is signed in, until a login on the site's list signs in, and again after «Log out». When GitHub does not answer, the admin stays open with publishing turned off and the drafts kept. On the local server, the admin opens straight away, with no sign-in. If the list is ever empty, the window says «No one can publish yet: add your GitHub login to ALLOWED_LOGINS at Cloudflare» (decided 12 December 2026, drawn among AC1a.3's states).
    - [ ] The AGENTS.md rules of the shell: the rule «No accent line on the left» gets its new wording, and the rule on the removal's red gains «Log out» and the two buttons that reset a whole, «Restore defaults» and «Reset to the template's look».
      Exists today: the two rules in their earlier form in AGENTS.md; their drafts, approved 3 December 2026, under «Built» in [backlog/0.7.43-admin-redesign.md](backlog/0.7.43-admin-redesign.md#07431-the-shell).
      Needs: the «Urd settings» panel, whose «Restore defaults» the second rule names.
      Drawing: none.
      Done when: the two changes stand in AGENTS.md, with the tests that held their earlier form changed.
    - [ ] Publishing does not ride out a longer GitHub outage: when a publish ends in a server error from GitHub (a 5xx status), the admin shows a short message and a «Try again» button that runs the publish again. Running it again does no harm (it is idempotent), since the update of the branch names the commit it expects to replace, the expected previous sha.
      Exists today: the functions retry a 5xx or 429 twice, after half a second and a second (`gh()` and `ghGraphql()` in `template/functions/_lib/github.js`), so a short blip passes unseen; a longer outage ends in «Could not commit to GitHub» with GitHub's raw detail text, and the owner has to press Publish again (observed 20 July 2026: a 503 «No server is currently available» on the ref update). The draft stays and the repo is untouched, so there is no risk to data, only friction.
      Needs: nothing first.
      Drawing: none.
      Done when: when a publish ends in a 5xx from GitHub, the owner sees a short message without GitHub's raw detail text; a press on «Try again» in it publishes the same changes once GitHub answers.
    - [ ] The undo history said and shown (chosen 4 November 2026 from a list of eight ideas, all of them but merging repeated steps): the list of steps beside undo and redo names what each step changed and shows it on the canvas. It also marks the last publish, holds points the owner saves under a name, and has a filter for the open page.
      Exists today: the steps' list in the top bar (`shell/UndoButtons.svelte`, `lib/history-model.js`, `lib/history-store.js`), each step named by its kind («Moved blocks», «Changed a block»); a draft of the whole site kept in git for another device is delivered as 0.7.35 Save beside Publish.
      Needs: nothing first.
      Drawing: the list as it stands in «The shell, working» (page «The shell»); the seven steps below are not drawn.
      Done when: the seven steps below are delivered.
      - [ ] Each step names what it changed: its block or section, by the name or the first words, and the setting it changed. «Moved Hero image» and «Colour of Les mer» then stand where «Moved blocks» and «Changed a block» stand now, in the list and in the tooltips of the undo and redo buttons.
        Done when: the owner moves an image block named «Hero» and sees «Moved Hero» in the list and in the undo button's tooltip. When the owner changes a button's colour, the step is named by the button's words and «colour». When the owner moves several blocks in one step, the step names how many.
      - [ ] Hovering a step outlines its block or section on the canvas; a step made on another page names that page, and a click on it opens the page with the block selected.
        Done when: the owner rests the pointer on a step made on the open page and sees its block outlined in the preview; the outline goes when the pointer leaves. With the page Hjem open, a click on a step made on the page Kaker shows Kaker with the block selected and the steps' menu still open.
      - [ ] The last publish stands as a line in the list, «Published 12:40», between the steps that are live and the steps that are only drafts.
        Done when: the owner publishes and then makes two changes, and the list shows the two changes above a «Published» line with its time. At the next publish the line moves, and after a reload it is still there.
      - [ ] A named point: «Save a point» in the steps' menu keeps the drafts as they stand, under a name the owner gives («Before the new theme»). The list shows the point as a step to go back to, kept over a reload like the steps.
        Done when: the owner saves a point as «Before the new theme» and then changes the theme, and the point stands in the list by its name. A click on it brings the drafts back to that point, with the theme change waiting as a redo step. After a reload the point is still in the list, and the steps made after it do not push it off.
      - [ ] «This page only»: a switch in the steps' menu that shows only the steps made on the open page; the site-wide steps (theme, nav, footer) show only while the switch is off.
        Done when: with steps made on the pages Kaker and Hjem, the owner turns the switch on while Hjem is open, and the list shows only Hjem's steps. A click on one of them goes back to it, as in the full list. After a reload the switch stands as it was left.
      - [ ] The keyboard: in the steps' menu the arrow keys move through the list, Enter jumps to the step, and Escape closes the menu; the menu opens from the keyboard with «now», the step the draft stands on, in focus.
        Done when: the owner moves with Tab to the caret (the small arrow beside undo and redo that opens the steps' menu) and presses Enter, and the menu opens with «now» focused. Arrow down twice and Enter go back two steps, with the menu still open. Escape closes the menu, and the focus returns to the caret.
      - [ ] The limit shown: the list keeps a fixed number of steps (`HISTORY_LIMIT` in lib/history-model.js), and once the oldest begin to drop off, a line at the list's foot says so.
        Done when: while the steps are below the limit, the list's foot shows no such line. Past the limit, «Older steps are no longer kept» stands above «Discard drafts», with the limit in its tooltip.
  - [ ] 0.7.43.2 **Editing an element** ([comparison/ELEMENTS.md](comparison/ELEMENTS.md#open) E20, E43, E45, E46, E48, E50, E51, E52, E54; [comparison/DESIGN.md](comparison/DESIGN.md#recommendations) D35; [ADR-0016](adr/0016-panel-language.md), [ADR-0031](adr/0031-capabilities-in-the-element-menu.md), [ADR-0033](adr/0033-words-of-its-own-on-the-phone.md)): the settings of what is selected on the page, and the tools that stand on the page itself. When the owner selects a block, a section or a text, its settings stand in the tabs Content, Design and Placement. On a wide window the settings are docked, in a fixed column on the right of the page; on a narrower window they stand in a card beside the selection. A selection has one bar on the page, whose first buttons are words rather than icons. While the owner types in a text, the text tools stand as a strip: one row of tools over the canvas, the area of the admin that shows the page. Everything a block or a section has for the phone stands in one «Phone» group. The pattern is drawn on three real elements: the line (the shape block drawn as a line), the button, and the checkout, a block made of several parts.
    Done when: the steps below are delivered.
    Decisions and what was not taken: [backlog/0.7.43-admin-redesign.md](backlog/0.7.43-admin-redesign.md#07432-editing-an-element) · Delivered parts: [backlog/delivered-0.7.md](backlog/delivered-0.7.md#07432-editing-an-element)
    - [x] Drawn. DELIVERED 0.7.43.2.1
    - [ ] Where the settings stand: on a wide window, the settings of what is selected are docked in a fixed column on the right of the page; on a narrower window they stand in a card beside the selection.
      Exists today: the floating menu from a block's gear and the Properties panel (`editor/src/menu/FloatingMenu.svelte`, `panels/PropertiesPanel.svelte`), the menu in two widths («Element menu» in Urd settings).
      Needs: the UI kit.
      Drawing: page «Editing an element», P5 (1536 px, docked) and P6 (1280 px, a card).
      Done when: with something selected on a window 1440 px wide or wider, its settings stand docked in a column 320 px wide. On a narrower window they stand in a card 360 px wide beside the selection, never over it. With «Always docked» chosen in «Urd settings», the settings stay docked on a narrower window too.
    - [ ] The settings from top to foot: from the top, the settings of a selection hold the scope line, a line that says what a change reaches; the search; the tabs; the groups of settings; the capabilities, groups of settings a block can carry that take no room until the owner adds one; and the «Phone» row, which opens everything the selection has for the phone.
      Exists today: the element menu's areas Content, Style and Placement with their groups and its search (`menu/ElementMenu.svelte`, `menu/MenuArea.svelte`, `menu/groups.js`, `lib/menu-search.js`), and the capabilities at each area's foot (`menu/AreaFoot.svelte`, `menu/capabilities.js`).
      Needs: where the settings stand.
      Drawing: page «Editing an element», E1 to E10 (the line, the button and the checkout); a redraw is owed for the capabilities' column (their names as a quiet column at the foot of each tab) on every board of the row.
      Done when: with a block selected, its settings show, from the top: the scope line, the search, the tabs Content, Design and Placement in words, and the groups. The tabs stand only where a block has more than one. The capabilities' names stand at the foot of each tab, and the «Phone» row stands at the foot of the settings. With a tab open, selecting another block keeps the same tab open.
    - [ ] A block of several parts: a block made of several parts, such as the checkout, gets a «Part» row first in its Design tab, which chooses the part being edited.
      Exists today: the checkout's settings (`menu/families/Checkout.svelte`).
      Needs: the settings from top to foot.
      Drawing: page «Editing an element», the checkout's boards from E8.
      Done when: with the checkout selected, its Design tab shows a «Part» row first. A press on one of the checkout's parts on the page chooses that part.
    - [ ] Changed settings, marked and reset: a setting the owner has changed away from its standard (the value a new block starts with, or the theme's) holds «a value of its own». A group holding such a setting is marked with a small, quiet dot, and the group can be set back to its standard.
      Exists today: «Reset this group» in a group's head in the element menu (`editor/src/menu/`).
      Needs: the settings from top to foot.
      Drawing: page «Editing an element», E15 for «Changed»; E1 to E10 for the dot and «+ N more».
      Done when: the owner changes a setting, and its group shows the quiet dot and «Reset this group» in its head. A group that keeps settings folded away says how many in its head, as «+ N more». Pressing «Changed» lists every setting holding a value of its own from all the tabs in one place.
    - [ ] The settings' search adds a capability: the search at the top of the settings finds a setting in any tab, and also finds a capability the block does not hold yet and adds it.
      Exists today: the menu's search (`lib/menu-search.js`), and a capability added from an area's foot (`menu/CapabilityAdd.svelte`).
      Needs: the settings from top to foot.
      Drawing: page «Editing an element», E19.
      Done when: the owner types in the settings' search and sees matching settings from every tab. A capability the block does not hold yet is found there too, and can be added to the block from the search.
    - [ ] Nothing selected, and the empty states: what the settings show while nothing on the page is selected, and what an empty section or an empty page offers to start from.
      Exists today: the selection's settings in a panel (`panels/PropertiesPanel.svelte`), and an empty section as the engine draws it on the canvas (`preview-edit.js`).
      Needs: where the settings stand.
      Drawing: page «Editing an element», E12 (nothing selected), E13 (an empty section) and E22 (an empty page); E12 owes the page's summary as PL11a's right column draws it (page «Pages and Add»).
      Done when: with nothing selected, the owner sees the page's short summary (its address, its search title and where it shows) with «All its settings», which opens the page's settings in the Pages panel, and two next steps. An empty section offers three suggested layouts, and an empty page offers three suggested sections.
    - [ ] A section's space as named steps: the space above and below a section is chosen from five named steps, from none to extra large.
      Exists today: a section's settings (`section/SectionMenu.svelte`).
      Needs: the settings from top to foot.
      Drawing: page «Editing an element», E11; a redraw is owed for the capabilities' column.
      Done when: the owner sets a section's space by choosing None, S, M, L or XL, and the exact number stands one press away.
    - [ ] A section's background, its phone rows and its link name: the rest of a section's settings moved into the new form of the settings. The phone rows are the section's own settings for the phone, and the link name is the name a link uses to lead to the section.
      Exists today: the background's layers (`section/BackgroundEditor.svelte`), the section's settings for the phone (`section/PhoneSectionRows.svelte`) and its link name (`lib/AnchorField.svelte`), all opened from `section/SectionMenu.svelte`.
      Needs: its drawing; the settings from top to foot.
      Drawing: to be drawn; page «Editing an element», «A section's background, its phone rows and its link name» (round 8), with its field check beside it.
      Done when: with a section selected, its background, its phone rows and its link name stand as their agreed drawing at desktop and phone width.
    - [ ] One bar for each selection, and the badges on a block: whatever is selected, a block, a section or a text, has one bar on the page. The badges are the small marks on a block on the canvas: its pin (a block with its own place on the phone), its phone words (a block whose words are edited for the phone) and its pinning (a block set to «Pin while scrolling»).
      Exists today: a block's bar and the text toolbar, drawn by the engine (`preview-edit.js`, `bar-tools.js`) and placed by the editor (`lib/CanvasBar.svelte`, `state/canvas-bar.svelte.js`).
      Needs: the UI kit's step for the canvas's pieces.
      Drawing: page «Parts the drawings import», «The page with its selection» and «An element edited»; the badges' size is decided with the bar, in words only.
      Done when: the owner selects a block, a section or a text and sees one bar. The bar starts with the selection's name in the selection's colour, with a way up to the section it stands in, and then holds words, a few icons, the help chip (the «?» that opens help) and «More». The badges on a block on the canvas (its pin, its phone words and its pinning) stand at a size decided with the bar, their mark from the one set of icons. A badge at any size but 16 or 20 px is named in `tests/admin-icons.test.mjs`.
    - [ ] The right-click menu in its chosen rows: the menu a right-click opens on the canvas gets the rows chosen on 1 December 2026, listed in the stage's decision record.
      Exists today: the canvas's right-click menu (`.urd-ctx` in `preview-edit.js` and `preview.css`).
      Needs: nothing first.
      Drawing: page «Editing an element», E16; the board that sets the two menus side by side still shows today's.
      Done when: the owner right-clicks on the canvas and sees the menu hold the rows chosen, with «Delete» last on the removal's red, the red every removal in the admin stands on.
    - [ ] The text strip: while the owner types in a text, the text tools stand in one row over the canvas, in place of today's text toolbar.
      Exists today: the text toolbar (`lib/TextToolbar.svelte`, `state/text-bar.svelte.js`).
      Needs: the UI kit.
      Drawing: page «Editing an element», T5 (the strip, its menus, as the canvas narrows, the fold and see-through) and T1 (two rows); redraws are owed for «Image» and «From theme».
      Done when: while the owner types, the text tools stand as a strip over the canvas, or, as chosen in Urd settings, as a box of two rows over the text, or as a see-through strip. A press on the arrow at the strip's end folds it to a tab under the top bar. On a narrower canvas the strip first turns tools shown in words into icons, and only then moves a tool into the «⋯» menu; the heading level, size, bold, italic, underline, colour and link always stay on the strip.
    - [ ] «/» at the start of an empty line: typed first on an empty line of a text, «/» turns the line into another block.
      Exists today: «/» typed outside a text opens the «+ New block» menu at the pointer with its search focused (`preview-edit.js`); nothing turns a line of a text into another block.
      Needs: the text strip. The table it offers needs a table inside a text, which WR-2 brings (v0.8, [backlog/v0.8/WR.md](backlog/v0.8/WR.md)).
      Drawing: page «Editing an element», E18; a redraw is owed for «Image» and a table.
      Done when: «/» typed first on an empty line of a text offers Heading, List, Quote, Button, Line and Image, and a choice turns the line into that block; a table stands in the list once a text can hold one.
    - [ ] The writing mode: a view for writing long texts, such as articles, in which the rail and the settings step aside and the text strip stays.
      Exists today: no writing mode; «Preview» shows the page without editing.
      Needs: the text strip.
      Drawing: page «Editing an element», W5.
      Done when: the owner presses Ctrl+. and the writing mode opens: the rail (the column of destinations on the left of the admin) and the settings step aside, and the text strip stays.
    - [ ] The text tools on a phone: while the owner types in a text on a phone, the text tools stand in a bar just above the phone's keyboard.
      Exists today: the text toolbar as it stands on the desktop.
      Needs: the text strip, and the shell on a phone (0.7.43.1).
      Drawing: page «Editing an element», the five boards named «Phone».
      Done when: on a phone, while typing in a text, the owner sees the text tools ride on the keyboard in one bar of 44 px buttons.
    - [ ] A colour for the whole text: one colour set for every word of a heading or a text at once, beside the font and the size for the whole text in the text's settings.
      Exists today: «Font for the whole text» and «Size for the whole text» (`menu/WholeText.svelte`, the engine's `text-whole.js`).
      Needs: nothing first.
      Drawing: none of its own; it stands beside the font and the size.
      Done when: the owner sets a colour for a whole heading, and on the published page every word of the heading has that colour.
    - [ ] Formatting made in the phone view: a text can have words of its own on the phone, which differ from the desktop's (ADR-0033). Bold, italics or a colour made in the phone view goes to the words it is made on: on words shared with the desktop it reaches both layouts, and on the phone's own words it reaches the phone only.
      Exists today: a text's words of its own on the phone (ADR-0033).
      Needs: nothing first.
      Drawing: none; decided in words only.
      Done when: in the phone view, the owner makes some of the phone's own words bold, and in the desktop view the desktop's words stand as they were.
    - [ ] Every block family in the new settings: a block family is the file in the editor that draws the settings of one kind of block. Every family moves into the new form of the settings, so that every block type's settings stand as the line's, the button's and the checkout's do.
      Exists today: one file for each family in `editor/src/menu/families/`.
      Needs: the families drawn; the settings from top to foot.
      Drawing: to be drawn; page «Editing an element», «The settings of each block family» (round 9). The pattern stands on the line, the button and the checkout.
      Done when: the owner selects a block of any type, in the desktop view and in the phone view, and its settings open in the same form.
    - [ ] The AGENTS.md rules of this stage: «Names are never cut», «Every setting shows in every view» and «Folds and menus open and close smoothly» in their new wording.
      Exists today: the three rules in their earlier form in AGENTS.md; their drafts, approved 3 December 2026, under «Built» in [backlog/0.7.43-admin-redesign.md](backlog/0.7.43-admin-redesign.md#07432-editing-an-element).
      Needs: the text strip and the settings from top to foot, which the rules name.
      Drawing: none.
      Done when: the three rules stand in AGENTS.md in their new wording, with the tests that held their earlier form changed.
    - [ ] A number control like a joystick beside the sliders, as a choice in «Urd settings» («Numbers»: «Arrows», the default, or «Joystick»; decided 1 December 2026): a dot dragged left or right lowers or raises the number, faster the further it is held from the middle, and springs back when let go; the same rate rule as the seam grip of v0.8 CV-4 (the grip on the edge between two sections, which sizes a section).
      Exists today: the number rows (`lib/rows/NumberRow.svelte`, `lib/StepField.svelte`).
      Needs: the UI kit's controls.
      Drawing: page «Editing an element», E14; the board still marks the joystick as to be weighed.
      Done when: with «Joystick» chosen in Urd settings, every number row shows the joystick, and the owner raises and lowers its number both with the pointer and with the arrow keys, as on a slider. With «Arrows» chosen, every such row shows the number field with its up and down arrows again.
    - [ ] One block aligned to its section, and one layer forward and back ([comparison/FEATURES.md](comparison/FEATURES.md#part-2-the-function-catalogue), the canvas functions of the editor catalogue): a single block lined up with its section's left, centre, right, top, middle or bottom. The layers decide which block stands in front where blocks overlap, and a block moves one layer forward or one back (Ctrl+] and Ctrl+[).
      Exists today: the engine's layer order (`layer-order.js`).
      Needs: nothing first.
      Drawing: page «Editing an element», E16, which holds «Align» and «Order» in the right-click menu.
      Done when: the owner aligns a single block to its section's centre and sees it stand there. With a block selected, Ctrl+] moves it one layer forward.
    - [ ] A plugin block's fields found by the search: the settings a plugin's block declares as fields under the field contract are found by the settings' search, as a core block's settings are.
      Exists today: the menu's search (`lib/menu-search.js`), which does not find a plugin block's fields; the field contract in `template/plugins/README.md`.
      Needs: nothing first.
      Drawing: none.
      Done when: with a plugin's block selected, the owner types the name of one of its fields in the settings' search and the field is found.
  - [ ] 0.7.43.3 **The pickers** ([comparison/ELEMENTS.md](comparison/ELEMENTS.md#open) E47, E62, E63; [comparison/DESIGN.md](comparison/DESIGN.md#recommendations) D37): every place where the owner picks a look or a value, made to look and behave alike. The design picker is where the owner chooses one of the designs Urd ships for a part of the site (a block, a section, a panel's templates, a footer or nav design, the background gallery's looks), and it takes its form from the number of designs. A section's designs and the section library (the ready-made sections to add to a page) stand in the same picker. Every picker opens beside the settings column (the selected element's settings, docked at the window's right or as a card beside the element) and changes the page as soon as a choice is made. The colour, font, icon and link pickers, the image editor and the shape window (where the owner chooses or draws the outline something is cut to) share one window frame.
    Done when: the steps below are delivered.
    Decisions and what was not taken: [backlog/0.7.43-admin-redesign.md](backlog/0.7.43-admin-redesign.md#07433-the-pickers) · Delivered parts: [backlog/delivered-0.7.md](backlog/delivered-0.7.md#07433-the-pickers)
    - [x] Drawn. DELIVERED 0.7.43.3.1
    - [ ] The design picker by the number of designs: the design picker changes its form with how many designs a block has, from no row at all for a block with one design to a full gallery for a block with more than thirty.
      Exists today: the shared design picker and its sources (`lib/DesignPicker.svelte`, `lib/design-sources.js`), opened from the Design row (`menu/DesignRow.svelte`), the row in a block's settings that shows its design and opens the picker.
      Needs: the UI kit (the admin's one library of shared controls, pickers and window frames, ADR-0039); the settings from top to foot (0.7.43.2).
      Drawing: page «The pickers», K1a, K1b, K1d, K1f, K1g and K1h; redraws are owed for the hover on K1b, K1d and K1f (these boards still show a design on the page while the pointer rests on it, which was not taken) and the counts on K1f and K1h (these boards still show numbers of designs, and the admin shows no counts).
      Done when: a block with one design shows no Design row in its settings. A block with two to six designs shows them as pictures at the head of the Design tab, and a press on a picture applies that design. A block with seven to thirty designs shows the first five pictures and «See all», and «See all» opens the panel of groups (every design in its group) beside the settings column. For a block with more than thirty designs, the calendar among them, the picker opens as the full gallery (every design in its group). On a phone the pictures stand in the half sheet (the panel that covers the lower half of the screen) at every count. The arrow keys step through the designs and the page shows each one as it is reached, while resting the pointer on a design shows nothing on the page. A test holds the picker's form to the number of designs.
    - [ ] Designs compared side by side: in the full gallery each design's picture has a box to tick, and the ticked designs are drawn next to each other on the owner's own content.
      Exists today: the full gallery of the design picker (`lib/DesignPicker.svelte`).
      Needs: the design picker by the number of designs.
      Drawing: page «The pickers», K2a and K2b; both still draw counts on the group tabs.
      Done when: in the full gallery, the owner ticks the box on several designs and sees the ticked designs side by side on the owner's own content, each with «Use», which applies it, and «Remove», which takes it out of the comparison.
    - [ ] A section's designs in the same picker: a section's designs (its layouts and the section templates) are chosen in the same design picker as a block's, and a change of design keeps the section's content.
      Exists today: a section's layouts and the section templates (the engine's `section-layouts.js`, `panels/SectionsPanel.svelte`).
      Needs: the design picker by the number of designs.
      Drawing: page «The pickers», K3; a redraw is owed.
      Done when: the owner changes a section's design in the picker and sees the section in the new design with the same words and images as before.
    - [ ] The section library in the panel: «+ New section», the chip that stands between the sections on the page, opens the section library (the section templates in their groups) in the Add panel instead of a gallery on the canvas, and the page opens a space where the new section will land.
      Exists today: Add's Sections tab, which holds the section templates in their groups (`panels/SectionsPanel.svelte`, 0.7.43.1.3).
      Needs: the design picker by the number of designs.
      Drawing: page «Pages and Add», K4g and W2, and page «The pickers», K4f (on a phone); redraws are owed on K4g and K4f for the hover (a preview while the pointer rests, which was not taken), the counts (numbers on the groups' names) and the chips (the groups drawn as chips).
      Done when: a press on «+ New section» opens the section library in the panel, and the page opens a space where the section will land, marked «Lands here».
    - [ ] A picker applies as it is set: beside the settings column, with Cancel and Done. Every picker, the colour, font, icon and link pickers among them, changes the page as soon as a choice is made, and Cancel and Done take the place of a close button.
      Exists today: the pickers as pop-ups of their own (`lib/ColorPicker.svelte`, `lib/GlyphPicker.svelte`, `lib/LinkDialog.svelte`).
      Needs: the UI kit's composite pieces (the menus, pickers and window frames the kit builds from its controls); where the settings stand (0.7.43.2).
      Drawing: page «The pickers», K5d for the phone; the desktop's form stands on each picker's own board.
      Done when: every picker that opens beside the settings column stands 4 px from it. A choice made in the picker changes the page at once. The picker has Cancel, which puts back what was there before, and Done, and Escape does the same as Cancel. On a phone a small picker (one that is not an editor such as the image editor or the shape window) keeps a change as it is tapped, and undo takes it back.
    - [ ] The colour picker: three tabs, with the theme's own colours first, then the colours the site already uses and the colours used last.
      Exists today: the colour picker in three tabs, with the Palette's grid and the site's colour sets (`lib/ColorPicker.svelte`, `lib/colour-grid.js`, `lib/colour-sets.js`, `lib/ColourSetMaker.svelte`).
      Needs: a picker applies as it is set.
      Drawing: page «The pickers», K5a and K5d; a redraw is owed.
      Done when: opening the colour picker, the owner sees the tabs «Theme colours», «Custom» and «Palette». The theme's colours stand first, each with its name, then «On this site» (the colours the site's pages use) and «Recent». On a saved colour's swatch, the bin that deletes it stands at a size decided while the colour picker is built; its mark comes from the one set (the admin's one set of icons), and any size of it but 16 or 20 px is named in `tests/admin-icons.test.mjs`.
    - [ ] The font picker: one list of the fonts, each name written in its own typeface, with «From theme» first.
      Exists today: the font lists of the text toolbar and the Theme panel (`lib/TextToolbar.svelte`, `panels/ThemePanel.svelte`, the engine's `fonts.js`).
      Needs: a picker applies as it is set.
      Drawing: page «The pickers», K6; redraws are owed for the hover and «From theme» (the board's first row is to read «From theme»).
      Done when: opening the font picker, the owner sees every font's name written in that font, and «From theme» first, with the theme's font named on its row.
    - [ ] The icon picker: one picker with a search and tabs for the icons used last, Urd's drawn icons, glyphs (emoji and other characters) and the owner's own image.
      Exists today: the pickers for icons, glyphs and marks (`lib/GlyphPicker.svelte`, `lib/MarkPicker.svelte`).
      Needs: a picker applies as it is set.
      Drawing: page «The pickers», K7a; a redraw is owed for the hover.
      Done when: opening the icon picker, the owner sees its search field and the tabs Recent, Icons, Glyphs and Image.
    - [ ] The link editor: one editor for every link, which names the kind of link in words (Page, Web address, Email, Phone or File) and finds the pages and their spots in one search. A spot is a section or a block the owner has named so a link can point at it.
      Exists today: the one link editor (`lib/LinkDialog.svelte`, `lib/LinkField.svelte`, `lib/link-edit.js`).
      Needs: a picker applies as it is set.
      Drawing: page «The pickers», K8.
      Done when: in the link editor, the owner sees the kind of link written in words, and typing in one field finds both the pages and the spots on them.
    - [ ] The AGENTS.md rules of this stage: «Every choice of a look is made from pictures in the shared design picker», «A picker applies as it is set» and ««See all», with no count».
      Exists today: «Every choice of a look is a design picker» in AGENTS.md; the three drafts, approved 3 December 2026, the first two under «Built» in [backlog/0.7.43-admin-redesign.md](backlog/0.7.43-admin-redesign.md#07433-the-pickers) and ««See all», with no count» as rule 4 in [AGENTS-RULES.md](AGENTS-RULES.md#4-see-all-with-no-count).
      Needs: the steps above, which the rules name.
      Drawing: none.
      Done when: the three rules stand in AGENTS.md, with the tests that held their earlier form changed.
    - [ ] The image editor's interface drawn again: the image editor, where the owner crops and turns an image and gives it a look (a colour treatment such as Black and white or Sepia), is rebuilt in the admin's new design.
      Exists today: the image editor (`lib/PictureEditor.svelte`, `lib/picture-edit.js`, `state/picture-editor.svelte.js`), which keeps an animated GIF, WebP or PNG moving through a crop, a turn and a look.
      Needs: the UI kit.
      Drawing: page «The pickers», K9a (Crop, on the page dimmed behind) and K9c (its twelve looks as pictures); a redraw is owed for the hover on K9c.
      Done when: the image editor stands in the shared window frame, with the admin's type and controls chosen in this milestone, and every tool it had before can be reached in it. An animated GIF opened in it, cropped, turned and given a look, is still moving on the published page.
      GIF support kept (decided 1 December 2026): an animated GIF, WebP or PNG stays animated through the redrawn editor, its crop, turns and looks set over the moving picture as today, up to the 4 MB an animation may weigh; only a picture drawn into a still file of its own (the share picture, an icon, the logo) takes its first frame.
    - [ ] An icon of the owner's own picture, a GIF among them (decided 1 December 2026): the icon picker takes a drawn icon, a glyph or the owner's own picture, and an animated GIF, WebP or PNG chosen as an icon keeps moving instead of being drawn into a still 256 px file as today. A picture keeps its own proportions, as the icon block draws it today, or takes a crop or a shape from the shape window.
      Exists today: an icon block's own picture, drawn into a still 256 px file; the icon's settings in `menu/families/Icon.svelte`.
      Needs: the icon picker.
      Drawing: page «The pickers», K7b.
      Done when: an animated GIF chosen as the icon of an icon block moves on the published page, and a picture chosen as an icon shows in its own proportions, or in the crop or the shape set for it.
    - [ ] The shape window for every shape, an icon maker among them (decided 1 December 2026): the shape window serves every shape on the site through `shape-model.js` (ADR-0035 decision 1), the «Back to top» button, the shape block, an icon's background and the owner's own picture as an icon among its users. It holds the colours of what it shapes beside the shape: the fill, the edge, the mark on it, and each part of a shape drawn by hand. The shape block takes its own fill and stroke colours, an opacity, a corner radius and more shapes (star, polygon), sharing the drawn shapes of the model where they fit.
      Exists today: the shape window and the model (`lib/ShapeWindow.svelte`, the engine's `shape-model.js`); the shape block's settings (`menu/families/Shape.svelte`).
      Needs: nothing first. ADR-0035 decision 2 allows a shape in parts, each with a colour of its own, since its amendment of 3 December 2026.
      Drawing: page «The pickers», K10a, K10b, K10f and K10g.
      Done when: the shape window opens from the «Back to top» button, the shape block and the icon block, and sets the shape and the colours of each. A shape takes its own fill and stroke colours, an opacity and a corner radius, and a star is among the shapes. A shape drawn by hand in two parts shows each part in its own colour on the published page.
    - [ ] Icons in several colours (decided 1 December 2026): a drawn icon takes as many colours as it has parts a colour changes, each row named for its part (the cake's body, icing and flame), and an icon of one part keeps the one «Colour» row of today; an uploaded image or SVG keeps its own colours.
      Exists today: one «Colour» row for an icon (`menu/families/Icon.svelte`).
      Needs: the icon picker.
      Drawing: page «The pickers», K7c.
      Done when: an icon drawn in three parts shows three colour rows in its settings and each part in its colour on the published page, and an icon of one part shows one row.
    - [ ] An image behind an icon and in its lines (decided 1 December 2026): an icon's background takes none, a colour or an image, cut to a shape from the shape window, and the icon's lines take a colour or an image showing through them; the same image can do both, and an animated image keeps moving in either.
      Exists today: an icon's settings (`menu/families/Icon.svelte`).
      Needs: the shape window for every shape.
      Drawing: page «The pickers», K7d.
      Done when: an icon set with an image as its background and another with an image in its lines show both on the published page, the background cut to the shape chosen.
    - [ ] The background gallery's looks in the design picker (found in the field check of 1 December 2026): the background gallery is the «Image gallery» background of a section, which shows several pictures behind the section. Its 4 styles and 13 frame looks are chosen from dropdowns today, against the rule that every look is chosen from pictures.
      Exists today: the background gallery's styles and frame looks as dropdowns (`section/BackgroundEditor.svelte`).
      Needs: the design picker by the number of designs.
      Drawing: none; decided in words only.
      Done when: in the settings of a section's background gallery, the owner chooses its style and its frame look from pictures in the design picker, and no look in the admin is chosen from a dropdown.

  - [ ] 0.7.43.4 **The site's look** ([comparison/ELEMENTS.md](comparison/ELEMENTS.md#open) E55; [comparison/DESIGN.md](comparison/DESIGN.md#recommendations) D38, D65): the Theme panel, where the owner sets the look of the whole site. It opens on a summary of the site's fonts and colours as they stand, with the presets and a few simple choices under it. While the look is edited, the site's style sheet (one sheet showing the site's text styles, colours and buttons as they stand) can lie over the canvas. The rarer settings stand behind «More settings». The whole looks themselves, presets that set the colours, the fonts, the corners and the spacing together, are v0.8 DS-6.
    Done when: the steps below are delivered.
    Decisions and what was not taken: [backlog/0.7.43-admin-redesign.md](backlog/0.7.43-admin-redesign.md#07434-the-sites-look) · Delivered parts: [backlog/delivered-0.7.md](backlog/delivered-0.7.md#07434-the-sites-look)
    - [x] Drawn. DELIVERED 0.7.43.4.1
    - [ ] The summary at the head of the Theme panel: the panel opens on one card that shows the site's look as it stands, and a press on a part of the card opens that part's setting.
      Exists today: the Theme panel in folds (groups that open and close) (`panels/ThemePanel.svelte`, the engine's `theme.js`).
      Needs: the UI kit.
      Drawing: page «Design», P1 (the whole panel), P2 (on a phone), L1a and «L1, how A works»; a redraw is owed for the hover on L1 (the board still shows a preview while the pointer rests, which was not taken).
      Done when: opening the Theme panel, the owner sees a summary of the site's fonts and colours as they stand: the heading font and the body font, each name written in that font, the palette in light and dark, a filled and an outline button, and a card. A press on a part of the summary opens its setting beside the panel.
    - [ ] The presets and the simple choices: under the summary stand the ready-made presets and a few simple choices for the whole site, among them the corners as «Small corners» and «Large corners», «Spacing» for every section without a spacing of its own, and «All colours» for the theme's five colours in light and dark.
      Exists today: the theme suggestions (ready-made sets of the site's colours in light and dark), which set the colours (`applyThemePreset`), and the theme's fields (`panels/ThemePanel.svelte`).
      Needs: the summary.
      Drawing: page «Design», L2a, L3a and «L3a, Own»; a redraw is owed for the hover on «L3a, Own».
      Done when: under the summary the owner sees «Presets» (the current one, one more and «See all»), «Light and dark», «Accent», the two fonts, the corners as two sliders, «Spacing» (Compact, Normal or Airy) and «All colours». When the owner changes a font or a colour, the summary and the page show the change at once.
    - [ ] The style sheet on the canvas: a «Style sheet» switch at the head of the Theme panel lays one sheet over the canvas that shows the site's look as it stands, changing as the owner edits: the text styles, the colours in light and dark, the buttons and the section roles. A section role is the set of colours a section takes from the theme («Section theme»: Surface, Accent, Inverse, Soft, Muted, Deep or Highlighted cards).
      Exists today: no style sheet on the canvas.
      Needs: the summary.
      Drawing: page «Design», «L4, on» and «L4, off».
      Done when: the owner turns on the «Style sheet» switch and sees the site's sheet laid over the canvas with the seven section roles in it. With the switch off, each section on the page carries a chip naming its role.
    - [ ] «More settings» in the Theme panel: the theme's rarer settings stand together under «More settings», below the simple choices.
      Exists today: the theme's rarer fields among its folds (`panels/ThemePanel.svelte`).
      Needs: the presets and the simple choices.
      Drawing: page «Design», L6b.
      Done when: a press on «More settings» shows Motion, Form fields, Shadows, Background and icon, and «Reset to the template's look».
    - [ ] Motion in the Theme panel: a site-wide default entrance for every block and section without an animation of its own, with «none» and a speed (slow, medium, fast). An entrance is the animation a block or a section plays as it scrolls into view.
      Exists today: an entrance set on each block or section (the engine's `animations/core.js`, `menu/MotionFold.svelte`).
      Needs: «More settings».
      Drawing: page «Design», L6b.
      Done when: on the published page, every block without an entrance of its own plays the default entrance at the chosen speed, and a block with its own entrance keeps it. When the visitor's device asks for reduced motion, nothing moves.
    - [ ] Form fields in the Theme panel: one set of settings for the input fields of the form, newsletter and checkout blocks: their shape (square, round or pill), their look (a line, a box or filled), their border width and their colours.
      Exists today: no setting in the theme for the inputs; the form, the newsletter and the checkout draw their fields as the engine's blocks do (`blocks/form.js`).
      Needs: «More settings»; a schema change in the three places (`docs/SCHEMA.md`, `schema/` and the example data, in the same commit).
      Drawing: page «Design», L6b.
      Done when: the owner sets the form fields in the Theme panel and sees the inputs of the form, the newsletter and the checkout follow them on the published page.
    - [ ] Shadows in the Theme panel: a shadow scale, a few named shadows (none, soft, lifted, strong), that the box styles and cards pick from. A box style is a block's card style (its shadow, border and glass), used by the text box and the FAQ cards.
      Exists today: the box styles' own shadows (`menu/BoxStyle.svelte`, the engine's `box-style.js`).
      Needs: «More settings»; a schema change in the three places.
      Drawing: page «Design», L6b.
      Done when: the owner changes a named shadow in the Theme panel and sees every card and box style using it change on the published page. In a box style's settings, the owner can pick one of the theme's named shadows.
    - [ ] Background and icon in the Theme panel (decided 2 December 2026): the page's background colour and the site icon («Site icon», the small picture in the browser tab, set in the Site panel today) stand in the Theme panel's «Background and icon».
      Exists today: «Site icon» in the Site panel (`panels/SitePanel.svelte`).
      Needs: «More settings».
      Drawing: page «Design», L6b.
      Done when: a site icon set in the Theme panel shows in the browser tab of the published site, and the page background set there shows on every page.
    - [ ] Reset to the template's look: one press in the Theme panel brings back the colours, fonts and corners the site had from Urd's template. The button stands on the removal's red, the red the admin keeps for removals, in words and without the bin.
      Exists today: no reset of the whole theme.
      Needs: «More settings».
      Drawing: page «Design», L6b.
      Done when: «Reset to the template's look» brings back the template's colours and fonts in one publish, and undo and the publish history take it back.
  - [ ] 0.7.43.7 **Every other panel on the new design**: the insides of the panels and windows that the stages above did not rebuild, moved over to the new design one by one, a commit each. The new design of a panel or a window is the drawing agreed for it on the canvas «Urd admin, the agreed design», built from the UI kit's pieces. Most of them are not drawn yet: a step's «Drawing:» line names the page of that canvas where the part's dashed «To be drawn» board stands, and the round it is drawn in, one of the nine rounds that the canvas's page «Read first» lists in order. With them the row kit's icon buttons (the eye, the pencil, the copy and the rest) get their words beside them, as the AGENTS.md rule on words beside icons asks. The row kit is the set of shared rows every panel is built from (`editor/src/lib/rows/`).
    Done when: the steps below are delivered.
    - [ ] The pages list: the list of the site's pages in the Pages destination, rebuilt on the new design (round 2, agreed 11 December 2026). Each row holds the page's name, its marks and its address; a click on a row opens the page, a click held drags it, and the three dots at the end of every row open the row's menu, whose «Page settings» opens the page's settings in the Pages panel. No row has a gear, and the groups fold.
      Exists today: the Pages panel, a flat list with the eye, the arrow and the gear on each row (`panels/PagesPanel.svelte`, `panels/pages/HiddenRow.svelte`, `panels/pages/HideButton.svelte`).
      Needs: the UI kit. The menu's tree, «New», moving a row and «Deleted» are built with this step as 0.7.45.11 and 0.7.45.13.
      Drawing: page «Pages and Add», PL9R1.3 and PL9R2 to PL9R6 (the row at rest with «Redirects» at the list's foot, the marks' tooltips, Compact, a touch screen, the light version and the keys), PL9Mb (the row's menu), PL10c (the magnifying glass and «Not in search»), PL12a (the three dots) and PL13a (the address), with the sheet «Round 2 · The pages list and a page's settings».
      Done when: the owner opens Pages and sees each row as PL9R1 draws it: the name; its marks, the dot for unpublished changes and the brackets for parts to fill in, each with a short tooltip, the house on the front page, the closed eye on a hidden page and the struck glass on a page kept out of search; the address; and the three dots. A sub-page's address stands whole, and where the row has no room it is shortened from its start by whole parts, the page's own part kept, the whole address in a tooltip. The rows are 40 px at Comfortable and 32 px at Compact, 44 px on a touch screen with no gap between them, and the marks keep their contrast in the light themes. With the keys, the focused row is framed with no ring, Enter opens the page and Shift+F10 opens the row's menu. «Redirects» stands at the foot of the list, after «Deleted», with no count, and opens the Redirects window; and every control the list held before is still in it.
    - [ ] The search in the pages list: a search field above the list, beside «New», finds a page by its name or its address.
      Exists today: no search in the Pages panel; the pages found by the search in the top bar (0.7.43.1).
      Needs: «The pages list» above.
      Drawing: page «Pages and Add», PL14, with the sheet «Round 2 · The pages list and a page's settings».
      Done when: the owner types in the search and sees the matching pages in place of the list, each with where it stands and its address, the matched letters marked. The arrow keys walk the matches and Enter opens one; Escape empties the field and the list comes back as it was.
    - [ ] A page's settings, where they open: the settings of one page, rebuilt on the new design (round 2, agreed 11 December 2026), open inside the Pages panel in four tabs, Page, Shown, Search and Sharing, with «Pages» the way back and the page's name and its three dots in the head.
      Exists today: a page's settings in their dialog (`panels/pages/PageSettingsDialog.svelte`, `PageSettingsFields.svelte`, `PageSettingsStep.svelte`, `PageSettingsTable.svelte`, `lib/page-settings.js`).
      Needs: the UI kit, and «The pages list» above.
      Drawing: page «Pages and Add», PL11a (where they open) and PL9P1 (the head), with the sheet «Round 2 · The pages list and a page's settings».
      Done when: the owner presses «Page settings» in a row's menu, and the page's settings open inside the Pages panel on the tab they were left on, as PL11a draws them. «Pages» goes back to the list, and the three dots in the head open the row's menu. The page's name in the top bar and a page found by the search open them the same way. At phone width they stand in the Pages sheet the same way.
    - [ ] A page's settings, the four tabs: what each tab holds, rebuilt on the new design.
      Exists today: the same settings in the dialog's one list (`panels/pages/PageSettingsFields.svelte`).
      Needs: «A page's settings, where they open» above. «Under», the menu label, the site's share image and the role line are built with this step as 0.7.45.12, 0.7.45.14, 0.7.45.16 and 0.7.45.17, and the search preview with its counts as the step of 0.7.43.1.
      Drawing: page «Pages and Add», PG0b1 to PG0b5 (the four tabs), with the sheet «Round 2 · The pages list and a page's settings».
      Done when: the owner opens a page's tabs and sees Page with the name, the address and «Under», the page's language standing only as its place until after v1.0; Shown with «Hidden from visitors», «In the menu» (with «Shown in the menu», the menu label, the description and «Custom design») and «On this page» (the menu, the announcement bar and the footer); Search with the search title, the description and «Not in search»; and Sharing with the share image and where it comes from, and the sharing title and description, empty by default with the search ones in grey. A row that acts only after another choice shows only then: where visitors go while the page is hidden, the menu's rows while the page is in the menu, «Reached by» while the menu is off on the page. Every control the dialog held is still in a tab.
    - [ ] The Menu tab: the tab in the Design destination that sets the site's menu, a fold for each part of it (the menu's items, the logo, the layout and size, the colours, the phone, scrolling, the tools and the announcement), rebuilt on the new design.
      Exists today: the Nav panel (`panels/NavPanel.svelte`, `panels/nav/`).
      Needs: its drawing.
      Drawing: to be drawn; page «Design», «The Menu tab» (round 6).
      Done when: opened at desktop width and at phone width, the Menu tab looks as its agreed drawing shows it, and every control it held before is still in it.
    - [ ] The Footer tab: the tab in the Design destination that sets the site's footer, a fold for each part of it, its lists of links among them, rebuilt on the new design. «Back to top» stands as its last fold, moved there from Site with the same rows (ST2b, chosen 12 December 2026); its phone rows stand in Design › Phone.
      Exists today: the Footer panel (`panels/FooterPanel.svelte`); the «Back to top» button's rows in the Site panel (`panels/site/SiteToTop.svelte`).
      Needs: its drawing.
      Drawing: to be drawn; page «Design», «The Footer tab» (round 6); its «Back to top» fold drawn as ST2b.
      Done when: opened at desktop width and at phone width, the Footer tab looks as its agreed drawing shows it, «Back to top» its last fold with the rows it held in Site, and every control it held before is still in it.
    - [ ] The Phone tab: the tab in the Design destination that holds the whole site's settings for the phone (the navigation bar, the logo, the burger menu and the space between blocks), rebuilt on the new design.
      Exists today: the Phone panel as Design's Phone tab (`panels/PhonePanel.svelte`, `panels/phone/`).
      Needs: its drawing.
      Drawing: to be drawn; page «Design», «The Phone tab» (round 6), the settings it holds decided in words.
      Done when: opened at desktop width and at phone width, the Phone tab looks as its agreed drawing shows it, and every control it held before is still in it.
    - [ ] Content: the collections, their entries, the table and the import. Content is the destination that holds the site's collections, the lists of entries (each with a title, a date, a text, an image and a link) that a collection block shows on a page; there the owner edits a collection's entries, sees a collection as a table over the page, and imports entries from a CSV file. All of it is rebuilt on the new design, and the site's calendars and their meeting addresses move there from Site, beside the collections (decided 11 December 2026).
      Exists today: the Collections panel (`panels/CollectionsPanel.svelte`, `panels/collections/`); the site's calendars in the Site panel (`panels/SitePanel.svelte`).
      Needs: its drawing.
      Drawing: to be drawn; page «Content and Site», «Content: the collections, entries, table and import» (round 5).
      Done when: opened at desktop width and at phone width, Content looks as its agreed drawing shows it, the calendars beside the collections, and every control it held before is still in it.
      - [ ] The collections in a floating window, for the overview and a new product, as a block's settings float: a collection's entries and a new product open in a window over the canvas that the owner can drag. Postponed 19 November 2026 to be weighed together with collections used for publishing and showing articles, which the entry pages begin; the entry pages (v0.8) give every collection entry a page of its own.
        Exists today: the collections in their panel (`panels/CollectionsPanel.svelte`), and a window that floats over the canvas (`lib/FloatWindow.svelte`).
        Needs: the weighing with the entry pages (v0.8).
        Drawing: four directions on the canvas «Collections Window», none chosen: one window with the list and the product, an overview of cards, the product beside the list in the panel column, and a floating table.
        Done when: a collection's entries and a new product open in a floating window over the canvas, which the owner drags by its head while the page stays in view, laid out in the direction chosen when the entry pages are weighed.
    - [ ] The Site tab: the tab in the Site destination that holds the site's own settings, each in a fold, in the order of likely use: «The site» (its name), «Search and sharing» (the title format, the site's description and the share image), «Links», «Language and place», «Content width» and «Shop», rebuilt on the new design (round 4, agreed 12 December 2026). The site icon stands in Theme's «Background and icon», the contact details and the opening hours in Legal, the calendars in Content, the phone rows in Design › Phone, «Back to top» in Design › Footer and the analytics token in Urd settings' «This site»; none of them has a row in Site.
      Exists today: the Site panel (`panels/SitePanel.svelte`, `panels/site/`), with the site's name, title format, description and icon, a row to the Legal panel, the language and place, the content width, «Back to top», the calendars, the links and the shop.
      Needs: the UI kit. The share image is built with this step as 0.7.45.16.
      Drawing: page «Content and Site», ST1a, with the sheet «Round 4 · The Site tab: what goes in»; the parts dashed in it come with their milestones (the share image, the switches for search engines and AI agents, the side areas and the visitor texts).
      Done when: the owner opens the Site tab and sees the folds in the order above, each closed fold saying its values, «Links» its first names or «None», with no count. «Search and sharing» shows a sample line of the title its three-way choice forms, and a count beside the site's description, marked past 120 characters with nothing cut. «Shop» stands though the site has no shop. Opened at phone width it holds the same folds, and every control the Site panel held stands in this tab or in the place named above.
    - [ ] The Legal tab: the tab in the Site destination that holds what the law asks of the site, in four folds: «Who you are» (the country, the legal name, the numbers, VAT and the representative), «Contact» (the address, the phone, the email, «Contact details» and the opening hours), «Privacy» (what the site does with visitors' data and how long each kind is kept) and «Legal pages» (the privacy page, the terms of sale page and the legal notice page together), rebuilt on the new design (round 4, agreed 12 December 2026). Every fold and all three kinds of data are always shown, each saying when it applies.
      Exists today: the Legal panel (`panels/LegalPanel.svelte`, `panels/legal/ContactFields.svelte`, `lib/legal-model.js`), with who runs the site, its contact points, the privacy page and the terms of sale.
      Needs: the UI kit. The legal notice page, a country code on every phone number and the mark while the site sells are built with this step as 0.7.45.21.
      Drawing: page «Content and Site», LG1a.3 (the tab), LG2a.2 («Contact details» as cards), LG3a.3 and LG4a.2 (Postcode and Town, and the country list, on a phone), with the sheet «Round 4 · The Legal tab: what goes in»; the parts dashed in them come with their milestones (the opening hours, the legal notice's further details and the consent switch).
      Done when: the owner opens the Legal tab and sees the four folds. «Contact details», the contacts by role in place of the contact points, stand as cards that open in place. A «?» stands by the country, the numbers, VAT and the representative, and no other field has a tooltip. At phone width Postcode and Town stand side by side and the country list has «Find a country», and every control the Legal panel held is still in the tab.
    - [ ] The Legal tab's marks and pages: what a closed fold says, the yellow mark, and the rows of the pages with a role and of the keeping periods.
      Exists today: the yellow mark for the three reasons the law gives today, and the folds' states (`lib/legal-model.js`); the privacy page and the terms of sale chosen in the Legal panel.
      Needs: «The Legal tab» above.
      Drawing: page «Content and Site», LG1a.3, with the sheet «Round 4 · The Legal tab: what goes in».
      Done when: a fold missing one thing says «One thing is missing» and one missing two says «2 things are missing»; a whole fold says «Written from the site» or «Shown». The yellow mark stands on the fold's head, on the field it comes from, on the Legal tab and on Site in the rail, and it also lights while the privacy page does not name Cloudflare's own counting. A page with a role stands as the chosen page with «Open» and «Choose another page», or, while there is none, as «Create a privacy page», «Create a terms of sale page» or «Create a legal page» with «Choose a page». Each kind of data stands as a row that says its keeping period, «Not decided» while none is chosen, and opens its choices.
    - [ ] The Plugins tab: the tab in the Site destination that lists the plugins, the installed ones first and then «Found in plugins/», rebuilt on the new design (round 4, agreed 12 December 2026). A plugin's row is closed to one line at rest: its name, whole, its version, its switch, and in the mark's colour what it needs. A press opens one plugin at a time, with what it brings, what it needs and «Remove» at its foot.
      Exists today: the Plugins panel (`panels/PluginsPanel.svelte`), with the installed plugins, those found in the repo, the hosts each needs against the security headers live now, and a plugin added by its id.
      Needs: the UI kit. A plugin's own settings, its description, maker and guide, and the plugins' order are built with this step as 0.7.45.19.
      Drawing: page «Content and Site», PN1a.5 (the tab, a plugin opened and the removal) and PN3.3 (on a phone), with the sheet «Round 4 · The Plugins tab: what goes in»; the parts dashed in them come with their milestones (the WebAssembly line, «Starts after consent» and the gallery's place).
      Done when: the owner opens the Plugins tab and sees each plugin closed to one line, its switch turning it on or off from the next publish. A press opens one plugin; a host its headers lack shows as the exact `_headers` line with a copy button, or, where the live headers cannot be read, the row says so. «Remove», at the foot of the opened plugin on the removal's red, acts at its second press, which names the pages that hold the plugin's blocks or functions and says the files are deleted on the next publish. Adding by the folder's name shows only where the repo cannot be read, and «Find plugins» under the found group leads to the `urd-plugin` topic and the plugin guide. At phone width the whole tab stands in the half sheet with 44 px rows, and every control the Plugins panel held is still in the tab.
    - [ ] A plugin's failures in words, and the language packs: every failure stands on the plugin's row in the admin's words, and a language pack stands as a plugin.
      Exists today: the plugins' checks in the Plugins panel and the loader (`panels/PluginsPanel.svelte`, the engine's `plugins.js`).
      Needs: «The Plugins tab» above.
      Drawing: page «Content and Site», PN1a.5, with the sheet «Round 4 · The Plugins tab: what goes in».
      Done when: a missing header line, an engine too old, a broken manifest, a clash of ids, a plugin that cannot be loaded or lacks its `register()`, missing language files and a plugin that brings other than it declares each stand on its row in words, with the yellow mark on the row and on the Plugins tab, not on Site in the rail. A language pack stands as «Language pack: Svenska», says the admin's language picker offers it after the next publish, and leads to the Site tab's languages and to Urd settings' Language. The search in the top bar finds an installed plugin by its name and opens the tab at its row.
    - [ ] Redirects: the window that lists the site's redirects as an open table, each rule an old address, the address it sends visitors to and whether the move is permanent or temporary, every rule edited where it stands, rebuilt on the new design (round 4, agreed 12 December 2026). It opens from «Redirects» at the foot of the pages list, as a window over the page.
      Exists today: the redirects in their dialog (`shell/RedirectsDialog.svelte`, `lib/redirects-model.js`), with a pasted list, a CSV imported and exported, a * for a folder, web addresses as targets, and the rules that hide a page, loop or repeat marked.
      Needs: the UI kit, and «The pages list» above, whose foot holds the way in. Sorting, «Edit as text», «Replace» or «Keep the old one», every page under an address, where Urd's own rules came from, «Fix address» and «Open the page» are built with this step as 0.7.45.20.
      Drawing: page «The windows», RD1a.9 (the window and its states), and page «Pages and Add», PL9R1.3 (the way in), with the sheet «Round 4 · Redirects: what goes in».
      Done when: the owner presses «Redirects» at the foot of the pages list and the window opens, a «?» on each column's heading, the addresses on the site written without the leading slash, «Add redirect» at the table's foot adding an empty row, and «Paste list», «Import CSV» and «Export CSV» in the tool row. A faulty rule says why in a line under it, red for an error and amber for a warning. A search finds a rule, and rules ticked together go with «Remove selected». Near the host's limits a line says so in plain words. A redirect file written by hand is read in with a line saying how many rules came in, the lines it cannot use folded behind «Show more». Every control the dialog held is still in the window.
    - [ ] Redirects on a phone: the window as a full-height sheet, each rule a card drawn by its edge, the old address over its target with the arrow drawn inside.
      Exists today: the dialog at desktop width only (`shell/RedirectsDialog.svelte`).
      Needs: «Redirects» above.
      Drawing: page «The windows», RD5d.6, with the sheet «Round 4 · Redirects: what goes in».
      Done when: at phone width the owner opens Redirects and sees the search with «Sort» beside it, «Paste list», «Import CSV», «Export CSV» and «Edit as text» in two rows, each rule a card with its kind as a menu and the bin under it, and «Add redirect» in the lower right corner under the rules. A press on the menu opens a sheet with both kinds, each with a line on what it does. The bin acts at its second press: the first folds it out into a bright red «Remove?», and a press anywhere else folds it back. Every target is 44 px or more.
    - [ ] Updates, the headers and the release notes: the panel that compares the site's version of Urd with the newest release, lists what an update brings and runs it; the window that says in plain words what an update changes in the site's security headers, or what the owner must change by hand; and each release's notes. All of it is rebuilt on the new design as the Updates window, opened from the «Updates» row at the foot of the «Urd settings» panel.
      Exists today: the Updates panel, the headers' window and the release notes (`panels/UpdatePanel.svelte`, `panels/update/HeadersWindow.svelte`, `lib/ReleaseNotes.svelte`, `lib/ReadingWindow.svelte`).
      Needs: its drawing; the «Urd settings» panel (0.7.43.1), whose «Updates» row opens it.
      Drawing: to be drawn; page «Urd settings», «Updates, the headers and the release notes» (round 7).
      Done when: opened at desktop width and at phone width, Updates look as their agreed drawing shows them, and every control they held before is still in them.
    - [ ] The published history: the list of what waits to be published and of the publishes already made, with the way to undo the last publish, rebuilt on the new design.
      Exists today: the list of publishes with «Undo last publish» (`panels/HistoryPanel.svelte`).
      Needs: its drawing.
      Drawing: to be drawn; page «Urd settings», «The published history and a revert» (round 7).
      Done when: opened at desktop width and at phone width, the published history looks as its agreed drawing shows it, and every control it held before is still in it.
    - [ ] Saved drafts: the window, the marks and the look banner. A saved draft is the owner's unpublished work kept in the site's repository on a branch of its own, so another browser can open it (ADR-0032). The Drafts window shows in its tabs what stands in this browser alone, what is saved and what is live; its marks on the save state say whether the work is saving or saved and count what this browser alone holds; and the look banner stands over the canvas while a saved draft is looked at, naming the draft and offering to open it or go back. All three are rebuilt on the new design.
      Exists today: the Drafts window, its marks and the banner over a draft being looked at (`shell/DraftsWindow.svelte`, `shell/DraftsMarks.svelte`, `shell/LookBanner.svelte`).
      Needs: its drawing.
      Drawing: to be drawn; page «The windows», «Saved drafts: the window, the marks and the look banner» (round 7), decided in words in ADR-0032 decision 3.
      Done when: opened at desktop width and at phone width, the Drafts window, its marks and the look banner look as their agreed drawing shows them, and every control they held before is still in them.
    - [ ] The confirm dialog: the shared dialog that asks the owner to confirm before a step that cannot be undone, rebuilt on the new design.
      Exists today: the shared confirm dialog (`shell/ConfirmDialog.svelte`).
      Needs: its drawing.
      Drawing: to be drawn; page «The windows», «The confirm dialog» (round 7).
      Done when: opened at desktop width and at phone width, the confirm dialog looks as its agreed drawing shows it.
    - [ ] The setup wizard: the steps that ask for the site's name and two colours on the first visit to a freshly copied site, rebuilt on the new design.
      Exists today: the setup wizard (`shell/SetupWizard.svelte`).
      Needs: its drawing.
      Drawing: to be drawn; page «The windows», «The setup wizard» (round 7).
      Done when: opened at desktop width and at phone width, the setup wizard looks as its agreed drawing shows it, and every step it had before is still in it.
    - [ ] The keyboard shortcuts sheet: the sheet that lists every key the admin answers to, grouped by where each key works, rebuilt on the new design.
      Exists today: the sheet and its list of keys (`lib/ShortcutSheet.svelte`, `lib/shortcuts.js`).
      Needs: its drawing.
      Drawing: to be drawn; page «The windows», «The keyboard shortcuts sheet» (round 7); only the writing keys are drawn (page «Editing an element», W6).
      Done when: opened at desktop width and at phone width, the shortcut sheet looks as its agreed drawing shows it, and every key it listed before is still listed.
    - [ ] Attention cards on the canvas: the cards beside the phone view that name each section whose phone layout needs a review because the desktop changed under it, say what fell behind and when, and carry «Reviewed». They are rebuilt on the new design.
      Exists today: the attention cards (`lib/AttentionCards.svelte`).
      Needs: its drawing.
      Drawing: to be drawn; page «The canvas», «Attention cards on the canvas» (round 8).
      Done when: shown at desktop width and at phone width, the attention cards look as their agreed drawing shows them.
    - [ ] Words beside the row kit's icon buttons: each icon button of the shared rows, the eye, the pencil, the copy and the rest, shows its word beside the icon, as AGENTS.md asks for every icon that is not universal.
      Exists today: the row kit's icon buttons as icons alone (`lib/rows/IconButton.svelte`), named through `aria-label` and the drawn tooltip.
      Needs: the UI kit's rows.
      Drawing: page «The look», A5a.
      Done when: a test finds that every icon button of the row kit shows its word, apart from undo, redo, close, the bin and the help chip «?», which stand alone.
    - [ ] Every panel held by a test, and walked: the tests that hold the admin's colours, corners, sizes and motion to the shared tokens end with no file left on their lists of files still to move, and every panel is gone through by hand in the browser.
      Exists today: the tests that hold colours, corners, sizes and motion to the tokens, each with its list of files still to move (`tests/admin-colours.test.mjs`, `admin-corners.test.mjs`, `admin-sizes.test.mjs`, `admin-motion.test.mjs`).
      Needs: every step above.
      Drawing: none.
      Done when: a test finds no panel that draws outside the shared tokens of `editor/src/lib/admin-themes.js` and the UI kit's shared frame for panels and windows. Every panel, opened in the browser at desktop width and at phone width, still holds every control it held before.

  - [ ] 0.7.43.8 **The words, the guides and the last walk**: what closes the milestone once the admin is built: its texts in the three core languages (nb, en-GB and tr), the user guide and the setup guide following the new admin, the design pictures drawn again where their frame changed, and the eight tasks of 0.7.43.6 («The whole together») walked again on the built admin.
    Done when: the steps below are delivered.
    - [ ] The admin's texts in nb, en-GB and tr in parity: every text the built admin shows stands in the Norwegian bokmål (nb), British English (en-GB) and Turkish (tr) dictionaries, with the same variables in all three (the {…} names the admin fills in when it shows the text).
      Exists today: the admin dictionaries (`template/assets/engine/<version>/locales/admin/`), their parity held by `tests/i18n.test.mjs`.
      Needs: every stage above built.
      Drawing: none.
      Done when: with the admin's language set to nb, en-GB and tr in turn, every text of the built admin shows in that language, and the same variables stand in the three dictionaries.
      - [ ] «Image» as the one word (decided 1 December 2026): the admin's English says «image» for the owner's images everywhere, where the en-GB dictionary mixes «image» and «picture» today («Edit the image» on the canvas, «Edit the picture» in a panel).
        Done when: no string in the en-GB admin dictionary calls the owner's image a «picture».
    - [ ] The user guide and the setup guide follow the new admin, in English and Norwegian: the user guide shows a site owner how to use the admin, and the setup guide how to set up publishing through GitHub and Cloudflare Pages; both are rewritten for the built admin.
      Exists today: the guides under `docs/languages/`, written for the admin before its redesign.
      Needs: every stage above built.
      Drawing: none.
      Done when: a person who follows the two guides step by step in the built admin can carry out every step.
    - [ ] The design pictures drawn again where their frame changed: each design in the design picker is shown by a picture that a script draws.
      Exists today: the pictures drawn by `scripts/design-pictures.mjs`.
      Needs: the pickers (0.7.43.3).
      Drawing: none.
      Done when: every design picture whose frame changed is drawn again and shows as it stands in the built picker.
    - [ ] The last walk: the eight tasks walked on the built admin with Huginn. The eight tasks are the ones 0.7.43.6 counted on its board: a heading's colour, another design for a block, the space around a section, a new contact section, the site's fonts and colours, a setting found by search, undo, and the heading's colour again at phone size. Huginn is the tool that records each step of such a walk, as it did for the survey «Designing the admin».
      Exists today: the eight tasks and their counts on the board of the whole (0.7.43.6, delivered; page «Read first»).
      Needs: every stage above built.
      Drawing: W1 and W4 to W8 on the page «The shell», W2 on «Pages and Add» and W3 on «Design»; the tasks' counts on the board of 0.7.43.6, page «Read first».
      Done when: each of the eight tasks, walked on the built admin, takes no more actions than the board of 0.7.43.6 counted for it (3, 2, 2, 3, 7, 3, 1 and 4, in the order above), and the search task finds the setting it looks for.
    - [ ] `template/plugins/README.md` follows the new admin: the guide names the places a plugin's block shows in the admin (today the Properties panel, the element menu's Style with its Design row and the Pinned rows, which the redesign retires, and the Plugins panel, which becomes Site's Plugins tab) as the redesign leaves them.
      Exists today: the guide as written for the admin before its redesign (`template/plugins/README.md`).
      Needs: every stage above built.
      Drawing: none.
      Done when: every part of the admin that `template/plugins/README.md` names stands under that name in the built admin.
- [ ] **0.7.42 The layers panel** ([comparison/DESIGN.md](comparison/DESIGN.md#recommendations) D39, [comparison/ELEMENTS.md](comparison/ELEMENTS.md#open) E6; the audit of 22 October 2026): a panel that shows the whole page on the desktop canvas as a list. In the list every block can be found, named, put in order, locked and hidden, even a block that lies behind another. The milestone comes before 0.7.40, which builds on its list: there the layers list becomes a tree with a roving tabindex, where the Tab key reaches only the current row and the arrow keys move between the rows.
  Done when: the two steps below are delivered.
  - [ ] The tree: the panel shows the whole page as a tree, each section with its blocks under it, and a click on a block in the tree selects that block on the canvas. Each block has a name, shown in the list and changed by a double-click on it. The name is either a new field on the block (an additive field: a new optional field, which data saved before it simply lacks) or the block's anchor name from 0.7.27.2, the name a link uses to land on the block. A row dragged in the list changes the order: a dragged block changes the stacking order of the blocks, which block lies in front of which, and a dragged section changes the order of the sections on the page. Each row carries a mark when its block has an animation, is pinned (kept in view while the page scrolls, «Pin while scrolling»), is hidden on the phone, is locked, or is hidden (the block's hidden flag of v0.8 AR-5, once that is built).
    Exists today: the page outline beside the phone (`editor/src/panels/phone/PhoneOutline.svelte`, 0.7.3.24), which lists every section and its blocks, selects a block by a click, orders the blocks on the phone by drag and marks the pinned blocks and those hidden on the phone.
    Needs: the shell (0.7.43.1), where the panel has its place; a schema change in the three places if the name is a field of its own.
    Drawing: none on the agreed canvas.
    Done when: a click on a block in the list selects it on the canvas; a block renamed by double-click keeps its name after a reload; a block dragged above another in the list moves in front of it on the canvas in one undo step, and a dragged section moves on the page; and a block with an animation, pinned, hidden on the phone or locked shows that mark in the list.
  - [ ] Lock, hide and opacity: three new controls for each block. A lock stops the block from being dragged, resized, nudged (moved by the arrow keys) or deleted, and is kept as an additive `locked` field on the block. A block can be hidden in the editor, so the owner can work on what lies behind it, while the published page still shows it as before. And each block gets an opacity, how see-through it is.
    Exists today: none of the three on a block.
    Needs: the tree; a schema change in the three places for `locked` and the opacity.
    Drawing: none on the agreed canvas.
    Done when: a locked block cannot be dragged, resized, nudged or deleted until it is unlocked; a block hidden in the editor leaves the canvas and still shows on the published page; and a block at half opacity shows so on the published page.

- [ ] **0.7.45 Admin features built with their panels**: admin features whose panel is rebuilt in the admin's redesign, 0.7.43. Each feature is built together with its panel, not after it, so that no panel is rebuilt twice. The «Needs:» line of each step names the part of 0.7.43 it is built with.
  Done when: every step below is delivered.
  - [ ] 0.7.45.1 **Restore an earlier publish** (the audit of 22 October 2026): the History panel lists the site's publishes, and from it the owner restores the whole site, or one page, as it stood after any one of them. A restore is a forward commit, as «Undo the last publish» is: a new commit on top of the history that sets the files back, so nothing is erased from the history. The panel also shows what each publish changed.
    Exists today: the list of publishes with «Undo last publish» (`editor/src/panels/HistoryPanel.svelte`, `template/functions/api/github/history.js` and `revert.js`), the undo leaving an Urd update alone (0.7.37.1).
    Needs: built with «The published history» in 0.7.43.7.
    Drawing: to be drawn; page «Urd settings», «The published history and a revert» (round 7).
    Done when: after the owner restores one page from the third-latest publish and the site has deployed, the published site shows that page as it stood then, and the other pages are unchanged. A deleted page comes back the same way. The restore can itself be undone. Each publish in the list shows the pages it changed.
  - [ ] 0.7.45.2 **Undo the last Urd update** (the audit of 22 October 2026): a button «Undo the update» in the Updates panel takes the site back to the Urd version it had before the last update. It is a forward revert: a new commit that reverses the update's commit, so the history keeps both.
    Exists today: the Updates panel and the updater (`panels/UpdatePanel.svelte`, `state/updater.svelte.js`, `template/functions/api/github/update.js`), with no undo of an update.
    Needs: built with «Updates, the headers and the release notes» in 0.7.43.7.
    Drawing: to be drawn; page «Urd settings», «Updates, the headers and the release notes» (round 7).
    Done when: undoing an update from the Updates panel brings back the previous engine, `urd.json` and Urd-owned files (the files `urd.json` lists under `ownedPaths`, which an update replaces) in one commit while the content stays as it is, and the panel then offers the update again.
  - [ ] 0.7.45.3 **Fetch the current version again**: a button «Fetch again» in the Updates panel writes once more the Urd-owned files of the version the site already runs. It is for a site where some of these files have gone missing or been altered. A file that has been edited by hand is shown with a choice: replace it, or keep it.
    Exists today: the Updates panel and the updater, as above; a version is fetched only when a newer one is out.
    Needs: built with «Updates, the headers and the release notes» in 0.7.43.7.
    Drawing: to be drawn; page «Urd settings», «Updates, the headers and the release notes» (round 7).
    Done when: on a site with one engine file removed and another edited by hand, «Fetch again» brings the removed file back and offers the choice for the edited one, all in one commit. No file in a user path (the owner's own files, listed under `userPaths` in `urd.json`) is touched.
  - [ ] 0.7.45.4 **One editing size per site, shared between editors**: the editing size is the screen size the desktop canvas is drawn at, which is the owner's own window, a common screen size, a width the owner sets, or a ratio. The site gets one editing size in site.json, which every person who edits the site starts from, and each browser can still choose its own on top of it (Wix Studio keeps the editing size as a site setting).
    Exists today: the editing size kept in each browser (`urd-admin-screen` in `editor/src/state/preview.svelte.js`); a site with several editors through `ALLOWED_LOGINS`.
    Needs: a schema change in the three places; the «Urd settings» panel (0.7.43.1), which holds the settings a site shares between its editors.
    Drawing: none on the agreed canvas.
    Done when: two editors signed in from different browsers see the same editing size on first opening; a change made by one is published with the site and reaches the other after a reload; and a browser's own choice overrides it for that browser only.
  - [ ] 0.7.45.5 **Board handover** ([comparison/FEATURES.md](comparison/FEATURES.md#open) C95, C115; the comparison of 11 October 2026, the audit of 22 October 2026 and the map round of 28 November 2026): an association's board, the people elected to run it, changes every year, so access to the site must follow the role, not the person. The steps below hand the site from one board to the next without losing access.
    Exists today: who signs in is the list `ALLOWED_LOGINS` in the Pages settings (0.7.43.1.1); the setup guide under `docs/languages/`.
    Needs: built with the Access tab (0.7.43.1) and the guides (0.7.43.8).
    Drawing: page «Content and Site», AC1a.3 (the checklist, each row's two-step sign-in and «Can contribute», dashed until this item), AC3a.6 (as a contributor, on a phone) and AC4.2 (a contributor's «Save as draft» and «Suggest publishing»), with the sheet «Round 4 · Access: what goes in».
    Done when: the four steps below are delivered.
    - [ ] The «new board term» checklist, in admin and in the setup guide: a list of what an association sets up and checks when a new board takes over. The repo lies in a GitHub organisation of the association, with at least two owners and two-factor authentication (2FA) required. The Cloudflare super administrator, the one member of the Cloudflare account who can manage billing and members, is an association mailbox. The .no domain is registered on the association's organisation number (Norid, which registers .no domains, accepts FLI, the organisation form of an association, club or institution). `ALLOWED_LOGINS`, the list of GitHub usernames allowed to sign in, is updated in the Pages settings for the new board, and the form recipients are reviewed. Role addresses on the association's domain (styret@, leder@, kasserer@: Norwegian for the board, the chair and the treasurer) are forwarded to the current holders through Cloudflare Email Routing, and are changed in the same step as the logins. It also names the site's sign-in app and Cloudflare's GitHub connection, both held by the organisation, and pointing Cloudflare at the repository after a move; in the admin it stands under «Hand over the site» in Access (decided 11 December 2026).
      Done when: the checklist stands in the admin and in the setup guide. A test site has been handed over by the checklist from one GitHub account to another without losing access. A mail sent to a role address reaches the new holder and not the old one.
    - [ ] The rights and a move of the repo, in the setup guide: a table of which GitHub role and which `ALLOWED_LOGINS` entry gives which right (edit, publish, update). The guide also says that the GitHub OAuth app, the app through which the admin signs in with GitHub, is held by the organisation, and how the Pages project and its values (its environment variables, such as the repo's name) are re-pointed after the repo or the account moves.
      Done when: the setup guide's table names the right each role gives. After the repo moves to another account and the OAuth app and the Pages project are re-pointed by the checklist, the owner publishes from the admin and the change shows on the published site.
    - [ ] Two-step sign-in shown: the checklist asks the organisation to require two-step sign-in, and each row in Access shows the person's status where GitHub tells it to the site's app.
      Done when: on a test organisation that requires it, each row says «Two-step sign-in: On»; where GitHub does not tell the app, the row says «Not known». What GitHub tells an app on one repository is confirmed against GitHub when this is built.
    - [ ] «Can contribute»: a second level beside «Can publish», for the logins on a second list at Cloudflare. A contributor works on pages and templates, with «Save as draft» and «Suggest publishing» where «Publish» stands, the saved drafts opened to them (ADR-0032 decision 1); someone who can publish sees a suggestion first in the Publish menu and publishes it. It takes the place of a viewer level, not taken 12 December 2026.
      Done when: a login on the second list signs in, edits a page and sees «Save as draft» and «Suggest publishing» in place of «Publish», and cannot publish. After «Suggest publishing», someone who can publish sees the suggestion first in the Publish menu, opens it and publishes it. Access lists the contributor under «Can contribute» with what they last suggested.
  - [ ] 0.7.45.6 **A button for a new site to start from a whole blank page, and a choice of full page templates** ([comparison/FEATURES.md](comparison/FEATURES.md#open) C126; the comparison of 19 October 2026): a new site starts from one blank page or from a full page template, a whole page built from ready-made sections. With them comes a start-over action that clears the content and keeps the theme.
    Exists today: the setup wizard and the page presets (`editor/src/shell/SetupWizard.svelte`, the engine's `page-presets.js`).
    Needs: built with «The setup wizard» and «The pages list» in 0.7.43.7.
    Drawing: to be drawn; page «The windows», «The setup wizard» (round 7).
    Done when: a new site can be started from a blank page or from a full page template. «Start with blank pages» empties the pages and keeps the theme, the nav and the footer. The emptying can be undone through the publish history.
  - [ ] 0.7.45.7 **Touch-friendliness for the admin**: the admin made usable with a finger on a touch screen. Dragging and dropping, the resize handles, the parts that show only while a mouse pointer hovers (the toolbars, the guide lines) and the panels must all work by touch.
    Exists today: the admin laid out for a desktop window and a pointer; the shell on a phone and the text tools on a phone are steps of 0.7.43.1 and 0.7.43.2.
    Needs: built with those two steps.
    Drawing: page «The shell», the phone and tablet boards and W5; page «Editing an element», the five boards named «Phone».
    Done when: a page can be built, edited and published on a touch screen.
    - [ ] To be weighed: a wheel of settings that opens when the owner holds the pointer or a finger down anywhere. It would serve blocks and sections first, and could perhaps replace much of the other chrome, the editor's own bars and handles drawn over the page.
      Done when: weighed, written into this item as a step with its own criterion, or left out with the reason.
  - [ ] 0.7.45.8 **A content-only editing mode**, to be weighed (WordPress 7.0 content-only patterns, Webflow's Marketer role, Framer's content editors; the audit of 22 October 2026): a mode in which layout and style are locked, so a new board can edit the content without breaking the design. The mode is tied to chosen logins, so the list of who may sign in holds content editors beside full editors.
    Exists today: one kind of editor; every login on `ALLOWED_LOGINS` edits everything.
    Needs: the weighing; if built, the Access tab (0.7.43.1).
    Drawing: none on the agreed canvas.
    Done when: weighed and either built or recorded with the reason; if built, a login listed as a content editor opens the editor with layout and style locked, while a full editor's login does not.
  - [ ] 0.7.45.9 **A media library panel** ([comparison/FEATURES.md](comparison/FEATURES.md#open) C11; the audit of 22 October 2026): a panel for the site's `media/` folder, where its uploaded pictures and files are kept. It shows what the folder holds, which files nothing uses, and how large each file is. When the owner adds an image, a picker offers the images already uploaded, so one is reused rather than uploaded again. Files can be renamed and deleted, and bulk actions act on several files at once. Each file gets a title and an alt text, the words a screen reader reads aloud for a picture. A file is uploaded by dropping it on the panel or pasting it. It belongs to the performance and image work.
    Exists today: the listing the panel reads, every file in `media/` with its size and blob sha (`GET /api/github/media`, `template/functions/api/github/media.js`, since 0.7.10.28), which the Updates panel's Media group uses to count the files at the root of `media/` and tidy them into the folder of their kind (`panels/UpdatePanel.svelte`; the plan in `lib/media-tidy.js`, run by `state/publish.svelte.js`); the uploads themselves are trimmed and compressed in `state/media.svelte.js`.
    Needs: built with Content in 0.7.43.7. The list of the images that lack alt text, edited in one view, is the audit panel's (0.7.46.1); the media library marks the same images.
    Drawing: none on the agreed canvas.
    Done when: the panel lists every file in `media/` with its size and marks the unused ones and the images without alt text; an image already uploaded is picked from the library when adding one, with no second upload; a file renamed or deleted in the panel is renamed or removed at publishing, with the content that uses a renamed file following it; and a file dropped or pasted onto the panel is uploaded.
  - [ ] 0.7.45.10 **A QR code per page** ([comparison/FEATURES.md](comparison/FEATURES.md#open) C119; the comparison of 19 October 2026): a page's Sharing tab offers its address as a QR code, downloaded as an SVG file. The code is drawn by a QR encoder of Urd's own, which only the admin loads.
    Exists today: the encoder that the contact block's QR design brought (`qr.js` in the engine, 0.7.24.5).
    Needs: built with «A page's settings, the four tabs» in 0.7.43.7.
    Drawing: page «Pages and Add», PG0b5 (the QR code in the Sharing tab, dashed until this step).
    Done when: a downloaded QR code scans to its page on two phone camera apps, the encoder's tests match known codes, and no visitor page loads the encoder.

  - [ ] 0.7.45.11 **Pages as the menu's tree** (round 2, agreed 11 December 2026): Pages shows the whole menu in its place, its links and its submenus included, then the pages not in the menu, the system pages and the deleted ones. Pages and Design › Menu hold one tree, four levels deep, and a change in one shows in the other.
    Done when: the two steps below are delivered.
    - [ ] The tree and «New»: the pages list shows the menu's tree, and «New» makes a page, a link or a submenu, an entry that is not clickable and only groups the entries under it.
      Exists today: a flat list of pages (`panels/PagesPanel.svelte`); the menu's tree only in Design › Menu, three levels under the bar (`panels/nav/NavItems.svelte`, `site.nav.items`); an item that only opens its submenu, «No link (only opens the submenu)», on an item that already has one.
      Needs: built with «The pages list» in 0.7.43.7.
      Drawing: page «Pages and Add», PL9R1 (the tree and its groups), PL9N («New») and PL9P (the settings of a menu link and a submenu).
      Done when: the owner opens Pages and sees the menu's entries in their order and nesting, a link to a section or another site among them with its short address («Hjem › Bli medlem», «facebook.com»), then «Not in the menu», «System pages» and «Deleted». «New» makes a page, which lands in «Not in the menu», a link, or a submenu. A link's and a submenu's three dots open their settings in the Pages panel as PL9P2 and PL9P3 draw them. A change made in Pages shows in Design › Menu and the other way round, down to the fourth level.
    - [ ] Moving an entry: by the drag, by «Move» in the row's menu and by the keys.
      Exists today: rows moved by the row kit's drag in Design › Menu (`lib/rows/row-drag.svelte.js`, `panels/nav/NavItems.svelte`); none in Pages.
      Needs: the tree and «New» above.
      Drawing: page «Pages and Add», PL9D (the drag, its drops in its note), PL9T («Move to…»), PL9Mb (the «Move» submenu) and PL9R6 (the keys).
      Done when: a row held and dragged shows its ghost under the pointer and the ghost where it lands, never a line unless «Moving rows: Line» is chosen in Urd settings. Dropped on the middle of an entry it lands under it, as its first where the entry has none, the entry gaining its fold arrow; on an entry's upper or lower third it lands before or after it; left of the indent it lands one level out. «Move» holds «Move up», «Move down», «Move out of …», «Move to…» (a window by the row with a search, «Top level» first and the entry's own parent greyed with «Its place now») and «Take out of the menu». Alt+→ puts the row under the entry above it and Alt+← takes it out of its parent. Every move is one undo step.
  - [ ] 0.7.45.12 **A page under another page** (round 2, decided 5 and 6 December 2026; [comparison/FEATURES.md](comparison/FEATURES.md#1-pages-and-site-structure) «A page under another page, its address nested»): a page can stand under another, its address nested under its parent's, the old address kept working by a 301 redirect.
    Exists today: one level of addresses, a page's `slug` in `site.pages`; the tree only in the menu; redirects written at publishing from `content/redirects.json`, with the old address kept when a page's address changes (ADR-0015).
    Needs: built with «A page's settings, the four tabs» and 0.7.45.11; the page's parent added in the three places a schema change is made.
    Drawing: page «Pages and Add», PG0b1 («Under»), PL13a (the nested address), and PL9Mb's note (deleting and hiding a parent).
    Done when: the owner sets «Styret» under «Om oss», and its address becomes /om-oss/styret while /styret keeps working. Deleting «Om oss» asks where its visitors go, and the pages under it move up into its place, lit once as they land, their addresses shortened with the old ones kept working, all of it one undo step. Hiding «Om oss» asks once where its visitors go and hides every page under it; showing it again shows them again, while a page hidden on its own stays hidden.
  - [ ] 0.7.45.13 **«Deleted» with «Restore»** (round 2, decided 5 December 2026; [comparison/FEATURES.md](comparison/FEATURES.md#1-pages-and-site-structure) «Deleted pages kept to restore»): a group at the foot of Pages holds each deleted page with «Restore» until a publish takes it off the site; after that, the published history brings it back (0.7.45.1).
    Exists today: «Delete the page» asks where its visitors go, and undo takes it back; after a publish only git keeps it (`panels/pages/PageSettingsFields.svelte`).
    Needs: built with «The pages list» in 0.7.43.7.
    Drawing: page «Pages and Add», PL9R1 («Deleted», closed, at the foot) and its note.
    Done when: the owner deletes a page and finds it under «Deleted» at the foot of Pages; «Restore» brings it back as it stood. After a publish the page leaves «Deleted», and restoring an earlier publish from the published history brings it back.
  - [ ] 0.7.45.14 **A menu label apart from the page's name** (round 2, decided 9 December 2026; [comparison/FEATURES.md](comparison/FEATURES.md#1-pages-and-site-structure) «A menu label apart from the page's title»): the label a page has in the menu, set in the page's Shown tab, empty by default so that the menu follows the page's name.
    Exists today: the menu item's own label, written as the page's name when the page joins the menu and changed only in Design › Menu (`site.nav.items[].label`).
    Needs: built with «A page's settings, the four tabs» in 0.7.43.7.
    Drawing: page «Pages and Add», PG0b2 (Shown, «In the menu»).
    Done when: the owner opens a page's Shown tab and sees «Menu label» empty, the page's name in grey as what the menu says. A label typed there changes the menu's entry and stands in Design › Menu as the same value; emptied, the menu follows the page's name again.
  - [ ] 0.7.45.15 **A menu entry's custom design** (round 2, decided 6 and 9 December 2026, named 11 December 2026; [comparison/SETTINGS.md](comparison/SETTINGS.md#navigation-or-menu), the rows for an item's own colours, type, icon, badge and dropdown): «Custom design», an advanced switch in an entry's «In the menu», turns on the entry's own settings, for it or for the entries under it, starting from the whole menu's.
    Done when: the two steps below are delivered.
    - [ ] This entry: the settings of one entry's own look.
      Exists today: an item of the top level shown as «Plain» or «Button» (`item.look`, `panels/nav/NavItems.svelte`); the rest for the whole menu (`panels/nav/NavColours.svelte`, `panels/nav/NavLayout.svelte`).
      Needs: built with 0.7.45.11; the entry's settings added to the menu's schema in the three places, each optional so a built site keeps its look.
      Drawing: page «Pages and Add», PL9P3, «This entry».
      Done when: with «Custom design» turned on for an entry, «This entry» holds «Shown as» (Plain or Button), «Icon» (with «Icon only» once one is chosen), «Badge» (with its colour once it has words), «Link hover» (with its glow strength and effect colour for the hovers that have them), «Text colour», «Text colour on hover», «Text size», «Weight» and «Shown on» (Both, Screen or Phone). Each changes that entry alone on the site, at desktop and phone width, and starts from the whole menu's value. Turned off, the entry takes the whole menu's look again, and its own values are kept for the next time.
    - [ ] Its entries: the settings of one submenu's own look.
      Exists today: the submenu's design, how it opens, its columns and its pills' colour, set for every submenu at once (`panels/nav/NavItems.svelte`, `site.nav.style`).
      Needs: «This entry» above.
      Drawing: page «Pages and Add», PL9P3, «Its entries».
      Done when: with «Custom design» turned on for an entry with a submenu, «Its entries» holds «Design», «Opens» and «Columns», the pills' colour with «Pills», and the side menu's rows on a side menu; each changes that submenu alone on the site.
  - [ ] 0.7.45.16 **The site's share image** (round 2, decided 5 December 2026; [comparison/FEATURES.md](comparison/FEATURES.md#2-seo-and-ai-search) «Open Graph and social share images»): «Share image» in Site, 1200 by 630, is what every page without its own is shared with, the site icon standing in where neither is chosen. A page's Sharing tab shows which image it is shared with and where it comes from.
    Exists today: a share image per page («Sharing image» in a page's settings) and the site icon standing in (`seo.js`); no image for the whole site.
    Needs: built with «A page's settings, the four tabs» and the Site tab in 0.7.43.7; the image added to `site` in the three places a schema change is made.
    Drawing: page «Pages and Add», PG0b5, and page «Content and Site», ST1a («Search and sharing», the share image dashed until this step).
    Done when: the owner sets «Share image» in Site, and a page without its own is shared with it; the page's Sharing tab shows it with «From Site › Share image» and «Choose an image for this page». Where neither is chosen, the page is shared with the site icon. How the share looks in a message app follows in v0.8, which writes the share tags into the published pages.
  - [ ] 0.7.45.17 **A page's role shown in its settings** (round 2, decided 9 December 2026): a page with a role, the privacy page, the terms or the checkout (later the 404 page), shows a quiet line under its name in its settings, with the way to where the role is set.
    Exists today: the roles set in their own places (the Legal panel's privacy page and terms, the shop's checkout page), with nothing shown on the page itself.
    Needs: built with «A page's settings, the four tabs» in 0.7.43.7.
    Drawing: page «Pages and Add», PG10a, drawn again in round 3 with PG0b1's head.
    Done when: the owner opens the privacy page's settings and sees «The site's privacy page» under its name with «Site › Legal», which opens the place where it is set; a page without a role shows no line.
  - [ ] 0.7.45.18 **Your settings follow you** (round 4, decided 11 December 2026; [ADR-0030](adr/0030-admin-designs.md) decision 2, [ADR-0032](adr/0032-saved-drafts-on-a-branch-of-their-own.md) decision 1): the settings under «You» in Urd settings are kept in one file per login on the drafts branch, `urd-drafts`, and read at sign-in, so they open the same on every computer the person signs in on. The browser's own copy serves on the local server and while signed out. In a public repository anyone can read the file, so it holds only the admin's look and habits.
    Exists today: the settings kept in each browser, stored only where they differ from their defaults (`lib/settings-model.js`); the drafts branch and its function (`template/functions/api/github/drafts.js`).
    Needs: built with the «Urd settings» panel in 0.7.43.1.
    Drawing: none; the panel as US1a to US4a draw it, on the page «Urd settings».
    Done when: the owner, signed in on one computer, sets «Colour theme» to «Dusk», signs in on another and finds the admin in «Dusk». Signed out, or on the local server, the admin uses the settings this browser holds, and nothing is written to the branch. The file holds nothing but the settings under «You».
  - [ ] 0.7.45.19 **A plugin's own settings and its details** (round 4, decided 11 and 12 December 2026): a plugin may have settings for the whole site, shown in its row in the Plugins tab, and three optional details in its manifest; and the list of plugins keeps an order the owner sets.
    Done when: the three steps below are delivered.
    - [ ] A plugin's own settings: a plugin declares settings for the whole site in its manifest, under the field contract the blocks use; they stand in a fold, «Settings», inside its opened row, or in a window where the manifest asks for one.
      Exists today: settings only on a plugin's block, through the field contract or a config panel (`template/plugins/README.md`); no settings for the whole site.
      Needs: built with «The Plugins tab» in 0.7.43.7; the manifest's field and where the values are kept added in the three places a schema change is made; the plugin guide says how.
      Drawing: page «Content and Site», PN2a.2 (the fold) and PN2b (the window), with the sheet «Round 4 · The Plugins tab: what goes in».
      Done when: a test plugin that declares a colour setting shows it in the «Settings» fold of its row, a value set there reaches the plugin on the published site, and a plugin whose manifest asks for a window opens one from its row instead. A site saved before the field keeps working.
    - [ ] A plugin's description, maker and guide: three optional fields in the manifest, shown in the opened row.
      Exists today: the manifest's name, names, version and what it provides (`template/plugins/README.md`, `docs/SCHEMA.md`).
      Needs: built with «The Plugins tab» in 0.7.43.7; the three fields added in the three places a schema change is made.
      Drawing: page «Content and Site», PN1a.5 («Map with Mapbox» opened).
      Done when: a plugin with the three fields shows its description, «By» its maker and a link to its guide in its opened row; a manifest without them loads as before.
    - [ ] The plugins' order: the list keeps the order the plugins load in; a row is pressed, held and dragged to change it, and the order decides which plugin wins a clash. A plugin added later joins at the bottom.
      Exists today: the plugins load in the order of `enabled` in `plugins/plugins.json`, which the owner cannot change in the admin.
      Needs: built with «The Plugins tab» in 0.7.43.7; the row kit's drag (`lib/rows/row-drag.svelte.js`).
      Drawing: page «Content and Site», PN1a.5, with the sheet «Round 4 · The Plugins tab: what goes in».
      Done when: the owner drags a plugin above another, publishes, and the published site loads them in that order; of two plugins that give a block the same id, the one higher in the list wins, and the other's row says so.
  - [ ] 0.7.45.20 **Redirects' new functions** (round 4, decided 11 and 12 December 2026; [comparison/FEATURES.md](comparison/FEATURES.md#open) «URL redirects (301 and 302)»): what the redesigned Redirects window adds to today's redirects.
    Done when: the five steps below are delivered.
    - [ ] Sorting and the list as text: a press on a column heading sorts the rules by it and a second press the other way, its arrow showing which; on a phone «Sort» beside the search. «Edit as text» shows the whole list as text, one rule a line, with «Save» and «Cancel».
      Exists today: the rules in the order they were added (`lib/redirects-model.js`); a pasted list read line by line in the same model.
      Needs: built with «Redirects» in 0.7.43.7.
      Drawing: page «The windows», RD1a.9 (the headings' arrows, «Edit as text» pressed) and RD5d.6 («Sort»).
      Done when: a press on «Goes to» sorts the rules by their target and a second press turns the order round, and «Sort» does the same on a phone. «Edit as text» shows every rule as a line; a line changed and saved changes its rule, and «Cancel» leaves the list as it was.
    - [ ] «Replace» or «Keep the old one»: a pasted or imported rule whose old address is already in the list asks which to keep, and the rules not in the pasted list stay.
      Exists today: a paste or an import adds its rules and marks an old address that repeats (`lib/redirects-model.js`).
      Needs: «Sorting and the list as text» above.
      Drawing: page «The windows», RD1a.9 («A pasted list, before it lands»).
      Done when: the owner pastes a list holding an old address already in the window, and the preview shows that rule with «Replace» and «Keep the old one»; after «Add» the choice holds, and every rule that was not in the pasted list is still there.
    - [ ] Every page under an address: the old address's list offers, for an address with pages under it, «blogg and every page under it», and the target's list then offers each page as «each to the same page under it» or «all to this page». When two such rules take the same address, Urd writes the narrower one first in the host's file by itself.
      Exists today: a * as the last part of an old address takes the folder, carried on to the target by a * of its own; the rules with a * are written in the order they were added (`lib/redirects-model.js`).
      Needs: «Sorting and the list as text» above.
      Drawing: page «The windows», RD6c.2, with the sheet «Round 4 · Redirects: what goes in».
      Done when: the owner picks «blogg and every page under it» and «nyheter, each to the same page under it», publishes, and /blogg/2024/sommer goes to /nyheter/2024/sommer; with «all to this page» it goes to /nyheter. With a rule for «blogg/2024» and every page under it added later, /blogg/2024/sommer goes where that rule says. A typed * does the same, and «Edit as text» and the CSV keep it.
    - [ ] Where Urd's own rules came from: a rule Urd makes when a page moves or is hidden says so in a line under it, «Created when Styret moved under Om oss.», the pages picked out.
      Exists today: the rules Urd makes when a published page's address changes or a page is deleted or hidden (`state/site.svelte.js`), saved like the owner's own.
      Needs: built with «Redirects» in 0.7.43.7; an optional field on a rule for where it came from, added in the three places a schema change is made.
      Drawing: page «The windows», RD1a.9.
      Done when: after the owner moves «Styret» under «Om oss», its rule in Redirects shows the line naming both pages; a rule the owner made shows none, and redirects saved before the field load and publish as before.
    - [ ] «Fix address» and «Open the page»: a rule that leads to no page on the site, where a page close to it is clear, says «Did you mean kontakt?» with «Fix address» in the line, as does a rule at the start of a chain of redirects; a rule that hides a page the site shows offers «Open the page».
      Exists today: the rules that hide a page, loop or repeat marked in the window (`lib/redirects-model.js`, `shell/RedirectsDialog.svelte`).
      Needs: built with «Redirects» in 0.7.43.7.
      Drawing: page «The windows», RD1a.9.
      Done when: a rule to «kontak» says «Did you mean kontakt?», and «Fix address» puts «kontakt» in as one undo step; a rule whose target redirects again gets the chain's end the same way; a rule from «om-oss» while «Om oss» is shown offers «Open the page», which opens that page's settings.
  - [ ] 0.7.45.21 **The Legal tab's new parts** (round 4, decided 11 and 12 December 2026): a legal notice page, a country code on every phone number, and the yellow mark while the site sells.
    Done when: the three steps below are delivered.
    - [ ] A legal notice page: a third page with a role, the legal notice (an imprint, the page some countries' laws ask for that says who runs the site), created or chosen in «Legal pages» beside the privacy page and the terms of sale page.
      Exists today: two pages with a role in the Legal panel, the privacy page and the terms of sale (`lib/legal-model.js`); a page's role line, planned in 0.7.45.17.
      Needs: built with «The Legal tab's marks and pages» in 0.7.43.7; the role added in the three places a schema change is made.
      Drawing: page «Content and Site», LG1a.3 (the legal notice page's row, dashed until this step).
      Done when: the owner presses «Create a legal page», and a page with the legal notice's role is made and stands in «Legal pages» with «Open» and «Choose another page»; its settings show its role line.
    - [ ] A country code on every phone number: an optional short field before each phone number, in «Contact» and in each contact's details.
      Exists today: one field for each phone number (`panels/legal/ContactFields.svelte`).
      Needs: built with «The Legal tab» in 0.7.43.7; the field added in the three places a schema change is made.
      Drawing: page «Content and Site», LG1a.3 and LG2a.2.
      Done when: the owner types +47 before a phone number and the site shows the number with it wherever it shows the number; a number saved before keeps working as it was.
    - [ ] The mark while the site sells: while the site sells, through a checkout or a payment block, the yellow mark also asks for the phone, and for the org.nr. where the chosen country's law asks for it.
      Exists today: the yellow mark for the three reasons the law gives today (`lib/legal-model.js`).
      Needs: built with «The Legal tab's marks and pages» in 0.7.43.7.
      Drawing: page «Content and Site», LG1a.3.
      Done when: with a checkout block on a page and no phone filled in, «Contact» and its phone field carry the yellow mark; with Norway as the country and no org.nr., «Who you are» and the field carry it; a site that sells nothing shows neither mark.

- [ ] **0.7.46 The accessibility audit in the editor**: a panel in the editor that finds a page's accessibility faults and search faults (faults in what search engines read, such as a missing title) before the page is published. After it, a view of the page as someone with a vision impairment sees it is to be weighed.
  Done when: 0.7.46.1 is delivered by its own Done when, and 0.7.46.2 is weighed and built or left out with the reason.
  - [ ] 0.7.46.1 **An audit panel in the editor** (Webflow's Audit panel, Wix's Accessibility Wizard, Elementor Ally, Duda's Alt Text Manager; [comparison/FEATURES.md](comparison/FEATURES.md#open) C42; the comparison of 11 October 2026 and the audit of 22 October 2026): one panel lists the faults found on a page, and the publish dialog shows how many there are. With it, an accessibility page for the site is weighed again ([comparison/FEATURES.md](comparison/FEATURES.md#open) C83).
    Exists today: the warning marks on a page's row in the Pages panel (`editor/src/panels/PagesPanel.svelte`, 0.7.10.4); no audit panel.
    Needs: nothing first.
    Drawing: none on the agreed canvas.
    Done when: the two steps below are delivered.
    - [ ] The accessibility checks: the panel checks for images without alt text; links that are empty or whose words do not say where they lead; the heading order, shown in an outline view of the page's headings; the contrast between text and what lies behind it; the page's `lang`, the language it declares; form labels; internal links that lead nowhere; and it warns when a PDF is uploaded. The publish dialog shows the count. The alt-text check lists every image on the site without alt text in one view, where each alt text is written in place.
      Done when: on a page seeded with one fault of each kind, the panel shows each fault once; fixing a fault removes it from the count; and the publish dialog shows the count. An alt text written in the alt-text list is set on the image in the preview.
    - [ ] The search checks and the outline's figures: the panel finds a page whose title or description (the text search engines show under the page title) is missing or too long, a title used on two pages, a missing sharing image (the image shown when the page is shared), and a page without exactly one H1, the top heading. It lists the pages kept out of search engines. Beside the heading outline it shows the page's word count and reading time.
      Done when: a page without a description, with a title used on another page or with two H1s is listed under SEO; the pages kept out of search are listed; and the outline view shows the page's word count and reading time.
  - [ ] 0.7.46.2 **A vision simulation in the preview**, to be weighed after the audit panel (Webflow's Vision preview; [comparison/FEATURES.md](comparison/FEATURES.md#open) C82): the preview shows the page as it looks with colour blindness, low contrast sensitivity or blurred sight, through a CSS filter laid over the preview.
    Exists today: no simulation.
    Needs: the audit panel.
    Drawing: none on the agreed canvas.
    Done when: the choice is written into this item, as built with its own criterion or as left out with the reason.

- [ ] **0.7.40 The accessibility round, the admin** ([comparison/ELEMENTS.md](comparison/ELEMENTS.md#open) E59; [comparison/CODE.md](comparison/CODE.md#open) T12): the admin itself made usable by keyboard and screen reader, so a site can be built by someone who uses neither a mouse nor their eyes. The people who build with Urd are covered by the accessibility rules and often have no one to ask. The legal minimum belongs to the published site's half of the round, [v0.8 AC](backlog/v0.8/AC.md) (The accessibility round, the published site). What Urd publishes is already in good shape: the nav follows the disclosure pattern, where a submenu opens from a real button with `aria-expanded`/`aria-controls`, closes with Escape and returns the focus (ADR-0010), and `prefers-reduced-motion`, the visitor's system setting for less motion, is honoured throughout the engine.
  Done when: every control in the admin has an accessible name, the name a screen reader reads out for it (no `<label>` around a `<button>` without `aria-labelledby`). The admin shows a visible focus mark on the control the keyboard is on. A page can be built, edited and published with the keyboard alone.
  - [ ] A name on every control: every control in the admin gets a name a screen reader can read. Where the control is labelable, a form field that a `<label>` can name, the label is tied to it explicitly, by an id on the field and the label's `for` attribute. Where the control is a component built on a button, it gets `aria-labelledby` (Brave's Issues tab 24 July 2026: «No label associated with a form field» / «should have an id or name»).
    Exists today (measured 7 December 2026 in `editor/src/`): 196 `<label>` tags and none with a `for` attribute; several wrap `Dropdown.svelte` and `ColorPicker.svelte`, which are `<button>` elements and so not labelable; `aria-labelledby` stands in 20 places; the focus mark is drawn by one shared `:focus-visible` rule (`app.css`, 0.7.43.5.8); `tests/label-titles.test.mjs` asks a drawn tooltip of every `<label>`.
    Needs: 0.7.43 built.
    Drawing: none.
    Done when: every control in the admin has an accessible name, with no `<label>` around a `<button>` without `aria-labelledby`.
  - [ ] The panels by keyboard: every panel can be worked through with the keyboard, and keys move the focus between the admin's regions, the panels and the canvas (F6, Ctrl+`).
    Exists today: one Tab stop for a destination's tabs, moved along by the arrow keys, Home and End (`shell/DestTabs.svelte`, 0.7.43.1.3).
    Needs: 0.7.43 built.
    Drawing: none.
    Done when: every control of a panel is reached and worked with the keyboard, and F6 moves between the panels and the canvas.
  - [ ] The canvas by keyboard: the layers list becomes a tree with roving tabindex. Alt+F10 moves into the floating toolbar and Escape back to the block. Tab moves between blocks. Alt+Arrow moves a block, and the move is announced to screen readers (CODE.md T12). Focus sentinels, elements placed before and after the preview iframe, let Tab move into and out of the canvas (Gutenberg, Webstudio).
    Exists today: the canvas's keys as the shortcut sheet lists them (`lib/shortcuts.js`).
    Needs: 0.7.42 The layers panel, for the list.
    Drawing: none.
    Done when: a block can be found, selected, moved and edited with the keyboard alone.
  - [ ] Contrast shown in the colour picker: while the owner picks a colour for a text, the picker shows how well it reads against what lies behind it, as a contrast ratio and whether it meets the accessibility levels AA and AAA.
    Exists today: the contrast of a pair computed for the admin's own themes (`contrast` in `lib/admin-themes.js`); none shown in the colour picker.
    Needs: the colour picker (0.7.43.3).
    Drawing: none.
    Done when: with the colour picker open on a text's colour, the owner sees the contrast ratio between that colour and the surface behind the text.
  - [ ] The admin's own accessibility (ELEMENTS.md E59; from the field check of 0.7.43.5): the needs for the admin's own accessibility that E59 lists and that no stage of 0.7.43 holds.
    Exists today: the focus ring's outer band is an outline, so it stays in forced colours, a mode in which the system draws the page in a small set of colours the user has chosen (`tests/admin-focus.test.mjs`); «Single-key shortcuts» is not yet a row in Urd settings.
    Needs: 0.7.43 built.
    Drawing: none; page «The look» holds them as decided in words only.
    Done when: the seven steps below are delivered.
    - [ ] The single-key shortcuts, those pressed with one key alone, can be turned off in Urd settings (WCAG 2.1.4).
      Done when: with «Single-key shortcuts» off, a letter typed on the canvas does nothing but type.
    - [ ] A way that is not a drag for every drag in the admin and on the canvas (WCAG 2.5.7).
      Done when: every move, resize and reorder done by dragging can be done with buttons or keys.
    - [ ] No removal that acts on a timer.
      Done when: nothing in the admin removes itself after a time.
    - [ ] Motion on the canvas that the owner can pause while editing (ATAG A.3.3.1; ATAG is the W3C's Authoring Tool Accessibility Guidelines).
      Done when: when the owner pauses the motion on the canvas, no animation on the canvas moves while it stays paused.
    - [ ] Keyboard focus never covered by a bar or a panel (WCAG 2.4.11).
      Done when: a focused control is never hidden behind a bar.
    - [ ] The admin working in forced colours.
      Done when: in forced colours every admin control and its focus ring stay visible.
    - [ ] The admin usable at 400 % zoom: on a short window a CSS media query on the window's height turns the bars static, so they scroll away with the page instead of staying fixed over it (WCAG 1.4.10).
      Done when: at 400 % zoom on a 1280 px window every panel can be used, with no bar covering the page.
  - [ ] The «+ New block» menu read by a screen reader: the menu becomes a combobox whose popup is a grid (WAI-ARIA Authoring Practices), the marked block named through `aria-activedescendant`, each group and the row «Suggested» (or «Recent») a named group, and the number of hits and the line for no hits told through a status region (WCAG 1.3.1, 4.1.3).
    Exists today: the menu has no roles; focus stays in its search field and the arrow keys move only a mark (`urd-pick-active` in `preview-edit.js`), so a screen reader hears nothing as they walk it, and its line for no hits has no status role.
    Needs: nothing first.
    Drawing: none; page «Editing an element» holds it as decided in words only.
    Done when: with a screen reader on, walking the menu with the arrow keys reads out each block's name and its group or row; typing in the search reads out the number of hits, and a search with no hits reads out the line that says so; and with no screen reader, the menu opens and is walked as before.
  - [ ] The top bar's search by keyboard alone: a key pins and unpins the marked row, and a status region tells the number of hits (WCAG 2.1.1, 4.1.3).
    Exists today: the search's list is a combobox whose options a screen reader reads as the arrow keys walk them (`shell/SearchBar.svelte`), but a row's pin, which puts it among the site's shared shortcuts, is the pointer's alone and hidden from a screen reader, and the number of hits is not told.
    Needs: nothing first.
    Drawing: none.
    Done when: the marked row is pinned and unpinned from the keyboard, the shortcut sheet names the key under «In the search», and with a screen reader typing reads the number of hits.
## For v0.8 and up. Remember: check comparison/ before starting

### v0.8

- [ ] **Archiving and person collections** (AR-1 to AR-5): an owner archives and restores entries in one action, filters and searches collections, keeps a board per period, and hides a section, a page or a block without deleting it. Needs: the ADR on entry states (AR-1) before the rest. [Full text](backlog/v0.8/AR.md)
  AR-1 Survey and an ADR «Entry states and archiving» · AR-2 The entry model · AR-3 Collection filters · AR-4 The people kind · AR-5 Section hide
- [ ] **The design system** (DS-1 to DS-8): an owner sets the site's type, spacing and corner scales, text styles, button and card tokens, saved themes and site-wide defaults in the Theme panel, each starting from today's look, with a glass level for the menu and colours kept as typed. Needs: nothing first; it comes before own looks from design tools and before v1.0. [Full text](backlog/v0.8/DS.md)
  DS-1 The token model and scales · DS-2 Text styles · DS-3 Component tokens · DS-4 Themes and the style book · DS-5 Site-wide defaults and tones · DS-6 Theme and section presets · DS-7 The menu's glass · DS-8 Colour entry
- [ ] **Own looks from design tools** (OL-1 to OL-5): a look made in a design tool becomes the face, the style or the tokens of an Urd element, without any code entering the page. Needs: the token contract of the design system (DS-1 to DS-3). [Full text](backlog/v0.8/OL.md)
  OL-1 The pointer as custom properties · OL-2 The inline SVG sanitiser · OL-3 Faces · OL-4 Scoped CSS styles · OL-5 The tokens importer
- [ ] **More calendar designs** (CD-1 to CD-12): the calendar gets its stylised families, retro first, a card of its own for every design, sizes drawn for each design, more year wheels, a text colour per surface, a loading state that reads as a calendar, one «Subscribe» button in every look and more options. Needs: the retro designs (CD-8) and the loading state (CD-10) before the other families. [Full text](backlog/v0.8/CD.md)
  CD-1 Stylised designs, fairy tale · CD-2 Stylised designs, future · CD-3 Stylised designs, graphic styles and nature · CD-4 Stylised designs, objects · CD-5 A card of its own for every design · CD-6 Designed sizes per design · CD-7 More designs of the year wheel · CD-8 Stylised designs, retro · CD-9 A text colour per surface · CD-10 A loading state that reads as a calendar · CD-11 One «Subscribe» button · CD-12 Calendar options
- [ ] **Editing backgrounds and elements as Canva does** (to be weighed; BE-2 to BE-7): an owner gets mask shapes on images, more section dividers, gradient fills beyond backgrounds, a mesh gradient, a text stroke and a look over the whole site. Needs: the weighing of the other tools. [Full text](backlog/v0.8/BE.md)
  BE-2 Mask shapes on the image block · BE-3 More section divider shapes · BE-4 A gradient fill beyond backgrounds · BE-5 A mesh gradient · BE-6 A text stroke on the text block · BE-7 A look over the whole site
- [ ] **The shortcut's fetched icon**: a shortcut without an icon of its own shows the linked site's icon, fetched once while editing, so the visitor's browser never contacts that site. [Full text](backlog/v0.8/other.md#the-shortcuts-fetched-icon)
- [ ] **The Element round** (ER-A to ER-O): the missing elements a static builder can offer natively: tabs and popups, media and file lists, data displays, collection carousels, richer forms, registration and donations, navigation aids, timed motion and more block designs, with the line's styles, small settings across the blocks, the menu over the hero, a page index, the announcement's content and the menu's colours per colour mode. [Full text](backlog/v0.8/ER.md)
  ER-A Disclosure and overlays · ER-B Media and files · ER-C Data display · ER-D Collections and carousels · ER-E Forms · ER-F Associations and conversion · ER-G Navigation and utility · ER-H Motion and time · ER-I Block designs and box styles · ER-J Lines · ER-K Small settings · ER-L Nav in the hero · ER-M Page index block · ER-N Announcement content · ER-O Nav colours per colour mode and the submenu arrow
- [ ] **The plugin guide and an AGENTS.md for plugins** (PG-1 to PG-4): a plugin author or a coding agent builds a block plugin from an English guide alone, and its fields and designs behave in the editor like a core block's, a field shown only where its condition holds. [Full text](backlog/v0.8/PG.md)
  PG-1 The guide rewritten in English · PG-2 An AGENTS.md for plugins · PG-3 The gaps the reading found in the editor · PG-4 Conditions in the plugin field contract
- [ ] **Animation files: Lottie, Rive and 3D as local plugins, and a portal for exported code** (AF-1 to AF-5): Lottie, Rive and 3D files play on a page from players kept in the site, and exported code runs in a sandboxed frame. Needs: the ADR (AF-1) and the plugin guide. [Full text](backlog/v0.8/AF.md)
  AF-1 ADR-0026 «Animation files» · AF-2 The files and the lottie plugin · AF-3 The dotlottie and rive plugins · AF-4 The model plugin · AF-5 The portal
- [ ] **Reactions on elements: triggers, effects and sound** (to be designed): an owner pairs a trigger on any block with a sound, an animation or a swap, silent until the visitor's first gesture and held by reduced motion. Needs: a design round and an ADR. [Full text](backlog/v0.8/other.md#reactions-on-elements-triggers-effects-and-sound)
- [ ] **Typed custom fields per collection** (to be weighed): an owner adds fields of chosen types to a collection, such as a number, a repeating group or an audio file that makes a podcast feed. [Full text](backlog/v0.8/other.md#typed-custom-fields-per-collection)
- [ ] **Publish-time files for search engines and AI agents**: publishing writes llms.txt, a Markdown twin per page, the owner's robots.txt signals and a fuller sitemap, with a switch that keeps a site being built out of search. [Full text](backlog/v0.8/other.md#publish-time-files-for-search-engines-and-ai-agents)
- [ ] **Site search** (to be weighed): visitors search the site's pages, entries and products from the menu bar, a misspelt word still finding its page. Needs: research into how to build it. [Full text](backlog/v0.8/other.md#site-search)
- [ ] **Visitor speed findings**: visitors get Early Hints and a stylesheet without editor rules, and each page its own module list. Needs: baked pages for the module lists. [Full text](backlog/v0.8/other.md#visitor-speed-findings)
- [ ] **contentHash for media file names is 32-bit**: a longer hash in media file names, so two different images can never silently share one file. [Full text](backlog/v0.8/other.md#contenthash-for-media-file-names-is-32-bit)
- [ ] **Entry pages**: every collection entry gets a page of its own from a template the owner lays out, with links to its neighbours, an author and structured data. Needs: baked HTML at publishing. [Full text](backlog/v0.8/other.md#entry-pages)
- [ ] **Product permalinks**: every product gets a page of its own with its pictures, structured data and related products, linked from the quick view. Needs: the entry pages and the baked HTML. [Full text](backlog/v0.8/other.md#product-permalinks)
- [ ] **Events as a collection kind**: an owner keeps the programme as entries in admin, shown as a list, an upcoming filter and a month view, each event with a page of its own. Needs: the entry pages. [Full text](backlog/v0.8/other.md#events-as-a-collection-kind)
- [ ] **Responsive pictures: srcset, aspect-ratio and AVIF**: a phone fetches a smaller picture, a picture holds its box while it loads, and pictures are stored as AVIF where the browser can make it. [Full text](backlog/v0.8/other.md#responsive-pictures-srcset-aspect-ratio-and-avif)
- [ ] **Fonts** (FO-1 to FO-4): an owner gets a larger choice of fonts, fonts of the site's own, curated pairs as one choice and weights from light to black, all served from the site itself. [Full text](backlog/v0.8/FO.md)
  FO-1 A larger choice of fonts · FO-2 Own fonts in a folder of the site's repo · FO-3 Curated font packs as one choice · FO-4 A font weight choice
- [ ] **The template model: export and whole-site templates**: an owner exports templates as a file or a plugin, starts a site from a whole example site kept in Urd, and renames and files saved templates. [Full text](backlog/v0.8/other.md#the-template-model-export-and-whole-site-templates)
- [ ] **A finer patch protocol in the preview**: the preview updates only the block or setting that changed, instead of drawing the section again at every change. [Full text](backlog/v0.8/other.md#a-finer-patch-protocol-in-the-preview)
- [ ] **Show the engine's lightness in numbers**: the editor shows a page's DOM node count and payload sizes, so the engine's lightness can be seen. [Full text](backlog/v0.8/other.md#show-the-engines-lightness-in-numbers)
- [ ] **Baking**: published pages carry their collection data, title, description and structured data in the HTML, so they read without JavaScript and in the site's language. [Full text](backlog/v0.8/other.md#baking)
- [ ] **An index or memory layer for fast admin queries** (v0.8 or later): the admin answers queries on large collections from an index instead of reading the repo each time; relevant only at scale. [Full text](backlog/v0.8/other.md#an-index-or-memory-layer-for-fast-admin-queries)
- [ ] **`content-visibility` for sections below the fold**: long pages skip drawing the sections a visitor has not reached yet, measured so the scrollbar does not jump. [Full text](backlog/v0.8/other.md#content-visibility-for-sections-below-the-fold)
- [ ] **MCP server v1, READ tools only + `urd_validate`**: an agent client connects to a local server that reads the site's pages, collections and presets and validates content, writing nothing. [Full text](backlog/v0.8/other.md#mcp-server-v1-read-tools-only--urd_validate)
- [ ] **The updater offers refreshed shipped plugins**: the Updates panel offers the current copies of the shipped plugins as opt-in files, never written silently. [Full text](backlog/v0.8/other.md#the-updater-offers-refreshed-shipped-plugins)
- [ ] **The canvas round** (CV-1 to CV-7): an owner floats an element where it is let go, works the canvas by keyboard and clipboard, sizes a section to the window, hides unused block types, gives a section settings of its own on the phone and fills the room beside the content width. [Full text](backlog/v0.8/CV.md)
  CV-1 Float mode · CV-2 Canvas functions · CV-3 A section as tall as the window · CV-4 The seam grip keeps going · CV-5 The element manager · CV-6 The phone settings the field has · CV-7 Side areas
- [ ] **Writing** (WR-1, WR-2): a pasted or typed text keeps its form and nothing else, and a text takes pictures, files, tables and footnotes at the caret. [Full text](backlog/v0.8/WR.md)
  WR-1 Paste and text input · WR-2 Pictures and files inside a text
- [ ] **Print**: a printed page lays its blocks out in reading order, with nothing overlapping on paper. [Full text](backlog/v0.8/other.md#print)
- [ ] **Privacy defaults** (PV-1 to PV-4): embeds load only on a click, consent is asked for only where it is needed, images and forms carry credit and consent, and the legal notice gives what each country asks. [Full text](backlog/v0.8/PV.md)
  PV-1 Click-to-load frames · PV-2 Consent only where it is needed · PV-3 Images and forms · PV-4 The legal notice's further details
- [ ] **The accessibility round, the published site** (AC-1 to AC-11): the published pages meet WCAG 2.1 AA block by block, with named landmarks, a pause for motion, announced changes and form controls a screen reader reads. [Full text](backlog/v0.8/AC.md)
  AC-1 The published page audited · AC-2 Decorative images, a skip link, landmarks and language · AC-3 A site-wide pause for motion · AC-4 The form's status, captions and transcripts · AC-5 Animated images under reduced motion · AC-6 Announcements and names in the basket · AC-7 Variant choices as form controls · AC-8 Carousel semantics · AC-9 Form errors tied to their fields · AC-10 The current page marked · AC-11 Focus, pressed and visited styles
- [ ] **The site's library**: a page outside the site shows every piece the engine draws for visitors in more than one place, drawn by the engine's own code. [Full text](backlog/v0.8/SL.md)

### v0.9

- [ ] **The dress rehearsal**: the Urd Design site is built, and an update with a real migration reaches it. [Full text](backlog/v0.9.md#the-dress-rehearsal)
- [ ] **A translation round for nn and se**: the nynorsk and northern Sami texts have no gaps left unknowingly and describe what the editor does today. [Full text](backlog/v0.9.md#a-translation-round-for-nn-and-se)
- [ ] **The MCP server's WRITE tools**: an agent adds sections, edits blocks and entries and creates pages through tools that build structure with the engine's own factories, each tool switchable and every write logged. Needs: the v0.8 read tools. [Full text](backlog/v0.9.md#the-mcp-servers-write-tools)
- [ ] **Tidy up and complete the user guide**: the user guide covers everything the editor can do. [Full text](backlog/v0.9.md#tidy-up-and-complete-the-user-guide)
- [ ] **The documentation round**: the guides explain deploying again, troubleshooting and a start-up tutorial, and give recipes such as a members' page and an own domain. [Full text](backlog/v0.9.md#the-documentation-round)
- [ ] **Release and updater hardening**: releases and updates get safer: docs-only releases, no downgrade, pages that heal after an update, and a release in one command. [Full text](backlog/v0.9.md#release-and-updater-hardening)
- [ ] **The comments reviewed before v1.0**: outside developers read comments that say what the code does, without restating it or telling its history. [Full text](backlog/v0.9.md#the-comments-reviewed-before-v10)
- [ ] **Touch-friendliness for the published page**: the published pages work by touch block by block. [Full text](backlog/v0.9.md#touch-friendliness-for-the-published-page)
- [ ] **Any static host**: the site is served, signed in to and published from hosts beyond Cloudflare Pages, with the setup guide covering each host. [Full text](backlog/v0.9.md#any-static-host)
- [ ] **Forms through the site's own function**: a form sends through the site's own function behind Turnstile, as a choice beside mailto and an outside endpoint. [Full text](backlog/v0.9.md#forms-through-the-sites-own-function)
- [ ] **Fixture and fuzz tests**: every block type and migration gets fixture tests, and a seeded fuzz test checks the push pass and the phone sync. [Full text](backlog/v0.9.md#fixture-and-fuzz-tests)
- [ ] **Scheduled publishing** (to be weighed): entries and pages dated ahead stay off the published site until their date. Needs: ER-H's date windows, or drafts kept in git. [Full text](backlog/v0.9.md#scheduled-publishing)
- [ ] **An update tried on a copy of the site first** (to be weighed): an owner looks at a new release on a draft copy before it reaches the published site. [Full text](backlog/v0.9.md#an-update-tried-on-a-copy-of-the-site-first)

### v1.0

- [x] **A block props migration as a proof of its own** DELIVERED 0.7.28.1 (23 October 2026). [Full text](backlog/v1.0.md#a-block-props-migration-as-a-proof-of-its-own)

### No phase marked

- [ ] **Exporting a built site or template**: an owner exports a built site or a template. [Full text](backlog/v1.0.md#exporting-a-built-site-or-template)
- [ ] **More languages**: Urd in French, German, Spanish, Finnish and Danish. [Full text](backlog/v1.0.md#more-languages)

### v1.1

- [ ] **The shop** (SHOP-1 to SHOP-10): a shop without a database: variants, published stock, shipping tables, discount codes, MVA, order notices, terms and a shop template. Needs: the payment and collection index prerequisites the full text names; SHOP-9 needs the v0.8 product permalinks. [Full text](backlog/v1.1-shop.md)
  SHOP-1 ADR-0027 «A shop without a database» (delivered) · SHOP-2 Variants with their own price, SKU and image · SHOP-3 Published stock and sold out · SHOP-4 Static shipping tables · SHOP-5 Discount codes · SHOP-6 MVA and price display · SHOP-7 Notices and confirmations · SHOP-8 Terms and the withdrawal right · SHOP-9 A shop template · SHOP-10 Checkout fields

## After v1.0 (in the horizon) Always remember to check /comparisons

- [ ] **Full editing in both the desktop and the phone canvases**: an owner selects, drags and types on either canvas side by side, with one selection and one undo history. Needs: v0.8's finer patch protocol. [Full text](backlog/after-v1.0.md#full-editing-in-both-the-desktop-and-the-phone-canvases)
- [ ] **Import from an existing site**: a wizard brings an existing site's texts and pictures, and another shop platform's product export, into Urd. [Full text](backlog/after-v1.0.md#import-from-an-existing-site)
- [ ] **The order side of the shop, a decision to make**: an order list, refunds and stock that counts down, if a store for orders is ever decided. Needs: ADR-0027 reopened. [Full text](backlog/after-v1.0.md#the-order-side-of-the-shop-a-decision-to-make)
- [ ] **Shop extensions**: bundles, quantity limits, pre-orders, cart links, item questions, paid add-ons and brands on top of the shop. Needs: the v1.1 shop. [Full text](backlog/after-v1.0.md#shop-extensions)
- [ ] **Multilingual content**: a site in several languages, each page under its language's address, with a language switcher, right-to-left layouts and a translation state per page. [Full text](backlog/after-v1.0.md#multilingual-content)
- [ ] **Concurrency view in admin**: editors see who is editing which page right now. Needs: real-time infrastructure beyond static hosting and functions. [Full text](backlog/after-v1.0.md#concurrency-view-in-admin)
- [ ] **A gallery site of community templates and plugins**: an owner finds and installs plugins from a community gallery in admin, and sees when a newer version is out. Needs: a community. [Full text](backlog/after-v1.0.md#a-gallery-site-of-community-templates-and-plugins)
- [ ] **A GitLab or Gitea adapter for the publishing layer**: a site whose repo is not on GitHub publishes and gets updates. [Full text](backlog/after-v1.0.md#a-gitlab-or-gitea-adapter-for-the-publishing-layer)
- [ ] **External media storage (Cloudflare R2) as a plugin**: a picture-heavy site keeps its media outside the repo. [Full text](backlog/after-v1.0.md#external-media-storage-cloudflare-r2-as-a-plugin)
- [ ] **Own functions beside Urd's**: an owner or a plugin adds Pages Functions under a reserved path that publishing and updates never touch. [Full text](backlog/after-v1.0.md#own-functions-beside-urds)
- [ ] **A PR per draft, deploy previews and open authoring**: each draft is a branch with a preview address, and contributors propose changes through a fork without write access. [Full text](backlog/after-v1.0.md#a-pr-per-draft-deploy-previews-and-open-authoring)
- [ ] **Synced global blocks**: one block or section used on several pages and edited once, with overrides per use, a synced footer among them. [Full text](backlog/after-v1.0.md#synced-global-blocks)
- [ ] **A menu built freely**: an owner lays out a menu of any look anywhere on the page. Needs: ER-G's second menu as its first step. [Full text](backlog/after-v1.0.md#a-menu-built-freely)

## Bugs, (bad) functions and stuff that needs fixing

- [ ] **Later-phase steps whose words and today's code disagree** (read 7 December 2026, when the later phases were written as steps): each line below names a step whose sentence or «Done when» asks for something the code already holds, or rests on something the code does not hold. The steps' «Exists today» lines already say what the code holds; what is left is to settle the step's own words.
  Exists today: the steps as written in the files under [backlog/](backlog/).
  Needs: nothing first.
  Done when: every line below is settled: its step is reworded to what is left, struck as delivered, or kept with the reason written on it.
  - [ ] v0.8 AF-3 and AF-4 ([AF.md](backlog/v0.8/AF.md)): `cspMissing` reads a `scriptSrc` the manifest schema forbids, and a manifest's `connectSrc` takes only `https://` origins, so AF-4's `connect-src blob:` needs a schema change the step does not name (`schema/plugin.schema.json`, `panels/PluginsPanel.svelte`).
  - [ ] v0.8 AF and OL, their milestones ([AF.md](backlog/v0.8/AF.md), [OL.md](backlog/v0.8/OL.md)): the publishing cap of 25 MiB per file stands in no code; the cap of 200 files per commit does (`template/functions/api/github/commit.js`).
  - [ ] v0.8 CD-8 ([CD.md](backlog/v0.8/CD.md)): the open question of which «now» word is the common one looks settled: the common word is «Coming up», and four designs have a word of their own (`locales/site/en-GB.js`).
  - [ ] v0.8 CD-10 ([CD.md](backlog/v0.8/CD.md)): the calendar already stands in its own design under «Loading the events» while its feeds load (0.7.37.3.4); the icon and the still-loading line are what is left (`blocks/calendar.js`).
  - [ ] v0.8 CV-1 ([CV.md](backlog/v0.8/CV.md)): the stored data holds one of nine anchor points with one offset, and no free position, so a block left «where it was let go» may need a field of its own (`schema/page.schema.json`, `sticky-model.js`).
  - [ ] v0.8 CV-2 ([CV.md](backlog/v0.8/CV.md)): Ctrl+S saves the ticked drafts today, and the step asks it to open the publish dialog; G already shows and hides the grid, which the step lists as a key to add (`state/shell.svelte.js`, `lib/shortcuts.js`, `preview-edit.js`).
  - [ ] v0.8 DS-2 ([DS.md](backlog/v0.8/DS.md)): a text's line height and letter spacing are set from the text toolbar on the words selected, not as the block's own, which the stage takes as in place (`menu/WholeText.svelte`, `lib/TextToolbar.svelte`).
  - [ ] v0.8 DS-7 ([DS.md](backlog/v0.8/DS.md)): «the menu's pills» is named and not explained. It can be read as the menu design «Floating (pill)» (`locales/admin/en-GB.js`) or as the submenu's pill style (`.urd-nav-sub-pills` in `template/assets/styles/base.css`); DESIGN.md D22 says only «nav pills and bars».
  - [ ] v0.8 ER-B ([ER.md](backlog/v0.8/ER.md)): «a text mask» is named among an image's effects and not described, so its step has no condition for it.
  - [ ] v0.8 ER-C ([ER.md](backlog/v0.8/ER.md)): opening hours are to be «typed once in the site settings» beside the contact details, which are typed in the Legal panel's «Who you are» today (`panels/legal/ContactFields.svelte`).
  - [ ] v0.8 ER-J ([ER.md](backlog/v0.8/ER.md)): its only condition, a dashed line with an icon and a colour of its own, is met since 0.7.10.34 (`blocks/shape.js`); the settings decided 28 November 2026 have no condition.
  - [ ] v0.8 ER-K ([ER.md](backlog/v0.8/ER.md)): it names «an icon list» and «the info box», and no such blocks exist (`core-types.js`); ER-D's lists with icon bullets and ER-F's callout may be meant.
  - [ ] v0.8 FO ([FO.md](backlog/v0.8/FO.md)): the text rests on `font-src 'self'`, and the site's policy has no `font-src`; `default-src 'self'` is what keeps other hosts' fonts off (`template/_headers`).
  - [ ] v0.8 OL-2 ([OL.md](backlog/v0.8/OL.md)): «an SVG never enters the DOM» holds for an uploaded SVG; Urd's own icons are drawn inline (`icons.js`, `blocks/icon.js`).
  - [ ] v0.8 OL-4 ([OL.md](backlog/v0.8/OL.md)): `content/theme.css` holds only checked token values and no free CSS today, so «no new attack surface» rests on a file that takes no CSS from the owner (`theme.js`).
  - [ ] v0.8 PG-1 ([PG.md](backlog/v0.8/PG.md)): its condition «the numbers in the guide match the dictionaries» has nothing to match, since the plugins' README is in English and gives no key counts (0.7.0.71); the README already names «Selection settings» and «Pinned» (`template/plugins/README.md`).
  - [ ] v0.8 PV-1 ([PV.md](backlog/v0.8/PV.md)): the video block and the map block already stand behind the cover until pressed (`blocks/video.js`, `blocks/map.js`, `embed-cover.js`).
  - [ ] v0.8 PV-2 ([PV.md](backlog/v0.8/PV.md)): the privacy page already names the counting of visits (`blocks/privacy.js`, `privacy-model.js`); only `docs/SCHEMA.md` and the tip `tip.analytics` say that no banner is needed, the guides do not.
  - [ ] v0.8 PV-3 ([PV.md](backlog/v0.8/PV.md)): the form block has a checkbox field; a consent field as such is what is missing (`blocks/form.js`, `form-model.js`).
  - [ ] v0.8 WR-1 ([WR.md](backlog/v0.8/WR.md)): the sanitiser and the paste cleaner already read one schema (`RICH_TEXT` in `sanitize.js`), which is one of its conditions, and most single-line fields are already `plaintext-only`.
  - [ ] v0.8 «Visitor speed findings» ([other.md](backlog/v0.8/other.md#visitor-speed-findings)): the shells carry 22 modulepreloads, not 64 (`template/index.html`); base.css holds no rule of the preview, held by `tests/stylesheets.test.mjs`, so the stylesheet half of its condition looks met.
  - [ ] v0.8 «`content-visibility` for sections below the fold» ([other.md](backlog/v0.8/other.md)): base.css no longer holds the property; it stands in `doc-look.css` and the admin's `app.css`.
  - [ ] v0.8 «The template model: export and whole-site templates» ([other.md](backlog/v0.8/other.md)): each starter pack is one page with no site settings (`page-presets.js`), where the text takes the packs as several pages with site settings. The item also covers the same export as «Exporting a built site or template» ([v1.0.md](backlog/v1.0.md#exporting-a-built-site-or-template)), which has no phase; one of the two should hold it.
  - [ ] v0.9 «Release and updater hardening», its two assessments ([v0.9.md](backlog/v0.9.md#release-and-updater-hardening)): the updater already refuses a target older than the installed engine (`updateOlder`, 0.7.37.1), so one of the two is decided in code; the docs-only release and the tags' pagination are what is left (`template/functions/_lib/update-plan.js`).
  - [ ] v0.9 «The comments reviewed before v1.0» ([v0.9.md](backlog/v0.9.md#the-comments-reviewed-before-v10)): its first condition looks met: a search finds none of the history words, and `tests/comments.test.mjs` refuses them; the reading file by file is what is left.
  - [ ] v0.9 «Optimistic commits» ([v0.9.md](backlog/v0.9.md#release-and-updater-hardening)): the check before a publish already sends the HEAD it saw and asks only on an overlap; the retry after a 409 is what is left (`state/updater.svelte.js`, `template/functions/api/github/commit.js`).
  - [ ] v0.9 «The documentation round» ([v0.9.md](backlog/v0.9.md#the-documentation-round)): the setup guide already holds «Troubleshooting» and «Your own domain» (`docs/languages/setup-publication/SETUP-en-GB.md`).
  - [ ] v0.9 «Forms through the site's own function» ([v0.9.md](backlog/v0.9.md#forms-through-the-sites-own-function)): its notice email per submission needs the email Worker of SHOP-7, which stands in v1.1; the step or the Worker changes phase.
  - [ ] v1.1 SHOP-6 ([v1.1-shop.md](backlog/v1.1-shop.md)): with a provider on, the checkout shows the word of the site's currency, not always «kr», and «MVA» already stands after the organisation number while «Registered for VAT» is on (`shop.js`, `contact-model.js`).
  - [ ] v1.1 SHOP-7 ([v1.1-shop.md](backlog/v1.1-shop.md)): a webhook call without a valid signature is already rejected, and the buyer already gets a printable confirmation with the order lines; the owner's notice is what is left (`template/functions/api/pay/`, `blocks/checkout.js`).
  - [ ] v1.1 SHOP-8 ([v1.1-shop.md](backlog/v1.1-shop.md)): «Payment instructions» already stand on each checkout block (`menu/families/Checkout.svelte`); a setting for the whole site and the mention on the terms page are what is left.
  - [ ] v1.1 SHOP-4, SHOP-7 and SHOP-10 ([v1.1-shop.md](backlog/v1.1-shop.md)): «the shop settings» name a surface that does not exist; the nearest is the Site panel's «Shop» group (`panels/SitePanel.svelte`).
  - [ ] After v1.0 «Shop extensions» ([after-v1.0.md](backlog/after-v1.0.md#shop-extensions)): a product's least and most quantity already exist (0.7.10.26); the limit on an order's value is what is left (`template/functions/_lib/order.js`).
  - [ ] After v1.0 «Synced global blocks» ([after-v1.0.md](backlog/after-v1.0.md#synced-global-blocks)): «the uses list of 0.7.27.7» is a list of the links to a spot, not of a block's uses (`anchor-model.js`).

## Suggestions, Ideas and Wishes
- [ ] Static image as background - while you scroll, the image stays still
- [ ] Check if deployed site can detect if phone has a holepunch/floating island style camera, and if it can avoid filling that space
- [ ] Figcraft support (I think they use .figcraft files with support for other exports)

## URGENT

## Known Limitations (documented, no fix planned)

Documented limitations with no fix planned: [backlog/known-limitations.md](backlog/known-limitations.md)
