# Amendments to ADR-0041: The admin's layout follows the window

The earlier wording of [ADR-0041](../0041-the-admins-layout-follows-the-window.md), newest first. Each section names an amendment and holds the decisions that changed.

## Until 2027-01-01

Decisions 3 and 5 amended 1 January 2027 (the layout button shows as the owner goes from the mouse to a finger or back; decided 1 January 2027 as the step was built).

3. **`pointer` is the one feature read, and a change of it alone rearranges nothing.** The main pointer is a finger where `pointer: coarse` matches; `hover`, `any-hover`, `any-pointer` and the kind of the last press are never read for the layout. When the main pointer changes and the window does not, the layout stays and the layout button shows; the new layout comes when it is pressed or when the admin next opens.
5. **The owner may choose any layout the window has room for, and the choice is the browser's.** The layout button comes up at the lower left of the page's area when the admin opens, when the window changes and when the main pointer changes, in any window with room for more than one layout, and leaves after six seconds; while its menu is open it stays. It opens the layouts the window has room for, the one in use ticked, so a tablet from 1024 px may take the computer layout, and a computer window the tablet's. The same choice stands in Urd settings as «Layout», in the Panels group: «By the window», the default, «Phone layout», «Tablet layout» and «Computer layout». The choice is kept per browser, since it belongs to the device, an exception to [ADR-0030](../0030-admin-designs.md) decision 2.

## Until 2026-12-31

Decisions 1, 7 and 8 amended 31 December 2026 (the window's height counts, the layout while a text is written, the page following «Text size», and the page's form in the phone layout; decided 31 December 2026 as the step was built).

1. **The layout follows the window, counted in the admin's own units.** The window's width and height are divided by «Text size» and read with the on-screen keys down. The layout is read when the admin opens, when the width changes and when the device is turned, and never while a text is typed or a drag is under way.
7. **«Text size» counts, and stops before the phone layout breaks.** The text grows at once while «Text size» is moved; the layout is read again when Urd settings closes or when the admin next opens; and on any device the size stops where the window would count narrower than 320 px.
8. **The views follow the room.** «Both», the page at desktop width beside its phone form, stands from 1024 px, in the tablet layout too, and greyed below. In a tablet or computer frame the page is the site laid out at the window's width and fitted to the canvas, the zoom saying its scale.

## Until 2026-12-26

Decision 5 amended 26 December 2026 (the layout button shown for six seconds; decided 25 and 26 December 2026 in the check of the whole canvas).

5. **The owner may choose any layout the window has room for, and the choice is the browser's.** The layout button floats at the lower left of the page's area in every layout and opens the layouts the window has room for, the one in use ticked, so a tablet from 1024 px may take the computer layout, and a computer window the tablet's. The same choice stands in Urd settings as «Layout», in the Panels group: «By the window», the default, «Phone layout», «Tablet layout» and «Computer layout». The choice is kept per browser, since it belongs to the device, an exception to [ADR-0030](../0030-admin-designs.md) decision 2.

## Until 2026-12-24

The consequence on the phone layout from 600 px wide amended 24 December 2026 («Publish» and «Save» open at the right side there; decided 24 December 2026 as the owed boards of the admin's redesign were redrawn).

- In the phone layout from 600 px wide a destination opens at the side at full height, and in the computer layout under 1280 px a block's settings take an open panel's place ([ADR-0016](../0016-panel-language.md) decision 3).

## Until 2026-12-19

Decision 5 amended 19 December 2026 (the choice's name and row, «Layout» in the Panels group of Urd settings with «By the window» its default; decided in the news round).

## ADR-0041: The admin's layout follows the window

Date: 16 December 2026
Status: Accepted. Decided in the news round on the canvas «News round · writing on the page», from the plan for the admin's layout by window and its review, and drawn as LY1.2, LY2.2, LY3 and LY4 (BACKLOG 0.7.43.1). [ADR-0016](../0016-panel-language.md) decision 3, [ADR-0030](../0030-admin-designs.md) decision 2 and [ADR-0038](../0038-the-admins-visual-language.md) decisions 5 and 6 were amended with it.

5. **The owner may choose any layout the window has room for, and the choice is the browser's.** The layout button floats at the lower left of the page's area in every layout and opens the layouts the window has room for, the one in use ticked, so a tablet from 1024 px may take the computer layout, and a computer window the tablet's. The choice is kept per browser, since it belongs to the device, an exception to [ADR-0030](../0030-admin-designs.md) decision 2; its name and its row in Urd settings are settled when that row is drawn.
