# Amendments to ADR-0035: Shapes

The earlier wording of [ADR-0035](../0035-shapes.md), newest first. Each section names an amendment and holds the decisions that changed.

## Until 2026-12-26

Decision 4 amended 26 December 2026 (the library's groups in a field «Show»; decided 25 and 26 December 2026 in the check of the whole canvas).

4. **The shipped shapes stand in a library.** A shape Urd ships is a set of the values where the sliders make it, so picking it fills the sliders, and points where they cannot; every shipped shape can be changed. The library opens beside the settings column with its search, «Recent» and eight groups (Basic, Polygons and stars, Arrows, Callouts, Symbols, Banners and frames, Flowchart, Maths) as chips, each shape drawn live, with no picture files.

## Until 2026-12-24

Decision 5 amended 24 December 2026 (the edge's thickness and line in the window, and what a shape block's Design holds beside it; decided 23 and 24 December 2026 in round 9 of the admin's redesign).

5. **Shaping by values and drawing by hand are apart, in two tabs.** The shape window has two tabs, «Shapes» and «Custom». «Shapes» holds the values' sliders; «Custom» takes the shape over as points, where they are dragged, each corner is set and a part is added. The handover goes one way: a drawn shape keeps the values it came from beside its points, and taking the drawing away returns to them. Beside the shape the window holds the colours of what it shapes: the fill, the edge, the mark and each part.

## Until 2026-12-03

Decisions 2 to 5 amended 3 December 2026 (shapes in parts with holes and colours, shipped shapes as points, the library and the window's two tabs).

## ADR-0035: Shapes

Status: Accepted. Chosen in the design pass of BACKLOG 0.7.13.14 on 19 November 2026, from three sketches of a shape gallery and four ways to shape by hand. The first user is the «Back to top» button.

2. **A shape is one outline in a 100 by 100 box, drawn by Urd.** It is an SVG path wherever it is shown, and the same path is the mask of what is cut to it. No shape depends on a CSS feature that a browser may lack.

3. **A shape is stored one of two ways: its values, or its points.** The values are a round outline or a polygon, with its corners, bulge, turn and stretch, an edge of waves, a point drawn out of one side and a wobble; each is stored only where it differs from the circle. The points are a shape drawn by hand, each point with a corner of its own. A shape with points is drawn from them.

4. **The shipped shapes are sets of values.** A shape Urd ships is a name for a set of the values, so picking one fills the sliders and every shipped shape can be changed. They are picked in the shape window beside the sliders, drawn live from their values, with no picture files.

5. **Shaping by values and drawing by hand are apart.** The shape window has two views. The first holds the shipped shapes and the values' sliders on one screen. «Shape manually» hands the shape over to the second as points, where they are dragged and each corner is set. The handover goes one way: a drawn shape keeps the values it came from beside its points, and taking the drawing away returns to them.
