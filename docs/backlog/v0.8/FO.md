# Fonts (FO)

A v0.8 milestone, listed in [BACKLOG.md](../../BACKLOG.md).

- [ ] **Fonts** ([comparison/DESIGN.md](../../comparison/DESIGN.md#recommendations) D10, D11, [comparison/ELEMENTS.md](../../comparison/ELEMENTS.md#open) E10, [comparison/CODE.md](../../comparison/CODE.md#open) T48): a larger choice of fonts, the site's own font files, curated pairs as one choice, and the weights between light and black. A font served from another host than the site is named on the privacy page in the same commit that brings it (ADR-0029). A font the site serves itself, as a woff2 file, needs no line on the privacy page. The site's security policy has no `font-src` of its own, so its `default-src 'self'` already lets a page load fonts from the site itself and from no other host (`template/_headers`).
  Done when: the four stages are delivered or explicitly moved. On a published page with a chosen font, the browser fetches the font from the site itself.
  - [ ] FO-1 A larger choice of fonts: more fonts in the lists; variable fonts, where one font file holds every weight along its weight axis; and OpenType features, the optional forms a font carries, such as ligatures and old-style figures (the audit of 22 October 2026). With more fonts in it, the font picker gets a search, «Search fonts» (drawn 24 December 2026).
    Exists today: the font lists offer the seven system stacks of `FONT_STACKS`, each name drawn in its own typeface (`fonts.js`, 0.7.10.19), in the Theme panel's «Headings» and «Body text» (`panels/ThemePanel.svelte`), the text toolbar (`lib/TextToolbar.svelte`) and «Font for the whole text» (`menu/WholeText.svelte`); no font file, no `@font-face` and no OpenType setting in the engine.
    Needs: nothing first.
    Drawing: «Urd admin, the agreed design», page «The pickers», K6 («Search fonts», dashed until this step).
    Done when: the owner types part of a font's name in «Search fonts» and the list holds the fonts with it in their names. The owner who picks a variable font in the list can choose its weights along the axis. Ligatures and old-style figures switched on for a text show on the published page.
  - [ ] FO-2 Own fonts in a folder of the site's repo: font files the owner puts in a folder of the site's repo, through git or uploaded in admin, show in the same list as all the other fonts (the audit of 22 October 2026).
    Done when: the steps below are delivered.
    - [ ] The publishing guard takes the font types: the publishing guard is the check on every file publishing writes, which lets only content of the allowed types through. With this step, publishing writes a font file (woff2) into the font folder and refuses a file that is not a font.
      Exists today: the guard's allowlist takes pictures, sound, video and PDF in media/ and JSON, CSS and XML in content/, checks the content of a PDF, an SVG and a feed, and takes no font type (`template/functions/_lib/guard.js`, `template/functions/_lib/publish-files.js`).
      Needs: nothing first.
      Done when: the publishing guard accepts the font types and refuses a file that is not a font.
    - [ ] Own fonts in the font list: a woff2 file in the site's font folder, put there through git or uploaded in admin, stands in the font lists beside the others and is served on the published page.
      Exists today: no font folder, and the font lists hold `FONT_STACKS` only (`fonts.js`); a file chosen in admin is held in the draft until publishing writes it, as a PDF is (`lib/file-links.js`).
      Needs: the publishing guard taking the font types, for a file uploaded in admin.
      Drawing: page «The pickers», K6, and page «Design», L1 and W3.3: the outline «Own fonts» at the foot of the font list, under «Search fonts». What it opens is to be drawn.
      Done when: a woff2 file put in the font folder through git, or uploaded in admin, shows in the font list beside the others and is used on the published page.
  - [ ] FO-3 Curated font packs as one choice: a heading and a text font chosen together (E10, D10).
    Exists today: the Theme panel sets «Headings» and «Body text» one at a time (`tokens.font.heading` and `tokens.font.body`, `panels/ThemePanel.svelte`), and its «Theme suggestions» set colours only.
    Needs: nothing first.
    Drawing: page «Design», P1.3, for its place alone: last in «Fonts», in the outline «Text styles, type scale and font packs». The packs are to be drawn.
    Done when: a font pack chosen in the Theme panel sets both font roles, «Headings» and «Body text», in one undo step. The published page shows both fonts.
  - [ ] FO-4 A font weight choice: a weight from light to black beside bold, for a block and for a selection in a text.
    Exists today: «Bold» in the text toolbar (`lib/TextToolbar.svelte`), and «Weight» on the calendar's text fields as «Bold» or «Normal» (`menu/families/Calendar.svelte`); no weight between.
    Needs: nothing first.
    Done when: a light weight set on a block and a black weight set on a selection show so on the published page.

## As the items stood until 7 December 2026

The text of this file before its items were written as steps of about one commit each, word for word, for the detail a step leaves out:

- v0.8: **Fonts** (new milestone 24 November 2026; [comparison/DESIGN.md](../../comparison/DESIGN.md#recommendations) D10, D11, [comparison/ELEMENTS.md](../../comparison/ELEMENTS.md#open) E10, [comparison/CODE.md](../../comparison/CODE.md#open) T48): a larger choice of fonts, the site's own font files, curated pairs as one choice, and the weights between light and black. A font served from another host than the site is named on the privacy page in the same commit (ADR-0029); self-hosted woff2 with `font-src 'self'` keeps it off. In place: the font lists draw each name in its own typeface (0.7.10.19); `FONT_STACKS` holds seven system stacks.
  Done when: the four stages are delivered or explicitly moved, and a published page with a chosen font fetches it from the site itself.
  - FO-1 A larger choice of fonts. From the audit of 22 October 2026: variable fonts with their weight axis; OpenType features such as ligatures and old-style figures.
    Done when: a variable font in the list offers its weights along the axis, and ligatures and old-style figures switched on for a text show on the published page.
  - FO-2 Own fonts in a folder of the site's repo that show in the same list as all the other fonts. From the audit of 22 October 2026: a font file (woff2) uploaded in admin into that folder, with the publishing guard taking the font types.
    Done when: a woff2 file put in the font folder through git, or uploaded in admin, shows in the font list beside the others and is used on the published page; and the publishing guard accepts the font types and refuses a file that is not a font.
  - FO-3 Curated font packs as one choice: a heading and a text font chosen together (E10, D10).
    Done when: a font pack chosen in the Theme panel sets both font roles in one undo step, and the published page shows both.
  - FO-4 A font weight choice (light to black) beside bold, for a block and for a selection in a text. In place: bold in the text toolbar; the calendar's text fields offer bold or normal.
    Done when: a light weight set on a block and a black weight set on a selection show so on the published page.
