# Rules weighed for AGENTS.md

This file holds rules proposed for [AGENTS.md](../AGENTS.md), or for the file of one area beside it ([editor/ADMIN-RULES.md](../editor/ADMIN-RULES.md) for the admin, [docs/DOCUMENT-RULES.md](DOCUMENT-RULES.md) for the documents, [docs/CODE-RULES.md](CODE-RULES.md) for the code), that are not written in yet, so each can be evaluated and discussed before it is. A rule leaves this file when it is written into its file, and its story then goes into CHANGELOG with that commit. A rule turned down moves to «Turned down» at the foot, with the date, and the reason where one was given.

A rule keeps its number while it is weighed, so a number is never reused.

Each rule has:

- **Status**: «Waiting for its step», when the rule follows a design or a build step that is not done; or «To be weighed», when only the decision is missing.
- **Draft**: the wording proposed, and the file and the place it would stand in.
- **Background**: where the rule comes from, as dated facts.
- **To weigh**: what is still open about it.
- **Held by**: the test that would hold it, where one can.

## Waiting for its step

### 2. Raised to press, sunk to type

- **Status**: waiting for «Raised to press, sunk to type» under 0.7.43.5 in [BACKLOG.md](BACKLOG.md).
- **Draft** (approved 4 December 2026, moved here from the record of 0.7.43 on 8 December 2026, its words on outlined buttons and on the chosen tab's shadow approved 27 December 2026): A new rule in place of the line under fields: **Raised to press, sunk to type** (ADR-0038): in the admin, what is pressed and has a fill of its own (a button, a fold's row, a card and the dropdown) stands raised: the raised fill, lighter than the panels, with the raised shadow (in a light theme a faint outline within it) and no drawn edge; a button on the accent or the removal's red keeps its fill and takes the shadow, and a quiet button, an outlined one («Fold», and the «Reset group» at the foot of a part), a menu's row and a link are not raised. What is typed in (a text field, a number, the search), and the track behind tabs and segments, stands sunk: the theme's well, darker than the panels, with the inner shadow and a 1 px border on all four sides in the edge colour, held at the edges' floor of ADR-0038 decision 3 on every surface a field stands on, so the border alone tells a field apart where a theme's fills cannot differ. In the track the chosen tab stands bold on the fill of what is chosen, with no shadow, and the chosen part of a segmented choice keeps the accent and takes the raised shadow. No control has a line along one side, under a field, a dropdown or a chosen tab least of all; a link's underline and a separator between rows are not such lines. The fills, the edge and the shadows are tokens of `admin-themes.js`, every control keeps a border forced colours can draw, and a control that blends with its surface is fixed in the tokens, never in a style. `tests/admin-controls.test.mjs` holds the shared controls to the two looks and finds a one-sided shadow anywhere in the admin, and `tests/admin-themes.test.mjs` computes the edge's pairs for every theme.
- **Background**: R10b was chosen 4 December 2026 from a screenshot. On 6 December 2026 the raised look's shadow was opened again, since the screenshot showed it fainter than the admin draws it, and R11c was chosen 9 December 2026 from three live drawings: 1 px down and 1 px soft, black at 25 %. The chosen tab was drawn bold on the fill of what is chosen on KF3a and KF9 on 23 December 2026, and decided to have no shadow on 27 December 2026. The accent on the chosen part of a segmented choice was kept on 25 December 2026. The «Reset group» at the foot of a part was decided to be outlined on 26 December 2026, and «Fold» on 27 December 2026.
- **To weigh**: nothing. The build step waits for «Keyboard focus by kind of control» under 0.7.43.5, since today's focus style takes a control's shadows away while it is focused.
- **Held by**: `tests/admin-controls.test.mjs` and `tests/admin-themes.test.mjs`, as the draft names them.

### 3. No line along one side of a control

- **Status**: waiting for its step; today it stands inside rule 2's draft («No control has a line along one side»).
- **Draft** (`editor/ADMIN-RULES.md`, if it stands on its own): **No line along one side of a control**: no field, dropdown or chosen tab in the admin draws a line along one side of it. A control that blends with its surface is fixed in the theme's tokens, with a full border where WCAG 1.4.11 asks 3:1, never with a line under it. A link's underline and a separator between rows are not such lines.
- **Background**: the 3:1 hairline under filled fields, from ADR-0038 and ADR-0016 decision 1, was built in 0.7.43.5.9 and turned down 4 December 2026. No fill reaches 3:1 against the panel in a dark theme, so a full border carries it.
- **To weigh**: whether the rule stands on its own, so it holds even if rule 2 changes, or stays a sentence of rule 2.
- **Held by**: `tests/admin-controls.test.mjs`, which in rule 2's draft finds a one-sided shadow anywhere in the admin.

### 4. «See all», with no count

- **Status**: waiting for «The admin rules of this stage» under 0.7.43.3 in [BACKLOG.md](BACKLOG.md).
- **Draft** (approved 3 December 2026 for the build step of 0.7.43.3, moved here from the record of 0.7.43 on 8 December 2026): A new rule in `editor/ADMIN-RULES.md`, after «Names are never cut»: **«See all», with no count**: every way in the admin to a whole list is worded «See all», never with the number of items, and the choice for everything is «All», followed in a field «Show» by what it shows («All sections», «All files»).
- **Background**: decided 1 December 2026 for the ways to a whole list, and 4 December 2026 for the names of groups, after some drawings kept a count on their group chips. On 26 December 2026 a field «Show» took the chips' place over every library, gallery and list, its first choice «All sections» or «All files».
- **To weigh**: the draft covers the ways to a list and the choice «All», not the names of groups. A wider draft: «… and no name of a group, a chip, a tab, a fold or a heading, carries a count.»
- **Held by**: a test could look for a number inside the admin's dictionary values for labels that name a group or a way to a list.

## To be weighed

### 6. One mark in a list

- **Status**: to be weighed.
- **Draft** (`editor/ADMIN-RULES.md`, after «Rows move one way»): **One mark in a list**: a list that both the pointer and the arrow keys walk (search results, pickers, menus) shows exactly one mark. While the arrow keys are in use the pointer chooses nothing: a resting pointer shows no hover fill and no control that appears on hover, and the mark follows the pointer only when it moves. The mark moves at once, with no fade.
- **Background**: found 4 December 2026: after a row was hovered and an arrow key pressed, two rows stood lit, and the hover fill lagged behind the pointer by the buttons' 150 ms fade. The same fault came back wherever a row had a control beside it.
- **To weigh**: whether one shared piece of the UI kit, used by every such list, would hold it better than a rule each list must follow.
- **Held by**: a browser check rather than a unit test: rest the pointer on a row, press the down arrow, and see one row lit.

## Turned down

### 1. Keyboard focus without a ring

- **Turned down**: 8 December 2026.
- **Draft** (Writing style, after «One drawn tooltip»): **Keyboard focus is shown without a ring** (ADR-0038): no control in the admin draws the two-band focus ring; each kind of control shows that it has keyboard focus in the way drawn and approved for it, and the focus stays visible to a keyboard user (WCAG 2.4.7) and in forced colours.

### 7. One navigation per window

- **Turned down**: 8 December 2026.
- **Draft** (Writing style, after «Contents are ordered by likely use»): **One navigation per window**: a window has one way through its contents, a sidebar or tabs, never both. Settings carry no mark and no filter for differing from their default.
