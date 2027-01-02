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

### 4. «See all», with no count

- **Status**: waiting for «The admin rules of this stage» under [0.7.43.3 The pickers](backlog/v0.7/0.7.43.3.md).
- **Draft** (approved 3 December 2026 for the build step of 0.7.43.3, moved here from the record of 0.7.43 on 8 December 2026): A new rule in `editor/ADMIN-RULES.md`, after «Names are never cut»: **«See all», with no count**: every way in the admin to a whole list is worded «See all», never with the number of items, and the choice for everything is «All», followed in a field «Show» by what it shows («All sections», «All files»).
- **Background**: decided 1 December 2026 for the ways to a whole list, and 4 December 2026 for the names of groups, after some drawings kept a count on their group chips. On 26 December 2026 a field «Show» took the chips' place over every library, gallery and list, its first choice «All sections» or «All files».
- **To weigh**: the draft covers the ways to a list and the choice «All», not the names of groups. A wider draft: «… and no name of a group, a chip, a tab, a fold or a heading, carries a count.»
- **Held by**: a test could look for a number inside the admin's dictionary values for labels that name a group or a way to a list.

## To be weighed

### 3. No line along one side of a control

- **Status**: to be weighed; today it stands inside «Raised to press, sunk to type» in [editor/ADMIN-RULES.md](../editor/ADMIN-RULES.md) («No control has a line along one side»).
- **Draft** (`editor/ADMIN-RULES.md`, if it stands on its own): **No line along one side of a control**: no field, dropdown or chosen tab in the admin draws a line along one side of it. A control that blends with its surface is fixed in the theme's tokens, with a border on all four sides, never with a line under it. A link's underline and a separator between rows are not such lines.
- **Background**: the 3:1 hairline under filled fields, from ADR-0038 and ADR-0016 decision 1, was built in 0.7.43.5.9 and turned down 4 December 2026. No fill reaches 3:1 against the panel in a dark theme, so a border on all four sides was chosen in its place; since 31 December 2026 that border is faint on what is typed in and on a track, and clear under more contrast.
- **To weigh**: whether the rule stands on its own, so it holds even if «Raised to press, sunk to type» changes, or stays a sentence of it.
- **Held by**: `tests/admin-controls.test.mjs`, which finds a one-sided shadow anywhere in the admin.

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
