# Delivered in phase 0.7

The delivered items of phase 0.7, moved word for word from [BACKLOG.md](../BACKLOG.md). They are grouped by milestone number, in the order they stood there.

## 0.7.1 Oppryddingsrunden

- [x] **0.7.1 Oppryddingsrunden** DELIVERED 0.7.1 (9 August 2026)

## 0.7.2 A bound content width on the pages

- [x] **0.7.2 A bound content width on the pages ([ADR-0018](../adr/0018-bound-content-width.md)).** DELIVERED 0.7.2, 0.7.2.2 and 0.7.2.5 (10-11 August 2026)

## 0.7.3 Mobil-revurderingen

- [x] **0.7.3 Mobil-revurderingen** DELIVERED 0.7.3 and 0.7.3.6 to 0.7.3.30 (13 August to 19 November 2026)

## 0.7.4 Blokk- og feltrunden

- [x] **0.7.4 Blokk- og feltrunden** DELIVERED 0.7.4 (14 August 2026)

## 0.7.5 Butikken

- [x] **0.7.5 Butikken.** DELIVERED 0.7.5.1-0.7.5.2 (25 August 2026)

## 0.7.6 SEO- og synlighetspakken

- [x] **0.7.6 SEO- og synlighetspakken** DELIVERED 0.7.6 (29 August 2026); still open: the feed discovery links wait for v0.8's entry pages, and the full crawler effect comes with v0.8's baking

## 0.7.7 Video-bakgrunnslag og mediegrenser

- [x] **0.7.7 Video-bakgrunnslag og mediegrenser** DELIVERED 0.7.7 (30 August 2026)

## 0.7.8 Klientside-navigasjon

- [x] **0.7.8 Klientside-navigasjon** CLOSED 11 September 2026 (delivered 0.7.8, reopened for 0.7.8.2 on 16 September 2026); the router is not built and stays a gated item in the watch list under 0.7.0

## 0.7.9 The design stretch: finishing what has been started

- [x] **0.7.9 The design stretch: finishing what has been started** CLOSED 6 December 2026: every step delivered or moved (moved here 9 August 2026 from the stretch line of 0.6.6; narrowed 24 November 2026 to the functions that finish work already in place, the rest standing in the overview at the top). Delivered in 0.7.29.1-3 (5 November 2026): the duotone filter, as a look with its two colours on every picture the image editor opens, and a colour overlay with a strength on the image block, gallery pictures and collection pictures; in 0.7.9.1 to 0.7.9.3 the colour picker's palette and the site's colour sets; and in 0.7.9.4 the image looks. Done when: the stages below are delivered or explicitly moved.
- [x] **0.7.9.1 to 0.7.9.3 The colour picker's palette and the site's colour sets** DELIVERED 0.7.9.1 to 0.7.9.3 (20 November 2026) (added 19 November 2026, from the bug «Colour picker is a bit shabby» once its three tabs were built in 0.7.0.92). Chosen in round 3 of the «Colour Palette» canvas (a private claude.ai artifact): E's even grid in six strengths with G's sets of the site's own and its ten ways to make one; checked against [comparison/FEATURES.md](../comparison/FEATURES.md#open) «Colour palette or swatches» and «Colour picker formats», and the theme made in OKLCH of [comparison/DESIGN.md](../comparison/DESIGN.md#recommendations).
  Decided 19 November 2026: the sets live in the site, in its theme, the same for everyone who edits the site and offered in every colour picker; «On this site» is a live set, always first, gathered from the pages' own colours and not edited; a colour from a set is stored as its code, and only a theme colour stays linked.
  - [x] 0.7.9.1 DELIVERED 0.7.9.1 (20 November 2026) The even grid in six strengths: the Palette tab's fifty colours give way to twelve hues and a grey in eight rows of even lightness (OKLCH), in Vivid, Soft, Muted, Deep, Pastel and Neon.
    Done when: the Palette tab shows 104 colours in the strength chosen, a press on another strength redraws the grid in place, a colour picked from it is stored as its code and shows on the published page, and the strength is the same at the next opening in this browser.
  - [x] 0.7.9.2 DELIVERED 0.7.9.2 (20 November 2026) The site's sets: an additive field in the theme holding named sets of colour codes (the schema, SCHEMA.md and the example data in the same commit), offered under the grid in every colour picker; «On this site» first, gathered live from the colours the pages use; a set renamed, given the colour pressed last, a colour taken out, or deleted.
    Done when: a set made on one device stands in every colour picker on another once the site is saved; «On this site» lists a colour just given to a button with no press of its own; and a set renamed, changed or deleted is so in every picker, each in one undo step.
  - [x] 0.7.9.3 DELIVERED 0.7.9.3 (20 November 2026) The set maker: «+ New set» turns the tab into the maker, with ten ways: shades of a colour; colours that match (opposite, beside, thirds, split, square, one hue); the steps between two colours; colours readable on a colour (AA, large text, AAA); a picture uploaded, read in the browser and never sent; the site's pictures; codes or a palette link; ready-made sets (metals, neon, jewels, earth and skin, nature, signals, festive), their colours named in nb, en-GB and tr; the site's colours; and a shuffle with locks. The ways stand as ten tiles in two rows, each a drawing over a short word, with the way chosen named beside the way back (C of the «Set Maker» canvas, a private claude.ai artifact, chosen 20 November 2026).
    Done when: each way makes a set that opens in the tab with the colours of its preview; a picture's colours are read with no network request; pasted text keeps only the codes in it; a shuffle changes only the colours not locked; and every tile's short word fits its tile in nb, en-GB and tr.
