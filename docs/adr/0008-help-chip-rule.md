# ADR-0008: The help card rule (a help card on everything with special functions)

Date: 19 July 2026. Status: accepted (v0.6 M3); decisions 1 to 4 and the consequences amended 25 December 2026 (a block's help opens from «Help» in its bar's «More» in place of a «?» in the bar), earlier text in [amended/](amended/0008-help-chip-rule.md). How the help is attached is described in [ARCHITECTURE.md](../ARCHITECTURE.md) and [template/plugins/README.md](../../template/plugins/README.md).

## Context

Blocks and sections keep gaining functions that are not visible on the surface: the collection block has click-and-type and auto-grow, the calendar block has a source panel, a category convention and registration extraction. The test rounds showed the pattern: the functions are not discovered, or are perceived as bugs («the image editor is no image editor», «⚙ Sources - what is this?»). Tooltips vanish before they are read, and documentation outside the editor is not found in the moment of work.

## Decision

1. **All blocks, sections and elements with SPECIAL functions must have a help card** in the preview, where ALL the functions are explained, one line per function. The card stays until you click outside or press Escape, so it can be read in peace. «Special» means: something beyond the move/scale/delete standard all blocks have (dedicated editing surfaces, conventions in the content, panels, automation).
2. **One shared helper owns the form**: [hint.js](../../template/assets/urd/hint.js) (stable plugin API path, ADR-0013). On a block or a section the card opens from «Help», the row just above «Delete» in the menu that «More» on its bar and a right-click open, so no «?» stands in a bar, and what has no help card has no such row. On a host without a bar a «?» shows on hover. The help is shown only with the editing chrome in the preview, never in Clean view, never for visitors. Nobody makes their own variants. The row comes with the right-click menu of BACKLOG 0.7.43.2; until then the card opens from a «?», the last tool on the bar.
3. **The rule applies to the core AND plugins alike.** Plugin authors import the same helper through the plugin API and attach it only in the preview, by a call that is the same wherever the help opens from. The requirement is stated in plugins/README.md.
4. New blocks with special functions deliver the card in the same push as the function.

## Consequences

- Functions are documented WHERE they are used; the user guide remains the overview, not the reference for individual blocks.
- Checkpoint in test rounds: do new special functions have a help card? (Belongs in the phase gates' checklists.)
- The help card's texts are short and go through translation keys: one sentence per line; if a line grows longer, the function is probably too complex or the help is in the wrong place.
