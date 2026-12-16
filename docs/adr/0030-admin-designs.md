# ADR-0030: One admin, and the owner's own settings

Date: 9 November 2026
Status: Accepted. Builds on the row kit of [ADR-0016](0016-panel-language.md). Decision 2 amended 16 December 2026 (the layout the admin takes in a window kept per browser, the one choice that does not follow the person; decided in the news round, [ADR-0041](0041-the-admins-layout-follows-the-window.md)), earlier text in [amended/](amended/0030-admin-designs.md).

## Context

The admin's choices grew one at a time in Urd settings: how the panels are reached, how the tabs' menus look, where page settings, the import preview and the settings themselves open, the element menu's width, the link editor, the new block menu and the layout picker. Each is kept per browser, stored only where it differs from its default. Admin designs that feel like other builders (an action bar with small panels at the element, a docked panel with tabs, one long column) were chosen on 7 November 2026, and the parts of those feelings are the choices Urd already has, with the element menu's width widened into where the menu opens and how it is laid out, plus five new ones: how folds behave, the bar on the block, how a design is chosen, whether rarely used settings are shown, and what stands first in the menu.

Thirteen separate rows give no way to say «the whole admin like this», and a fourteenth row that names a design would be a third place where the truth can disagree with the parts.

The admin was designed again in BACKLOG 0.7.43 (28 November to 3 December 2026), drawn on the canvas «Admin Redesign»: one shell, one place for the selection's settings and one bar per selection. The parts the four designs chose between have nothing left to choose with them, and the research behind the redesign found that two shells side by side confuse, and that a redesign is felt as a loss unless it is done once and whole.

## Decision

1. **One admin, with no designs.** The admin has one shell, one place for the selection's settings ([ADR-0016](0016-panel-language.md) decision 3) and one language of pickers, chosen on the canvas «Admin Redesign»; no design of the whole admin is offered, and nothing in it is set by one.
2. **What stays a choice is the owner's own, in groups of at most six, and it follows the person.** Urd settings' «You» holds them: «Look» (Colour theme, Selection colour, Corners, Button press, Canvas loading, The phone view), «Size» (Text size, Density, More contrast), «Panels» (Panels open on hover, The selection's settings, Search in the bar, Open panel with Panel to start with), «Editing» (Text tools, The text editor, Numbers, Moving rows, Spell check in the texts), «Guides and grid» (Grid drawn as, Gaps drawn as, Guide colour with Guide strength, Snap colour) and «Language and keys» (Language, Single-key shortcuts). Each is stored only where it differs from its default, in one file per login on the drafts branch ([ADR-0032](0032-saved-drafts-on-a-branch-of-their-own.md) decision 1), read at sign-in, so the settings open the same on every computer the person signs in on; the browser's own copy serves on the local server and while signed out. Anyone can read that file in a public repository, so it holds only the admin's look and habits. One choice is the browser's and never follows the person: the layout the admin takes in a window, chosen from the layout button ([ADR-0041](0041-the-admins-layout-follows-the-window.md) decision 5), is kept per browser, since it belongs to the device; its name and its row are settled when the row is drawn. A setting added later joins the group it belongs to, and a group that would pass six is split.
3. **A setting the old admin stored never stops the new one.** The keys of choices no longer offered are left unread; a setting that lives on keeps its key, so its value carries over. The admin opens without an error whatever a browser holds.
4. **«Restore defaults» sets every one back at once, and one step takes it back.** It stands at the foot of «You» on the removal's red ([ADR-0038](0038-the-admins-visual-language.md)) and sets every setting there to its default, Language included, which then follows the browser's; «Custom»'s five colours are kept, so choosing «Custom» again brings them back. The values before it are written back by the step's undo, which lives with the settings panel, not in the site's undo history.
5. **The owner's settings never touch the site's own.** The update notice, the analytics token, and the grid's cell size and snapping stand under «This site», shared by everyone who edits the site; nothing under «You» changes what a visitor sees.

## Consequences

- `tests/admin-designs.test.mjs` gives way to a test that holds every row of «You» to a group of at most six, every row's words to the three core dictionaries, and «Restore defaults» to setting every row it names back and to taking them back in one step.
- `editor/src/lib/admin-designs.js`, the rows that set the four designs' parts and «Pictures in these settings» go when the shell is built.
- The addenda's settings («Canvas loading», «Grid drawn as», the grid's cell size and snapping) now stand in decisions 2 and 5, and the addenda go.