- [x] 0.7.9.4 DELIVERED 0.7.9.4 (26 November 2026) Image looks ([comparison/DESIGN.md](../comparison/DESIGN.md#recommendations) D30): blend modes on the image block beside the duotone looks, and a colour overlay with a strength on the video block. In place: the overlay on the image block, gallery pictures and collection pictures (0.7.29.1-3); the video's cover is darkened by a fixed amount.
  Done when: an image set to a blend mode shows it against its section's background on the published page, and a video block's overlay strength changes it on the published page.
- [x] 0.7.9.5 DELIVERED 0.7.9.5 (27 November 2026) **Text** (DESIGN.md D8): H4 to H6 as levels in the text toolbar's level list, which offers a paragraph and H1 to H3; text in columns on the text block (a column count and a gap); `text-wrap: balance` for headings and `pretty` for body text; and a line clamp with an ellipsis for long titles and text in cards. In place: balance on the quote's text.
  Decided 27 November 2026: H4 to H6 are never smaller than the body text (H4 a step above it, H5 at its size, H6 at its size in small capitals), a size per level staying with v0.8 DS-2; the columns keep a least width, so a narrow block and a phone get fewer by CSS alone; the clamp is «Title lines» and «Text lines» on the collection and product cards, the whole text staying in the page, and a clamp on any text goes with v0.8 DS-2's text styles.
  Done when: a text set to H5 from the text toolbar is an `<h5>` on the published page, and an H6 is never smaller than the body text; a two-column text shows so on the published page; and a card title clamped to two lines ends in an ellipsis.

## 0.7.10 The intuitiveness review and editor polish

- [x] **0.7.10 The intuitiveness review and editor polish** CLOSED 6 December 2026: every step delivered or moved (the phase gate's review: is everything intuitive, is anything cluttered, is anything easy to misunderstand?). The redesign of the admin that the review led to is milestone 0.7.43, raised from a sub-item here on 29 November 2026, and richer empty states (E20) went with it. Done when: the whole editor has been reviewed for intuitiveness and clutter with the findings sorted into the backlog, and the sub-items below are fixed or sorted.
- [x] The gradient's colours on a bar with positions DELIVERED 0.7.10.15 (30 October 2026)
- [x] The block toolbar below the block near the canvas top DELIVERED 0.7.4 (refined in 0.7.0.16 and 0.7.21.6)
- [x] Resizing a block from every edge DELIVERED 0.7.10.2 (23 October 2026)
- [x] The grid and the guide lines reworked DELIVERED 0.7.26.3 (14 October 2026)
- [x] The command palette (Cmd+K) and the drop indicators DELIVERED 0.7.10.16 (30 October 2026)
- [x] The shop's blocks shown only where the shop is on DELIVERED 0.7.10.17 (30 October 2026)
- [x] The collections' date field as a themed date picker DELIVERED 0.7.10.17 (31 October 2026)
- [x] A clear surface outside the page in the device views FOUND DONE in the review of 23 October 2026
- [x] An emptied nav label DELIVERED 0.7.10.4 (23 October 2026)
- [x] Every page just published held after a publish DELIVERED 0.7.10.18 (31 October 2026)
- [x] A smaller element over a larger one can be selected DELIVERED 0.7.10.2 (23 October 2026)
- [x] «Reset» works on the first click DELIVERED 0.7.10.4 (23 October 2026)
- [x] The block toolbar's click boxes FOUND DONE in the review of 23 October 2026
- [x] The «+ New section» menu opens where it fits DELIVERED 0.7.10.3 (23 October 2026)
- [x] «New block» inside the sections WEIGHED 27 October 2026 and kept (0.7.10.11)
- [x] The in-page settings menu follows the admin scale DELIVERED 0.7.10.3 (23 October 2026)
- [x] The nav settings in the Pages panel WEIGHED 26 October 2026 and not taken (0.7.10.10)
- [x] A search field in the icon and glyph picker DELIVERED 0.7.10.6 (24 October 2026)
- [x] Search in every language DELIVERED 0.7.10.5 (23 October 2026)
- [x] The narrow element menu's form DELIVERED 0.7.10.16 (30 October 2026)
- [x] Every font's name in its own typeface DELIVERED 0.7.10.19 (31 October 2026)
- [x] A content width per section DELIVERED 0.7.10.20 (31 October 2026)
- [x] Drag and drop of the nav's sub-items DELIVERED 0.7.13.5 (25 September 2026)
- [x] Admin layout choices DELIVERED 0.7.10.21, 0.7.10.22 and 0.7.10.25 (1-2 November 2026)
- [x] A new Urd told without opening the Updates panel DELIVERED 0.7.10.22 (2 November 2026)
- [x] The phone preview at real screen sizes DELIVERED 0.7.10.23 (2 November 2026)
- [x] The Urd settings as a window of their own DELIVERED 0.7.10.24 (2 November 2026)

- [x] Undo quality DELIVERED 0.7.10.32 (3 November 2026)

DELIVERED 0.7.10.30 (3 November 2026): the clipboard (`clipboard-model.js`, the keys and the two right-click menus in preview-edit.js, `handleClipboard` and `handlePasteSection` in bridge.svelte.js); the item's other functions remain.

- [x] Page duplication in the Pages panel and a section duplicated in place (C123); plugins able to register commands in the command palette
  Done when: a duplicated page opens as a draft with its own slug, and a duplicated section lands directly below the original with fresh ids.
  Checked 3 November 2026: the comparison's Duplicate row holds Ctrl+D on a block or a set and names the section and the page as missing; C40 and C123 point here; the research records Squarespace's copy going outside the menu with «(Copy)» in its name and a running number on its slug. Chosen 3 November 2026: the page is duplicated from its row's menu in the Pages panel, titled «<title> (copy)» with the slug `<id>-2` (the next free number), opened as a draft and left out of the menu, which the Nav panel adds it to; the section from its toolbar and its right-click menu, landing directly below the original with fresh ids and its anchor names made free, selected, in one undo step; the re-id is the template insertion's (`cloneSectionForInsert`, `clonePageForInsert`).
  DELIVERED 0.7.10.29 (3 November 2026): the page and the section (`lib/duplicate.js`, `duplicatePage` in site.svelte.js, `handleDuplicateSection` in bridge.svelte.js, the toolbar button and the right-click item in preview-edit.js); the palette commands for plugins came with 0.7.10.16 (`Urd.commands`, `provides.commands` in the manifest), so the element manager remains.

- [x] Page settings in the Pages panel DELIVERED 0.7.10.31 (3 November 2026)
- [x] Collections panel housekeeping DELIVERED 0.7.10.26 (2 November 2026)
- [x] Sizes from presets and the buyer's quantity DELIVERED 0.7.10.26 (2 November 2026)
- [x] The collections CSV round trip DELIVERED 0.7.10.27 (2 November 2026)
- [x] The media folder sorted by kind DELIVERED 0.7.10.28 (3 November 2026)
- [x] The shop's way between the panels DELIVERED 0.7.10.8 (26 October 2026)
- [x] A test-mode marker on the checkout DELIVERED 0.7.28.7 (26 October 2026)

- [x] From the review of 23 October 2026, the walk through every panel and block menu in the browser against the panel rules CLOSED 6 December 2026: every step delivered or moved
  - [x] A tooltip on every label DELIVERED 0.7.10.7 (25 October 2026)
  - [x] No explanatory prose in the panels DELIVERED 0.7.10.6 (24 October 2026)
  - [x] A name on every icon-only button DELIVERED 0.7.10.4 (23 October 2026)
  - [x] The Site panel's loose fields in groups DELIVERED 0.7.10.4 (23 October 2026)
  - [x] The Nav panel regrouped DELIVERED 0.7.10.10 (27 October 2026)
  - [x] The Nav panel after its regrouping (test findings) DELIVERED 0.7.10.10 (27 October 2026)
  - [x] The Blocks panel's kinds in one list DELIVERED 0.7.10.11 (27 October 2026)
  - [x] The Pages panel's warning marks DELIVERED 0.7.10.4 (23 October 2026)
  - [x] Numbers that mean «automatic» DELIVERED 0.7.10.4 (23 October 2026)
  - [x] The element menu's layout on the checkout block DELIVERED 0.7.28.7 (26 October 2026)
  - [x] A pin beside a control that is not a toggle DELIVERED 0.7.10.9 (26 October 2026)
  - [x] The narrow element menu and the segment controls DELIVERED 0.7.10.9 (26 October 2026)
  - [x] The wizard's last paragraph DELIVERED 0.7.10.12 (28 October 2026)
  - [x] The Collections panel lists the site's collections DELIVERED 0.7.10.13 (28 October 2026)
  - [x] The example site's empty product cards DELIVERED 0.7.10.6 (24 October 2026)
  - [x] The menu's second submenu level DELIVERED 0.7.10.14 (28 October 2026)

- [x] The release notes in the Updates panel DELIVERED 0.7.0.93 and 0.7.10.33 (27 November 2026)

## 0.7.43 The admin designed again

### 0.7.43.1 The shell

- [x] Drawn. DELIVERED 0.7.43.1.2 (30 November 2026)
  Done when: one shell is chosen on the canvas at desktop and phone width, with each of today's panels given its place in it, each later milestone's part of the shell drawn in its place, and E53, E58, E60 and E61 each chosen or recorded here as not taken with the reason.
- [x] The rail of destinations and its panels. DELIVERED 0.7.43.1.3 (4 December 2026)
  Done when: the admin opens on a rail of destinations, each an icon with its word (Pages, Add, Design, Content and Site, then «Help» and «Urd settings» at its foot; Shop waits for v1.1, the shop's settings standing in Site), and each of today's panels opens from the destination and tab chosen for it (Add: Sections, Blocks; Design: Theme, Menu, Footer, Phone; Site: Site, Legal, Plugins; Updates from a link in Urd settings); a panel lies over the page while the pointer rests on its destination and stands pinned beside the page after a click; and Urd settings stored before this stage open the new admin without an error, the retired designs' choices left unread. Site's People tab and the «Updates» tab of the «Urd settings» window are open steps in BACKLOG.md.
- [x] The top bar, the save state and the Publish menu. DELIVERED 0.7.43.1.3 (4 December 2026)
  Done when: the bar holds the page's name, Screen, Phone and Both with the zoom as a percentage, undo, redo and the steps' list, the save state with a word for each state and the mark for a new saved draft, Preview, the signed-in person and Publish, whose menu holds what waits, «Drafts» with the same mark, the publishes and «Every publish», which opens the list of publishes with «Undo last publish»; «Phone» carries the count of sections that need a phone review; and a new version puts the yellow mark on the gear of «Urd settings».
- [x] The search in the top bar. DELIVERED 0.7.43.1.4 (5 December 2026)
  Done when: the bar holds the search in its middle (on the left when «Search in the bar» asks); the search finds a setting in any panel and opens that panel on its tab with the row marked, shows «Recent» before anything is typed, and opens with Ctrl+K outside a text. Its suggestions for the selection, a row another choice hides and the bar's further fold steps are open steps in BACKLOG.md.
- [x] The shell on a phone. DELIVERED 0.7.43.1.6 (28 December 2026): the phone layout, which the admin takes in a window under 600 px wide or under 500 px high ([ADR-0041](../adr/0041-the-admins-layout-follows-the-window.md)): a top bar of five things, six destinations along the bottom, and a destination opening as a sheet over the lower half of the screen; in a phone-layout window 600 px wide or wider, such as a phone on its side or a computer window at 200 % zoom, a destination opens at the left side at full height, 320 px wide, the page beside it (decided 16 December 2026), and «Publish» and a contributor's «Save» open the same way at the right, 390 px wide (decided 24 December 2026). The part at the left has a cross in its head, while «Publish» and «Save» have none, as in the sheet. The sheet a destination, the settings, a picker or the Publish menu opens in ends above the tab bar and never covers it. The tab bar stands on the panels' colour, as the top bar and an open sheet do, with a thin line over it (decided 27 December 2026). Where the page would keep less than about 200 px between the two bars, both bars slide away while the page is scrolled down and come back on a scroll up of more than a nudge, about 40 px, as the writing mode's top bar does. «More» opens at the height every sheet has, and is pulled up to show its last rows (decided 26 December 2026). Under «More», «Steps» and «Help» open in the same sheet with «More» as quiet text over their name, the way back, while «Drafts» and «Urd settings» fill the screen. An open sheet covers the status line at the foot of the page, and a line with a button is still there when the sheet closes (decided 26 December 2026). The row with the person's name under «More» has an arrow, and a press opens the person's menu in the same sheet, with «More» as the way back: «Signed in with GitHub», «Also here now · After v1.0» as an outline, «GitHub profile», and «Who can publish» with «Site › Access» (decided 25 and 26 December 2026). «Shop · v1.1» stands as an outline in «More» itself, between «Steps» and «Urd settings», since the six places along the bottom are taken (decided 25 December 2026). «Log out» stands last in «More», centred, no wider than its words need and not on the removal's red (decided 26 December 2026). A text or a block that is pressed gets its own bar over it, with its name as the way back, «Design» and «More», and its settings open in the half-height sheet (drawn 24 December 2026); a block in a story keeps its bar at the foot, where the tab bar stands («A story on a phone» in 0.7.43.7).
  Exists today: the rail and the bar at desktop width (`shell/Rail.svelte`, `shell/TopBar.svelte`); rows of 48 px and targets of 44 px wherever the main pointer is a finger (`@media (pointer: coarse)` in `editor/src/app.css`).
  Needs: nothing first; until «The layout by window» below, the phone layout stands in a window under 600 px wide alone.
  Drawing: page «The shell», «The shell at phone width · 390 px», which works and shows what each row under «More» opens, and W5.3 (what the person's name under «More» opens, and «More» at its foot with «Log out»), with the sheet «Phone and tablet»; LY2.3 (a, g, h and i to i3) and LY3.2 (a, b and m), with the sheet «The admin's layout by window: what goes in»; the page «Urd admin, one way each», 9a (the tab bar's colour).
  Done when: with the admin open 390 px wide, the top bar holds the page's name, the search, undo, redo and Publish; six destinations stand along the bottom, «More» the sixth, on the colour the top bar has; a destination opens as a sheet over the lower half of the screen; and every target is 44 px or more. A line with a button that came while a sheet was open is seen at the foot of the page when the sheet closes. A press on «Help» under «More» opens Help in the sheet with «More» over its name, and a press on «More» there goes back. A press on the person's name opens «GitHub profile» and «Who can publish» in the same way. «Shop · v1.1» stands between «Steps» and «Urd settings» and cannot be pressed, and with the sheet pulled up «Log out» stands last, in the middle and not on the red. In a window 830 × 390 px, as a phone on its side, Content opens at the left side at full height, 320 px wide, with the page beside it and a cross in its head, and «Publish» at the right, 390 px wide, with no cross and scrolling where it does not fit. In a window 320 × 256 px, as a 1280 × 1024 px screen at 400 % zoom, both bars slide away while the page is scrolled down, the page taking the whole window, and come back on a scroll up of more than about 40 px. «Who can publish» stands as an outline until the Access tab is built, an open step in BACKLOG.md.

Delivered in 0.7.43.1.1, ahead of the window: only a login on the site's list signs in, any other is sent back with a message, and a login taken off the list is signed out by the next status call.

- [x] A complete «Strip under the top bar» preset WEIGHED 3 December 2026 and not taken (0.7.43.6.2): the admin designs are retired, one admin standing in their place (ADR-0030). The original: «A complete "Strip under the top bar" preset».

- [x] Publishing many files at once may fail on Cloudflare's free plan DELIVERED 0.7.43.1.4 (5 December 2026) (found 28 November 2026 in the map round, read in the code, not yet seen live): `commitFiles` in `template/functions/_lib/github.js` sends one request to GitHub per changed file, the commit function takes up to 200 files, and a Pages Function on the free plan may make at most 50 subrequests, so a publish of more than about 42 changed files would stop with «Too many subrequests», as the updater did before its batching.
  Done when: a publish of 200 changed files, pictures among them, goes through on the free plan, and a test holds the count of GitHub requests one publish makes under the limit.
- [x] A wrong comment in the Theme panel DELIVERED 0.7.43.1.4 (5 December 2026) (found 28 November 2026): `editor/src/panels/ThemePanel.svelte` says a theme suggestion sets the colours, the fonts and the corners at once, while `applyThemePreset` sets the colours only.
  Done when: the comment says what the suggestion sets.
- [x] A segmented choice that fills its row is uneven where its row sizes it to its words DELIVERED 0.7.43.1.4 (5 December 2026) (found 3 December 2026 in the Urd settings window): «Folds» stands at about 138, 138 and 93 px and «Settings in a group» at 164 and 114 px, since `.choice.fill .choice-seg` in `editor/src/lib/Choice.svelte` is a flexbox whose parts each take their own word's width when the row gives no room beyond them.
  Done when: every part of a segmented choice is as wide as the widest, in the Urd settings window and in the panels, and a test measures the parts in the browser rather than reading the rule.
- [x] Sixteen CodeQL alerts (High) in the admin's look tests DELIVERED 0.7.43.1.4 (5 December 2026) (found 5 December 2026 in code scanning on main): «Incomplete multi-character sanitization» (11) and «Bad HTML filtering regexp» (4) where `tests/admin-type.test.mjs` (lines 32 and 151), `tests/admin-corners.test.mjs` (26) and `tests/admin-colours.test.mjs` (31 and 39) strip `<script>`, `<style>` and `<!-- -->` from a file with regex replaces before reading its styles, and «Incomplete string escaping or encoding» (1) at `tests/admin-sizes.test.mjs:93`, where a selector is escaped for a RegExp by its dots only. Test code that no site runs.
  Done when: code scanning shows no open alert in `tests/`, the tests read a file's markup and styles through one shared helper that takes out scripts, styles and comments without a regex replace, and a selector is escaped whole before it goes into a RegExp.

### 0.7.43.2 Editing an element

- [x] Drawn. DELIVERED 0.7.43.2.1 (1 December 2026)
  Done when: the settings, the bar and the empty selection are chosen on the canvas at desktop and phone width for the three elements, and E43, E45, E46 and E54, the right-click menu's rows and the typed «/» are each chosen or recorded here as not taken with the reason.

### 0.7.43.3 The pickers

- [x] Drawn. DELIVERED 0.7.43.3.1 (1 December 2026)
  Done when: the picker's form is chosen on the canvas for two, six and about thirty designs and for the calendar's, at desktop and phone width, with the section library and the colour picker in the same language, and E63 chosen or recorded here as not taken with the reason.

### 0.7.43.4 The site's look

- [x] Drawn. DELIVERED 0.7.43.4.1 (2 December 2026)
  Done when: the theme's first view, and its way down to a single font and a single colour, are chosen on the canvas at desktop and phone width.

### 0.7.43.5 The visual language

- [x] 0.7.43.5 DELIVERED 0.7.43.5.1 to 0.7.43.5.22 (3 to 28 December 2026) **The visual language** ([comparison/ELEMENTS.md](../comparison/ELEMENTS.md#open) E56, E57, E59; [comparison/CODE.md](../comparison/CODE.md#open) T117; [ADR-0030](../adr/0030-admin-designs.md) decision 5, [ADR-0038](../adr/0038-the-admins-visual-language.md), [ADR-0039](../adr/0039-the-ui-kit.md)): the admin's look and the pieces it is built from. The type sizes, the density (the height of the rows, Comfortable or Compact), the colour themes in dark and light, the words beside icons, the tooltip the admin draws itself in place of the browser's, motion and the icons all stand on shared tokens: named values for the colours, sizes, corners, shadows and motion that every part of the admin reads. The UI kit is the library every later stage takes its pieces from. The bar that E59's keyboard focus and target sizes must meet to conform to the accessibility standards is the milestone 0.7.49.
  Done when: the steps below are delivered.

- [x] Drawn. DELIVERED 0.7.43.5.1 (3 December 2026)
  Done when: one sheet of type sizes, row heights, colours in light and dark, labels, tooltips and the focus ring is chosen on the canvas, shown on the shell and the settings chosen in 0.7.43.1 and 0.7.43.2 at desktop and phone width.

- [x] Built, first of the «Built» steps, as the foundations of the others. DELIVERED 0.7.43.5.2 to 0.7.43.5.8 (3 December 2026)
  Done when: every colour in the admin comes from the shared tokens, and a test finds a colour literal outside them; the row kit, the shell's frame and the canvas's bars take their sizes, corners, shadows and motion from the tokens too, and a test holds every other file still holding such a literal to a list that only shrinks; «Colour theme» offers System (the default, following the computer), Light, Dark and «Custom», with the eight themes each in a dark and a light version, and the scrollbars follow it; a test computes every theme's pairs: text and quiet text at 4.5:1 in the light versions and quiet text at 7:1 in the dark ones, the edges of controls and the accent at 3:1, and the text on the accent and on the removal's red at 4.5:1; under «more contrast», the computer's or «More contrast» in «Size», the main text is pure, quiet text reaches 7:1 in light and 9:1 in dark, and the edges 4.5:1; «Text size» scales the admin's chrome whole from 100 to 200 %, the docked settings included, with nothing cut, «Density» sets rows of 40 or 32 px (48 or 44 on touch), and «Corners» sets None to Full; no text in the admin is smaller than 12 px, text at 12 px carries its extra spacing, group labels stand in sentence case, help text is 16 px, and the admin's text stands in the platform's own font; the focus ring of two 2 px bands shows on every surface and on the page, its outer band staying in forced colours, where fields and floating parts keep a border; removals stand on the dark red in the dark versions and on the clearer red with white in the light ones; the selection on the page is one blue in every theme, and «Selection colour» gives it the theme's accent; the loading cover's rune circle is drawn in the theme's accent; the phone view is drawn as «Plain», «Outline» or «Outline with island», as «The phone view» chooses; and under reduced motion nothing moves, a change of colour or a short fade staying and «Button press» showing only its colour change; and the AGENTS.md rules below stand in AGENTS.md, with the tests that held their earlier form changed.
  AGENTS.md, written in with this step (the rules approved 3 December 2026):
  A new rule first among the admin's rules: **Every admin surface draws from the tokens** (ADR-0038): every colour in the admin comes from the shared tokens of `editor/src/lib/admin-themes.js`, and a colour written out in a style anywhere else is a finding, apart from colours that are what is drawn (the colour picker's spectrum, the picture editor's stage, the site's own swatches) and the canvas chrome, which takes the admin's tokens through `--urd-admin-*`. Drop shadows and the state and open times stand on the tokens everywhere; a surface's text sizes and corners come from the tokens once its stage rebuilds it, and until then its file stands on a list that only shrinks. A theme added or changed keeps the contrast floors of ADR-0038 decision 3. `tests/admin-colours.test.mjs` finds a colour written out in a style and `tests/admin-themes.test.mjs` computes every theme's pairs; `tests/admin-corners.test.mjs` and `tests/admin-sizes.test.mjs` hold the files still drawing corners and text sizes of their own to their lists, `tests/admin-sizes.test.mjs` finds a drop shadow written out, and `tests/admin-motion.test.mjs` a state or open time written out, on the canvas too.
  «Every removal is a bin on dark red» reads: **Every removal is a bin on the removal's red** (ADR-0038): every button in the admin or on the canvas that removes or deletes something, whether an icon alone, words with it or a menu's row, draws the bin (`ICONS.bin` in `editor/src/lib/icons.js`, `BIN_SVG` in `preview-edit.js`) on the removal's red: a dark red where the theme's Background is dark, and a clearer red with a white bin where it is light, «Custom» included. The red grows lighter under the pointer and brightest while a removal that acts at its second press waits for it. In the admin it is an `IconButton` with `danger` or a `.ghost.action.danger` button (`.icon-btn.danger` in `app.css`); on the canvas it is the bars' delete and `.urd-ctx-danger` (`preview.css`). An × that closes something or clears a search stays a cross, and a button that only opens a list of what can be taken away (the fold's «− Remove a setting») is no removal. `tests/panel-language.test.mjs` finds a removal drawn any other way.
- [x] The controls' look DELIVERED 0.7.43.5.9 (4 December 2026) (chosen 3 December 2026 from the reading research, in the «Drawn» step above): a field filled, with a hairline at 3:1 under it and an outline only while it is focused; and the parts of a segmented choice sharing the row evenly, each at least as wide as its word with room on both sides, so a fill is never narrower than its word (WCAG 1.4.11).
  Done when: every field in the row kit and the shared windows stands filled with a 3:1 hairline under it and no frame until it is focused; every segmented choice's parts share its row evenly, none narrower than its word at 200 % «Text size»; and a test holds both.
- [x] Tooltips redrawn DELIVERED 0.7.43.5.9 (4 December 2026) (moved from Suggestions 12 November 2026): the tooltips in the admin and on the canvas read too small and do not follow the admin's scale. The original: «Tooltip on elements needs a redesign - text is too small and doesn't scale well».
  Done when: in a panel and on the canvas's bars, the admin's drawn tooltip, in the admin's own type at its «Text size» and at most about 40 characters wide, names a control and its shortcut (on a worded button only the shortcut) after 500 ms of the pointer's rest, after 100 ms when the pointer moves on from another, and on keyboard focus, stays open while the pointer is on it, closes with Escape and never on a timer; a «?» opens its explanation by a press, on a phone too, as help text; and no title text of the browser shows over the admin; and the AGENTS.md rules below stand in AGENTS.md, with `tests/label-titles.test.mjs` asking the drawn tooltip.
  AGENTS.md, written in with this step (the rules approved 3 December 2026):
  «No explanatory prose in the admin panels» names «by a «?» that opens its explanation on a press, or in the help chip» in place of «in «?» tooltips (the title attribute) or the help chip».
  «Tooltips only where the words do not explain the control» reads: **One drawn tooltip, and only where the words do not explain the control** (ADR-0038): the admin and the canvas's bars draw their own tooltip and never use the browser's title text as one; a frame's `title`, its name to a screen reader, stays. The tooltip names the control and its shortcut (on a worded button only the shortcut), at most about 40 characters wide; it shows after 500 ms of the pointer's rest and on keyboard focus, after 100 ms when the pointer moves on from another, stays open while the pointer is on it, and closes with Escape, never on a timer. A «?» opens its explanation by a press on every device, touch included, as help text at 16 px and at most 60 characters a line, closed by Escape or a press outside. A self-explanatory control (a name field, a worded button without a shortcut) has none, and neither does a button that opens a menu on hover, whose name stands in `aria-label`. Every icon that is not universal has its word beside it; undo, redo, close, the bin and the help chip «?» stand alone, as do the text strip's marks (ADR-0038 decision 6). A plain field with a visible word is a row with its word and an `aria-label` on the field, not a `<label>` (`tests/label-titles.test.mjs` asks a drawn tooltip of every `<label>`).
- [x] One set of icons DELIVERED 0.7.43.5.9 (4 December 2026) (ADR-0038 decision 5): the admin's icons, drawn today on a 24 px grid (87 in `editor/src/lib/icons.js`, and the canvas's bars' own in `preview-edit.js` and `bar-tools.js`), drawn again as one set on the 16 px grid and shown at 16 and 20 px.
  Done when: every icon in the admin and on the canvas's bars is drawn on the 16 px grid and shown at 16 or 20 px, each icon in a line or a menu at the same size, and a test finds an icon drawn on another grid or shown at another size. The badges whose mark is smaller are the exception, named in the test (decided 4 December 2026): the bin on a saved colour's swatch, sized with the colour picker in 0.7.43.3, and a block's pin, phone words and pinning on the canvas, sized with the bar in 0.7.43.2.
- [x] Own admin colour themes DELIVERED 0.7.43.5.4 (3 December 2026) (moved from Suggestions 12 November 2026): a colour theme for the admin made from the owner's own colours, beside the built-in themes in Urd settings' «Colour theme». The original: «Urd Admin custom themes».
  Done when: «Custom» in «Colour theme» colours the whole admin from its five colours, starting from the theme in use, whatever the computer is set to and after a reload, and shows each pair's figure with a drawn mark and «Passes» or «Fails».
- [x] Keyboard focus by kind of control, in place of the two-band ring DELIVERED 0.7.43.5.11 to 0.7.43.5.12 (27 December 2026) (ADR-0038 decision 4; round 8, decided 23 December 2026): the admin shows which control has keyboard focus by a 2 px line on the control's own edge, never by a ring around it, and what is chosen is marked in another way, by a fill or a tick.
  Done when: its two steps, the next two here, are delivered.
- [x] The admin's own controls DELIVERED 0.7.43.5.11 (27 December 2026) (the first step of «Keyboard focus by kind of control», ADR-0038 decision 4; drawn on the page «The look», KF1a, KF2a, KF3a, KF4b, KF5b, KF6a and KF9): a button, a tab, a row and a fold's head take the line on their edge, in a colour of its own in the themes, the focus line, which is the text's colour and turns to pure white or black where that would be under 3:1 (KF1a, KF5b). Their fill and shadow stay. A button on the accent or on the removal's red takes the line 2 px inside its edge, in the colour of its words, and the pointer moves its fill a step instead of drawing a line (KF2a). A field that is typed in takes the line at 1 px, and at 2 px under «More contrast» (KF4b). A row that holds only a switch or a tick box is framed whole; beside a «?», a pin or a reset the frame hugs the switch alone; a slider's thumb grows, and a grip is framed as an icon button (KF6a). The head of an open fold stands on the fill of what is chosen (KF5b, decided 24 December 2026). What is chosen no longer takes a neutral line: a chosen picture or swatch has a frame in the accent and a small tick in its corner (KF3a). In forced colours, where the system paints with a few colours of its own, the focus is a real outline and what is chosen has a thicker border with a tick (KF9). «Custom» shows the focus line among its pairs, after «Text on accent» and before «Status colours», measured on the fill of what is chosen, and its closed row «Contrast» says «All pass» with a tick, or how many fail, such as «1 fails», with the warning mark (decided 26 December 2026).
  Done when: the owner walks a panel with Tab and sees one line move from control to control, on the control's edge and never outside it, and no ring anywhere in the admin. In «Update Urd?» the first focus shows as a line inside the button. A chosen design's picture has the accent's frame and a tick, and a focused one the line, so the two are told apart when they stand on neighbouring pictures. A field that is pressed changes its edge, and one that holds an error keeps the error's colour. No rule gives the pointer and the focus the same look. «Custom» lists «Focus line» among its pairs, and while one pair fails, such as «Text on accent», the closed row «Contrast» says «1 fails» with the warning mark. `tests/admin-focus.test.mjs` finds a ring, and `tests/admin-themes.test.mjs` computes the line at 3:1 or more on every surface it stands on, in every theme.
- [x] The canvas's bars and handles DELIVERED 0.7.43.5.12 (27 December 2026) (the second step of «Keyboard focus by kind of control», ADR-0038 decision 4; drawn on the page «The look», KF7a and KF9): the bars and menus the engine draws over the page take the same line, in the colour the admin sends the canvas, and in the colour of a button's words where the bar stands on glass, on white or in the site's own colours. A handle over a picture or beside the page, the shape window's points, the image editor's corners and the canvas's width handle, turns white in its thin near-black casing and grows by half when it has focus (KF7a). The image editor's corners, which only a drag could move, are reached with Tab and moved with the arrow keys.
  Done when: with a block selected, the owner walks its bar with Tab and sees the line on each button. In the shape window a point reached with the keyboard is white and larger than the others, on a light picture and on a dark one, and a selected point is filled with the accent. No rule in `preview.css` gives the pointer and the focus the same look.
- [x] Quiet text that can be read on every ground DELIVERED 0.7.43.5.13 (27 December 2026) (ADR-0038 decision 3; found in round 8, 23 December 2026): the quiet colour, used for secondary text, held its contrast against the panels alone. In every light theme it was under the 4.5:1 that is asked on the Background, a field, a tab strip and a chosen row, down to 3.30:1, and in every dark one under 7:1 on a field and a chosen row, down to 4.48:1. A closed group's row was such a ground too, 5.7:1 in the dark theme (found 24 December 2026). In the dark version of Northern lights the text's own colour was under 7:1 on the fill of what is chosen, 6.65:1, so no quiet colour could hold there, and that fill is made a little darker, #494e57 in place of #4d515b, where the text is 7.01:1 (decided 26 December 2026).
  Done when: `tests/admin-themes.test.mjs` computes quiet text on a panel, the Background, a field, a tab strip, a closed group's row and a chosen row at 4.5:1 or more in every light theme and 7:1 in every dark one, the row chosen in «Northern lights» among them, and with a light theme on, the owner reads the grey number in an empty field and the address on the open page's row in Pages.
- [x] The UI kit, and a page that shows it DELIVERED 0.7.43.5.14 to 0.7.43.5.21 (27 and 28 December 2026) (ADR-0039; decided 4 December 2026): the UI kit is a library of every piece of the admin used in more than one place, the editing bars and menus on the canvas included. Each piece is built once, in `editor/src/lib/kit/`, at one of three levels (controls, rows and composite pieces), and every surface takes it from the kit and never builds it again. A page in `editor/kit/`, outside `template/`, shows the whole kit, so each piece can be seen, approved and changed by itself before a surface uses it. A panel's or a window's content is assembled from the kit and is not stored in it. The agreed boards draw some of the pieces in more than one way; the steps say which way is built, and their words hold over a board that shows the other (decided 27 December 2026).
  Done when: the eight steps below are delivered.

- [x] The kit's page DELIVERED 0.7.43.5.14 (27 December 2026) (the first step of «The UI kit, and a page that shows it», ADR-0039 decision 3): a page that shows the kit's pieces by level and name, in any of the admin's colour themes and at both densities. One command on the local machine opens it, and it is never built into the admin. The kit's own folder, `editor/src/lib/kit/`, comes with the steps after this one, so the page draws the pieces the admin's surfaces share today, from where they stand; a menu's row, the card, the menus, the search's list, the frames of panels, the design picker and the canvas's pieces come onto it with the steps that build them. A press on the link field opens nothing there, since the link editor is a window of the admin.
  Done when: one command on the local machine opens the page. It shows every piece of the kit by level and name, in any of the admin's colour themes, dark and light, at Comfortable and Compact. Each piece stands at rest and in every state it can hold without the pointer (chosen, disabled, empty, with a value, with an error), and live, so hover, press and keyboard focus can be tried on it. A build of the admin writes the same files into `template/admin/assets/` with the page as without it.
- [x] The controls DELIVERED 0.7.43.5.15 (27 December 2026) (the second step of «The UI kit, and a page that shows it», ADR-0039 decisions 1 and 2): the kit's first level, the smallest pieces, each holding one value or doing one action: the button (plain, on the accent colour, on the removal's red that every delete button stands on, outlined, and quiet, without a fill of its own), the icon button, the text field, the search field, whose glass in every search is the magnifying glass with the thick handle (PL10c, decided 26 December 2026), the number, the dropdown, the tabs, the segmented choice, the switch, the slider, the link, a menu's row, a fold's row (the heading row that opens and closes a group, its arrow where ADR-0016 decision 1 has it) and the card. Two buttons alone are outlined: «Fold» in the head of a column, and «Reset group» at the foot of a part. At pointer sizes an icon beside a word in a button is 16 px, as one that stands alone, and every icon button is 32 px, a layer's eye and a window's cross among them. An icon's line is 1.5 px wide at 16 px and at 20 px alike. A slider's knob has the text's colour in every theme, the light ones too, and its number stands beside it in a field, typed or stepped with the arrows (decided 27 December 2026). With them came the look «Raised to press, sunk to type» (ADR-0038 decision 5) on the controls, on the fields of the panels and the windows, and on most of what is pressed there; the rest of the admin takes it in the step of that name. Four parts of a segmented choice that need two lines stand two and two (decided 27 December 2026).
  Done when: every search field, «Search settings» among them, shows the same glass, drawn once in the set of icons. Each control named above is one component in `editor/src/lib/kit/`, and the kit's page draws each one with that component. There a button with a word has its icon at 16 px, an icon button is 32 px, the line of the rail's 20 px icons is as wide as that of a 16 px icon beside them, and a slider shows its number in a field, its knob in the text's colour in every theme. A number field shows both its arrows whole, with the number midway between its edges, and a text field, a switch and a tick box that cannot be used are told apart from those that can. A button on the accent is as high as a plain one, at Comfortable and at Compact. ADR-0038 decision 5 says that the line is 1.5 px at both sizes, its earlier wording in its amended file, and `tests/admin-icons.test.mjs` holds it.
- [x] Which controls are tabs, both ways to try DELIVERED 0.7.43.5.16 (27 December 2026) (the third step of «The UI kit, and a page that shows it», ADR-0039; drawn on the canvas «Urd admin, choices from the check», Q6a and Q6b, and on the page «The look», KF3a): the chosen part of a segmented choice stands on the accent colour, which says that a value is set, and a chosen tab stands on the fill of what is chosen. Some controls have the form of a segmented choice but swap the rows under them, as tabs do: a link's kind, «Theme», «Custom» and «Palette» in the colour picker, «Icons» and «Images» in the icon picker, a video's «Source», the search's tabs, and «Desktop», «Phone» and «Both» in the top bar. Both ways to show them are built, to be tried in the admin before one is chosen: by what a control does they are tabs and stay on that fill, and by its form they take the accent. A temporary Urd setting swaps the two, «Small tabs» under «Look and language», with «Grey» at first and «Theme accent» (its name and its place chosen 27 December 2026). The tabs at the head of a panel or of a block's settings stay on that fill either way. A layer's kind, the image editor's tabs and «Text», «Lists» and «Font» in the «Aa» room take the same two ways as each is built, while the levels in the «Aa» room set a value and take the accent. The setting and the way not chosen are gone before v1.0 ([v1.0.md](v1.0.md#one-way-for-which-controls-are-tabs)).
  Done when: a segmented choice that sets a value, such as a choice of sizes, has its chosen part on the accent, and an open tab in a block's settings stands on the fill of what is chosen, whichever way the temporary setting is on. With the setting as it is at first, the view in use in the top bar and the chosen kind of a link stand on that fill; with it swapped, both stand on the accent.
- [x] The rows DELIVERED 0.7.43.5.17 (27 December 2026) (the fourth step of «The UI kit, and a page that shows it», ADR-0039 decisions 1 to 4): the kit's second level, a name beside or over a control. The rows of ADR-0016's row kit are built again in the look of the agreed boards, and three are new: the plain row, a row to type words in, and the head of a group. A card that opens in place, such as a contact, a plugin or a tool in the menu, stands on a ground a step darker than the closed cards beside it, so that the buttons and the fields in it show (FT1.2, PN1a.5, LG1a.5, LG2a.2). The way back of a value of its own, a link typed in its field, a colour's row pressed whole, and where the boards draw a row in more than one way, stand under [The kit's rows](0.7.43-admin-redesign.md#the-kits-rows). The kit's page alone draws them; the panels move over in the step after this one.
  Done when: every row of the row kit but two that are dropped stands in `editor/src/lib/kit/`, built from the kit's controls, and the kit's page draws each one with its own component. Each row on the kit's page is shown beside its board in one picture, with every difference named, and approved; the row of actions and the slider on one line, which no board shows, are named, and approved as the page draws them.
- [x] The panels on the kit's rows DELIVERED 0.7.43.5.18 (28 December 2026) (the fifth step of «The UI kit, and a page that shows it», ADR-0039 decision 4): every panel, window and menu of the admin takes its rows from the UI kit, and the older row kit is taken away. Two of the older rows are not in the kit: several colours in one row, which became one row for each colour, and choices of a look side by side, which stand under each other (decided 27 December 2026). What was decided where the panels met the boards stands under [The panels on the kit's rows](0.7.43-admin-redesign.md#the-panels-on-the-kits-rows). The panels keep today's groups and order; the steps of 0.7.43.4 and 0.7.43.7 give each its new layout.
  Done when: no file of the admin draws a row from `lib/rows/`, where only the empty state and the error line are left, for the composite pieces to take over, and the rows' looks are gone from `app.css`. The owner opens each panel and a block's settings, and every row there looks as on the kit's page: a colour is a row with its name and a small swatch, a link is typed in its field, a group that was added is its name with a bin over its rows, and an open card is a step darker than the closed ones. A value of its own is taken back with the arrow beside it, and a list's rows are dragged and moved with the keyboard as before. The Footer panel, «Contact details», the Plugins panel and a block's settings are each shown beside their board in one picture, with every difference named, and approved. ADR-0016 decision 1 names the kit's folder, and ADR-0031 decision 3 says that a group of one switch is drawn as its switch.
- [x] The composite pieces DELIVERED 0.7.43.5.19 (28 December 2026) (the sixth step of «The UI kit, and a page that shows it», ADR-0039 decisions 1 to 4): the kit's third level, built from the controls and the rows: the menus, the pickers for dates, colours, icons and designs, the search's list, the frames of panels and windows, the tooltip, the «?» help card, the empty state (what an empty list or panel shows) and the error line. In the head of a panel at the left, and of the settings at the right, «Fold» is outlined, with an arrow against a line after its word that points to the side the column goes to; so the head of a panel looks like the head of the settings when both stand in one window (decided 27 December 2026). The pickers for dates, colours, icons and designs come into the kit as they work today, on its controls and in its frame, and 0.7.43.3 gives each its new design there. The font picker comes whole with its own step in 0.7.43.3, since fonts are chosen in dropdowns today (decided 27 December 2026). What was decided where the boards differ stands under [The kit's composite pieces](0.7.43-admin-redesign.md#the-kits-composite-pieces).
  Done when: each piece named above is one component in the kit, built from the kit's controls and rows, and the kit's page draws each one with that component. The page shows the head of a panel at the left with «Fold» and its arrow to the left, and the head of the settings with «Fold» and its arrow to the right, both outlined. The owner picks a date, a colour, an icon and a design as before, in a window that has the kit's frame and controls. Each of these pieces but the pickers is shown beside its board in one picture, with every difference named, and approved.
- [x] The canvas's pieces on the page DELIVERED 0.7.43.5.20 (28 December 2026) (the seventh step of «The UI kit, and a page that shows it», ADR-0039 decisions 2 and 3): the editing bars, menus and handles that stand over the page on the canvas are shown on the kit's page, beside the admin's own pieces, in the page's colour theme. The bar, the menu and the text strip get the boards' design in 0.7.43.2; here the page shows them as they are drawn. The engine draws the bars, the menus and the handles on a block and between two sections; the text toolbar, the bars beside the phone and the handles over a picture and beside the page are the editor's. What was decided when they were set beside the boards stands under [The canvas's pieces](0.7.43-admin-redesign.md#the-canvass-pieces).
  Done when: the kit's page shows the canvas's pieces drawn by the engine's own code and stylesheet, each piece by its own module. Each piece is shown beside its board in one picture, and approved. Every difference is named, and where a later step takes it away, that step is named too.

- [x] The kit held by a test, and its rule DELIVERED 0.7.43.5.21 (28 December 2026) (the eighth step of «The UI kit, and a page that shows it», ADR-0039 decision 2 and its Consequences): a test holds the rule that a piece is taken from the UI kit and never built again, and the rule is written into `editor/ADMIN-RULES.md`. What the admin still builds by hand stands by its file on a list that only shrinks: buttons, links, fields and tick boxes by their number, menus and windows by name, and the rules that draw a piece's look. The menus that no other step rebuilds are named under «Every panel held by a test, and walked» in 0.7.43.7, which empties the list.
  Done when: a test finds a piece of the kit that is missing from the kit's page, and a piece's look written outside the kit; the files that still build a piece of their own, those that no later step rebuilds among them by name, stand on a list in the test that only shrinks. The rule stands in `editor/ADMIN-RULES.md`.

- [x] Raised to press, sunk to type, in the rest of the admin DELIVERED 0.7.43.5.22 (28 December 2026) (R10b, chosen 4 December 2026 and reviewed against the rules and the ADRs the same day; its raised shadow R11c, chosen 9 December 2026): what is pressed and has a fill of its own stands raised, lighter than the panels, with a shadow; what is typed in, and the track behind tabs and segmented choices, stands sunk, darker than the panels, with an inner shadow and a border on all four sides (ADR-0038 decisions 3 and 5). The two looks came with the kit's controls (0.7.43.5.15), in the fields of the panels and the windows and on most of what is pressed there; this step gives them to what is still drawn another way. The top bar's buttons, which most agreed boards draw outlined, are raised as every other (decided 27 December 2026); «Fold» and the «Reset group» at the foot of a part keep an outline and no fill, so they are not raised (decided 26 and 27 December 2026). The head of a panel, drawn by hand in `editor/src/App.svelte` with «Close» where the boards have «Fold», moves onto the kit's head in this step, so that it looks like the head of the settings (decided 28 December 2026). What was decided when it was built stands under [Raised to press, sunk to type](0.7.43-admin-redesign.md#raised-to-press-sunk-to-type). Two rows are still drawn with a look of their own, which `tests/admin-controls.test.mjs` names: an entry in a collection's list, and the kinds of place in the link editor.
  Done when: with the admin open in each theme, dark and light, every part named under «Exists today» stands raised or sunk as the kit's controls do, and so does «See all», last among the pictures of designs in a block's settings and a section's. A button on the accent, as «Publish», or on the removal's red keeps its fill and takes the shadow. A number is typed or stepped in the kit's number field everywhere. «Fold» and the «Reset group» at the foot of a part have an outline in the edge colour and neither fill nor shadow. Every piece the step changes is shown on the UI kit's page in each theme, and beside its board in one picture with every difference named, and is approved there. `tests/admin-controls.test.mjs` names no button or field drawn outside the kit, and the rule stands in `editor/ADMIN-RULES.md`.

### 0.7.43.6 The whole together, and the decisions written

- [x] 0.7.43.6 DELIVERED 0.7.43.6.1 to 0.7.43.6.3 (3 December 2026) **The whole together, and the decisions written**: one board with the chosen parts side by side, at desktop and phone width, in light and dark, so what does not fit is found before anything is built. The eight tasks of the research's walkthroughs (a heading's colour; another design for a block; the space around a section; a new section; the site's fonts and colours; a setting found by search; an undo; and one of them at phone size) are walked on the board and counted against the admin as measured on 28 November 2026: 5, 5, 2, 4, 8, 3 with the search finding nothing, 1 and 5 actions.
  Done when: the board is chosen as a whole; every ADR decision it changes is rewritten in place, with its earlier wording in the ADR's amended file; the AGENTS.md rules it changes are shown as drafts and approved, the ADR list written in and each other rule placed under the «Built» step that writes it in with its code and its tests; every «Built» line in this milestone names what can be observed in the chosen design; and the rows of the comparison maps say what was chosen.

## 0.7.12 Forankringsrunden

- [x] **0.7.12 Forankringsrunden** DELIVERED 0.7.12 (22 September 2026)

## 0.7.14 Engelsk-renskingen

- [x] **0.7.14 Engelsk-renskingen** DELIVERED 0.7.14.1-.18 (30 August-11 September 2026)

## 0.7.15 Navigation bar sizing

- [x] **0.7.15 Navigation bar sizing** DELIVERED 0.7.15 and 0.7.15.2 (17-18 September 2026)

## 0.7.17 Breddeskaleringen

- [x] **0.7.17 Breddeskaleringen** DELIVERED in commits 0.7.17.1, 0.7.17.2, 0.7.17.5 and 0.7.13.5 (23 to 25 September 2026)

## 0.7.18 Kjerneflyttingen: map, form, calendar and analytics into the core

- [x] **0.7.18 Kjerneflyttingen: map, form, calendar and analytics into the core** DELIVERED 0.7.18.1 to 0.7.18.7 (23 and 24 September 2026)

## 0.7.19 The calendar designs

- [x] **0.7.19 The calendar designs** CLOSED 6 December 2026: every step delivered or moved; stages 1 to 7 DELIVERED 0.7.19.1-0.7.19.7 (33 designs and the plain one in the picker, since the canvas's A1 to A3 became one design and A9 the empty state of the ApeironLF designs); reopened 3 October 2026 for stages 8 to 17: the parts of the artboards and of the settings inventory that the seven stages left out (8 and 9), and the findings of the check of 3 October 2026 against the code and against what other builders' calendars offer (10 to 17), and for stages 18 to 28: the rules for words, description and phone that apply to every design, the design round for the event card, the large design picker, 53 stylised designs in six families, and a text colour per surface (new milestone 3 October 2026, from the design round on the calendar block: the Design canvas «Urd calendar designs», a private claude.ai artifact, holds 36 designs and five button-free variants on 41 artboards, reviewed 3 October 2026). Every design is a look on the calendar block's data views, built on one foundation so each design is a renderer and a CSS block and nothing else. Rules decided 3 October 2026: every colourable surface is a colour slot the owner can override; the edge stripe on boxes is a switch on every design; «Sign up» and «Subscribe» are switches; every static text (labels, buttons, headings, the words around a counter, the empty state) has the full text editor, clicked in the preview with the text toolbar; the texts that come from the calendar source (title, date, time, place, description, category, the large numerals) take the simpler choices per field (font, size, weight, italic, underline, colour). The design names below are the English labels of the designs; the canvas carries the same artboards under their Norwegian titles.
- [x] 0.7.19.1 The foundation DELIVERED 0.7.19.1 (3 October 2026)
- [x] 0.7.19.2 List designs DELIVERED 0.7.19.2 (3 October 2026)
- [x] 0.7.19.3 Card designs DELIVERED 0.7.19.3 (3 October 2026)
- [x] 0.7.19.4 Month, week, day and year designs DELIVERED 0.7.19.4 (3 October 2026)
- [x] 0.7.19.5 «Coming up» designs DELIVERED 0.7.19.5 (3 October 2026)
- [x] 0.7.19.6 The ApeironLF set and Agenda, dark DELIVERED 0.7.19.6 (3 October 2026)
- [x] 0.7.19.7 The view switcher and a thumbnail per design DELIVERED 0.7.19.7 (3 October 2026)
- [x] 0.7.19.8 The parts of the artboards left out DELIVERED 0.7.19.8 (3 October 2026)
- [x] 0.7.19.9 The settings per design DELIVERED 0.7.19.9 (3 October 2026)
- [x] 0.7.19.10 Times and status DELIVERED 0.7.19.10 (3 October 2026)
- [x] 0.7.19.11 The event in full DELIVERED 0.7.19.11 (3 October 2026)
- [x] 0.7.19.12 Loading and the phone DELIVERED 0.7.19.12 (3 October 2026)
- [x] 0.7.19.13 Accessibility and print DELIVERED 0.7.19.13 (3 October 2026)
- [x] 0.7.19.14 Structured data DELIVERED 0.7.19.14 (3 October 2026)
- [x] 0.7.19.15 Finding events DELIVERED 0.7.19.15 (4 October 2026)
- [x] 0.7.19.16 The parser DELIVERED 0.7.19.16 (4 October 2026)
- [x] 0.7.19.17 Reach DELIVERED 0.7.19.17 (4 October 2026)
- [x] 0.7.19.18 The words of a design DELIVERED 0.7.19.18 (7 October 2026)
- [x] 0.7.19.19 The design round for the event card and the switcher's views DELIVERED 0.7.19.19 (8 October 2026)
- [x] 0.7.19.20 The description and its links in every design DELIVERED 0.7.19.20 (8 October 2026)
- [x] 0.7.19.21 The phone design DELIVERED 0.7.19.21 (8 October 2026)
- [x] 0.7.19.22 The design picker DELIVERED 0.7.19.22 (8 October 2026)

- [x] 0.7.19.29 The site's calendars DELIVERED 0.7.19.29 (10 October 2026)

  Outside the milestone: sign-up with a capacity and a waiting list, ticket sales and a map view of all events stand under [Known limitations](known-limitations.md).

## 0.7.20 The element menu

- [x] **0.7.20 The element menu** DELIVERED 0.7.20.1 to 0.7.20.9 (3 to 15 October 2026)

## 0.7.21 The sizing model for every element

- [x] **0.7.21 The sizing model for every element** DELIVERED 0.7.21.1 to 0.7.21.7 (3 to 14 October 2026)

## 0.7.23 Redirects

- [x] **0.7.23 Redirects** DELIVERED 0.7.23 and 0.7.23.2 (3 and 4 November 2026)

## 0.7.24 Privacy defaults

- [x] **0.7.24 Privacy defaults** CLOSED 6 December 2026: every step delivered or moved (new milestone 11 October 2026, from the comparison's rules for Norwegian associations, [comparison/FEATURES.md](../comparison/FEATURES.md)): embeds load only on a click, consent is asked for only where it is needed, and the site says what it collects

DELIVERED 0.7.24.1.1 (4 November 2026), the first stage: the cover (`embed-cover.js`) over the video block, the map block and the contact block's map, the owner's own cover image on an embedded video framed and adjusted in the shared image editor (`coverStyle`), the choice kept per provider, the video's shape with its height following its width (`aspect`, `keepsShape` in push-model.js) and its start on the press (`playOnPress`); the embed block for the other providers and the YouTube and Vimeo options remain, and taking the remembered choice back belongs to 0.7.24.2's privacy page. DELIVERED 0.7.29.4 (5 November 2026): «Ask before loading» (`askFirst`) on the video, the map and the contact block's map, to load the embed with the page instead.

- [x] 0.7.24.2 A privacy page generated from the site settings, and a terms page template for the shop DELIVERED 0.7.24.2.1, 0.7.24.2.2, 0.7.24.2.3 and 0.7.24.2.4 (5 and 6 November 2026), the last the designs of the privacy page and of long texts; the accessibility page is left out (an association has no duty to publish one, and nothing truthful generates it before the audit panel), weighed again with 0.7.48.1 the audit panel

- [x] 0.7.24.5 The association's legal and contact details in the site settings, for any country DELIVERED 0.7.24.5.1 and 0.7.24.5.2 (20 and 21 October 2026)
- [x] 0.7.24.6 The order button and what stands right above it DELIVERED 0.7.24.6 (20 October 2026)
- [x] 0.7.24.7 The buyer's order confirmation DELIVERED 0.7.24.7 (23 October 2026)
- [x] 0.7.24.8 The terms of sale as a block of its own DELIVERED 0.7.30.2 (7 November 2026) (added 7 November 2026): the text block's design button offers the document designs of 0.7.24.2.4 (Long read, Contents at the side, At a glance, Questions, Numbered clauses), which belong to the terms of sale, so every text block carries a choice made for one page. The terms of sale become a block that can be added, as the privacy block is, carrying those designs and their look, and the text block keeps its plain design alone; the terms of sale template (0.7.24.2) starts with the new block, and a text block that holds a document design today keeps its look through the update (a migration, ADR-0005).
  Done when: the new block stands in the new block menu with the five designs in its picker; a text block has no design button; the terms of sale template starts with the block; and a page saved before the update with a text block in a document design draws the same after it, held by a migration test.

## 0.7.26 App.svelte split into functional parts

- [x] **0.7.26 App.svelte split into functional parts** DELIVERED 0.7.26.1 to 0.7.26.5 (14 October 2026)

## 0.7.27 Named anchors and one link editor

- [x] **0.7.27 Named anchors and one link editor** DELIVERED 0.7.27.1 to 0.7.27.9 (22 October 2026)

## 0.7.28 Payment methods in the optional layer

- [x] **0.7.28 Payment methods in the optional layer** DELIVERED 0.7.28.1 to 0.7.28.7 (23, 24 and 26 October 2026)

## 0.7.30 Every admin surface in one row language, and the default menu

- [x] **0.7.30 Every admin surface in one row language, and the default menu** DELIVERED 0.7.30.2 to 0.7.30.11 (7 and 8 November 2026)

## 0.7.31 The Legal panel

- [x] **0.7.31 The Legal panel** DELIVERED 0.7.31.1 to 0.7.31.5 (6 and 7 November 2026)

## 0.7.32 Dropdown menus in the admin layouts

- [x] **0.7.32 Dropdown menus in the admin layouts** DELIVERED 0.7.31.2, 0.7.32.2 and 0.7.32.3 (6 and 7 November 2026)

## 0.7.33 Admin designs to choose, and the Urd settings rebuilt

- [x] **0.7.33 Admin designs to choose, and the Urd settings rebuilt** DELIVERED 0.7.30.1 and 0.7.33.2 to 0.7.33.13 (7 to 11 November 2026)

## 0.7.34 The grid and the guide lines reworked

- [x] **0.7.34 The grid and the guide lines reworked** DELIVERED 0.7.30.2 (7 November 2026)

## 0.7.35 Save beside Publish

- [x] **0.7.35 Save beside Publish** DELIVERED 0.7.35.1 to 0.7.35.6 (11 and 12 November 2026)

## 0.7.36 The phone side of the canvas

- [x] **0.7.36 The phone side of the canvas** DELIVERED 0.7.36.1 to 0.7.36.3 (19 November 2026)

## 0.7.37 The audit of 20 November 2026: security, speed and unused code

- [x] **0.7.37 The audit of 20 November 2026: security, speed and unused code** DELIVERED 0.7.37.1 to 0.7.37.6 (20 to 23 November 2026)

## 0.7.38 Every page loads only what it holds

- [x] **0.7.38 Every page loads only what it holds** DELIVERED 0.7.38.1 to 0.7.38.3 (23 November 2026)

## 0.7.39 Editor start: the canvas shows the page as soon as its own code is in

- [x] **0.7.39 Editor start: the canvas shows the page as soon as its own code is in** DELIVERED 0.7.39.1 to 0.7.39.3 (24 November 2026)

## 0.7.41 The element review

- [x] **0.7.41 The element review** CLOSED 6 December 2026: every step delivered or moved (new milestone 14 August 2026): a systematic review of the elements of ApeironLF and the other builders against Urd's element list, so what is missing before the v1.0 gate (recreating ApeironLF) shows. The sources are the maps in [comparison/](../comparison/) and the actual pages; the result is a gap list sorted into the backlog. Sorted in from Bugs and Suggestions 22 September 2026 (the mapping of the milestone). Known gaps from the screenshot review of 14 August 2026 (the ApeironLF patterns, moved here from Suggestions and Ideas the same day).
  The review of 22 September 2026 (ApeironLF read from its source, and a search on the builders' backgrounds; recorded in LAERDOMMER §2 by stage 0.7.13.2, now [comparison/SURVEYS.md](../comparison/SURVEYS.md)) turned the sub-items into the stages below. Decisions the same day: the ApeironLF calendar views are covered by the calendar plugin's list, cards, month and next views, so the calendar stage builds the «Coming up» card instead (the next N events across all sources) and events as a COLLECTION kind goes to v0.8; the hero background takes all four ApeironLF hero-gallery styles plus the survey's cheap wins (pattern layer, shape dividers), while WebGL art, Lottie and Spline are out of scope (dependencies or GPU-only); the styled blocks are variants on existing blocks, no new pricing block. Delivered before the milestone opened: the stats block with count-up (blocks/stats.js) and the cart button (0.7.5.2, additive nav.cart).
- [x] 0.7.41.1 The mapping DELIVERED 0.7.13.1 (22 September 2026)
- [x] 0.7.41.2 The review written up DELIVERED 0.7.13.2 (docs-only, 23 September 2026)
- [x] 0.7.41.3 Nav surface DELIVERED 0.7.13.3 (23 September 2026)
- [x] 0.7.41.4 Full-screen mobile menu DELIVERED 0.7.13.4 (24 September 2026)
- [x] 0.7.41.5 Announcement bar and tool placement DELIVERED 0.7.13.5 and 0.7.13.5.2 (25-26 September 2026)
- [x] 0.7.41.6 Link launcher DELIVERED 0.7.13.6 (30 September 2026)
- [x] 0.7.41.7 Ribbons DELIVERED 0.7.13.7 (30 September 2026)
- [x] 0.7.41.8 Background motion and the photos layer DELIVERED 0.7.13.8 (1 October 2026)
- [x] 0.7.41.9 Gallery views mosaic and polaroid DELIVERED 0.7.13.9 (1 October 2026)
- [x] 0.7.41.10 Pattern layer and section shape dividers DELIVERED 0.7.13.10 (1 October 2026)
- [x] 0.7.41.11 Styled variants and two footers DELIVERED 0.7.13.11 (1 October 2026)
- [x] 0.7.41.12 Animated images and self-hosted video as content DELIVERED 0.7.13.12 (1 October 2026)
- [x] 0.7.41.13 Calendar DELIVERED in commit 0.7.19.1 (3 October 2026)
- [x] 0.7.41.14 Back to top as an element DELIVERED 0.7.13.14.1 and 0.7.13.14.2 (19 November 2026): `site.layout.toTop { show, design, place: 'corner' | 'content', ... }`, the content placement through the nav inset formula («Back to top as an element with settings»); the Suggestions item «"Til toppen" knappen: alternativ om å ha den på, alternativ plassering, alternativ design + mulighet om eget design» moved here 20 October 2026
  Decided 19 November 2026 from five designs and two placements drawn on the sample site, the sizes, colours and the words alone's settings set at the first look the same day: the button is an element of the site in the Site panel's «Back to top» button fold (`site.layout.toTop`, nothing stored for the standard): shown or not; five designs in the design picker, «Circle» (today's, the standard), «Rounded square», «Pill with words», «Ring» and «Words only»; a shape editor on the shaped designs, a slider that turns the edge into waves, rounder at first and pointier the further it is dragged, with how many waves; the words of the two worded designs the owner's own where given; an icon from Urd's set, or an uploaded picture with its editor, in place of the arrow; placement in the window's corner or by the content's edge, on the left or the right; sizes from «Standard» up to «Giga», and a size of its own on phones; a colour for each part the design shows (background, ring, arrow, words); for «Words only» the menu links' hover and touch styles with their colour, and a line under the words of the owner's choosing; «Shows after» a little scrolling, a full screen or always; shown or hidden on phones. Built in two stages: the element with its designs, shape and settings (0.7.13.14.1), then the icons and the uploaded picture (0.7.13.14.2).
  Done when: in the Site panel's «Back to top» button fold every setting above changes the button on the canvas and on the published page; a site that sets nothing shows today's button; the five designs stand in the design picker with their pictures and descriptions; a shaped design's waves grow pointier as the slider is dragged; the worded designs show the owner's words; an icon or an uploaded and edited picture stands in place of the arrow.
  Delivered in 0.7.13.14.1 (19 November 2026): the element with every setting above but the icons and the uploaded picture, which remain.
  Delivered in 0.7.13.14.2 (19 November 2026): the icons and the uploaded picture, and the shape window below.
  Decided 19 November 2026 from three sketches of a shape gallery and four ways to shape by hand, after the comparison's radius and corner-shape notes (DESIGN.md «Radius scales and corner shapes», CODE.md `corner-shape`): the shaped designs' outline becomes a shape of its own (ADR-0035, `site.layout.toTop.shape`, additive, a site without it drawn as before). The fold keeps one «Shape» row that opens the shape window. Its first view holds the shipped shapes and «Custom» on one screen, a shape being a set of Custom's values: the outline (sides, squareness or corners with their style, bulge, turn, stretch), the edge (depth, amount, sharpness, style, alternate, swirl) and the extras (a point with its direction, a wobble with «Randomise»), each shown only where it changes something and ending before the outline folds over itself. «Shape manually» hands the shape over to the second view as points, each dragged and with a corner of its own, with «Mirror» and «Shuffle». The mark stands at the shape's own middle and can be dragged to a place of its own.
  Done when: the «Shape» row shows the shape's picture and name and opens the window; picking a shipped shape, moving a Custom slider, dragging the icon and dragging a drawn point each change the button on the canvas and on the published page; a button with a shape cuts a picture to it for both «Inside» and «Whole»; a site that stores no shape, with or without `waves`, draws the outline it drew before.

- [x] 0.7.41.17 Full-screen mobile menu, the rest of the settings DELIVERED 0.7.13.17 (19 November 2026) (moved from Suggestions 29 September 2026): the menu closes in the preview every time a setting changes and should stay open while it is being edited; centred menu text as its own setting; show or hide the tool cluster in the top bar while the full-screen menu is on; and remove the arrow that marks a submenu. All four are `nav.style` fields in the shape stage 4 and the `nav.style.mobile` override object already use. The originals:
  - «Mobil nav meny visning i preview: går ut av den åpne nav menyen hver gang en instilling er endret - menyen burde stå åpen slik at man ser hva man redigerer»
  - «Mobil nav meny trenger egen instilling for om teksten skal være midtstilt»
  - «mobil nav bar med helskjerm på trenger instilling om å skjule eller vise verktøy i topp nav baren»
  - «mobil nav helskjerm trenger instilling om å fjerne pilen som viser at et punkt er en nav undermeny»
  Decided 19 November 2026, after the side column's `sideAlign` and `sideSubArrow` and Gutenberg's «Show arrow» on its navigation block: three additive `nav.style` fields beside `mobileMenu` and `mobileSubs`, since the phone menu has no desktop counterpart. «Text alignment» (`mobileAlign`: left, centre or right) places the items in both phone menus. «Submenu arrow» (`mobileSubArrow`) hides the arrow in both phone menus, on every submenu: a closed submenu still opens when its item is pressed, the item then named as its opener, and a submenu open from the start reads as a heading. «Tools in the bar» (`sheetBarTools`, the full-screen menu only) leaves the logo and the burger alone in the phone's bar, the theme button, the cart and the site's links standing in the menu's foot. In the preview an open phone menu stays open through a change, with its open submenus, and never opens by itself.
  Done when: with the phone menu open in the preview, a Nav setting changed in the panel leaves it open with the same submenus open and no entrance replayed, and a field being typed in keeps the cursor; «Text alignment» places the phone menu's items left, centre or right in both phone menus on the canvas and on the published page; with the full-screen menu, «Tools in the bar» off leaves the logo and the burger alone in the phone's bar, with the theme button, the cart and the site's links in the menu's foot; «Submenu arrow» off hides the arrow in the phone menu, a closed submenu still opening when its item is pressed and a submenu open from the start reading as a heading; and a site that sets none of them shows its phone menu as before.
  Decided 19 November 2026 from a test finding: the phone's «Menu placement» (`nav.style.mobile.layout`) moved nothing for «Left» and «Right» and put the burger and its buttons after the logo for «Centred», since the menu's links wait behind the burger on the phone. It places the burger and its buttons: right after the logo, in the middle of the room beside it, or at the edge, which «Same» keeps as the desktop keeps its buttons; hidden while «Tool buttons» stands before the logo, and without «Centred» beside a centred logo.
  Done when: in the phone view, «Left» puts the burger and its buttons right after the logo, «Centred» in the middle of the room beside it, and «Right» and «Same» at the edge, on the canvas and on the published page; and the row is gone while the buttons stand before the logo.

- [x] 0.7.41.21 Menu item options DELIVERED 0.7.13.21 (23 October 2026)

- [x] The LTT gaps (lttstore.com review 25 August 2026) SORTED 20 October 2026: the product carousel is ER-D's carousel view, the catalogue search v0.8 AR-3, and the site search v0.8

  Done when: the review is documented with the gap list sorted into the backlog (stage 2), and the ApeironLF patterns are delivered through stages 3 to 22 or explicitly sorted to later milestones.
