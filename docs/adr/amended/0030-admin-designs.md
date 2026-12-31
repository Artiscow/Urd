# Amendments to ADR-0030: One admin, and the owner's own settings

The earlier wording of [ADR-0030](../0030-admin-designs.md), newest first. Each section names an amendment and holds the wording it replaced: the whole ADR as it stood, for the amendments made until 27 November 2026, and the decisions that changed, for those made since.

## Until 2026-12-31 (2)

Decision 4 amended 31 December 2026 («Reset group» at the foot of a group's page in the tablet layout; decided 21 December 2026 on the canvas «Round 7 · The windows»). Its wording before:

4. **«Restore defaults» sets every one back at once, and one step takes it back.** It stands at the right at the foot of «You» on the removal's red ([ADR-0038](../0038-the-admins-visual-language.md)) and sets every setting there to its default, Language included, which then follows the browser's; «Custom»'s five colours are kept, so choosing «Custom» again brings them back, and «Layout» is reset in this browser alone, another browser keeping its own. «Reset group», in the head of an open group that holds a value of its own, does the same for that group. Both act at their second press, and «Undo» then stands in the button's place, since a phone has no Ctrl+Z. The values before it are written back by the step's undo, which lives with the settings panel, not in the site's undo history.

## Until 2026-12-31

Decision 2 amended 31 December 2026 («Small tabs» in the group «Size» until v1.0; decided 31 December 2026 as the «Urd settings» panel was built). Its wording before:

2. **What stays a choice is the owner's own, in groups of at most six, and it follows the person.** Urd settings' «You» holds them: «Look» (Colour theme, Selection colour, Corners, Button press, Canvas loading, The phone view), «Size» (Text size, Density, More contrast), «Panels» (Panels open on hover, The selection's settings, Search in the bar, Open panel with Panel to start with, Layout), «Editing» (Text tools, The text editor, Numbers, Moving rows, Spell check in the texts, Blocks shown first), «Guides and grid» (Grid drawn as, Gaps drawn as, Guide colour with Guide strength, Snap colour) and «Language and keys» (Language, Week numbers, Single-key shortcuts). Each is stored only where it differs from its default, in one file per login on the drafts branch ([ADR-0032](../0032-saved-drafts-on-a-branch-of-their-own.md) decision 1), read at sign-in, so the settings open the same on every computer the person signs in on; the browser's own copy serves on the local server and while signed out. Anyone can read that file in a public repository, so it holds only the admin's look and habits. One choice is the browser's and never follows the person: «Layout», the layout the admin takes in a window, «By the window», the default, «Phone layout», «Tablet layout» or «Computer layout», the same choice as the layout button's menu ([ADR-0041](../0041-the-admins-layout-follows-the-window.md) decision 5), is kept per browser, since it belongs to the device. A setting added later joins the group it belongs to, and a group that would pass six is split.

## Until 2026-12-24

Decisions 2 and 4 amended 24 December 2026 («Blocks shown first» in the group «Editing», and the group's reset named «Reset group»; decided 24 December 2026 as the owed boards of the admin's redesign were redrawn).

2. **What stays a choice is the owner's own, in groups of at most six, and it follows the person.** Urd settings' «You» holds them: «Look» (Colour theme, Selection colour, Corners, Button press, Canvas loading, The phone view), «Size» (Text size, Density, More contrast), «Panels» (Panels open on hover, The selection's settings, Search in the bar, Open panel with Panel to start with, Layout), «Editing» (Text tools, The text editor, Numbers, Moving rows, Spell check in the texts), «Guides and grid» (Grid drawn as, Gaps drawn as, Guide colour with Guide strength, Snap colour) and «Language and keys» (Language, Week numbers, Single-key shortcuts). Each is stored only where it differs from its default, in one file per login on the drafts branch ([ADR-0032](../0032-saved-drafts-on-a-branch-of-their-own.md) decision 1), read at sign-in, so the settings open the same on every computer the person signs in on; the browser's own copy serves on the local server and while signed out. Anyone can read that file in a public repository, so it holds only the admin's look and habits. One choice is the browser's and never follows the person: «Layout», the layout the admin takes in a window, «By the window», the default, «Phone layout», «Tablet layout» or «Computer layout», the same choice as the layout button's menu ([ADR-0041](../0041-the-admins-layout-follows-the-window.md) decision 5), is kept per browser, since it belongs to the device. A setting added later joins the group it belongs to, and a group that would pass six is split.

4. **«Restore defaults» sets every one back at once, and one step takes it back.** It stands at the foot of «You» on the removal's red ([ADR-0038](../0038-the-admins-visual-language.md)) and sets every setting there to its default, Language included, which then follows the browser's; «Custom»'s five colours are kept, so choosing «Custom» again brings them back, and «Layout» is reset in this browser alone, another browser keeping its own. «Reset this group», in the head of an open group that holds a value of its own, does the same for that group. Both act at their second press, and «Undo» then stands in the button's place, since a phone has no Ctrl+Z. The values before it are written back by the step's undo, which lives with the settings panel, not in the site's undo history.

## Until 2026-12-23 (2)

Decision 2 amended 23 December 2026 («Week numbers» in the group «Language and keys», «As the language» by default; decided 23 December 2026 in round 8 of the admin's redesign).

2. **What stays a choice is the owner's own, in groups of at most six, and it follows the person.** Urd settings' «You» holds them: «Look» (Colour theme, Selection colour, Corners, Button press, Canvas loading, The phone view), «Size» (Text size, Density, More contrast), «Panels» (Panels open on hover, The selection's settings, Search in the bar, Open panel with Panel to start with, Layout), «Editing» (Text tools, The text editor, Numbers, Moving rows, Spell check in the texts), «Guides and grid» (Grid drawn as, Gaps drawn as, Guide colour with Guide strength, Snap colour) and «Language and keys» (Language, Single-key shortcuts). Each is stored only where it differs from its default, in one file per login on the drafts branch ([ADR-0032](../0032-saved-drafts-on-a-branch-of-their-own.md) decision 1), read at sign-in, so the settings open the same on every computer the person signs in on; the browser's own copy serves on the local server and while signed out. Anyone can read that file in a public repository, so it holds only the admin's look and habits. One choice is the browser's and never follows the person: «Layout», the layout the admin takes in a window, «By the window», the default, «Phone layout», «Tablet layout» or «Computer layout», the same choice as the layout button's menu ([ADR-0041](../0041-the-admins-layout-follows-the-window.md) decision 5), is kept per browser, since it belongs to the device. A setting added later joins the group it belongs to, and a group that would pass six is split.

## Until 2026-12-23

Decision 4 amended 23 December 2026 (a group's reset taken back by one step as «Restore defaults» is, «Undo» standing in the button's place, and «Layout» reset in this browser alone; decided 22 December 2026 in round 7 of the admin's redesign).

## ADR-0030: One admin, and the owner's own settings

Status: Accepted. Builds on the row kit of [ADR-0016](../0016-panel-language.md). Decision 2 amended 19 December 2026 («Layout» in the Panels group, the owner's choice of the admin's layout, «By the window» by default and kept per browser; decided in the news round, [ADR-0041](../0041-the-admins-layout-follows-the-window.md)), earlier text in [amended/](0030-admin-designs.md).

4. **«Restore defaults» sets every one back at once, and one step takes it back.** It stands at the foot of «You» on the removal's red ([ADR-0038](../0038-the-admins-visual-language.md)) and sets every setting there to its default, Language included, which then follows the browser's; «Custom»'s five colours are kept, so choosing «Custom» again brings them back. The values before it are written back by the step's undo, which lives with the settings panel, not in the site's undo history.

## Until 2026-12-19

Decision 2 amended 19 December 2026 («Layout» in the Panels group, the owner's choice of the admin's layout, «By the window» by default and kept per browser; decided in the news round, [ADR-0041](../0041-the-admins-layout-follows-the-window.md)).

## ADR-0030: One admin, and the owner's own settings

Status: Accepted. Builds on the row kit of [ADR-0016](../0016-panel-language.md). Decision 2 amended 16 December 2026 (the layout the admin takes in a window kept per browser, the one choice that does not follow the person; decided in the news round, [ADR-0041](../0041-the-admins-layout-follows-the-window.md)), earlier text in [amended/](0030-admin-designs.md).

2. **What stays a choice is the owner's own, in groups of at most six, and it follows the person.** Urd settings' «You» holds them: «Look» (Colour theme, Selection colour, Corners, Button press, Canvas loading, The phone view), «Size» (Text size, Density, More contrast), «Panels» (Panels open on hover, The selection's settings, Search in the bar, Open panel with Panel to start with), «Editing» (Text tools, The text editor, Numbers, Moving rows, Spell check in the texts), «Guides and grid» (Grid drawn as, Gaps drawn as, Guide colour with Guide strength, Snap colour) and «Language and keys» (Language, Single-key shortcuts). Each is stored only where it differs from its default, in one file per login on the drafts branch ([ADR-0032](../0032-saved-drafts-on-a-branch-of-their-own.md) decision 1), read at sign-in, so the settings open the same on every computer the person signs in on; the browser's own copy serves on the local server and while signed out. Anyone can read that file in a public repository, so it holds only the admin's look and habits. One choice is the browser's and never follows the person: the layout the admin takes in a window, chosen from the layout button ([ADR-0041](../0041-the-admins-layout-follows-the-window.md) decision 5), is kept per browser, since it belongs to the device; its name and its row are settled when the row is drawn. A setting added later joins the group it belongs to, and a group that would pass six is split.

## Until 2026-12-16

Decision 2 amended 16 December 2026 (the layout the admin takes in a window kept per browser, the one choice that does not follow the person; decided in the news round, [ADR-0041](../0041-the-admins-layout-follows-the-window.md)).

## ADR-0030: One admin, and the owner's own settings

Status: Accepted. Builds on the row kit of [ADR-0016](../0016-panel-language.md). Decisions 2, 4 and 5 amended 12 December 2026 (the owner's own settings under «You», following the person, and the settings a panel), earlier text in [amended/](0030-admin-designs.md).

2. **What stays a choice is the owner's own, in groups of at most six, and it follows the person.** Urd settings' «You» holds them: «Look» (Colour theme, Selection colour, Corners, Button press, Canvas loading, The phone view), «Size» (Text size, Density, More contrast), «Panels» (Panels open on hover, The selection's settings, Search in the bar, Open panel with Panel to start with), «Editing» (Text tools, The text editor, Numbers, Moving rows, Spell check in the texts), «Guides and grid» (Grid drawn as, Gaps drawn as, Guide colour with Guide strength, Snap colour) and «Language and keys» (Language, Single-key shortcuts). Each is stored only where it differs from its default, in one file per login on the drafts branch ([ADR-0032](../0032-saved-drafts-on-a-branch-of-their-own.md) decision 1), read at sign-in, so the settings open the same on every computer the person signs in on; the browser's own copy serves on the local server and while signed out. Anyone can read that file in a public repository, so it holds only the admin's look and habits. A setting added later joins the group it belongs to, and a group that would pass six is split.

## Until 2026-12-12

Decisions 2, 4 and 5 amended 12 December 2026 (the owner's own settings under «You», following the person, decided 11 December 2026 in round 4 of the admin's redesign; the settings a panel, decided the same day in round 3); a consequence changed with them.

## ADR-0030: One admin, and the owner's own settings

Status: Accepted. Builds on the row kit of [ADR-0016](../0016-panel-language.md). Decision 2 amended a second time 3 December 2026 («More contrast» joins «Size»), earlier text in [amended/](0030-admin-designs.md).

2. **What stays a choice is the owner's own, per browser, in groups of at most six.** Urd settings' «This browser» holds them: «Look» (Colour theme, Selection colour, Corners, Button press, Canvas loading, The phone view), «Size» (Text size, Density, More contrast), «Panels» (Panels open on hover, The selection's settings, Search in the bar, Open panel with Panel to start with), «Editing» (Text tools, The text editor, Numbers, Moving rows, Spell check in the texts), «Guides and grid» (Grid drawn as, Gaps drawn as, Guide colour with Guide strength, Snap colour) and «Language and keys» (Language, Single-key shortcuts). Each is stored only where it differs from its default. A setting added later joins the group it belongs to, and a group that would pass six is split.

4. **«Restore defaults» sets every one back at once, and one step takes it back.** It stands at the foot of «This browser» on the removal's red ([ADR-0038](../0038-the-admins-visual-language.md)) and sets every setting there to its default, Language included, which then follows the browser's; «Custom»'s five colours are kept, so choosing «Custom» again brings them back. The values before it are written back by the step's undo, which lives with the settings window, not in the site's undo history.

5. **The owner's settings never touch the site's own.** The update notice, the analytics token, and the grid's cell size and snapping stand under «This site», shared by everyone who edits the site; nothing under «This browser» changes what a visitor sees.

- `tests/admin-designs.test.mjs` gives way to a test that holds every row of «This browser» to a group of at most six, every row's words to the three core dictionaries, and «Restore defaults» to setting every row it names back and to taking them back in one step.

## Until 2026-12-03 (2)

Decision 2 amended a second time 3 December 2026 («More contrast» joins «Size»).

## ADR-0030: One admin, and the owner's own settings

Status: Accepted. Builds on the row kit of [ADR-0016](../0016-panel-language.md). Decisions 1 to 5 amended 3 December 2026 (one admin in place of the four designs, the owner's own settings in groups), earlier text in [amended/](0030-admin-designs.md).

2. **What stays a choice is the owner's own, per browser, in groups of at most six.** Urd settings' «This browser» holds them: «Look» (Colour theme, Selection colour, Corners, Button press, Canvas loading, The phone view), «Size» (Text size, Density), «Panels» (Panels open on hover, The selection's settings, Search in the bar, Open panel with Panel to start with), «Editing» (Text tools, The text editor, Numbers, Moving rows, Spell check in the texts), «Guides and grid» (Grid drawn as, Gaps drawn as, Guide colour with Guide strength, Snap colour) and «Language and keys» (Language, Single-key shortcuts). Each is stored only where it differs from its default. A setting added later joins the group it belongs to, and a group that would pass six is split.

## Until 2026-12-03

Decisions 1 to 5 amended 3 December 2026 (one admin in place of the four designs, the owner's own settings in groups); the title, the consequences and the addenda changed with them.

## ADR-0030: Admin designs

Date: 9 November 2026
Status: Accepted. Builds on the row kit of [ADR-0016](../0016-panel-language.md) (0.7.30), which draws every surface from shared parts, so a design can change the frame around the rows without changing the rows. The designs and their parts were chosen on the Admin Designs canvas on 7 November 2026 and named on 8 November 2026 (BACKLOG 0.7.33.1 and 0.7.33.2). Decision 2 amended 11 November 2026 (a part whose default changes has its earlier default read once per browser), earlier text in [amended/](0030-admin-designs.md).

### Context

The admin's choices grew one at a time in Urd settings: how the panels are reached, how the tabs' menus look, where page settings, the import preview and the settings themselves open, the element menu's width, the link editor, the new block menu and the layout picker. Each is kept per browser, stored only where it differs from its default. Admin designs that feel like other builders (an action bar with small panels at the element, a docked panel with tabs, one long column) were chosen on 7 November 2026, and the parts of those feelings are the choices Urd already has, with the element menu's width widened into where the menu opens and how it is laid out, plus five new ones: how folds behave, the bar on the block, how a design is chosen, whether rarely used settings are shown, and what stands first in the menu.

Thirteen separate rows give no way to say «the whole admin like this», and a fourteenth row that names a design would be a third place where the truth can disagree with the parts.

### Decision

1. **A design is a full set of parts, and a part is one of Urd's choices.** `editor/src/lib/admin-designs.js` lists the parts, each with the key it is stored under, its options with the default first, and the row of Urd settings that sets it today; a part with no row yet, or with options its row does not offer yet, names the step that builds what it chooses. Four designs set every part: Floating menu (the default), Small panels, Side panel and One column. A part a design leaves without effect (what it chooses between is not there, as the sidebar's folds outside the sidebar) is written at its default and not weighed.
2. **The parts keep their keys, and a changed default is read once.** Each part is stored where its choice has always been stored, only where it differs from its default; the element menu's form takes the width's key, so a stored «narrow» is the form one column beside the block. An owner with nothing stored stands in the default design, and an owner with stored choices stands in it with those parts changed. Since a key that holds nothing means the default of its time, a part whose default changes has its earlier default read once per browser behind a mark: where the parts read with it make a design other than the default, it is written, so that design reads as it did, and after the mark a key that holds nothing is the new default.
3. **Which design stands is read, never stored.** The design that stands is the one whose weighed parts differ least from the parts, the earlier one on a tie, and the parts that differ from it are listed («Floating menu, changed»). There is no stored design to disagree with the parts.
4. **Choosing a design writes every part at once, and one step takes it back.** The values before the choice are kept and written back by the step's undo; the step lives with the settings window that offers the designs, not in the site's undo history.
5. **A design never touches the owner's taste or the site's own.** The colour theme, the language, the button press, look choices as pictures or words, spell check, moving rows, the panels on a fresh load and the panel to start with stay the owner's own; the update notice and the analytics token stay the site's. None is a part.

### Consequences

- `tests/admin-designs.test.mjs` holds the default design equal to every part's default, each design to the parts' options, a design to read back as itself once written, the values before it to take it back, every part with a row to that row (marked `part` in `lib/settings-model.js`) and every marked row to a part, the existing parts to the keys the state stores them under, and the names to the three core dictionaries.
- The settings window (0.7.33.4 and 0.7.33.5) draws the design first and the parts under it; a part that has no effect while a design stands is hidden there.
- The element menu's forms, the folds, the extra settings and the shortcuts are built (0.7.33.6), the toolbar on the blocks and the sections (0.7.33.7), and how a design is chosen (0.7.33.8), so every part has its row in Urd settings, and the default design is the admin a browser with nothing stored opens with.
- Since the standing design is read from the parts, an owner who changes many parts by hand may see another design named as the nearest; the parts are the truth, and the name follows them.

### Addendum

24 November 2026 (0.7.39.2): the cover the canvas and the live phone stand under while a page loads («Canvas loading» in Urd settings) is one of decision 5's own settings of the owner, kept per browser and set by no design.

24 November 2026 (0.7.0.96): the grid moved from a panel of its own into Urd settings; how it is drawn («Grid drawn as») is one of decision 5's own settings of the owner, kept per browser, and its cell size and snapping («Grid cell size», «Snap to grid», under «This site») are the site's own, shared by everyone who edits it; no design sets any of them.

## Until 2026-11-11

Decision 2 amended 11 November 2026 (a part whose default changes has its earlier default read once per browser).

### ADR-0030: Admin designs

Date: 9 November 2026
Status: Accepted. Builds on the row kit of [ADR-0016](../0016-panel-language.md) (0.7.30), which draws every surface from shared parts, so a design can change the frame around the rows without changing the rows. The designs and their parts were chosen on the Admin Designs canvas on 7 November 2026 and named on 8 November 2026 (BACKLOG 0.7.33.1 and 0.7.33.2).

#### Context

The admin's choices grew one at a time in Urd settings: how the panels are reached, how the tabs' menus look, where page settings, the import preview and the settings themselves open, the element menu's width, the link editor, the new block menu and the layout picker. Each is kept per browser, stored only where it differs from its default. Admin designs that feel like other builders (an action bar with small panels at the element, a docked panel with tabs, one long column) were chosen on 7 November 2026, and the parts of those feelings are the choices Urd already has, with the element menu's width widened into where the menu opens and how it is laid out, plus five new ones: how folds behave, the bar on the block, how a design is chosen, whether rarely used settings are shown, and what stands first in the menu.

Thirteen separate rows give no way to say «the whole admin like this», and a fourteenth row that names a design would be a third place where the truth can disagree with the parts.

#### Decision

1. **A design is a full set of parts, and a part is one of Urd's choices.** `editor/src/lib/admin-designs.js` lists the parts, each with the key it is stored under, its options with the default first, and the row of Urd settings that sets it today; a part with no row yet, or with options its row does not offer yet, names the step that builds what it chooses. Four designs set every part: Floating menu (the default), Small panels, Side panel and One column. A part a design leaves without effect (what it chooses between is not there, as the sidebar's folds outside the sidebar) is written at its default and not weighed.
2. **The parts keep their keys, and nothing is migrated.** Each part is stored where its choice has always been stored, only where it differs from its default; the element menu's form takes the width's key, so a stored «narrow» is the form one column beside the block. An owner with nothing stored stands in the default design, and an owner with stored choices stands in it with those parts changed.
3. **Which design stands is read, never stored.** The design that stands is the one whose weighed parts differ least from the parts, the earlier one on a tie, and the parts that differ from it are listed («Floating menu, changed»). There is no stored design to disagree with the parts.
4. **Choosing a design writes every part at once, and one step takes it back.** The values before the choice are kept and written back by the step's undo; the step lives with the settings window that offers the designs, not in the site's undo history.
5. **A design never touches the owner's taste or the site's own.** The colour theme, the language, the button press, look choices as pictures or words, spell check, moving rows, the panels on a fresh load and the panel to start with stay the owner's own; the update notice and the analytics token stay the site's. None is a part.

#### Consequences

- `tests/admin-designs.test.mjs` holds the default design equal to every part's default, each design to the parts' options, a design to read back as itself once written, the values before it to take it back, every part with a row to that row (marked `part` in `lib/settings-model.js`) and every marked row to a part, the existing parts to the keys the state stores them under, and the names to the three core dictionaries.
- The settings window (0.7.33.4 and 0.7.33.5) draws the design first and the parts under it; a part that has no effect while a design stands is hidden there.
- The element menu's forms, the folds, the extra settings and the shortcuts are built (0.7.33.6), the toolbar on the blocks and the sections (0.7.33.7), and how a design is chosen (0.7.33.8), so every part has its row in Urd settings, and the default design is the admin a browser with nothing stored opens with.
- Since the standing design is read from the parts, an owner who changes many parts by hand may see another design named as the nearest; the parts are the truth, and the name follows them.
