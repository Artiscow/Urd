# The site's library (SL)

A v0.8 milestone, listed in [BACKLOG.md](../../BACKLOG.md).

- [ ] **The site's library** ([ADR-0039](../../adr/0039-the-ui-kit.md) decision 6): a pick-and-choose library of every piece the engine draws for a site's visitors that is used in more than one place (the blocks in their designs, the sections, the navigation and footer designs and the rest), with a page of its own that shows them. It is kept apart from the UI kit, the admin's own library of reusable pieces, so it is always clear which library a piece comes from. What it holds and how it is built are planned before it starts, from its field check: a fresh reading of what other site builders offer for these pieces, in the comparison maps and the research behind them.
  Exists today: no library or page of the visitor's pieces; the designs of the blocks, the calendar, the footer and the «Back to top» button stand in catalogues (`block-designs.js`, `calendar-designs.js`, `footer-presets.js`, `totop.js`), each design drawn alone as a picture for the design picker by `scripts/design-pictures.mjs`, and `tests/calendar-designs.test.mjs` finds a calendar design without its picture; the section presets stand in `sections/presets.js`. The UI kit's own page (ADR-0039 decision 3) is not built yet either.
  Needs: its plan, what it holds and how it is built, made from its field check.
  Done when: a developer who opens the library's page, which stands outside `template/` and apart from the UI kit's page, sees every piece the engine draws for visitors in more than one place, each under its name and drawn by the engine's own code in the site's theme. A test fails when a piece is missing from the page.

## As the items stood until 7 December 2026

The text of this file before its items were written as steps of about one commit each, word for word, for the detail a step leaves out:

- v0.8: **The site's library** (new milestone 4 December 2026, decided with the UI kit of 0.7.43.5, [ADR-0039](../../adr/0039-the-ui-kit.md) decision 6): a pick-and-choose library of every piece the engine draws for a site's visitors that is used in more than one place (the blocks in their designs, the sections, the navigation and footer designs and the rest), with a page of its own, kept apart from the admin's UI kit so it is always clear which library a piece comes from. What it holds and how it is built are planned before it starts, from its field check.
  Done when: a page outside `template/`, apart from the UI kit's, shows every piece the engine draws for visitors in more than one place, by name and drawn by the engine's own code in the site's theme, and a test finds a piece missing from it.
