# Amendments to ADR-0019: Synced mobile model per block (the row grid)

The earlier wording of [ADR-0019](../0019-synced-mobile-model.md), newest first. Each section names an amendment and holds the wording it replaced: the whole ADR as it stood, for the amendments made until 27 November 2026, and the decisions that changed, for those made since.

## Until 2026-12-23

Decision 5 amended 23 December 2026 (every block that fell behind kept and told on a line of its own, with its answers; the count leading to the next section; the card giving way to a mark where there is no room; and what does not fit on the phone told on the same card; decided 23 December 2026 in round 8 of the admin's redesign).

5. **The review covers what can fall behind the desktop, and a phone check before publishing covers the rest.**
   - The review flag is set only where the phone keeps something the desktop no longer drives: a block pinned to rows of its own (`frames.mobile.row`), which stays on its rows while a change on the desktop reshapes the phone around it (`pinned-behind`), a block with words of the phone's own ([ADR-0033](../0033-words-of-its-own-on-the-phone.md)) whose desktop words change (`words-changed`, the block named in `blockId`), and a block with a size of the phone's own whose desktop size changes (`size-changed`, the block named the same way). Cells, a phone height and the order follow the desktop by rule, so they set no flag, and a change made in the phone view sets none, since it is seen as it is made.
   - The badge in the top bar jumps to the first flagged section in the phone view, and the editor draws a card beside the phone, level with the section, naming the blocks that fell behind and saying when, with «Reviewed».
   - Reset exists at two levels: per block (nulls that block's `frames.mobile`) and per section (nulls the placements, but keeps `hideMobile` and `mobileOrder`: visibility and order are intent and not drift, and a preset-set order key cannot in any case be distinguished from a user-set one in the data). A pinned block's own way back is to unpin it, which takes it back into the order and keeps its cells. A section where nothing can fall behind any more loses its flag.
   - Every other change that shapes the phone and is made outside the phone view (the reading order, the desktop size of a block whose content does not set its height, a block added or removed, a setting for the phone, a new section) is left to the phone check before publishing. Each page keeps, in the editor's browser, the phone layout of each section as it last stood in the phone view, first taken from the page as published, and publishing lists the pages with sections whose phone layout changed since, with a way to the first of them. It is editorial state of the browser, not page data: it never reaches the published files or another editor.

## Until 2026-11-19

Decisions 1 and 5 amended 19 November 2026 (a block's own size on the phone, `phoneSize`, and the review when the desktop's size changes under it).

### ADR-0019: Synced mobile model per block (the row grid)

Date: 13 August 2026. Status: accepted (v0.7, milestone 0.7.3 the mobile reassessment); amended 13 November 2026 (decision 2: the row grid's eight cell columns and blocks that flow in them; the rejected alternative of 8 column tracks; deletion in the phone view's menus), earlier text in [amended/](0019-synced-mobile-model.md#until-2026-11-13); amended 14 November 2026 (decisions 1 and 2: a flowing block's own height on the phone, `height`), earlier text in [amended/](0019-synced-mobile-model.md#until-2026-11-14); amended later on 14 November 2026 (decision 5: the review narrowed to a block pinned on the phone and the phone's own words, naming the block, and a phone check before publishing for the rest), earlier text in [amended/](0019-synced-mobile-model.md#until-2026-11-14-2); the consequence on deletion amended again that day (the block's bin on the phone view's bar, as every setting stands in every view), earlier text in [amended/](0019-synced-mobile-model.md#until-2026-11-14-3); a consequence added 15 November 2026 (a block added in the phone view stands on phones only), earlier text in [amended/](0019-synced-mobile-model.md#until-2026-11-15). The grid's CSS and the editor's messages are described in [ARCHITECTURE.md](../../ARCHITECTURE.md); the placement fields and the migration are in [SCHEMA.md](../../SCHEMA.md).

#### Context

Before this decision the mobile layout had two modes per section. `auto` derived everything: the blocks were stacked in one column in document flow, sorted by desktop `y` then `x` (`mobileOrder` overrides the key), and decor blocks were omitted. `manual` was set the moment the user hand-adjusted ONE block in mobile view: then ALL of the section's blocks were materialised with concrete `frames.mobile` measured from the flow, and the section was rendered absolutely.

The materialisation is that model's root problem: it is all or nothing. After the first adjustment every single block is frozen in measured pixels, and the link to desktop is cut for the whole section. The mobile review (the flag set on desktop changes in manual sections) is a plaster over the cut, not a sync, and a string of symptoms followed from it (a review that could not say what to do where, decor hiding and order without a working path, new desktop blocks landing outside the 390 px screen).

The field study (13 August 2026) is unambiguous. Squarespace Fluid Engine, Wix, Wix Studio and Framer all share the same basic model: one responsive page, desktop-first, mobile derived automatically, and mobile changes as overrides PER ELEMENT that never touch desktop. Untouched elements keep following desktop, new elements flow into the mobile layout, and hiding per device is per element. The highest-priority lesson of the July 2026 comparison (LAERDOMMER 5.1, now in [CODE.md](../../comparison/CODE.md#part-6-what-to-take)) points at precisely the Fluid Engine mechanics: «a separate mobile layout that stays in sync», with `minmax` rows that grow with the content without JS.

#### Decision

1. **The mobile override is per block, and the marker is the presence of `frames.mobile`.** The field is a PARTIAL placement `{x?, w?, col?, cols?, height?, row?, rows?, z?, rot?}`: `null` means the block follows desktop fully, an object without `row` overrides only the fields that are present (the block still flows), and an object with `row` pins the block. The section modes are retired: `responsive.mobile.mode: "manual"` is read by the migration but never written again.

2. **One mobile render path for all sections: the row grid.** The canvas gets an inner grid surface: eight cell columns between two outer tracks of 5 %, and rows of 8 px that grow with the content. The constant `MOBILE_ROW = 8` is a model constant, never tied to `grid.size` (which is a snapping tool for desktop), and so is the number of cell columns.
   - A block without cells spans the whole row, 90 % wide and centred, as the grid of one column drew it; the outer tracks make the cells span exactly those 90 %, so a block in cells lines up with one across the row.
   - A block in cells (`col` and `cols` in its placement, additive) stands in those columns. Flowing, it keeps its place in the reading order: the sparse auto-placement puts it beside the cell before it where its columns lie to the right, and on a line of its own otherwise. Flowing blocks one after another in the same cells stand in one cell, under each other, so a column of blocks and a picture beside it share a line. Pinned, it stands in its columns on its rows.
   - Flow blocks are auto-placed in stack order (sparse, never dense: dense would have backfilled gaps and broken the reading order), spanning the rows their desktop height needs; text and auto-growing blocks take their natural height.
   - A flowing block can have a height of its own on the phone (`height`, additive, in px), set by its handles in the phone view, which takes the desktop height's place there. A block with words stands at least that tall, its words growing it past, so they are never cut off; any other block stands that tall, a picture then filling the box around its focus point rather than keeping its desktop shape. A block pinned to rows has its height in its rows. The field is not called `h`, which the old full frame `{x, y, w, h}` holds and the migration reads as that shape.
   - Pinned blocks sit on explicit rows with their own width and left offset, plus `z`/`rot`.
   - The rows grow when the content is taller than the span. A row position is thus a position in the COMPOSITION, not a frozen pixel distance: if the content above grows, the block follows. That is the sync.
   - Sparse auto-placement means flow blocks never land on top of pinned bands; overlap is only possible pinned-against-pinned, which is deliberate (`z` applies).
   - The section height on mobile is implicit (the end of the last row). The desktop path is not touched.

3. **The ADR-0001 invariant is held strictly.** The published render is a pure function of stored data, identical in editor and production; row growth is the browser's CSS, not JS repositioning. All DOM measurement (pointer y to row index on drag) lives in the editor's preview code, which visitors never load.

4. **`hideMobile` is separated from `decor`.** The additive block field `hideMobile` (bool, default false) is filtered in the mobile render path, and since the path is one, it holds in every section. `decor` carries the animation meaning (omitted from the entrance wave); the exemption from layout switching remains (Change layout never moves decor, section-layouts.js), since both are about decor being ornament around the content and not content.

5. **The review covers what can fall behind the desktop, and a phone check before publishing covers the rest.**
   - The review flag is set only where the phone keeps something the desktop no longer drives: a block pinned to rows of its own (`frames.mobile.row`), which stays on its rows while a change on the desktop reshapes the phone around it (`pinned-behind`), and a block with words of the phone's own ([ADR-0033](../0033-words-of-its-own-on-the-phone.md)) whose desktop words change (`words-changed`, the block named in `blockId`). Cells, a phone height and the order follow the desktop by rule, so they set no flag, and a change made in the phone view sets none, since it is seen as it is made.
   - The badge in the top bar jumps to the first flagged section in the phone view, and the editor draws a card beside the phone, level with the section, naming the blocks that fell behind and saying when, with «Reviewed».
   - Reset exists at two levels: per block (nulls that block's `frames.mobile`) and per section (nulls the placements, but keeps `hideMobile` and `mobileOrder`: visibility and order are intent and not drift, and a preset-set order key cannot in any case be distinguished from a user-set one in the data). A pinned block's own way back is to unpin it, which takes it back into the order and keeps its cells. A section where nothing can fall behind any more loses its flag.
   - Every other change that shapes the phone and is made outside the phone view (the reading order, the desktop size of a block whose content does not set its height, a block added or removed, a setting for the phone, a new section) is left to the phone check before publishing. Each page keeps, in the editor's browser, the phone layout of each section as it last stood in the phone view, first taken from the page as published, and publishing lists the pages with sections whose phone layout changed since, with a way to the first of them. It is editorial state of the browser, not page data: it never reaches the published files or another editor.

6. **Migration, not grandfathering.** `PAGE_SCHEMA_VERSION` 1 to 2: a materialised mobile frame that is byte-identical to the desktop frame (the materialisation fallback, never intentional) is nulled, every other one is converted to a placement on the row grid, the section mode is set to `auto` with `attention` preserved, decor blocks get `hideMobile`, and the review reason tokens are English identifiers (the rule on English identifiers in data contracts). The quantisation loss of ±8 px vertically is covered by the pre-v1 clause (ADR-0005 addendum).

#### Alternatives rejected

- **A separate mobile page (separate document / m-dot).** Google advises against separate mobile URLs and recommends responsive design, and with mobile-first indexing it is the mobile version that is indexed for everyone. None of the builders in the comparison have it; it is double maintenance of content. Source: developers.google.com/search/docs/crawling-indexing/mobile/mobile-sites-mobile-first-indexing.
- **The Framer model (declarative variants per breakpoint).** The July 2026 comparison (LAERDOMMER 5.11, now in [CODE.md](../../comparison/CODE.md#part-6-what-to-take)) ranked it last of eleven lessons: «Effort: high (touches the responsive model)». It solves style-per-breakpoint, not layout sync, which is Urd's actual problem.
- **Full materialisation with re-derivation in the editor.** The Squarespace model expressed as data: all blocks keep concrete frames, and the editor recomputes the untouched ones on desktop changes. Rejected because the re-derivation requires a hidden flow measuring pass with three bad timings (on every desktop change is expensive, on opening mobile gives stale publishing if the view is never opened, on publishing puts DOM work into the publishing flow), and because measured px heights freeze content that varies (collection/faq for visitors).
- **Mixed flow and absolute in the same section.** Absolute blocks do not reserve space in the flow, so overlap is unavoidable when text grows. The row grid is the repair of this: pinned blocks DO get space reservation via row tracks.
- **A pure Fluid Engine copy with every block on 8 column tracks.** Taken in part: blocks that flow side by side, in the reading order and without rows of their own, need column tracks, since the rows alone stack every flowing block across the row. Rejected is putting EVERY block on them: a block placed by hand keeps its `x`/`w` in percent across the whole row, so no stored width is recalculated, and a block without cells keeps its full row.
- **Tablet breakpoint.** Deliberately deferred (VEIKART); not reopened by this ADR.

#### Consequences

- **Old manual sections change appearance on migration.** The row quantisation moves blocks up to 8 px vertically, and decor blocks that were visible in manual sections become hidden (that was the documented intent; the visibility was the materialisation bug). The pre-v1 clause covers the shift.
- **`section.responsive.mobile.mode` becomes dead weight in the schema** until a later clean-up after v1; the field stays readable so old files load correctly.
- **The phone check is per browser.** A layout changed in one browser and published from another is not reminded of, and the flag of decision 5 stays the only review that travels with the page.
- **Deletion is structural work and is done deliberately**: the phone view's keys do not delete, while a block's bin on its bar and a block's and a section's menus (the right-click menu and ⋮) stand in the phone view as on the desktop, since every setting stands in every view.
- **A block added in the phone view is the phone's alone**: added there by the section bar's «New block», the section's menu, a double click, the Blocks panel, a paste or a copy of a block, it stands on phones only (`hideDesktop`), never hidden there, in the phone's order where it was asked for, read at the point as a drag's drop is, and its desktop frame waits below the section's blocks. The phone view thus never changes the desktop by adding; a block the owner wants on both screens is added in the desktop view, or shown on the desktop from its menu.

#### Addenda

- 13 November 2026: a block's words can be the phone's own beside its placement, per block and for the props that hold words, in [ADR-0033](../0033-words-of-its-own-on-the-phone.md). It changes no decision here.

[ADR-0001]: 0001-hybrid-editor-model.md
[ADR-0005]: 0005-versioning-and-migration.md
[ADR-0018]: 0018-bound-content-width.md

## Until 2026-11-15

A consequence added 15 November 2026 (a block added in the phone view stands on phones only).

### ADR-0019: Synced mobile model per block (the row grid)

Date: 13 August 2026. Status: accepted (v0.7, milestone 0.7.3 the mobile reassessment); amended 13 November 2026 (decision 2: the row grid's eight cell columns and blocks that flow in them; the rejected alternative of 8 column tracks; deletion in the phone view's menus), earlier text in [amended/](0019-synced-mobile-model.md#until-2026-11-13); amended 14 November 2026 (decisions 1 and 2: a flowing block's own height on the phone, `height`), earlier text in [amended/](0019-synced-mobile-model.md#until-2026-11-14); amended later on 14 November 2026 (decision 5: the review narrowed to a block pinned on the phone and the phone's own words, naming the block, and a phone check before publishing for the rest), earlier text in [amended/](0019-synced-mobile-model.md#until-2026-11-14-2); the consequence on deletion amended again that day (the block's bin on the phone view's bar, as every setting stands in every view), earlier text in [amended/](0019-synced-mobile-model.md#until-2026-11-14-3). The grid's CSS and the editor's messages are described in [ARCHITECTURE.md](../../ARCHITECTURE.md); the placement fields and the migration are in [SCHEMA.md](../../SCHEMA.md).

#### Context

Before this decision the mobile layout had two modes per section. `auto` derived everything: the blocks were stacked in one column in document flow, sorted by desktop `y` then `x` (`mobileOrder` overrides the key), and decor blocks were omitted. `manual` was set the moment the user hand-adjusted ONE block in mobile view: then ALL of the section's blocks were materialised with concrete `frames.mobile` measured from the flow, and the section was rendered absolutely.

The materialisation is that model's root problem: it is all or nothing. After the first adjustment every single block is frozen in measured pixels, and the link to desktop is cut for the whole section. The mobile review (the flag set on desktop changes in manual sections) is a plaster over the cut, not a sync, and a string of symptoms followed from it (a review that could not say what to do where, decor hiding and order without a working path, new desktop blocks landing outside the 390 px screen).

The field study (13 August 2026) is unambiguous. Squarespace Fluid Engine, Wix, Wix Studio and Framer all share the same basic model: one responsive page, desktop-first, mobile derived automatically, and mobile changes as overrides PER ELEMENT that never touch desktop. Untouched elements keep following desktop, new elements flow into the mobile layout, and hiding per device is per element. The highest-priority lesson of the July 2026 comparison (LAERDOMMER 5.1, now in [CODE.md](../../comparison/CODE.md#part-6-what-to-take)) points at precisely the Fluid Engine mechanics: «a separate mobile layout that stays in sync», with `minmax` rows that grow with the content without JS.

#### Decision

1. **The mobile override is per block, and the marker is the presence of `frames.mobile`.** The field is a PARTIAL placement `{x?, w?, col?, cols?, height?, row?, rows?, z?, rot?}`: `null` means the block follows desktop fully, an object without `row` overrides only the fields that are present (the block still flows), and an object with `row` pins the block. The section modes are retired: `responsive.mobile.mode: "manual"` is read by the migration but never written again.

2. **One mobile render path for all sections: the row grid.** The canvas gets an inner grid surface: eight cell columns between two outer tracks of 5 %, and rows of 8 px that grow with the content. The constant `MOBILE_ROW = 8` is a model constant, never tied to `grid.size` (which is a snapping tool for desktop), and so is the number of cell columns.
   - A block without cells spans the whole row, 90 % wide and centred, as the grid of one column drew it; the outer tracks make the cells span exactly those 90 %, so a block in cells lines up with one across the row.
   - A block in cells (`col` and `cols` in its placement, additive) stands in those columns. Flowing, it keeps its place in the reading order: the sparse auto-placement puts it beside the cell before it where its columns lie to the right, and on a line of its own otherwise. Flowing blocks one after another in the same cells stand in one cell, under each other, so a column of blocks and a picture beside it share a line. Pinned, it stands in its columns on its rows.
   - Flow blocks are auto-placed in stack order (sparse, never dense: dense would have backfilled gaps and broken the reading order), spanning the rows their desktop height needs; text and auto-growing blocks take their natural height.
   - A flowing block can have a height of its own on the phone (`height`, additive, in px), set by its handles in the phone view, which takes the desktop height's place there. A block with words stands at least that tall, its words growing it past, so they are never cut off; any other block stands that tall, a picture then filling the box around its focus point rather than keeping its desktop shape. A block pinned to rows has its height in its rows. The field is not called `h`, which the old full frame `{x, y, w, h}` holds and the migration reads as that shape.
   - Pinned blocks sit on explicit rows with their own width and left offset, plus `z`/`rot`.
   - The rows grow when the content is taller than the span. A row position is thus a position in the COMPOSITION, not a frozen pixel distance: if the content above grows, the block follows. That is the sync.
   - Sparse auto-placement means flow blocks never land on top of pinned bands; overlap is only possible pinned-against-pinned, which is deliberate (`z` applies).
   - The section height on mobile is implicit (the end of the last row). The desktop path is not touched.

3. **The ADR-0001 invariant is held strictly.** The published render is a pure function of stored data, identical in editor and production; row growth is the browser's CSS, not JS repositioning. All DOM measurement (pointer y to row index on drag) lives in the editor's preview code, which visitors never load.

4. **`hideMobile` is separated from `decor`.** The additive block field `hideMobile` (bool, default false) is filtered in the mobile render path, and since the path is one, it holds in every section. `decor` carries the animation meaning (omitted from the entrance wave); the exemption from layout switching remains (Change layout never moves decor, section-layouts.js), since both are about decor being ornament around the content and not content.

5. **The review covers what can fall behind the desktop, and a phone check before publishing covers the rest.**
   - The review flag is set only where the phone keeps something the desktop no longer drives: a block pinned to rows of its own (`frames.mobile.row`), which stays on its rows while a change on the desktop reshapes the phone around it (`pinned-behind`), and a block with words of the phone's own ([ADR-0033](../0033-words-of-its-own-on-the-phone.md)) whose desktop words change (`words-changed`, the block named in `blockId`). Cells, a phone height and the order follow the desktop by rule, so they set no flag, and a change made in the phone view sets none, since it is seen as it is made.
   - The badge in the top bar jumps to the first flagged section in the phone view, and the editor draws a card beside the phone, level with the section, naming the blocks that fell behind and saying when, with «Reviewed».
   - Reset exists at two levels: per block (nulls that block's `frames.mobile`) and per section (nulls the placements, but keeps `hideMobile` and `mobileOrder`: visibility and order are intent and not drift, and a preset-set order key cannot in any case be distinguished from a user-set one in the data). A pinned block's own way back is to unpin it, which takes it back into the order and keeps its cells. A section where nothing can fall behind any more loses its flag.
   - Every other change that shapes the phone and is made outside the phone view (the reading order, the desktop size of a block whose content does not set its height, a block added or removed, a setting for the phone, a new section) is left to the phone check before publishing. Each page keeps, in the editor's browser, the phone layout of each section as it last stood in the phone view, first taken from the page as published, and publishing lists the pages with sections whose phone layout changed since, with a way to the first of them. It is editorial state of the browser, not page data: it never reaches the published files or another editor.

6. **Migration, not grandfathering.** `PAGE_SCHEMA_VERSION` 1 to 2: a materialised mobile frame that is byte-identical to the desktop frame (the materialisation fallback, never intentional) is nulled, every other one is converted to a placement on the row grid, the section mode is set to `auto` with `attention` preserved, decor blocks get `hideMobile`, and the review reason tokens are English identifiers (the rule on English identifiers in data contracts). The quantisation loss of ±8 px vertically is covered by the pre-v1 clause (ADR-0005 addendum).

#### Alternatives rejected

- **A separate mobile page (separate document / m-dot).** Google advises against separate mobile URLs and recommends responsive design, and with mobile-first indexing it is the mobile version that is indexed for everyone. None of the builders in the comparison have it; it is double maintenance of content. Source: developers.google.com/search/docs/crawling-indexing/mobile/mobile-sites-mobile-first-indexing.
- **The Framer model (declarative variants per breakpoint).** The July 2026 comparison (LAERDOMMER 5.11, now in [CODE.md](../../comparison/CODE.md#part-6-what-to-take)) ranked it last of eleven lessons: «Effort: high (touches the responsive model)». It solves style-per-breakpoint, not layout sync, which is Urd's actual problem.
- **Full materialisation with re-derivation in the editor.** The Squarespace model expressed as data: all blocks keep concrete frames, and the editor recomputes the untouched ones on desktop changes. Rejected because the re-derivation requires a hidden flow measuring pass with three bad timings (on every desktop change is expensive, on opening mobile gives stale publishing if the view is never opened, on publishing puts DOM work into the publishing flow), and because measured px heights freeze content that varies (collection/faq for visitors).
- **Mixed flow and absolute in the same section.** Absolute blocks do not reserve space in the flow, so overlap is unavoidable when text grows. The row grid is the repair of this: pinned blocks DO get space reservation via row tracks.
- **A pure Fluid Engine copy with every block on 8 column tracks.** Taken in part: blocks that flow side by side, in the reading order and without rows of their own, need column tracks, since the rows alone stack every flowing block across the row. Rejected is putting EVERY block on them: a block placed by hand keeps its `x`/`w` in percent across the whole row, so no stored width is recalculated, and a block without cells keeps its full row.
- **Tablet breakpoint.** Deliberately deferred (VEIKART); not reopened by this ADR.

#### Consequences

- **Old manual sections change appearance on migration.** The row quantisation moves blocks up to 8 px vertically, and decor blocks that were visible in manual sections become hidden (that was the documented intent; the visibility was the materialisation bug). The pre-v1 clause covers the shift.
- **`section.responsive.mobile.mode` becomes dead weight in the schema** until a later clean-up after v1; the field stays readable so old files load correctly.
- **The phone check is per browser.** A layout changed in one browser and published from another is not reminded of, and the flag of decision 5 stays the only review that travels with the page.
- **Deletion is structural work and is done deliberately**: the phone view's keys do not delete, while a block's bin on its bar and a block's and a section's menus (the right-click menu and ⋮) stand in the phone view as on the desktop, since every setting stands in every view.

#### Addenda

- 13 November 2026: a block's words can be the phone's own beside its placement, per block and for the props that hold words, in [ADR-0033](../0033-words-of-its-own-on-the-phone.md). It changes no decision here.

[ADR-0001]: ../0001-hybrid-editor-model.md
[ADR-0005]: ../0005-versioning-and-migration.md
[ADR-0018]: ../0018-bound-content-width.md

## Until 2026-11-14 (3)

The consequence on deletion amended again on 14 November 2026 (the block's bin on the phone view's bar, as every setting stands in every view).

### ADR-0019: Synced mobile model per block (the row grid)

Date: 13 August 2026. Status: accepted (v0.7, milestone 0.7.3 the mobile reassessment); amended 13 November 2026 (decision 2: the row grid's eight cell columns and blocks that flow in them; the rejected alternative of 8 column tracks; deletion in the phone view's menus), earlier text in [amended/](0019-synced-mobile-model.md#until-2026-11-13); amended 14 November 2026 (decisions 1 and 2: a flowing block's own height on the phone, `height`), earlier text in [amended/](0019-synced-mobile-model.md#until-2026-11-14); amended later on 14 November 2026 (decision 5: the review narrowed to a block pinned on the phone and the phone's own words, naming the block, and a phone check before publishing for the rest), earlier text in [amended/](0019-synced-mobile-model.md#until-2026-11-14-2). The grid's CSS and the editor's messages are described in [ARCHITECTURE.md](../../ARCHITECTURE.md); the placement fields and the migration are in [SCHEMA.md](../../SCHEMA.md).

#### Context

Before this decision the mobile layout had two modes per section. `auto` derived everything: the blocks were stacked in one column in document flow, sorted by desktop `y` then `x` (`mobileOrder` overrides the key), and decor blocks were omitted. `manual` was set the moment the user hand-adjusted ONE block in mobile view: then ALL of the section's blocks were materialised with concrete `frames.mobile` measured from the flow, and the section was rendered absolutely.

The materialisation is that model's root problem: it is all or nothing. After the first adjustment every single block is frozen in measured pixels, and the link to desktop is cut for the whole section. The mobile review (the flag set on desktop changes in manual sections) is a plaster over the cut, not a sync, and a string of symptoms followed from it (a review that could not say what to do where, decor hiding and order without a working path, new desktop blocks landing outside the 390 px screen).

The field study (13 August 2026) is unambiguous. Squarespace Fluid Engine, Wix, Wix Studio and Framer all share the same basic model: one responsive page, desktop-first, mobile derived automatically, and mobile changes as overrides PER ELEMENT that never touch desktop. Untouched elements keep following desktop, new elements flow into the mobile layout, and hiding per device is per element. The highest-priority lesson of the July 2026 comparison (LAERDOMMER 5.1, now in [CODE.md](../../comparison/CODE.md#part-6-what-to-take)) points at precisely the Fluid Engine mechanics: «a separate mobile layout that stays in sync», with `minmax` rows that grow with the content without JS.

#### Decision

1. **The mobile override is per block, and the marker is the presence of `frames.mobile`.** The field is a PARTIAL placement `{x?, w?, col?, cols?, height?, row?, rows?, z?, rot?}`: `null` means the block follows desktop fully, an object without `row` overrides only the fields that are present (the block still flows), and an object with `row` pins the block. The section modes are retired: `responsive.mobile.mode: "manual"` is read by the migration but never written again.

2. **One mobile render path for all sections: the row grid.** The canvas gets an inner grid surface: eight cell columns between two outer tracks of 5 %, and rows of 8 px that grow with the content. The constant `MOBILE_ROW = 8` is a model constant, never tied to `grid.size` (which is a snapping tool for desktop), and so is the number of cell columns.
   - A block without cells spans the whole row, 90 % wide and centred, as the grid of one column drew it; the outer tracks make the cells span exactly those 90 %, so a block in cells lines up with one across the row.
   - A block in cells (`col` and `cols` in its placement, additive) stands in those columns. Flowing, it keeps its place in the reading order: the sparse auto-placement puts it beside the cell before it where its columns lie to the right, and on a line of its own otherwise. Flowing blocks one after another in the same cells stand in one cell, under each other, so a column of blocks and a picture beside it share a line. Pinned, it stands in its columns on its rows.
   - Flow blocks are auto-placed in stack order (sparse, never dense: dense would have backfilled gaps and broken the reading order), spanning the rows their desktop height needs; text and auto-growing blocks take their natural height.
   - A flowing block can have a height of its own on the phone (`height`, additive, in px), set by its handles in the phone view, which takes the desktop height's place there. A block with words stands at least that tall, its words growing it past, so they are never cut off; any other block stands that tall, a picture then filling the box around its focus point rather than keeping its desktop shape. A block pinned to rows has its height in its rows. The field is not called `h`, which the old full frame `{x, y, w, h}` holds and the migration reads as that shape.
   - Pinned blocks sit on explicit rows with their own width and left offset, plus `z`/`rot`.
   - The rows grow when the content is taller than the span. A row position is thus a position in the COMPOSITION, not a frozen pixel distance: if the content above grows, the block follows. That is the sync.
   - Sparse auto-placement means flow blocks never land on top of pinned bands; overlap is only possible pinned-against-pinned, which is deliberate (`z` applies).
   - The section height on mobile is implicit (the end of the last row). The desktop path is not touched.

3. **The ADR-0001 invariant is held strictly.** The published render is a pure function of stored data, identical in editor and production; row growth is the browser's CSS, not JS repositioning. All DOM measurement (pointer y to row index on drag) lives in the editor's preview code, which visitors never load.

4. **`hideMobile` is separated from `decor`.** The additive block field `hideMobile` (bool, default false) is filtered in the mobile render path, and since the path is one, it holds in every section. `decor` carries the animation meaning (omitted from the entrance wave); the exemption from layout switching remains (Change layout never moves decor, section-layouts.js), since both are about decor being ornament around the content and not content.

5. **The review covers what can fall behind the desktop, and a phone check before publishing covers the rest.**
   - The review flag is set only where the phone keeps something the desktop no longer drives: a block pinned to rows of its own (`frames.mobile.row`), which stays on its rows while a change on the desktop reshapes the phone around it (`pinned-behind`), and a block with words of the phone's own ([ADR-0033](../0033-words-of-its-own-on-the-phone.md)) whose desktop words change (`words-changed`, the block named in `blockId`). Cells, a phone height and the order follow the desktop by rule, so they set no flag, and a change made in the phone view sets none, since it is seen as it is made.
   - The badge in the top bar jumps to the first flagged section in the phone view, and the editor draws a card beside the phone, level with the section, naming the blocks that fell behind and saying when, with «Reviewed».
   - Reset exists at two levels: per block (nulls that block's `frames.mobile`) and per section (nulls the placements, but keeps `hideMobile` and `mobileOrder`: visibility and order are intent and not drift, and a preset-set order key cannot in any case be distinguished from a user-set one in the data). A pinned block's own way back is to unpin it, which takes it back into the order and keeps its cells. A section where nothing can fall behind any more loses its flag.
   - Every other change that shapes the phone and is made outside the phone view (the reading order, the desktop size of a block whose content does not set its height, a block added or removed, a setting for the phone, a new section) is left to the phone check before publishing. Each page keeps, in the editor's browser, the phone layout of each section as it last stood in the phone view, first taken from the page as published, and publishing lists the pages with sections whose phone layout changed since, with a way to the first of them. It is editorial state of the browser, not page data: it never reaches the published files or another editor.

6. **Migration, not grandfathering.** `PAGE_SCHEMA_VERSION` 1 to 2: a materialised mobile frame that is byte-identical to the desktop frame (the materialisation fallback, never intentional) is nulled, every other one is converted to a placement on the row grid, the section mode is set to `auto` with `attention` preserved, decor blocks get `hideMobile`, and the review reason tokens are English identifiers (the rule on English identifiers in data contracts). The quantisation loss of ±8 px vertically is covered by the pre-v1 clause (ADR-0005 addendum).

#### Alternatives rejected

- **A separate mobile page (separate document / m-dot).** Google advises against separate mobile URLs and recommends responsive design, and with mobile-first indexing it is the mobile version that is indexed for everyone. None of the builders in the comparison have it; it is double maintenance of content. Source: developers.google.com/search/docs/crawling-indexing/mobile/mobile-sites-mobile-first-indexing.
- **The Framer model (declarative variants per breakpoint).** The July 2026 comparison (LAERDOMMER 5.11, now in [CODE.md](../../comparison/CODE.md#part-6-what-to-take)) ranked it last of eleven lessons: «Effort: high (touches the responsive model)». It solves style-per-breakpoint, not layout sync, which is Urd's actual problem.
- **Full materialisation with re-derivation in the editor.** The Squarespace model expressed as data: all blocks keep concrete frames, and the editor recomputes the untouched ones on desktop changes. Rejected because the re-derivation requires a hidden flow measuring pass with three bad timings (on every desktop change is expensive, on opening mobile gives stale publishing if the view is never opened, on publishing puts DOM work into the publishing flow), and because measured px heights freeze content that varies (collection/faq for visitors).
- **Mixed flow and absolute in the same section.** Absolute blocks do not reserve space in the flow, so overlap is unavoidable when text grows. The row grid is the repair of this: pinned blocks DO get space reservation via row tracks.
- **A pure Fluid Engine copy with every block on 8 column tracks.** Taken in part: blocks that flow side by side, in the reading order and without rows of their own, need column tracks, since the rows alone stack every flowing block across the row. Rejected is putting EVERY block on them: a block placed by hand keeps its `x`/`w` in percent across the whole row, so no stored width is recalculated, and a block without cells keeps its full row.
- **Tablet breakpoint.** Deliberately deferred (VEIKART); not reopened by this ADR.

#### Consequences

- **Old manual sections change appearance on migration.** The row quantisation moves blocks up to 8 px vertically, and decor blocks that were visible in manual sections become hidden (that was the documented intent; the visibility was the materialisation bug). The pre-v1 clause covers the shift.
- **`section.responsive.mobile.mode` becomes dead weight in the schema** until a later clean-up after v1; the field stays readable so old files load correctly.
- **The phone check is per browser.** A layout changed in one browser and published from another is not reminded of, and the flag of decision 5 stays the only review that travels with the page.
- **Deletion is structural work and is done deliberately**: the phone view's bars hold no delete button and its keys do not delete, while a block's and a section's menus (the right-click menu and ⋮) stand in the phone view as on the desktop, deletion included, since every setting stands in every view.

#### Addenda

- 13 November 2026: a block's words can be the phone's own beside its placement, per block and for the props that hold words, in [ADR-0033](../0033-words-of-its-own-on-the-phone.md). It changes no decision here.

[ADR-0001]: ../0001-hybrid-editor-model.md
[ADR-0005]: ../0005-versioning-and-migration.md
[ADR-0018]: ../0018-bound-content-width.md

## Until 2026-11-14 (2)

Amended later on 14 November 2026 (decision 5: the review narrowed to a block pinned on the phone and the phone's own words, naming the block, and a phone check before publishing for the rest).

### ADR-0019: Synced mobile model per block (the row grid)

Date: 13 August 2026. Status: accepted (v0.7, milestone 0.7.3 the mobile reassessment); amended 13 November 2026 (decision 2: the row grid's eight cell columns and blocks that flow in them; the rejected alternative of 8 column tracks; deletion in the phone view's menus), earlier text in [amended/](0019-synced-mobile-model.md#until-2026-11-13); amended 14 November 2026 (decisions 1 and 2: a flowing block's own height on the phone, `height`), earlier text in [amended/](0019-synced-mobile-model.md#until-2026-11-14). The grid's CSS and the editor's messages are described in [ARCHITECTURE.md](../../ARCHITECTURE.md); the placement fields and the migration are in [SCHEMA.md](../../SCHEMA.md).

#### Context

Before this decision the mobile layout had two modes per section. `auto` derived everything: the blocks were stacked in one column in document flow, sorted by desktop `y` then `x` (`mobileOrder` overrides the key), and decor blocks were omitted. `manual` was set the moment the user hand-adjusted ONE block in mobile view: then ALL of the section's blocks were materialised with concrete `frames.mobile` measured from the flow, and the section was rendered absolutely.

The materialisation is that model's root problem: it is all or nothing. After the first adjustment every single block is frozen in measured pixels, and the link to desktop is cut for the whole section. The mobile review (the flag set on desktop changes in manual sections) is a plaster over the cut, not a sync, and a string of symptoms followed from it (a review that could not say what to do where, decor hiding and order without a working path, new desktop blocks landing outside the 390 px screen).

The field study (13 August 2026) is unambiguous. Squarespace Fluid Engine, Wix, Wix Studio and Framer all share the same basic model: one responsive page, desktop-first, mobile derived automatically, and mobile changes as overrides PER ELEMENT that never touch desktop. Untouched elements keep following desktop, new elements flow into the mobile layout, and hiding per device is per element. The highest-priority lesson of the July 2026 comparison (LAERDOMMER 5.1, now in [CODE.md](../../comparison/CODE.md#part-6-what-to-take)) points at precisely the Fluid Engine mechanics: «a separate mobile layout that stays in sync», with `minmax` rows that grow with the content without JS.

#### Decision

1. **The mobile override is per block, and the marker is the presence of `frames.mobile`.** The field is a PARTIAL placement `{x?, w?, col?, cols?, height?, row?, rows?, z?, rot?}`: `null` means the block follows desktop fully, an object without `row` overrides only the fields that are present (the block still flows), and an object with `row` pins the block. The section modes are retired: `responsive.mobile.mode: "manual"` is read by the migration but never written again.

2. **One mobile render path for all sections: the row grid.** The canvas gets an inner grid surface: eight cell columns between two outer tracks of 5 %, and rows of 8 px that grow with the content. The constant `MOBILE_ROW = 8` is a model constant, never tied to `grid.size` (which is a snapping tool for desktop), and so is the number of cell columns.
   - A block without cells spans the whole row, 90 % wide and centred, as the grid of one column drew it; the outer tracks make the cells span exactly those 90 %, so a block in cells lines up with one across the row.
   - A block in cells (`col` and `cols` in its placement, additive) stands in those columns. Flowing, it keeps its place in the reading order: the sparse auto-placement puts it beside the cell before it where its columns lie to the right, and on a line of its own otherwise. Flowing blocks one after another in the same cells stand in one cell, under each other, so a column of blocks and a picture beside it share a line. Pinned, it stands in its columns on its rows.
   - Flow blocks are auto-placed in stack order (sparse, never dense: dense would have backfilled gaps and broken the reading order), spanning the rows their desktop height needs; text and auto-growing blocks take their natural height.
   - A flowing block can have a height of its own on the phone (`height`, additive, in px), set by its handles in the phone view, which takes the desktop height's place there. A block with words stands at least that tall, its words growing it past, so they are never cut off; any other block stands that tall, a picture then filling the box around its focus point rather than keeping its desktop shape. A block pinned to rows has its height in its rows. The field is not called `h`, which the old full frame `{x, y, w, h}` holds and the migration reads as that shape.
   - Pinned blocks sit on explicit rows with their own width and left offset, plus `z`/`rot`.
   - The rows grow when the content is taller than the span. A row position is thus a position in the COMPOSITION, not a frozen pixel distance: if the content above grows, the block follows. That is the sync.
   - Sparse auto-placement means flow blocks never land on top of pinned bands; overlap is only possible pinned-against-pinned, which is deliberate (`z` applies).
   - The section height on mobile is implicit (the end of the last row). The desktop path is not touched.

3. **The ADR-0001 invariant is held strictly.** The published render is a pure function of stored data, identical in editor and production; row growth is the browser's CSS, not JS repositioning. All DOM measurement (pointer y to row index on drag) lives in the editor's preview code, which visitors never load.

4. **`hideMobile` is separated from `decor`.** The additive block field `hideMobile` (bool, default false) is filtered in the mobile render path, and since the path is one, it holds in every section. `decor` carries the animation meaning (omitted from the entrance wave); the exemption from layout switching remains (Change layout never moves decor, section-layouts.js), since both are about decor being ornament around the content and not content.

5. **The review shrinks to what can actually drift.** The flag is set only on sections that HAVE overrides (at least one block with `frames.mobile != null`). The badge in the top bar jumps to the first review section in mobile view, and the section shows a review card with translated reason and time. Reset exists at two levels: per block (nulls that block's `frames.mobile`) and per section (nulls the placements, but keeps `hideMobile` and `mobileOrder`: visibility and order are intent and not drift, and a preset-set order key cannot in any case be distinguished from a user-set one in the data).

6. **Migration, not grandfathering.** `PAGE_SCHEMA_VERSION` 1 to 2: a materialised mobile frame that is byte-identical to the desktop frame (the materialisation fallback, never intentional) is nulled, every other one is converted to a placement on the row grid, the section mode is set to `auto` with `attention` preserved, decor blocks get `hideMobile`, and the review reason tokens are English identifiers (the rule on English identifiers in data contracts). The quantisation loss of ±8 px vertically is covered by the pre-v1 clause (ADR-0005 addendum).

#### Alternatives rejected

- **A separate mobile page (separate document / m-dot).** Google advises against separate mobile URLs and recommends responsive design, and with mobile-first indexing it is the mobile version that is indexed for everyone. None of the builders in the comparison have it; it is double maintenance of content. Source: developers.google.com/search/docs/crawling-indexing/mobile/mobile-sites-mobile-first-indexing.
- **The Framer model (declarative variants per breakpoint).** The July 2026 comparison (LAERDOMMER 5.11, now in [CODE.md](../../comparison/CODE.md#part-6-what-to-take)) ranked it last of eleven lessons: «Effort: high (touches the responsive model)». It solves style-per-breakpoint, not layout sync, which is Urd's actual problem.
- **Full materialisation with re-derivation in the editor.** The Squarespace model expressed as data: all blocks keep concrete frames, and the editor recomputes the untouched ones on desktop changes. Rejected because the re-derivation requires a hidden flow measuring pass with three bad timings (on every desktop change is expensive, on opening mobile gives stale publishing if the view is never opened, on publishing puts DOM work into the publishing flow), and because measured px heights freeze content that varies (collection/faq for visitors).
- **Mixed flow and absolute in the same section.** Absolute blocks do not reserve space in the flow, so overlap is unavoidable when text grows. The row grid is the repair of this: pinned blocks DO get space reservation via row tracks.
- **A pure Fluid Engine copy with every block on 8 column tracks.** Taken in part: blocks that flow side by side, in the reading order and without rows of their own, need column tracks, since the rows alone stack every flowing block across the row. Rejected is putting EVERY block on them: a block placed by hand keeps its `x`/`w` in percent across the whole row, so no stored width is recalculated, and a block without cells keeps its full row.
- **Tablet breakpoint.** Deliberately deferred (VEIKART); not reopened by this ADR.

#### Consequences

- **Old manual sections change appearance on migration.** The row quantisation moves blocks up to 8 px vertically, and decor blocks that were visible in manual sections become hidden (that was the documented intent; the visibility was the materialisation bug). The pre-v1 clause covers the shift.
- **`section.responsive.mobile.mode` becomes dead weight in the schema** until a later clean-up after v1; the field stays readable so old files load correctly.
- **Deletion is structural work and is done deliberately**: the phone view's bars hold no delete button and its keys do not delete, while a block's and a section's menus (the right-click menu and ⋮) stand in the phone view as on the desktop, deletion included, since every setting stands in every view.

#### Addenda

- 13 November 2026: a block's words can be the phone's own beside its placement, per block and for the props that hold words, in [ADR-0033](../0033-words-of-its-own-on-the-phone.md). It changes no decision here; a block with the phone's words counts as overridden for the review of decision 5, as a block placed by hand does.
- 14 November 2026: the review card of decision 5 is drawn by the editor beside the phone, level with its section, rather than on the page in the canvas (0.7.3.21). It changes no decision here: the section still shows its card, with the reason, the time and «Reviewed».

[ADR-0001]: ../0001-hybrid-editor-model.md
[ADR-0005]: ../0005-versioning-and-migration.md
[ADR-0018]: ../0018-bound-content-width.md

## Until 2026-11-14

Amended 14 November 2026 (decisions 1 and 2: a flowing block's own height on the phone, `height`).

### ADR-0019: Synced mobile model per block (the row grid)

Date: 13 August 2026. Status: accepted (v0.7, milestone 0.7.3 the mobile reassessment); amended 13 November 2026 (decision 2: the row grid's eight cell columns and blocks that flow in them; the rejected alternative of 8 column tracks; deletion in the phone view's menus), earlier text in [amended/](0019-synced-mobile-model.md#until-2026-11-13). The grid's CSS and the editor's messages are described in [ARCHITECTURE.md](../../ARCHITECTURE.md); the placement fields and the migration are in [SCHEMA.md](../../SCHEMA.md).

#### Context

Before this decision the mobile layout had two modes per section. `auto` derived everything: the blocks were stacked in one column in document flow, sorted by desktop `y` then `x` (`mobileOrder` overrides the key), and decor blocks were omitted. `manual` was set the moment the user hand-adjusted ONE block in mobile view: then ALL of the section's blocks were materialised with concrete `frames.mobile` measured from the flow, and the section was rendered absolutely.

The materialisation is that model's root problem: it is all or nothing. After the first adjustment every single block is frozen in measured pixels, and the link to desktop is cut for the whole section. The mobile review (the flag set on desktop changes in manual sections) is a plaster over the cut, not a sync, and a string of symptoms followed from it (a review that could not say what to do where, decor hiding and order without a working path, new desktop blocks landing outside the 390 px screen).

The field study (13 August 2026) is unambiguous. Squarespace Fluid Engine, Wix, Wix Studio and Framer all share the same basic model: one responsive page, desktop-first, mobile derived automatically, and mobile changes as overrides PER ELEMENT that never touch desktop. Untouched elements keep following desktop, new elements flow into the mobile layout, and hiding per device is per element. The highest-priority lesson of the July 2026 comparison (LAERDOMMER 5.1, now in [CODE.md](../../comparison/CODE.md#part-6-what-to-take)) points at precisely the Fluid Engine mechanics: «a separate mobile layout that stays in sync», with `minmax` rows that grow with the content without JS.

#### Decision

1. **The mobile override is per block, and the marker is the presence of `frames.mobile`.** The field is a PARTIAL placement `{x?, w?, col?, cols?, row?, rows?, z?, rot?}`: `null` means the block follows desktop fully, an object without `row` overrides only the fields that are present (the block still flows), and an object with `row` pins the block. The section modes are retired: `responsive.mobile.mode: "manual"` is read by the migration but never written again.

2. **One mobile render path for all sections: the row grid.** The canvas gets an inner grid surface: eight cell columns between two outer tracks of 5 %, and rows of 8 px that grow with the content. The constant `MOBILE_ROW = 8` is a model constant, never tied to `grid.size` (which is a snapping tool for desktop), and so is the number of cell columns.
   - A block without cells spans the whole row, 90 % wide and centred, as the grid of one column drew it; the outer tracks make the cells span exactly those 90 %, so a block in cells lines up with one across the row.
   - A block in cells (`col` and `cols` in its placement, additive) stands in those columns. Flowing, it keeps its place in the reading order: the sparse auto-placement puts it beside the cell before it where its columns lie to the right, and on a line of its own otherwise. Flowing blocks one after another in the same cells stand in one cell, under each other, so a column of blocks and a picture beside it share a line. Pinned, it stands in its columns on its rows.
   - Flow blocks are auto-placed in stack order (sparse, never dense: dense would have backfilled gaps and broken the reading order), spanning the rows their desktop height needs; text and auto-growing blocks take their natural height.
   - Pinned blocks sit on explicit rows with their own width and left offset, plus `z`/`rot`.
   - The rows grow when the content is taller than the span. A row position is thus a position in the COMPOSITION, not a frozen pixel distance: if the content above grows, the block follows. That is the sync.
   - Sparse auto-placement means flow blocks never land on top of pinned bands; overlap is only possible pinned-against-pinned, which is deliberate (`z` applies).
   - The section height on mobile is implicit (the end of the last row). The desktop path is not touched.

3. **The ADR-0001 invariant is held strictly.** The published render is a pure function of stored data, identical in editor and production; row growth is the browser's CSS, not JS repositioning. All DOM measurement (pointer y to row index on drag) lives in the editor's preview code, which visitors never load.

4. **`hideMobile` is separated from `decor`.** The additive block field `hideMobile` (bool, default false) is filtered in the mobile render path, and since the path is one, it holds in every section. `decor` carries the animation meaning (omitted from the entrance wave); the exemption from layout switching remains (Change layout never moves decor, section-layouts.js), since both are about decor being ornament around the content and not content.

5. **The review shrinks to what can actually drift.** The flag is set only on sections that HAVE overrides (at least one block with `frames.mobile != null`). The badge in the top bar jumps to the first review section in mobile view, and the section shows a review card with translated reason and time. Reset exists at two levels: per block (nulls that block's `frames.mobile`) and per section (nulls the placements, but keeps `hideMobile` and `mobileOrder`: visibility and order are intent and not drift, and a preset-set order key cannot in any case be distinguished from a user-set one in the data).

6. **Migration, not grandfathering.** `PAGE_SCHEMA_VERSION` 1 to 2: a materialised mobile frame that is byte-identical to the desktop frame (the materialisation fallback, never intentional) is nulled, every other one is converted to a placement on the row grid, the section mode is set to `auto` with `attention` preserved, decor blocks get `hideMobile`, and the review reason tokens are English identifiers (the rule on English identifiers in data contracts). The quantisation loss of ±8 px vertically is covered by the pre-v1 clause (ADR-0005 addendum).

#### Alternatives rejected

- **A separate mobile page (separate document / m-dot).** Google advises against separate mobile URLs and recommends responsive design, and with mobile-first indexing it is the mobile version that is indexed for everyone. None of the builders in the comparison have it; it is double maintenance of content. Source: developers.google.com/search/docs/crawling-indexing/mobile/mobile-sites-mobile-first-indexing.
- **The Framer model (declarative variants per breakpoint).** The July 2026 comparison (LAERDOMMER 5.11, now in [CODE.md](../../comparison/CODE.md#part-6-what-to-take)) ranked it last of eleven lessons: «Effort: high (touches the responsive model)». It solves style-per-breakpoint, not layout sync, which is Urd's actual problem.
- **Full materialisation with re-derivation in the editor.** The Squarespace model expressed as data: all blocks keep concrete frames, and the editor recomputes the untouched ones on desktop changes. Rejected because the re-derivation requires a hidden flow measuring pass with three bad timings (on every desktop change is expensive, on opening mobile gives stale publishing if the view is never opened, on publishing puts DOM work into the publishing flow), and because measured px heights freeze content that varies (collection/faq for visitors).
- **Mixed flow and absolute in the same section.** Absolute blocks do not reserve space in the flow, so overlap is unavoidable when text grows. The row grid is the repair of this: pinned blocks DO get space reservation via row tracks.
- **A pure Fluid Engine copy with every block on 8 column tracks.** Taken in part: blocks that flow side by side, in the reading order and without rows of their own, need column tracks, since the rows alone stack every flowing block across the row. Rejected is putting EVERY block on them: a block placed by hand keeps its `x`/`w` in percent across the whole row, so no stored width is recalculated, and a block without cells keeps its full row.
- **Tablet breakpoint.** Deliberately deferred (VEIKART); not reopened by this ADR.

#### Consequences

- **Old manual sections change appearance on migration.** The row quantisation moves blocks up to 8 px vertically, and decor blocks that were visible in manual sections become hidden (that was the documented intent; the visibility was the materialisation bug). The pre-v1 clause covers the shift.
- **`section.responsive.mobile.mode` becomes dead weight in the schema** until a later clean-up after v1; the field stays readable so old files load correctly.
- **Deletion is structural work and is done deliberately**: the phone view's bars hold no delete button and its keys do not delete, while a block's and a section's menus (the right-click menu and ⋮) stand in the phone view as on the desktop, deletion included, since every setting stands in every view.

#### Addenda

- 13 November 2026: a block's words can be the phone's own beside its placement, per block and for the props that hold words, in [ADR-0033](../0033-words-of-its-own-on-the-phone.md). It changes no decision here; a block with the phone's words counts as overridden for the review of decision 5, as a block placed by hand does.

[ADR-0001]: 0001-hybrid-editor-model.md
[ADR-0005]: 0005-versioning-and-migration.md
[ADR-0018]: 0018-bound-content-width.md

## Until 2026-11-13

Amended 13 November 2026 (decision 2: the row grid's eight cell columns and blocks that flow in them; the rejected alternative of 8 column tracks; deletion in the phone view's menus).

### ADR-0019: Synced mobile model per block (the row grid)

Date: 13 August 2026. Status: accepted (v0.7, milestone 0.7.3 the mobile reassessment). The grid's CSS and the editor's messages are described in [ARCHITECTURE.md](../../ARCHITECTURE.md); the placement fields and the migration are in [SCHEMA.md](../../SCHEMA.md).

#### Context

Before this decision the mobile layout had two modes per section. `auto` derived everything: the blocks were stacked in one column in document flow, sorted by desktop `y` then `x` (`mobileOrder` overrides the key), and decor blocks were omitted. `manual` was set the moment the user hand-adjusted ONE block in mobile view: then ALL of the section's blocks were materialised with concrete `frames.mobile` measured from the flow, and the section was rendered absolutely.

The materialisation is that model's root problem: it is all or nothing. After the first adjustment every single block is frozen in measured pixels, and the link to desktop is cut for the whole section. The mobile review (the flag set on desktop changes in manual sections) is a plaster over the cut, not a sync, and a string of symptoms followed from it (a review that could not say what to do where, decor hiding and order without a working path, new desktop blocks landing outside the 390 px screen).

The field study (13 August 2026) is unambiguous. Squarespace Fluid Engine, Wix, Wix Studio and Framer all share the same basic model: one responsive page, desktop-first, mobile derived automatically, and mobile changes as overrides PER ELEMENT that never touch desktop. Untouched elements keep following desktop, new elements flow into the mobile layout, and hiding per device is per element. The highest-priority lesson of the July 2026 comparison (LAERDOMMER 5.1, now in [CODE.md](../../comparison/CODE.md#part-6-what-to-take)) points at precisely the Fluid Engine mechanics: «a separate mobile layout that stays in sync», with `minmax` rows that grow with the content without JS.

#### Decision

1. **The mobile override is per block, and the marker is the presence of `frames.mobile`.** The field is a PARTIAL placement `{x?, w?, row?, rows?, z?, rot?}`: `null` means the block follows desktop fully, an object without `row` overrides only the fields that are present (the block still flows), and an object with `row` pins the block. The section modes are retired: `responsive.mobile.mode: "manual"` is read by the migration but never written again.

2. **One mobile render path for all sections: the row grid.** The canvas gets an inner grid surface: one column, and rows of 8 px that grow with the content. The constant `MOBILE_ROW = 8` is a model constant, never tied to `grid.size` (which is a snapping tool for desktop).

   - Flow blocks are auto-placed in stack order (sparse, never dense: dense would have backfilled gaps and broken the reading order), spanning the rows their desktop height needs; text and auto-growing blocks take their natural height.
   - Pinned blocks sit on explicit rows with their own width and left offset, plus `z`/`rot`.
   - The rows grow when the content is taller than the span. A row position is thus a position in the COMPOSITION, not a frozen pixel distance: if the content above grows, the block follows. That is the sync.
   - Sparse auto-placement means flow blocks never land on top of pinned bands; overlap is only possible pinned-against-pinned, which is deliberate (`z` applies).
   - The section height on mobile is implicit (the end of the last row). The desktop path is not touched.

3. **The ADR-0001 invariant is held strictly.** The published render is a pure function of stored data, identical in editor and production; row growth is the browser's CSS, not JS repositioning. All DOM measurement (pointer y to row index on drag) lives in the editor's preview code, which visitors never load.

4. **`hideMobile` is separated from `decor`.** The additive block field `hideMobile` (bool, default false) is filtered in the mobile render path, and since the path is one, it holds in every section. `decor` carries the animation meaning (omitted from the entrance wave); the exemption from layout switching remains (Change layout never moves decor, section-layouts.js), since both are about decor being ornament around the content and not content.

5. **The review shrinks to what can actually drift.** The flag is set only on sections that HAVE overrides (at least one block with `frames.mobile != null`). The badge in the top bar jumps to the first review section in mobile view, and the section shows a review card with translated reason and time. Reset exists at two levels: per block (nulls that block's `frames.mobile`) and per section (nulls the placements, but keeps `hideMobile` and `mobileOrder`: visibility and order are intent and not drift, and a preset-set order key cannot in any case be distinguished from a user-set one in the data).

6. **Migration, not grandfathering.** `PAGE_SCHEMA_VERSION` 1 to 2: a materialised mobile frame that is byte-identical to the desktop frame (the materialisation fallback, never intentional) is nulled, every other one is converted to a placement on the row grid, the section mode is set to `auto` with `attention` preserved, decor blocks get `hideMobile`, and the review reason tokens are English identifiers (the rule on English identifiers in data contracts). The quantisation loss of ±8 px vertically is covered by the pre-v1 clause (ADR-0005 addendum).

#### Alternatives rejected

- **A separate mobile page (separate document / m-dot).** Google advises against separate mobile URLs and recommends responsive design, and with mobile-first indexing it is the mobile version that is indexed for everyone. None of the builders in the comparison have it; it is double maintenance of content. Source: developers.google.com/search/docs/crawling-indexing/mobile/mobile-sites-mobile-first-indexing.
- **The Framer model (declarative variants per breakpoint).** The July 2026 comparison (LAERDOMMER 5.11, now in [CODE.md](../../comparison/CODE.md#part-6-what-to-take)) ranked it last of eleven lessons: «Effort: high (touches the responsive model)». It solves style-per-breakpoint, not layout sync, which is Urd's actual problem.
- **Full materialisation with re-derivation in the editor.** The Squarespace model expressed as data: all blocks keep concrete frames, and the editor recomputes the untouched ones on desktop changes. Rejected because the re-derivation requires a hidden flow measuring pass with three bad timings (on every desktop change is expensive, on opening mobile gives stale publishing if the view is never opened, on publishing puts DOM work into the publishing flow), and because measured px heights freeze content that varies (collection/faq for visitors).
- **Mixed flow and absolute in the same section.** Absolute blocks do not reserve space in the flow, so overlap is unavoidable when text grows. The row grid is the repair of this: pinned blocks DO get space reservation via row tracks.
- **A pure Fluid Engine copy with 8 column tracks.** Column tracks give nothing the rows do not: the width does not have the content-growth problem, and `x`/`w` in percentages already flow. The cost would have been coarser horizontal quantisation and recalculation of all stored widths.
- **Tablet breakpoint.** Deliberately deferred (VEIKART); not reopened by this ADR.

#### Consequences

- **Old manual sections change appearance on migration.** The row quantisation moves blocks up to 8 px vertically, and decor blocks that were visible in manual sections become hidden (that was the documented intent; the visibility was the materialisation bug). The pre-v1 clause covers the shift.
- **`section.responsive.mobile.mode` becomes dead weight in the schema** until a later clean-up after v1; the field stays readable so old files load correctly.
- **Deletion is structural work and belongs to desktop** (as at Wix): mobile view offers no way to delete a block.

[ADR-0001]: ../0001-hybrid-editor-model.md
[ADR-0005]: ../0005-versioning-and-migration.md
[ADR-0018]: ../0018-bound-content-width.md
