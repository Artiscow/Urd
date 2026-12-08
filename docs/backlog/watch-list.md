# Watch list

The watch list of phase 0.7's standing item 0.7.0, moved word for word from [BACKLOG.md](../BACKLOG.md).

- [ ] The watch list from the modernisation review of 10 August 2026: platform features that are interesting but not ready. Each has an explicit gate, as ADR-0011 requires; checked at the phase reviews, and not built before its gate is passed
  - `::scroll-marker()` / `::scroll-button()` (Chrome 135+ only; Safari 26 and 27 and Firefox have none; checked 11 October 2026): would replace the hand-rolled dots and arrows in `blocks/gallery.js`, and probably the engine's only `setInterval`. Gate: Baseline in all three engines
  - `appearance: base-select` (Chrome 135 and Safari 27 since 14 September 2026; Firefox behind two prefs; checked 11 October 2026): the only way that can ever retire ADR-0009's ban on a native `<select>` and with it BOTH dropdown implementations. Gate: Firefox stable
  - A client-side router (0.7.8, closed 11 September 2026): captures internal link clicks, fetches page.json and swaps `#urd-root` without a reload, removing the re-boot per page switch. Gate: built only if Interop 2026 does not deliver Speculation Rules prefetch and prerender in Firefox and Safari before v1.0; until then the intent prefetch and the platform carry it. Status 11 October 2026: Speculation Rules are still Chrome only; Safari 26.2 has them behind a pref (prefetch only) and Firefox has none
  - The MCP protocol version (the newest specification is 2026-07-28; roots, sampling and logging are deprecated with at least twelve months left). Urd uses none of them, but the version is checked before the MCP code is built in v0.8 (ADR-0017)
  - Native masonry, `display: grid-lanes` (Safari 26.4; Chrome and Firefox behind flags): the mosaic gallery view without the column trick. Gate: two engines in stable
  - `Temporal` (Chrome 144, Firefox 139, Safari Technology Preview only): time-zone-safe date arithmetic under the RRULE expansion in `ics.js`; BYDAY, BYSETPOS and the rule that skips months without the day stay Urd's own. Gate: Safari stable
  - The Sanitizer API, `Element.setHTML()` (Chrome 146, Firefox 148, not Safari): a native layer under Urd's own sanitizer, never a replacement while Safari lacks it. Gate: Safari stable
  - `<dialog closedby>` (Chrome 134, Firefox 141, Safari Technology Preview) would retire the lightbox's backdrop-click fallback, and `interpolate-size` (Chrome 129, Safari Technology Preview, not Firefox) the FAQ's height gate. Gate: all three engines
  - `scroll-state(stuck)` container queries (Chrome 133 only; checked 11 October 2026): the nav's stuck and scrolled states in CSS instead of the engine's scroll pass ([comparison/CODE.md](../comparison/CODE.md#open) T75, DESIGN.md D6). Gate: Firefox and Safari stable
  - `moveBefore()` (Chrome 133 and Firefox 144, not Safari): the editor moves a block without reloading a video or a frame inside it; `insertBefore` does the move today (T76). Gate: Safari stable
  - `text-fit` (Chrome 150 only): a headline that fills its box; «fit: shrink» and the poster hero of v0.8 DS-6 give the look meanwhile (T77, DESIGN.md D14). Gate: a second engine
  - The support figures above and the full table are in [comparison/CODE.md](../comparison/CODE.md#part-4-the-web-platform-october-2026)
