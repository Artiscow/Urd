# ADR-0009: The themed UI rule (never native select in editing UI)

Date: 19 July 2026. Status: accepted (v0.6 M3); decision 5 amended 25 December 2026 (a visitor's fields take the site's light or dark look, not the device's), earlier text in [amended/](amended/0009-themed-ui-rule.md). How the components are built is described in [ARCHITECTURE.md](../ARCHITECTURE.md).

## Context

Native select popups are drawn by the browser/OS, outside the page's rendering model. CSS reaches the closed box, but the popup follows the widget theme: on a dark site with a light OS preference (or browsers that override `color-scheme`, e.g. LibreWolf with resistFingerprinting) the result is a light popup with the site's light text colour inherited into it - unreadable. The problem appeared repeatedly (the image editor, the calendar's source panel) and cannot be solved reliably with CSS.

## Decision

1. **Native `<select>` is forbidden in all editing UI** (the admin panels and the preview layer). `color-scheme: dark` is not an accepted solution; it is overridden by browsers.
2. **The shared components own the form**:
   - Admin (Svelte): [Dropdown.svelte](../../editor/src/lib/kit/Dropdown.svelte)
   - The canvas and plugins (vanilla): [dropdown.js](../../template/assets/urd/dropdown.js) (stable plugin API path, ADR-0013)
   - **Segment buttons** for small option sets (2-5 short labels)
3. Other native controls are fine: checkbox/range/number follow `accent-color`/`color-scheme` without the popup problem. The colour picker is a themed component; the OS colour dialogue it opens, like the file dialogue, is an OS surface with its own theme and is fine.
4. The rule applies to the core AND plugins; the requirement is stated in plugins/README.md.
5. **Visitor surfaces follow the site's look:** a visitor's form (the form block) may use native select and the browser's date field. Neither sets a `color-scheme` of its own: they take the page root's, which follows the visitor's device until the site or the visitor's own choice settles light or dark, so their words and their ground always come from the same look.

## Consequences

- Nobody needs to consider select styling again; new choice controls start from the shared components.
- Visitor surfaces are not affected by the rule; the site itself has no editing selects.
- Checkpoint in test rounds: no native select popup anywhere in the editor.
