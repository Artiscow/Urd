# Editing backgrounds and elements as Canva does (BE)

A v0.8 milestone, listed in [BACKLOG.md](../../BACKLOG.md).

- [ ] To be weighed: **Editing backgrounds and elements as Canva does**: a weighing of which of Canva's tools for backgrounds, pictures and elements (grouping, aligning, cropping on the canvas, effects) Urd's background editor and element menu lack. The image editor of 0.7.29 counts as what Urd already has. The stages below are already decided (the audit of 22 October 2026 and the comparison of 11 October 2026); the weighing covers the rest.
  Done when: the tools found missing are written into this item as stages with their own criteria, or left out with the reason.
  - [ ] BE-2 Mask shapes on the image block: the owner cuts a picture in the image block to a shape, a circle, an arch, a blob or a polygon, or any other shape of the shape window, which is the one place a shape is chosen or drawn ([ADR-0035](../../adr/0035-shapes.md) decision 1; round 9, decided 23 December 2026). The cut is made through the CSS property `clip-path`, or as a mask where the shape has parts or holes.
    Exists today: the image block's frame takes an aspect ratio and rounded corners (`blocks/image.js`, `IMAGE_ASPECTS` in `push-model.js`); the image gallery background layer already cuts its pictures to shapes such as a circle, an arch, a blob and a hexagon (`GALLERY_SHAPES` in `gallery-layout.js`, `backgrounds/slideshow.js`).
    Needs: the shape window for every shape (0.7.43.3 The pickers).
    Done when: an image masked as an arch keeps the arch shape when the page is seen at desktop width and at phone width.
  - [ ] BE-3 More section divider shapes: a section divider is the shaped edge, such as a wave, drawn at the top or the bottom of a section. This stage brings more shapes for it, a divider laid over the section's content, a line style for the divider's edge, and a divider's width ([comparison/DESIGN.md](../../comparison/DESIGN.md#recommendations) D61).
    Done when: the steps below are delivered.
    - [ ] More shapes, a divider over the content and a line along its edge (D61): new shapes for a section's divider beside the five there are; a choice to draw the divider over the section's content; and a line along the divider's edge, in a line style the owner picks.
      Exists today: five divider shapes (wave, tilt, curve, triangle and zigzag) at a section's top and bottom, with a height, a colour, a flip and an invert, drawn over the background and under the content (`divider-model.js`, `dividerEdge` in `schema/page.schema.json`, `section/SectionMenu.svelte`) (0.7.13.10).
      Needs: nothing first.
      Done when: a section divider can lie over the content with a line along its edge, on the published page. The owner can pick each of the new shapes, and each line style, for a section's divider, and the published page shows the divider as picked.
    - [ ] A divider's width (the map round of 28 November 2026): the owner sets a divider narrower than the section it stands on.
      Exists today: a divider is drawn stretched to the section's whole width (`dividerSvg` in `divider-model.js`).
      Needs: nothing first.
      Done when: a divider set narrower than the section stands at that width.
  - [ ] BE-4 A gradient fill beyond backgrounds: the button block, the text box, the shape block's fill and a heading's text can each take a gradient. Each gradient is set the way a background layer's is: through the same stop model, the colours placed at points along the gradient, and the same bar those points are moved on. The field, the other site builders, puts a gradient on far more than backgrounds (the settings read from source and the vendor records, 30 October 2026).
    Exists today: a gradient as a background layer alone, its stops set on a bar in the background editor (`backgrounds/gradient.js`, version 2; `section/BackgroundEditor.svelte`, `lib/gradient-stops.js`) (0.7.10.15); the button and the shape's fill take a single colour, and the text box is a card in the theme's surface colour (`blocks/button.js`, `blocks/shape.js`, `blocks/text.js`, `box-style.js`).
    Needs: nothing first.
    Done when: the owner sets a gradient on a button, a text box, a shape and a heading with the same bar as a background layer's, and the published page shows each gradient.
  - [ ] BE-5 A mesh gradient: a new background layer, beside «Glow» and «Grain», that stacks several round gradients and blends their colours in the `oklch` colour space (D29).
    Exists today: the background layers «Colour», «Gradient», «Glow», «Grain», «Pattern», «Image», «Image gallery» and «Video», with no mesh gradient (`backgrounds/`).
    Needs: nothing first.
    Done when: the owner gives a section a mesh gradient as a background layer. In a browser that cannot blend a gradient's colours in the `oklch` colour space, the section's end state is a plain gradient.
  - [ ] BE-6 A text stroke on the text block: an outline drawn along the letters of a text.
    Exists today: no stroke on the text block (`blocks/text.js`); the ribbon's outlined words are the engine's one text stroke (`blocks/ribbon.css`).
    Needs: nothing first.
    Done when: a heading with a stroke shows it on the published page.
  - [ ] BE-7 A look over the whole site: black and white, and film grain over every page, set once in the Theme panel.
    Exists today: a grain layer per section (`backgrounds/grain.js`), and the black-and-white looks per picture, «Black and white» and «Noir» among them (`PICTURE_LOOKS` in `picture.js`) (0.7.29.1-3); nothing in the Theme panel sets a look over the whole site (`panels/ThemePanel.svelte`).
    Needs: nothing first.
    Drawing: page «Design», P1.3 and L6b, for its place alone: the outline «Black and white, film grain» in «More settings», between «Background and icon» and «Start over». Its settings are to be drawn.
    Done when: the owner sets black and white and film grain once in the Theme panel, and both show on every page of the published site. For a visitor whose device asks for reduced motion, the grain stands still. With the look switched off, the pages read as before.
  - [ ] BE-8 What a shape holds and how it blends: words or an image inside a shape, and a blend mode on a shape (Canva, Duda, Squarespace; round 9, decided 23 December 2026).
    Done when: the steps below are delivered.
    - [ ] Words or an image in a shape: a shape holds a text, written on the page inside its outline, or an image cut to its outline, chosen in the image picker. Any shape of the shape window can hold them, one from the library and one drawn by hand among them ([ADR-0035](../../adr/0035-shapes.md)). The words keep inside the shape's box and grow it when they need more room.
      Exists today: a shape with a fill and an edge alone (`blocks/shape.js`, `shape-model.js`); a text laid over a shape as a block of its own.
      Needs: the mask shapes (BE-2), whose way of cutting an image the shape shares.
      Done when: a word typed in a star stands inside it at desktop and phone width and moves with it. An image chosen for a shape from the library shows cut to the shape's outline, with an alt text of its own.
    - [ ] A blend mode on a shape: a shape meets the section's background and the blocks under it with a blend mode and a strength, in the image block's words and with its row.
      Exists today: «Blend» and its strength on the image block (`pictureBlend`, `blendStrength` and `PICTURE_BLENDS` in `picture.js`, `blocks/image.js`); none on a shape.
      Needs: nothing first.
      Done when: a shape set to «Multiply» darkens the image under it on the published page, and a shape with no blend mode looks as before.

## As the items stood until 7 December 2026

The text of this file before its items were written as steps of about one commit each, word for word, for the detail a step leaves out:

- v0.8, to be weighed: **Editing backgrounds and elements as Canva does**: which of Canva's tools for backgrounds, pictures and elements (grouping, aligning, cropping on the canvas, effects) the background editor and the element menu lack, with the image editor of 0.7.29 as what stands.
  Done when: the tools found missing are written into this item as stages with their own criteria, or left out with the reason.
  Decided stages, added 24 November 2026 from the audit of 22 October 2026 and the comparison of 11 October 2026; the weighing above covers the rest:
  - BE-2 Mask shapes on the image block (circle, arch, blob, polygon) through `clip-path`.
    Done when: an image masked as an arch keeps the mask at desktop and phone width.
  - BE-3 More section divider shapes, a divider laid over the content, and a line style for its edge ([comparison/DESIGN.md](../../comparison/DESIGN.md#recommendations) D61). From the map round of 28 November 2026: a divider's width. In place: five divider shapes (0.7.13.10).
    Done when: a section divider can lie over the content with a line along its edge, on the published page. A divider set narrower than the section stands at that width.
  - BE-4 A gradient fill on the button block, the text box, the shape block's fill and a heading's text, each through the same stop model and bar as a background layer (`backgrounds/gradient.js`, version 2, and the bar of 0.7.10.15). The field puts a gradient on far more than backgrounds (the settings read from source and the vendor records, 30 October 2026): Gutenberg as a background on about a hundred block types and as a text gradient, Kadence and Spectra on buttons, headings and overlays, GenerateBlocks on buttons.
    Done when: a button, a text box, a shape and a heading take a gradient set with the same bar as a background layer, on the published page.
  - BE-5 A mesh gradient beside glow and grain (D29).
    Done when: a section takes a mesh gradient as a background layer, and its end state where the interpolation is unsupported is a plain gradient.
  - BE-6 A text stroke on the text block.
    Done when: a heading with a stroke shows it on the published page.
  - BE-7 A look over the whole site: black and white, and film grain over every page. In place: a grain layer per section, and the black-and-white looks per picture (0.7.29.1-3).
    Done when: black and white and film grain set once in the Theme panel show on every page of the published site, the grain standing still under reduced motion, and the pages read as before with the look switched off.
