# Settings: what each element offers, read from source

This file answers what an element can be set to: the settings each kind of element offers in eleven open-source builders and block libraries, read in their source code, and where Urd stands on each. Which elements exist across the field is in [ELEMENTS.md](ELEMENTS.md) part 2, whose row numbers the sections below cite; whether Urd has a feature at all is in [FEATURES.md](FEATURES.md), and how the editors are built is in [CODE.md](CODE.md). What a link and an anchor can be in the same projects, and the rules drawn from it, is the survey of 21 October 2026 in [SURVEYS.md](SURVEYS.md#what-a-link-can-point-to-and-what-every-element-carries-21-october-2026). The source marks are explained in [README.md](README.md).

**What was read.** On 21 October 2026 the settings registries of eleven projects were read from shallow clones of their default branches (GenerateBlocks from its wordpress.org build), and nothing was run: the `block.json` attributes and supports of Gutenberg, Kadence Blocks, Spectra, Stackable and GenerateBlocks, the `register_controls()` calls of Elementor's widgets, Webstudio's component metas, GrapesJS's traits and style-manager sectors, Puck's field types, Builder.io's inputs and Plasmic's code-component metas. Each setting was extracted as one record with its element, label, type, options, default, group and source path. Silex and Onlook were read too, but have no settings registry: Silex adds a few traits to GrapesJS, and Onlook edits React and Tailwind code directly. From 28 November 2026 the file also takes the options two builders' help centres document, SQ and SH, from their records of 19 October 2026 (primary), and the settings seen in the editors walked through that day (walked through): WP 7.1.5, EL 4.4.2 (the classic widgets), KB 3.9.2, SP 2.20.7, ST 3.20.3, GB 2.5.1, the GrapesJS demo 0.22.2 and the Puck demo. From 29 November 2026 it also takes options read that day on SQ's and SH's own help pages (primary), and settings common in commerce themes that no builder's own page documents, written as patterns of the field: their rows are offered by «-», as are the gaps in Urd's own inventory under Calendar. On 30 November 2026 a search round on the settings builders offer for phones and tablets added the phone settings of SH's open themes Horizon and Dawn, read from their code on 19 October 2026 (code), those of Klubbnettside's help pages (primary), and more from the SQ records of 19 October 2026 (primary). On 21 December 2026 the field checks of round 6 of the admin's redesign (the menu, the footer and the phone settings) added to Navigation or menu, Header and footer, Social or share and Newsletter sign-up what the research archive held and these rows lacked: more of SH's Horizon and Dawn, read from their code on 19 October 2026 (code), the settings records of KB, WP, EL and WS of 21 October 2026 (code), the SQ records of 19 October 2026 (primary), and Pitchero's and Klubbnettside's help pages read on 28 November 2026 (primary); their Where cells follow the decisions of 16 and 20 December 2026.

**Limits.**
- **Labels:** where the editor panels were not parsed (Kadence, Spectra, Stackable and GenerateBlocks keep them in edit files and built bundles), a label is the attribute name made readable, and the device variants of a setting count as one.
- **Plasmic:** its built-in elements (frame, text, image, link) and its style panel are an internal model, not a registry, so only its first-party code components were read; its column says «n/r» where the built-ins would answer.
- **GenerateBlocks:** the version 2 blocks keep every style in one `styles` attribute whose controls live in the built bundle, so their style settings count as one each.
- **Stackable:** a few attribute composers were not resolved (separators, links), so its link settings are under-counted.
- **Counts:** the numbers come from the extracted records and are indicative; a setting missing from the records does not prove that a project lacks it. Rename, lock and reuse, which Elementor, Webstudio and GrapesJS keep in the editor rather than in the registry, were checked in their code.
- **Values:** each section ends with a «Values» paragraph: the options the projects offer for its main settings, the defaults they ship from the lowest to the highest, and which projects vary a setting per device, read from the records. No extractor captured a minimum, a maximum or a step, so no paragraph gives the range a value can take, and a project that keeps its options in code the records did not reach is named as such.

**Urd's side** was counted from the engine (`template/assets/engine/0.7.7/`) and the editor at commit 979e866 on 21 and 22 October 2026, with the deliveries since then read at commit cac90f9: 0.7.27 (a name on any section or block beside a stable id on every block; one link editor with a page and a spot on it, a web address with nofollow and sponsored, email, phone and a file; a new tab and a download; the link field for plugins) and 0.7.0.61 (the section's Properties in groups). On 28 November 2026 the Urd cells were checked again against engine 0.7.12 (`template/assets/engine/0.7.12/`), the editor and CHANGELOG. On 21 December 2026 the Has rows of the menu, the footer and the phone settings were checked again option by option against the editor's panels (`editor/src/panels/nav/`, `FooterPanel.svelte`, `PhonePanel.svelte`) and the same engine.

**The Urd and Where cells** use the words of ELEMENTS.md: Has, Partial, Missing and n/a for Urd's status, and for the place a backlog item («0.7.47», «v0.8 ER-E», «After v1.0: …»), «Watch: <gate>», «Not taken: <reason>», or «-» when Urd has the setting or it does not apply. Every setting Urd lacks has a place or a reason. This file has no ID series of its own: its gaps point to backlog places and to the rows of ELEMENTS.md and FEATURES.md.

## The projects read

The short names follow the builder codes of ELEMENTS.md (WP, EL, WS, KB, SP, ST, GB); GJ, PK, BI and PL are added here. WS is Webstudio and SP and ST are Spectra and Stackable, as in ELEMENTS.md; [FEATURES.md](FEATURES.md)'s editor catalogue writes Webstudio as WT and keeps WS for Wix Studio. Popularity was read on 21 October 2026: GitHub stars, and active installs on wordpress.org for the WordPress plugins.

| Project | Short | What was read | Elements | Settings | Popularity | Commit read |
|---|---|---|---|---|---|---|
| [Gutenberg](https://github.com/WordPress/gutenberg) (code) | WP | The block library of 24.3.0-rc.1: each block's `block.json` attributes and supports, and the layout-child settings every block in a flex or grid parent takes | 116 | 3,601 | 11,776 stars; the plugin 400,000+ installs | [168e4f4](https://github.com/WordPress/gutenberg/tree/168e4f4), 21 Oct 2026 |
| [Elementor](https://github.com/elementor/elementor) (code) | EL | The free core 4.4.0: every widget's `register_controls()`, the Advanced tab every element shares, the group controls, and the v4 atomic elements with their style schema | 53 | 1,345 | 7,095 stars; 10 million+ installs | [b4ca769](https://github.com/elementor/elementor/tree/b4ca769), 21 Oct 2026 |
| [Webstudio](https://github.com/webstudio-is/webstudio) (code) | WS | The component metas (`*.ws.ts`) of the React, Radix and animation packages, the HTML and ARIA attributes every instance takes, and the style panel's sections | 105 | 638 | 9,100 stars | [dabaeed](https://github.com/webstudio-is/webstudio/tree/dabaeed), 21 Oct 2026 |
| [GrapesJS](https://github.com/GrapesJS/grapesjs) (code) | GJ | Core 0.23.8: the component types' default traits, the selector and device managers, and the style manager's sectors | 26 | 156 | 26,326 stars | [f47fbde](https://github.com/GrapesJS/grapesjs/tree/f47fbde), 21 Oct 2026 |
| [Puck](https://github.com/puckeditor/puck) (code) | PK | Core 0.23.0: the field types, the component config and the rich-text extensions, and the demo app's components | 11 | 133 | 13,504 stars | [1839d14](https://github.com/puckeditor/puck/tree/1839d14), 21 Oct 2026 |
| [Builder.io](https://github.com/BuilderIO/builder) (code) | BI | The SDKs: the Gen 2 `component-info.ts` inputs, the Gen 1 React inputs, and the fields every block carries; the visual editor is closed source | 26 | 141 | 8,870 stars | [c4497e9](https://github.com/BuilderIO/builder/tree/c4497e9), 20 Oct 2026 |
| [Plasmic](https://github.com/plasmicapp/plasmic) (code) | PL | The first-party code components in `plasmicpkgs` (`CodeComponentMeta`); the wrappers of third-party libraries left out | 21 | 103 | 7,124 stars | [3254a11](https://github.com/plasmicapp/plasmic/tree/3254a11), 21 Oct 2026 |
| [Kadence Blocks](https://github.com/stellarwp/kadence-blocks) (code) | KB | 3.8.0.1: each block's `block.json` attributes and supports | 62 | 2,603 | 325 stars; 600,000+ installs | [a30a69b](https://github.com/stellarwp/kadence-blocks/tree/a30a69b), 19 Oct 2026 |
| [Spectra](https://github.com/brainstormforce/wp-spectra) (code) | SP | 2.20.5: each block's `block.js` and `attributes.js`, and the extension every block gets | 67 | 5,279 | 28 stars; 1 million+ installs | [ea0852c](https://github.com/brainstormforce/wp-spectra/tree/ea0852c), 9 Oct 2026 |
| [Stackable](https://github.com/gambitph/Stackable) (code) | ST | 3.20.3: each block's `block.json`, its supports in `index.js` and its `schema.js`, expanded through the shared block components | 46 | 4,500 | 350 stars; 100,000+ installs | [d207f37](https://github.com/gambitph/Stackable/tree/d207f37), 21 Oct 2026 |
| [GenerateBlocks](https://wordpress.org/plugins/generateblocks/) (code) | GB | 2.5.0 from the wordpress.org build, since the git clone failed: `dist/blocks/*/block.json` and the PHP defaults of the version 1 blocks | 14 | 228 | 200,000+ installs | The 2.5.0 release |

Read without a registry: [Silex](https://github.com/silexlabs/Silex) (code), 3,013 stars, at [1fe592f](https://github.com/silexlabs/Silex/tree/1fe592f) (18 October 2026), and [Onlook](https://github.com/onlook-dev/onlook) (code), 26,971 stars, at [423e2e9](https://github.com/onlook-dev/onlook/tree/423e2e9) (21 July 2026).

Elements are each project's own elements. The settings include the entries every element shares (Elementor's Advanced tab and v4 style schema, Webstudio's attributes and style panel, GrapesJS's style manager, Puck's field types, Builder.io's block fields, Spectra's extension and Gutenberg's layout-child settings: 24 shared entries with 649 settings). In all, 547 elements and 18,727 settings.

## What every element can carry

The settings an element takes whatever it is, one row per capability.

| Mark | Means |
|---|---|
| All | Every element takes it through one shared mechanism: a support every block declares, a shared tab or extension, or a style panel over any CSS property («style» in brackets) |
| Some (n/N) | n of the project's N elements declare it, or the brackets name which |
| None | No element in the records takes it |
| n/r | Not read: Plasmic's built-in elements and style panel are not a registry |
| n/a | Does not apply |

| Capability | WP | EL | WS | GJ | PK | BI | PL | KB | SP | ST | GB | Urd |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| An anchor or HTML id | Some (98/116) | All | All | Some (21/26) | None | All (attribute) | All (attribute) | Some (40/62) | Some (51/67) | All | Some (v1 blocks) | All (0.7.27) |
| A CSS class | Some (109/116) | All | All | All | None | All | n/r | Some (59/62) | Some (60/67) | All | Some (9/14) | None |
| Visibility per device | Some (103/116) | All | All (style) | All (style) | None | All (style) | n/r | All | All | All | Some (9/14) | All blocks, hidden on phones or shown only there |
| Spacing (margin, padding) | Some (95/116) | All | All | All | Some (demo) | All (style) | n/r | Some (33/62) | Some (42/67) | All | Some (v2 styles) | Some: a section's space as named steps or a number and as the pill on its seam, the nav bar's four padding steps |
| Border and radius | Some (88/116) | All | All | All | None | All (style) | n/r | Some (24/62) | Some (36/67) | All | Some (v2 styles) | Some |
| Shadow | Some (64/116) | All | All | All | None | All (style) | n/r | Some (13/62) | Some (15/67) | All | Some (v2 styles) | Some |
| Typography | Some (86/116) | Some (every v4 element) | All | All | None | All (style) | n/r | Some (18/62) | Some (35/67) | Some | Some (v2 styles) | Some (text) |
| Background | Some (89/116) | All | All | All | None | All (style) | n/r | Some (25/62) | Some (39/67) | All | Some (v2 styles) | Some (sections) |
| Position or sticky | Some (group) | All (sticky in Pro) | All | All | None | All (style) | n/r | Some (column) | All | All | Some (v2 styles) | All blocks (desktop) |
| A link on the whole element | Some | Some | Some | Some | Some | All | Some | Some (12/62) | Some | Some | Some | Some |
| Motion or entrance animation | None | All | Some (wrappers) | None | None | All | n/r | None | All | All | None | All |
| Z-order | None | All | All | None | None | All (style) | n/r | Some (3/62) | All | All | Some (v2 styles) | All blocks |
| Custom CSS | Some (109/116) | None (Pro) | All (any property) | None | None | None | n/r | All | Some (60/67) | All | Some (9/14) | None |
| Lock | Some (109/116) | None | None | All | All (permissions) | All | n/r | Some (59/62) | Some (59/67) | All | Some (9/14) | None |
| Rename in the layer list | Some (109/116) | All | All | All | None | All | n/r | Some (61/62) | Some (60/67) | All | Some (9/14) | None |
| Reuse as a pattern | Some (90/116) | Some (sections, containers) | All (Slot) | All (symbols) | None | All (Symbol) | n/r | Some (37/62) | Some (59/67) | Some (42/46) | Some (9/14) | All (as copies) |
| Custom HTML attributes | None | Some (every v4 element; Pro elsewhere) | All | None | None | All | n/r | None | None | All | Some (8/14) | None |
| Display conditions (signed in, role, date) | None | None (Pro) | All (Show, bound to data) | None | None | All (bindings) | Some (1/21) | Some (2/62) | All | All | None | None |
| A transform (rotate, scale, skew, flip) | None | All | All | All | None | All (style) | n/r | None | None | All | Some (v2 styles) | All blocks: rotation and «Size» |
| Filters and blend modes | Some (9/116, duotone) | Some (8/53; every v4 element) | All | None | None | All (style) | n/r | Some (4/62) | Some (1/67) | All (blend) | Some (v2 styles) | Some (pictures) |
| Opacity of the whole element | Some (1/116) | Some (every v4 element) | All (any property) | All | None | All (style) | n/r | None | None | All | Some (v2 styles) | None |
| Hover and state styles, with a transition | Some (7.1 button) | All | All | All | None | All (hover animations) | n/r | Some (20/62) | Some (36/67) | All | Some (v2 styles) | All blocks («Lift on pointer») |
| Overflow | None | Some (2/53; every v4 element) | All | All | None | All (style) | n/r | Some (2/62) | Some (1/67) | All | Some (v2 styles) | n/a |
| A mask | None | All | All (any property) | None | None | All (style) | n/r | Some (2/62) | Some (1/67) | None | None | None |
| A saved style or preset reused on other blocks | Some (8/116, and a theme's styles) | Some (v4 classes) | All (tokens) | All (classes) | None | None | n/r | All (presets) | All (Global Block Styles) | All (Block Style) | None (Pro) | None |
| Values per device | Some (7.1 styles) | All (some controls) | All (style) | All (style) | None | All (style) | n/r | Some (37/62) | Some (50/67) | All (some controls) | Some (v2 styles) | All blocks: placement, height, «Size», order, hiding, words |
| An HTML tag of the owner's choice | Some (10/116) | Some (11/53) | Some (6/105) | None | None | All | Some (2/21) | Some (3/62) | Some (7/67) | All | Some (8/14) | Some (the text block's levels) |

**Values.** The records hold few option lists for the shared settings and no ranges. Visibility is all, mobile, tablet or desktop in WP, a switch per breakpoint in EL («Hide On», on sections, containers and columns as on widgets), and desktop, tablet and mobile in ST; KB hides its row layout, column, countdown and spacer on the desktop, a tablet or a phone (`vsdesk`, `vstablet`, `vsmobile`, each off), and SQ hides a block or a section on the desktop or on mobile from its right-click menu ([right-click in Fluid Engine](https://support.squarespace.com/hc/en-us/articles/214491097-Squarespace-keyboard-shortcuts-and-tips), primary, 19 Oct 2026), where a tablet usually gets the phone's layout ([responsive design](https://support.squarespace.com/hc/en-us/articles/115003287447-Responsive-design), primary, 19 Oct 2026). Position is default, absolute or fixed in EL's Advanced tab and static, relative, absolute, fixed or sticky in its v4 style, static by default in GJ; SP sticks to the top with an offset of 0. An entrance is slow, normal or fast with a delay in ms in EL, 400 ms with no delay and ease in SP, and a page load, a scroll into view or a hover in BI; SQ's Animation tab holds one «Trigger +» row until a trigger is added ([refresh](https://www.squarespace.com/refresh), primary, picture, read 28 November 2026). A lock is move, remove or edit in WP. Display conditions are sign-in, role, browser, system and weekday in SP, and sign-in and role on KB's row. Overflow is visible, hidden or auto in EL v4, with scroll in GJ, visible by default; GJ's opacity starts at 1, its transition at 2 s on the width with ease (linear, ease, ease-in, ease-out or ease-in-out), and its states are hover, active and every second element. EL's mask is fit (the default), fill or custom, in nine positions or a custom one (the centre by default), with six repeats from none, its shapes listed in code; its v4 blend modes are sixteen. Saved looks: WP's block styles are fill or outline on the button, default, wide or dots on the separator, default, logos only or pill on the social links, and default or rounded on the image; KB's button presets are Default, Outline, Theme Base and Theme Outline (walked through). Per device: EL, KB, SP and ST on the controls that carry a device mark, never the colour (walked through); GB through a scope of all screens, tablet and mobile, or mobile, written as a media query (walked through); WS (Base, 991, 767 and 479), GJ (desktop, tablet, mobile landscape and mobile portrait) and BI (large, medium, small and extra small) any style per breakpoint; WP 7.1 typography, background, dimensions and border; PK none; SH's Horizon a width of the phone's own on its blocks («Mobile width»: fit, fill or a custom share up to 100 %), and on its logo and spacer a size of the phone's own behind «Custom mobile size» (off) ([Horizon](https://github.com/Shopify/horizon/tree/dfad90d), code, read 19 Oct 2026). Kadence, Spectra, Stackable and GenerateBlocks keep their option lists in edit code the records did not reach. The lock: WP's `templateLock` on a block that holds others takes all, insert or contentOnly, or none (the default); BI locks a group or a layer (`groupLocked`, `layerLocked`); PK sets per component whether it can be dragged, duplicated, deleted, edited or have others inserted into it, and works these out from the content with `resolvePermissions` ([Puck](https://github.com/puckeditor/puck), code, read 21 Oct 2026).

The WordPress libraries and Elementor give an element its cross-cutting settings through one shared mechanism (block supports, the Advanced tab, Spectra's extension, Stackable's block components), so a new block gets them all at once, while Webstudio, GrapesJS and Builder.io reach the same breadth through one style panel over any CSS property per breakpoint. Puck and Plasmic leave styling to the developer's components, which is why their columns are thin. The rows from custom HTML attributes on were added from the same records on 28 November 2026; Kadence's presets, Spectra's Global Block Styles, WordPress 7.1's responsive styles and button state, and GenerateBlocks' hover selector and device scope were seen in the editors walked through that day (walked through). Urd carries an anchor, motion with «Lift on pointer», rotation and «Size», the layer order, pinning, and its own placement, height, size, order, hiding and words on the phone on every block, but no class, custom CSS, attributes, lock, layer name, opacity or saved style, and its border, shadow, background and filters reach only some blocks; a block needs no margin, since blocks are placed freely, and a section's space is the pill on its seam.

**Where Urd's gaps go:**
- **A CSS class:** Not taken: the class-based cascade is not adopted (FEATURES.md «Custom classes»).
- **Custom CSS:** v0.8 OL-4, a scoped style per look; site-wide custom CSS stays not taken.
- **Lock and rename:** 0.7.47, the layers panel, with a name per block and a lock field.
- **Visibility:** elements shown only on the phone (Delivered 0.7.3.8); a section hidden on phones or shown only there, as a block can be: v0.8 CV-6 (The phone settings the field has); hiding on a tablet Not taken: Urd has two layouts ([ADR-0019](../adr/0019-synced-mobile-model.md)); a hidden section, and a hidden block beside it, in v0.8 AR-5.
- **Pinning on the phone:** as a choice per block in the row grid, with the desktop's release (Delivered 0.7.3.10).
- **Border, shadow and background on more blocks:** v0.8 ER-I, the box styles of the design gallery, and v0.8 DS-3, the component tokens.
- **Typography:** a font weight in v0.8 FO-4, and letter case with the text styles in v0.8 DS-2.
- **A link on the whole element:** v0.8 ER-G, any block or group of blocks as a link.
- **Reuse:** templates are copies; synced reuse is After v1.0: synced global blocks.
- **Spacing:** a block's margin n/a: free placement ([ADR-0001](../adr/0001-hybrid-editor-model.md), [ADR-0024](../adr/0024-content-push-on-the-desktop-canvas.md)); the space above and below a section's blocks, as named steps with linked sides drawn on the canvas while they are set (0.7.43.2.10, ELEMENTS.md E51); no padding inside a box.
- **Custom HTML attributes:** Not taken: Urd writes only the attributes it knows, and the sanitiser drops the rest; a plugin block can set its own (FEATURES.md «Custom attributes»).
- **Display conditions:** a date window on a block (show from, show until) in v0.8 ER-H; by sign-in or role Not taken: server, as for member accounts (FEATURES.md «Member accounts (sign-up and login)»).
- **A transform:** rotation, and «Size» from 0.4 to 2 (0.7.21.5), on every block; skew, flip, perspective and 3D Not taken: low value (FEATURES.md «Transforms 2D and 3D»).
- **Filters and blend modes:** on pictures, four filters and twelve looks with a duotone (0.7.29.1-3) and sixteen blend modes (0.7.9.4); on other blocks through a scoped style, v0.8 OL-4.
- **Opacity:** 0.7.47, the layers panel, with an opacity per block.
- **Hover and state styles:** «Lift on pointer» on any block or section, the button's own fill under the pointer (0.7.0.84) and the menu's hover styles; focus, pressed and visited styles in v0.8 AC-11; scale beside lift, and a motion intensity, in v0.8 DS-5; a hover kept in a style's state slot in v0.8 OL-4.
- **Overflow:** n/a: a block grows with its content, so nothing overflows it ([ADR-0024](../adr/0024-content-push-on-the-desktop-canvas.md)).
- **A mask:** mask shapes on the image block in v0.8 BE-2, and a text mask in v0.8 ER-B; the «Image gallery» background already cuts its pictures to one of fifteen shapes, and the «Back to top» button takes a shape ([ADR-0035](../adr/0035-shapes.md)).
- **A saved style:** Copy style and Paste style carry a look from one block to another (0.7.20.8); a block's style as the site default in v0.8 DS-4, and named styles that another block can pick in v0.8 OL-4.
- **Values per device:** the phone's own placement, height, «Size», order, hiding and words on every block ([ADR-0019](../adr/0019-synced-mobile-model.md), [ADR-0033](../adr/0033-words-of-its-own-on-the-phone.md)), with the nav bar's and a section's own values on the phone; a section's background of its own on the phone, a picture with its own focal point, a colour or a gradient, and a logo picture of its own there: v0.8 CV-6 (The phone settings the field has); a section's height of its own on the phone, as rows or the window's height: v0.8 CV-3 (A section as tall as the window); the site's text size on the phone: v0.8 DS-1; other styles per screen Not taken ([ADR-0019](../adr/0019-synced-mobile-model.md)); every phone setting of a block or a section behind one «Phone» row at the foot of the selection's settings, each value the phone holds of its own tagged «Phone» with its reset, and formatting made in the phone view writing the words it is made on, shared words reaching both layouts and the phone's own the phone only: 0.7.43.2 Editing an element (ELEMENTS.md E52; [ADR-0033](../adr/0033-words-of-its-own-on-the-phone.md) decision 2, decided 3 December 2026).
- **An HTML tag:** a paragraph and H1 to H6 on the text block (0.7.9.5); a section's own landmark tag (header, article, aside or footer) in v0.8 AC-2 (Decorative images, a skip link, landmarks and language), the page itself being the `<main>`; span and div Not taken (the Text section); nested containers n/a (ELEMENTS.md #2).

## Per element

One section per element kind that Urd has a counterpart for, in the order of the extraction's index. Each lists the settings that at least two projects offer, the projects that offer them, and Urd's status with its backlog place. A setting only one project offers is left out unless the text names it.

### Heading

Urd: the heading levels of the text block (ELEMENTS.md #22).

| Setting | Offered by | Urd | Where |
|---|---|---|---|
| Heading level or tag, H1 to H6 | WP, EL, WS, PK, KB, SP, ST, GB, SQ, SH | Has: a paragraph and H1 to H6 in the text tools (0.7.9.5) | - |
| Alignment | WP, EL, PK, KB, SP, ST, GB | Has | - |
| Size presets | WP, EL, PK, SH | Partial: «Size» on the block, with a size of the phone's own (0.7.36.2), «Size for the whole text» and a px size per selection; no named steps | v0.8 DS-2 (text styles, a size from the type scale) |
| Link colour, and its colour on hover | WP, EL, KB, SP, GB | Missing | v0.8 DS-2 (link styles in text, hover) |
| A link on the whole heading, with new tab, nofollow and sponsored | EL, KB | Partial: links on words, through the link editor | v0.8 ER-G (any block as a link) |
| Text shadow | WP, EL, KB, SP, ST | Missing | v0.8 DS-2 (text shadow) |
| Gradient text | KB, SP, ST | Missing | v0.8 BE-4 (a gradient fill on a heading's text) |
| A highlighted part in its own colour | KB, SP, GB | Has: highlight in the accent or a custom colour | - |
| An icon beside the heading | KB, GB | Missing | Not taken: an icon block placed beside the heading does it |
| A line above or below | SP, ST | Partial: a line block placed above or below | Not taken: as a setting of the heading; a line block does it |
| A named style apart from the level (Display, Subtitle, Annotation) | WP | Missing | v0.8 DS-2 (text styles picked as a look apart from the heading level; the looks Title, Subtitle, Intro, Caption and Small print drawn in the text tools' level menu in 0.7.43.2 Editing an element) |
| A text stroke (outline) | EL, SQ | Missing | v0.8 BE-6 (a text stroke on the text block) |
| Text colour for the whole heading | WP, EL, GJ, KB, SP, ST, GB | Partial: a colour on selected words through the text tools; none beside «Font for the whole text» and «Size for the whole text» | 0.7.43.2 Editing an element (the level, the colour, the line height and the letter spacing for the whole text, beside its font and size, each saying «Mixed» where the lines differ; decided 23 December 2026) |
| Vertical text, a writing mode | WP, KB (per device) | Missing | Not taken: not wanted on a site for ordinary people; the text box's rotation turns a label sideways |
| A second line under the heading, with a look of its own | SP | Missing | Not taken: DS-2's looks Subtitle and Intro do it, on a line of their own |

**Values.** The level runs h1 to h6 everywhere, with h2 as the default in WP, EL, KB, SP and GB; EL adds div, span and p, SQ offers H1 to H4, and KB and SP keep an HTML tag or a wrapper apart from the level (KB «heading», SP a div). The named sizes are EL's default, small, medium, large, XL and XXL (default «default»), PK's XXXL to XS (default M) and WP's S, M, L, XL and XXL from the theme (walked through), and WP 7.1 gives a heading the styles Default, Display, Subtitle and Annotation (walked through). Alignment is start, centre, end or justify in EL and left, centre or right in PK (default left). The highlight starts at #f76a0c in KB and white on #007cba in SP; SP's line under the heading starts 12 % wide, 2 px thick and #0170b9, and ST draws a line above and one below. SP adds a description under the heading (below it by default), and EL alone blends the heading's text with one of 16 modes. Per device: the alignment and the size in EL, KB, SP, ST and GB; the colour only through GB's scope switch and WP 7.1's «Responsive styles», never in EL, KB, SP or ST (walked through).

### Text

Urd: the text block (ELEMENTS.md #23 and #24).

| Setting | Offered by | Urd | Where |
|---|---|---|---|
| Bold, italic, underline, strike and links in the text | WP, EL, WS, GJ, PK, SQ, SH | Has, with superscript, subscript, lists and a quote | - |
| The tag (p, span, div) | EL, WS, ST, GB | Partial: paragraph, H1 to H6 (0.7.9.5), lists and quote; no span or div | Not taken: span and div |
| Alignment | WP, EL, PK, SQ, SH | Has, justify included | - |
| Text and link colour | WP, EL, PK, SQ, SH | Partial: a text colour and a highlight per selection; no colour for the whole text and no link colour | 0.7.43.2 Editing an element (the level, the colour, the line height and the letter spacing for the whole text, beside its font and size, each saying «Mixed» where the lines differ; decided 23 December 2026); v0.8 DS-2 (link styles) |
| Drop cap | WP, EL | Missing | v0.8 DS-2 (a drop cap behind a gate) |
| Columns with a gap | EL, ST | Has: two to four columns with a gap on a plain text, fewer where the box is narrow (0.7.9.5) | - |
| Bulleted and numbered lists | WP, WS, SQ, SH | Has: both in the text tools, with indent | - |
| Size presets | WP, PK, SQ | Partial: «Size» on the block, «Size for the whole text» and a px size per selection; no named steps | v0.8 DS-2 (text styles, a size from the type scale) |
| Text direction, left to right or right to left | WP, WS | Missing | After v1.0: multilingual content (right-to-left, `dir` per block) |
| A picture, a table or a line put into the text | PK (a horizontal rule), SH (pictures and tables in its rich text editor) | Missing: a paste keeps pictures, figures, tables and a line (`RICH_TEXT`, 0.7.37.2.1), but nothing in the editor puts one in | v0.8 WR-2 (Pictures and files inside a text: «Insert» or «/», chosen 30 November and 1 December 2026) |
| Footnotes: the notes' colours, type, spacing and border, and where a note is read (at the page's foot, at its number or in the margin) | WP (at the foot; at the number by a plugin, ELEMENTS.md #39) | Missing: a text drops every `id`, so a note's link has no target | v0.8 WR-2 (Pictures and files inside a text: a note opened at its number, «Notes in margin» off from the start, and «Their look», decided 24 December 2026) |
| A code block and inline code | WP, PK, WS (CodeText, with a language and a theme) | Missing | Not taken: audience (ELEMENTS.md #35) |
| The space between two paragraphs | EL | Missing: one space, the engine's | v0.8 DS-2 (in the paragraph's style, and one text's own) |
| A greatest width for the words | KB | Has: a wide text keeps to about 75 characters a line, switched off per section for each screen ([ADR-0034](../adr/0034-readable-text.md)) | - |

**Values.** EL's text takes 1 to 10 columns with a gap, both per device, where Urd's plain text takes two to four (0.7.9.5). The tag is p or span on EL's v4 paragraph, and GB's text takes p, span, div, h1 to h6, a, button, figcaption or li. PK's text has the sizes S and M (default M) and the colours Default and Muted, and SQ sets Paragraph 1 to 3 beside H1 to H4. WP alone gives a numbered list a start number, a reversed order and a numbering type (Urd's sanitiser keeps `start`, `reversed` and `type`, with no control for them) and a paragraph the direction ltr or rtl. EL's drop cap has the views default, stacked and framed, a size of 5 and a space of 10, two colours of its own, a shadow, a border and its own type, and EL sets a paragraph spacing; PK's rich text switches a code block, inline code, a horizontal rule, alignment and the list keys on or off one by one; SH's rich text editor holds up to 64 KB with an HTML view ([rich text editor](https://help.shopify.com/en/manual/shopify-admin/productivity-tools/rich-text-editor), primary); and SQ's highlight tool has 11 hand-drawn styles with a draw or fade animation (ELEMENTS.md #26). Per device: EL's alignment, columns, gap and paragraph spacing.

### Button

Urd: the button block (ELEMENTS.md #153, #154 and #155).

| Setting | Offered by | Urd | Where |
|---|---|---|---|
| A link, and a new tab | WP, EL, WS, GJ, PK, BI, KB, SP, GB, SQ, SH | Has (0.7.27) | - |
| nofollow and sponsored | WP, KB, SP, GB | Has, for a web address (0.7.27) | - |
| Download | WS, KB | Has, for a file (0.7.27.9) | - |
| A style variant (filled, outline, ghost, plain or a text link) | WP, EL, PK, KB, SP, ST, SQ | Partial: «Filled (accent colour)» and «Outline», each in colours of the owner's own (0.7.0.84); no pill, ghost, plain or text-link look | v0.8 DS-3 (component tokens: pill and ghost looks beside the text-link style) |
| Size presets | EL, KB, SP, SQ | Partial: the dragged frame and «Size» | v0.8 DS-3 (a button's own corners, padding and size) |
| An icon before or after the label, or an icon alone | EL, KB, SP, ST, GB | Missing | v0.8 ER-G (an icon in the button block) |
| Hover colours or an effect | EL, KB, SP, ST, GB | Partial: the shared lift and an own fill under the pointer (0.7.0.84); no colour of its own for the words or the outline under the pointer | v0.8 DS-3 (component tokens); v0.8 AC-11 (focus and pressed styles) |
| A gradient background | WP, KB, SP, GB | Missing | v0.8 BE-4 (gradient fills) |
| Border, radius and shadow | WP, EL, KB, SP, ST, SQ | Partial: the theme's small corners and an own outline colour (0.7.0.84); no radius, border width or shadow of its own | v0.8 DS-3 (component tokens: radius, border width; a button's own corners, padding and size); v0.8 ER-I (box styles: a shadow) |
| Width or full width | WP, KB, ST, GB, SQ | Has: the dragged width | - |
| An accessible name apart from the label | WS, KB, GB | Missing | v0.8 ER-G (an accessible name in the link editor) |
| An id for the button | EL, ST | Has: a name and a stable id (0.7.27) | - |
| A title or tooltip | WP, KB | Missing | Not taken: a tooltip hides its words from touch and keyboard, so the label says it |
| A group: alignment, gap and stacking on phones | WP, EL, KB, SP, ST, GB, SQ | n/a: buttons are placed freely, aligned and distributed on a multi-selection, and stacked by the phone's row grid | - |
| A link, or a button for an action | WP, EL, KB | Partial: the button block is always a link; the form's send button and the basket are buttons | v0.8 ER-A (a popup opened by a click, through invoker commands) |
| A link that opens in a lightbox | KB, ST | Missing | v0.8 ER-B (video in a lightbox) |
| A second line of words under the label | SP (Marketing Button) | Missing | Not taken (0.7.43.2 Editing an element): little use |
| A free-text rel on the link | WP, ST | Partial: nofollow and sponsored for a web address (0.7.27); no rel in the owner's own words | Not taken: Urd writes only the rel words it knows, and the sanitiser drops the rest; a plugin block can set its own |

**Values.** The looks are WP's Fill and Outline (default Fill), EL's Type Default, Info, Success, Warning and Danger, PK's primary and secondary (default primary), KB's presets Default, Outline, Theme Base and Theme Outline, SP's eight unnamed picture presets over a primary or secondary type, ST's Default, Ghost, Plain and Link (the KB, SP and ST looks walked through), and SQ's Primary, Secondary and Tertiary, each with a shape (square, rounded, pill or custom), an outline thickness and a padding of S, M, L or custom; GB's free version 2 button has none (walked through), its legacy version 1 button a variant role. EL's sizes are built in code the records did not reach (default sm), KB's size preset starts at standard and SP's size at default. ST's hover effect starts at Darken, with Lift and Scale beside it, and its colours take three states, normal, hovered and the parent container hovered (walked through); EL picks a hover animation, and WH offers the hover looks Underline, Glow, Shadow, Invert and Tint ([buttons](https://support.wix.com/en/article/wix-harmony-editor-adding-and-customizing-buttons), primary). The element is a or button in WP (default a), button on EL's v4 button, and a link with a button role as a switch in KB. The icon stands after the label in SP and on the right in KB by default. Per device: EL (alignment, border, radius), KB (width, gap, radius), SP (size, gap, alignment), ST (width, minimum height, radius) and GB (alignment, stacking, filling the width).

### Image

Urd: the image block (ELEMENTS.md #48, #69 and #72).

| Setting | Offered by | Urd | Where |
|---|---|---|---|
| Alt text | WP, WS, GJ, BI, KB, SP, ST, SQ, SH | Has | - |
| Decorative, with an empty alt | WP, ST, WX | Missing | v0.8 AC-2 (a «decorative» toggle on images, «Only decoration» under a picture's alt text in the media library and every picture field, decided 12 December 2026) |
| Caption | WP, EL, KB, SP, ST, SQ | Missing | v0.8 ER-B (a plain caption beside the caption overlay); v0.8 WR-2 (Pictures and files inside a text: a caption under a picture in a text) |
| A link with target and rel | WP, EL, KB, SP, GB, SQ, SH | Has (0.7.27) | - |
| Lightbox | WP, EL, ST, SQ | Has | - |
| A title or tooltip | WP, BI, KB, SP | Missing | Not taken: a tooltip hides its words from touch and keyboard; the alt text and a caption say it |
| Size and aspect ratio | WP, EL, WS, BI, KB, SP, ST, GB, SQ | Has: the frame, or a shape the height follows (free, the picture's own, 1:1, 4:3, 3:2, 16:9, 9:16 and 4:5; Delivered 0.7.29.1-3) | - |
| The upright ratios 3:4 and 2:3 | WP, WX | Missing: 4:5 and 9:16 are the upright ones | 0.7.43.3 (the image editor; decided 24 December 2026). 5:4 (WX) is not taken |
| A width and height in pixels, to crop or to scale the file | WX, SH | Missing | Not taken: the frame decides how large an image is shown, and «Make smaller» asks for no numbers (decided 24 December 2026) |
| Straightening | WP (45 degrees each way), WX, SQ, SH | Has: 15 degrees each way | Not taken: more than 15 degrees, since a crooked horizon is a few (decided 24 December 2026) |
| A warning that the image is too heavy or not sharp, in the image editor | None found (read 24 December 2026) | Has: its weight against the most it should be, and whether it is sharp where it stands | 0.7.43.3 (the image editor: the warning under the image on every tab) |
| Fit and focal point | WP, EL, BI, KB, SP, ST, GB, SQ, SH | Has: fill or the whole image, the frame dragged over the picture and zoom | - |
| Image sizes and `srcset` | WP, WS, BI, KB, SP, ST, GB | Missing | v0.8 responsive pictures |
| Lazy or eager loading | BI, KB, SP | Partial: by place, the first image block of a page's first section eager and every other lazy (0.7.37.3.2), with no setting of the owner's | - (T44 delivered 0.7.37.3.2; an owner's own setting is in no milestone) |
| Filters | WP, EL, KB, ST, SQ | Has: brightness, contrast, saturation and blur, and twelve looks with a two-colour duotone (Delivered 0.7.29.1-3) | - |
| A strength for a ready look | WX, CV (Canva), DU | Missing: a look is on or off | 0.7.43.3 The pickers (the image editor: «Strength» under the looks, 100 % from the start; decided 24 December 2026) |
| Ready colour pairs for a duotone, with the two colours under them | WP, CV | Partial: two colours, picked one at a time | 0.7.43.3 (the image editor: six pairs, five of them in the site's own colours; decided 24 December 2026) |
| Highlights, shadows, warmth and exposure as sliders | WX, CV, DU, SQ | Missing | Not taken: they ask for skill, and «Warm» and «Cool» with a strength cover the warmth (decided 24 December 2026) |
| Sharpness, dark edges, grain, tint and hue | WX, SQ, EL | Missing | Not taken: little gained for an owner who is no photographer, and the overlay tints (decided 24 December 2026) |
| The light improved with one press | WX, CV | Missing | v0.8 ER-B (after a trial on real photos; decided 24 December 2026) |
| Text, stickers, drawing or a watermark on the image | WX, SH, DU, GD, GH | Missing | Not taken: words drawn into an image are read by no screen reader (decided 24 December 2026) |
| A face or a number plate made unreadable | Pintura (the image editor GH ships) | Missing | v0.8 ER-B (drawn into a new file; decided 24 December 2026) |
| An overlay, or an effect on hover | EL, KB, SP, ST, SQ (the overlay) | Partial: an overlay colour with its strength (Delivered 0.7.29.1-3) and the shared lift; no overlay or zoom on hover | v0.8 ER-B (an overlay colour and a zoom on hover, with another opacity and another filter, each shown on focus too) |
| A mask or shape, or rounded corners | WP, EL, KB, SP, ST, SQ, SH | Partial: three corner choices | v0.8 BE-2 (mask shapes on the image block, from the shape window of [ADR-0035](../adr/0035-shapes.md)) |
| Border and shadow | EL, KB, SP, ST, SH | Missing | v0.8 ER-I (box styles on more blocks, a shadow that follows a cut-out image's outline among them) |
| Alignment | WP, EL, KB, SP, GB | n/a: the frame is placed freely | - |
| How the text stands around a picture in a text: in line, wrapped on the left or the right, on lines of its own, behind or in front, with the space around it | WP (left and right float, the text wrapping), Google Docs (In line, Wrap text, Break text, Behind text, In front of text, a margin, moving with the text or fixed on the page; shown 1 December 2026) | Missing: no picture is put into a text | v0.8 WR-2 (Pictures and files inside a text: the same five ways, «In line», «Wrap», «Break», «Behind» and «In front», the space as named steps for «Wrap» and «Break», «Its place» as «With text» or «Fixed», a wrapped picture on lines of its own on phones, chosen 1 December 2026, the short words decided 19 December 2026, the side set on the image's bar too while «Wrap» is chosen, decided 26 December 2026) |
| A heading or words laid over the picture, always or on hover | SP, SQ, SH | Partial: a text block placed over the picture; nothing shown on hover or focus | v0.8 ER-B (a caption overlay that also opens on focus) |
| A width of its own on the phone | SH | Has: «Width on phones», with a position and a height of its own | - |
| Another image on the phone | EL, KB | Partial: two blocks, one with «Hide on phones» and one with «Only on phones» | v0.8 CV-6 (Another image or film on the phone) |
| A crop of its own for the phone | WX (its studio editor) | Missing | Not taken: another image on the phone (v0.8 CV-6) covers it (decided 24 December 2026) |
| A shadow that follows the outline of a cut-out image | KB, SP, SQ, DU | Missing | v0.8 ER-I (box styles on more blocks) |

**Values.** EL's fit is default, fill, cover, contain or scale-down and its position one of nine points (default centre centre), both per device, and BI's position takes nine points (default centre) with an aspect ratio that starts at 0.7041. EL's link goes to none, the media file or a custom address, its caption to none, the attachment's or a custom one, and its lightbox to default, yes or no; WP's styles are default and rounded, and its alignment left, centre, right, wide or full. The caption is styled (alignment, colour, background, type, text shadow, spacing) in EL, SP and ST, and KB shows it by default. KB's overlay starts at 30 % and SP's at 20 %, and KB and ST give the overlay a blend mode, where Urd blends the picture itself with what lies behind it (sixteen modes with a strength, 0.7.9.4). SP shows its caption on hover by default and its hover effect starts static; KB's filter starts at none. BI loads lazily by default and has a high-priority switch, and KB and SP each have a switch that turns lazy loading off. WS alone sets an optimisation and a quality, where Urd compresses every upload to WebP in the browser. Per device: EL (width, height, fit, position, alignment), KB (maximum width), SP (width, height, size, fit, alignment), ST (aspect ratio, focal point, fit, width, height) and GB (width, height, fit). The masks (read 1 December 2026): EL's «Mask» in the Advanced tab of every widget, 20 shapes and an own SVG with a size, a position and a repeat ([common-base.php](https://github.com/elementor/elementor/blob/main/includes/widgets/common-base.php), code); SP's nine on the image block, a custom one among them; ST's «Image Shape», four, with flips and «Stretch Shape Mask»; SQ's shapes in three ratio groups, 1:1, 2:3 and 3:2, the ratio chosen first ([image blocks](https://support.squarespace.com/hc/en-us/articles/205814528-Image-blocks), primary, 29 Jul 2026); and SH's Dawn eight per section, Default, Arch, Blob, Chevron left and right, Diamond, Parallelogram and Round ([Dawn](https://github.com/Shopify/dawn/blob/main/locales/en.default.schema.json), code). Where the shape and the picture differ in ratio, ST stretches the shape, WX fits the picture to the shape's ratio, and SQ tells the owner to crop first.

### Gallery

Urd: the gallery block (ELEMENTS.md #50, #52 and #53).

| Setting | Offered by | Urd | Where |
|---|---|---|---|
| The layout (grid, masonry, carousel, slideshow, tiles) | KB, SP, SQ, SH | Has: six views (grid, carousel, slideshow, ribbon, mosaic, polaroid) | - |
| Columns | WP, EL, KB, SP | Has: 1 to 6 on the grid views | - |
| Gap | EL, KB, SP | Partial: none on the carousel and the slideshow | v0.8 ER-D (the carousel's gap and tile ratio) |
| Captions | WP, EL, KB, SP, SQ | Partial: the polaroid prints the alt text; no caption field | v0.8 ER-B (a caption per picture in every view, always or only under the pointer and on focus) |
| A link per image | WP, EL, KB, SP, SQ | Has, through the link editor (0.7.27) | - |
| A lightbox with captions, a counter or thumbnails | EL, KB, SP, SQ | Partial: arrows, Escape and the alt text | v0.8 ER-B (a counter, thumbnails, swipe and zoom) |
| Crop to one ratio | WP, KB, SP | Partial: square tiles on the grid and the polaroid and 4:3 on the carousel, each picture framed in the image editor; no ratio to choose | v0.8 ER-D (the carousel's tile ratio, and a ratio for the grid's tiles) |
| Random order | WP, EL | Missing | Watch: a site that asks for a shuffled gallery |
| Image size | WP, EL, KB, SP | Missing | v0.8 responsive pictures |
| Lazy loading | EL, KB, SP | Has | - |
| Autoplay, speed, pause on hover and loop | EL, KB, SP, ST, SH | Partial: the slideshow plays, holds on hover and focus, wraps and has a pause button, and stops for good after a step made by hand; autoplay cannot be switched off | v0.8 AC-8 (carousel semantics) |
| Arrows, dots and slides per view | EL, KB, SP, ST, SH | Partial: arrows on both, dots on the slideshow, one slide per view | v0.8 AC-8 (carousel semantics); v0.8 ER-D (dots on the carousel) |
| A name for the slideshow, read by screen readers | - | Missing: the slideshow has no name of its own | v0.8 AC-8 (carousel semantics: the slideshow's name and role description) |
| A slide or fade transition | EL, SP | Partial: fade only | v0.8 ER-D (a slide transition) |
| A focal point per picture | SQ | Has: each picture framed in the image editor (0.7.29.1-3) | - |
| A counter (n of m) in place of the slideshow's dots | SH | Missing | v0.8 ER-B |
| A slideshow that shows the edges of the slides beside the current one, with its gap and corners | SH | Missing | v0.8 ER-B |
| The look of the arrows: a shape behind them and a colour | EL, KB, SP, ST, SH | Missing: one look | v0.8 ER-D (the carousel's arrows) |
| A strip of small images under the slideshow | KB, SQ, SH | Missing | v0.8 ER-B (the lightbox, and thumbnails under the slideshow) |
| The gap, the columns and the corners of the phone's own, and the arrows hidden there | WX, KB, SP; ST (the arrows) | Partial: a design of the phone's own, whose own rows cannot be reached | 0.7.43.2 Editing an element (what only the phone's design has, straight under «Phone design»); v0.8 ER-D (the gallery's values for the phone) |
| One look, its adjustments and its overlay given to every image | KB, WP (a duotone) | Has: «Apply to all» in the image editor | - |

**Values.** SQ's gallery sections lay out as Grid: Simple, Masonry or Strips and Slideshow: Full, Simple or Reel, its gallery blocks as Carousel, Grid, Slideshow or Stack, with up to 250 pictures; KB's type starts at masonry and SP's layout at grid. Columns start at 3 in SP (per device) and in KB, which sets six breakpoints (3, 3, 3, 2, 1, 1), and at 4 in EL from a list built in code the records did not reach. KB crops to a ratio that starts at 3:2 landscape, WP crops by default with the aspect ratio auto, and EL's carousel stretches its pictures or not (default not). Autoplay waits 5 s in EL, 7 s in KB, 2 s in SP's carousel and 3 s in its slider, with a transition of 500 ms in EL and SP's carousel, 800 ms in SP's slider and 400 ms in KB; EL's effect is slide or fade (default slide), KB's slide type starts at fade and SP's slider at slide. EL's navigation is arrows and dots, arrows, dots or none (default both), and its caption the title, the caption or the description. KB shows captions at the bottom on hover, SP as an overlay on hover, SQ on hover in its slideshows. SP adds «Load More Images» after 9 pictures and a zoom under the pointer, KB a filter on every picture and a pause button, EL a right-to-left direction, and ST names its arrows and slides for screen readers. Per device: EL (slides shown and scrolled, alignment), KB (columns, and «Mobile force hover», off, a switch that forces the hover look on phones), SP (columns, gap, image size), ST (the carousel's arrows and dots on phones, «Show arrows on mobile» and «Show dots on mobile», both on), and SH's Dawn, whose collage stands as a collage or a column on phones («Mobile layout», column) ([Dawn](https://github.com/Shopify/dawn/tree/258f00f), code, read 19 Oct 2026).

**Read again 23 December 2026.** A slideshow that stands still from the start is the field's standard: autoplay is off in KB and SH's two themes and on in EL, SP and ST. WX gives a gallery's phone layout settings of its own, a list for each layout, and SQ opens one image's description, focal point and link at a time, at a press on the image.

### Video

Urd: the video block (ELEMENTS.md #55 and #57).

| Setting | Offered by | Urd | Where |
|---|---|---|---|
| A file or an embed | EL, WS, GJ, KB, SQ, SH | Partial: a file, or a YouTube or Vimeo link | Other hosts: v0.8 PV-1 (the embed block for other providers) |
| Autoplay, loop, muted and controls | WP, EL, WS, GJ, BI, PL, KB, ST, SQ, SH | Partial: loop, muted and «Start by itself» on a file, with the controls always shown; on an embed, «Start playing when pressed» (0.7.24.1.1), no loop, muted or controls yet | v0.8 PV-1 (the embed's own options); v0.8 ER-B (a controls switch on a file) |
| A poster image | WP, EL, GJ, BI, KB, PL, SQ, SH | Has: on a file, and on an embed as its cover's picture, framed and adjusted in the image editor (Delivered 0.7.24.1.1) | - |
| Plays inline, and preload | WP, EL, WS, BI, PL | Partial: always inline, preload always metadata | Not taken: inline and metadata suit every site |
| Captions | WP, EL, WS | Missing | v0.8 AC-4 (a captions file on a self-hosted video) |
| A privacy mode | EL, WS, GJ, KB | Has: youtube-nocookie, and do-not-track on Vimeo | - |
| Loading on a click, behind a preview image | EL, WS, BI | Has: every embed behind a cover in the site's colours or the owner's own picture, the choice remembered per provider (Delivered 0.7.24.1.1), and «Ask before loading» to load it with the page instead (Delivered 0.7.29.4) | - |
| Start and end time | EL, WS | Missing | v0.8 PV-1 (embeds); v0.8 ER-B (a file) |
| Aspect ratio | EL, BI, KB, SQ | Has: 16:9, 4:3, 1:1, 9:16, 21:9 and 4:5, the block's height following its width at the shape, or the frame as it is (Delivered 0.7.24.1.1) | - |
| Opening in a lightbox | EL, KB, ST | Missing | v0.8 ER-B (video in a lightbox) |
| A download button | EL, ST | Missing | Not taken: a link to the file does it (0.7.27.9) |
| An accessible name | KB, ST | Has: «Title (for screen readers)» | - |
| Full screen | WS, ST | Has: allowed on the embed's player and on the file's controls | - |
| A fit for a file in its box | BI | Missing | v0.8 ER-B (a fit choice on a file) |
| Related videos at the end, the player's own title, byline and portrait, and the colour of its controls | EL, WS, GJ | Missing: none written into the player's address | v0.8 PV-1 (the embed's own options: related videos, and Vimeo's title, byline and portrait, and the colour of its controls, which YouTube has no option for) |
| The play button on the cover: its icon, size and colour | EL, KB | Partial: a round play button in the accent colour (Delivered 0.7.24.1.1), with no choice | v0.8 ER-K (Small settings: the cover's play button) |
| A name, a description and a date for search engines | ST | Missing | v0.8 ER-B (A video told to search engines) |
| Another film on the phone | EL, KB | Partial: two blocks, one hidden on each screen | v0.8 CV-6 (Another image or film on the phone) |
| Replacing and removing the film, the sound and the still image, with the file's name shown | SH (a row for the file beside the image's) | Partial: the cover is replaced and removed, a film's still image is only replaced, and no row says which file is chosen | 0.7.43.2 Editing an element (one row with the file's name and size, «Replace» and the bin, on the video and the audio; decided 23 December 2026) |

**Values.** EL's source is YouTube, Vimeo, Dailymotion, VideoPress or a file (default YouTube), and GJ's provider HTML5, YouTube, YouTube with no cookie or Vimeo. EL's aspect ratio is 16:9, 21:9, 4:3, 3:2, 1:1 or 9:16 (default 16:9), and SQ's is automatic or chosen, upright included. Preload is metadata, auto or none, metadata by default in WP, EL and BI. The controls are on by default in WP, EL and PL and off in BI, whose film also starts by itself, muted and looping, and fills its box (contain, cover, fill or auto, default cover) at one of nine positions; SQ offers the controls All, Minimal or None. EL's suggested videos come from the video's channel or any video. WS's Vimeo player picks a quality from auto to 4K and loads lazily by default, and WS also sets Vimeo's picture-in-picture, speed and keyboard and YouTube's language and playlist; ST writes the video's name, description and upload date as structured data. Per device: only EL's play icon size and KB's media and its ratio, its pop-up taking media of the phone's own behind «Media use mobile» (off).

**Read again 23 December 2026.** SH hides the ratio once a cover is set, and the cover once the film starts by itself, the same order of dependence as Urd's.

### Map

Urd: the map block (ELEMENTS.md #282 to #285).

| Setting | Offered by | Urd | Where |
|---|---|---|---|
| The place, by address or coordinates | EL, GJ, KB, SP, ST, SQ | Has: an address, coordinates or an OpenStreetMap link, with a search | - |
| Zoom | EL, GJ, KB, SP, ST | Has: 1 to 19 | - |
| Height | EL, KB, SP, ST, SQ | n/a: the frame is the size | - |
| The map type or style | EL, GJ, KB, SP, ST, SQ, WX (a list of themes) | Missing | v0.8 ER-G (OpenStreetMap's own layers for a frame in another page: standard, CyclOSM, Cycle Map, Transport Map, Humanitarian and Shortbread); own styles: Watch: needs a map library |
| A marker, shown or with its own icon | KB, ST, SQ, WX (a title, a description, a link and a picture on each pin) | Partial: one marker at the place | Own markers and several pins: Watch: needs a map library |
| The map's controls (zoom buttons, full screen, dragging) | KB, ST, SQ, WX (a switch each for the map type, the zoom, Street View, directions and dragging) | Missing | Not taken: the OpenStreetMap embed sets its own controls |
| An API key or the embed mode | KB, ST | n/a: OpenStreetMap's own frame needs no key | - |

**Values.** The zoom starts at 10 in EL, 11 in KB and 12 in SP (Urd 15), and the height at 450 px in KB and 300 px in SP. The map type is roadmap or satellite in GJ and KB, SP has a satellite switch, and KB adds a filter (standard, grayscale, invert, saturate or sepia, at 50 by default) as EL does with its CSS filters; SQ's styles are Original, Grayscale, Satellite, Dark, Light and more, with the labels, the terrain and the controls switched one by one. KB embeds the map or loads Google's script (default embed), and ST's zoom, map type, Street View and full-screen buttons and its dragging all start on. SP sets the map's language (default en), and KB takes a Snazzy Maps style. Per device: the height in EL, KB, SP and ST, and KB's width.

A directions link on the map block and a list of several places with map links are v0.8 ER-G.

### Form

Urd: the form block (ELEMENTS.md #171 to #199 and #325).

| Setting | Offered by | Urd | Where |
|---|---|---|---|
| Field types | WS, BI, KB, SP, SQ, SH | Partial: eight types (text, email, phone, multi-line, dropdown, checkbox, radio, date) | v0.8 ER-E (number, URL and time fields, a range, a hidden field, a group of checkboxes and a section break) |
| Label, placeholder, help text, required and a default value per field | WS, BI, KB, SP | Partial: label and required | v0.8 ER-E (placeholder, help text, default value) |
| Autocomplete tokens | WS, KB, SP | Missing | v0.8 AC-9 (with the form errors) |
| Own error messages, one for an empty field and one for a wrong value (KB) | BI, KB, SP | Missing: fixed messages in the visitor's language | v0.8 ER-E (an own error message per field) |
| A success message, or a redirect after sending | WS, BI, KB, SP, SQ, SH | Partial: a success text after a send to an endpoint | v0.8 ER-E (a redirect after sending, and the text seen on the page as it is written) |
| Sending to an email address | BI, KB, SP, SQ, SH | Partial: the mailto mode opens a draft to the recipient, with a subject, that the visitor sends from their own mail program; no notice sent by the site | v0.9 (forms through the site's own function, with a notice email to the owner) |
| Sending to an address of one's own | WS, BI | Partial: a JSON post to an endpoint the owner sets; no plain form post | v0.8 PV-3 (a plain form post to an email service's form address) |
| Spam protection | KB, SP, SQ, SH | Partial: a honeypot | v0.9 (Turnstile with forms through the site's own function); reCAPTCHA: Not taken: Google (FEATURES.md «reCAPTCHA») |
| A consent checkbox with a link | KB, SP, SQ, SH | Partial: a checkbox field, with no link in its label | v0.8 PV-3 (a consent field with a link to the privacy page) |
| The submit button's text and style | BI, KB, SP, SQ | Partial: the text | v0.8 DS-3 (component tokens, with the submit button's width and alignment) |
| A label hidden, or a name for screen readers apart from it | WS, KB, SP | Missing: every field shows its label, which names it | v0.8 ER-E (a label hidden visually but kept for screen readers) |
| A width per field (full or half) | KB | Missing: every field spans the form | v0.8 ER-E (a width, full or half) |
| Rows on the multi-line field | KB, SP | Partial: four rows, fixed | v0.8 ER-E (a rows setting, growing with its text) |
| A list of choices, with one chosen at the start | WS, BI, KB, SP | Partial: the choices of a dropdown or radios typed as one list; none chosen at the start | 0.7.43.2 Editing an element (a row for each choice, and several lines pasted at once; decided 24 December 2026); v0.8 ER-E (a default value per field, ticked on the choice's row) |
| Radios and checkboxes in a row or stacked | WS, KB | Missing: stacked | v0.8 ER-E (an inline or stacked layout for radios and checkbox groups) |
| Several choices in one field (a checkbox group or a multi-select) | KB, SP, SQ, SH | Missing: single checkboxes | v0.8 ER-E (a group of checkboxes); a multi-select dropdown: Not taken: a checkbox group covers it (ELEMENTS.md #185) |
| A number field with a least, a most and decimals | BI, KB, SQ, SH | Missing | v0.8 ER-E (a minimum, a maximum and a step on the number field) |
| An earliest and a latest date | SP | Missing | v0.8 ER-E (an earliest and latest date on the date field) |
| A pattern and a country code on the phone field | SP | Missing | v0.8 ER-E (a pattern per field, and a country code on the phone field with a default country) |
| A field filled from the page address | KB, SQ | Missing | v0.8 ER-E (a hidden field filled from the page address) |
| Fields shown by an earlier answer | SQ | Missing | v0.8 ER-E (conditional fields) |
| File upload: several files, a limit on their number and size | BI, KB, SQ, SH | Missing | Not taken: needs storage; an endpoint provider can do it (ELEMENTS.md #190) |
| The fields' look (boxed or underlined, shape, fill, border) | KB, SP (on each form), SQ, SH (for the whole site) | Missing: one look, the engine's | v0.8 ER-E (the form's designs in the design picker); 0.7.43.4 The site's look (form fields in the Theme panel: look, shape, border width, fill and border colour, decided 24 December 2026); a colour for the words in a field: Not taken: they follow the section the field stands in, so they stay readable; a shadow, the words' style, the space inside and effects for the whole site: Not taken: kept to the look, the shape, the border and the fill (24 December 2026) |
| The form in a pop-up | SQ, SH | Missing | v0.8 ER-A (a popup block holding a form, opened by a click); opening by itself: Not taken: an overlay the visitor did not ask for (FEATURES.md «Promotional pop-ups») |
| Stored entries with a CSV export | SQ, SH | Missing | Not taken: an endpoint provider has one (FEATURES.md «Submissions inbox») |
| Copy and blind-copy recipients, and a reply-to, on the email a form sends | KB, SP | Missing: the mailto draft goes to one recipient with a subject | v0.8 ER-E (copy and blind-copy recipients, and a reply-to on the email the site's own function sends) |
| A value apart from the shown words on a choice | KB, SP, BI | Missing: a choice sends its words as they stand | v0.8 ER-E (a value apart from the shown words) |
| The form drawn as sent and as failed while it is edited | WS, BI | Missing: the preview answers a sending with a text of its own | v0.8 ER-E (What follows a sent form) |
| A key of its own for a field in what is sent | KB | Missing: a field the owner adds is sent under a random key | v0.8 ER-E (a key made of the field's label) |
| A name for the form | BI, SP, SQ | Missing: two forms on one page cannot be told apart at a web address | v0.9 (the form's own function, with the name in the notice's subject) |
| The required mark, or every label, hidden for the whole form | KB (the mark, or «optional» in its place), SP (the labels) | Missing | Not taken: they tell a visitor what to fill in; a label is hidden one by one (v0.8 ER-E) |
| Extra headers on what is sent | BI | Missing | Not taken: a key typed there would be published with the site |

**Values.** Field types: BI's input takes 18 HTML types (text, number, email, url, checkbox, radio, range, date, datetime-local, search, tel, time, file, month, week, password, color, hidden); KB has 14 field blocks (text, email, telephone, textarea, select, checkbox, radio, date, time, number, file, hidden, accept, captcha) and SP 12 (name, email, phone, textarea, select, checkbox, radio, date, toggle, url, hidden, accept); SQ lists 20 types, and SH's form app has text, multi-line, dropdown, radio, multiple choice, date, number and file fields beside email and phone. The multi-line field opens at 3 rows (KB) or 4 (SP, Urd). A file field takes 5 files of 10 MB (KB's defaults, SQ's limit) or 20 MB (SH). SP's placeholders and autocomplete tokens come per field type (name, email, tel-national, bday, url, off), and its phone field holds a pattern and the code +44 by default. The submit button says «Submit» (SP), «Click me» (BI) or «Send» (Urd). BI posts JSON, multipart or URL-encoded data (JSON by default); KB emails the owner with a subject, a sender, a reply-to the email field, cc and bcc, and SP to an address with cc, bcc and the subject «Form Submission». KB's honeypot is on by default, beside reCAPTCHA on its first form block (v3 by default) and a captcha block for reCAPTCHA (v2 by default), hCaptcha or Turnstile; SP's reCAPTCHA defaults to v2. SQ recommends at most 30 fields and SH allows 25 forms of 31 fields; neither sends the visitor a confirmation (SQ says so), an auto-reply stays not taken in Urd (FEATURES.md «Email notifications»), and SH delivers suspected spam with a [SPAM] prefix. Per device: KB (each field's width, the submit button's width and alignment) and SP (the gaps, the alignment). KB's and SP's style and layout lists live in edit code the records did not reach. For the whole site, SH's [Horizon](https://github.com/Shopify/horizon/blob/dfad90d/config/settings_schema.json) (code, 19 Oct 2026) sets the fields' background, text and border colours, a border of 0 to 4 px (1 by default), corners of 0 to 32 px (8) and the text's style; its [Dawn](https://github.com/Shopify/dawn/blob/258f00f/config/settings_schema.json) (code, 19 Oct 2026) a border of 0 to 12 px (1) with its opacity (55 %), corners of 0 to 40 px (0) and a shadow, and no colours; SQ the shape, the fill, a border all round, under or none with its width, colours for each section theme, the space inside, fonts and effects ([styling form blocks](https://support.squarespace.com/hc/en-us/articles/20955460133389-Styling-form-blocks), primary, 19 Oct 2026).

### Accordion

Urd: the FAQ block (ELEMENTS.md #102 to #104).

| Setting | Offered by | Urd | Where |
|---|---|---|---|
| One open at a time, or several | WP, EL, BI, KB, SP, ST, SQ | Has | - |
| The first item open, any item (WP), every item (WX), or all closed at the start | WP, EL, WS, KB, SP, ST, SQ, WX | Missing | v0.8 ER-A |
| An icon: shown, chosen, and its side | WP, EL, KB, SP, SQ | Partial: a fixed chevron | v0.8 ER-A |
| The title's heading level | WP, EL, SP | Missing | v0.8 ER-A |
| FAQPage structured data | EL, KB, SP, ST | Missing | v0.8 baking (JSON-LD) |
| Items in columns | BI, KB, SP | Missing | Not taken: two FAQ blocks side by side do it |
| A colour for the title and the icon, open and closed | EL, KB, SP | Missing | v0.8 ER-K (Small settings) |
| A divider between the items | SP, SQ | Has: the «List» design, bare rows with a rule between them | - |
| A background, a border and rounded corners on the items | KB, SP, SQ | Partial: the «Cards» design takes a background, a border and a shadow; no corners of its own | v0.8 ER-I (box styles on more blocks: background, border, radius, shadow) |
| The title's alignment | KB, EL, SQ | Missing | v0.8 ER-A (the title's alignment) |
| The gap between the items | EL, SP, SQ | Missing: a fixed gap | v0.8 ER-A (the gap between items) |
| An icon of the owner's choice on each item, and the dividers' colour | SQ (the dividers' colour in its site styles) | Missing | v0.8 ER-A |
| A colour for the links in the answers | KB | Missing | Not taken: DS-2's link styles reach them |

**Values.** The open state: WP an item open by default (off) and «Autoclose» (off), and its details block takes a name that groups separate toggles so one opens at a time; EL «Default State» first expanded or all collapsed (first expanded) and «Max Items Expanded» one or multiple (one); KB the open pane (the first) and «Start collapsed» (off); SP the first item expanded (on) and the others closed (on); ST «Start open» and «Only one panel open»; SQ the first item expanded and several open allowed, each a switch. The icon: WP shown (on), left or right (right); EL a plus and a minus, left or right; KB «basic» on the right, its other styles kept in code; SP a plus and a minus, 12 px per device; SQ an arrow or a plus with its size, thickness and place. The title's tag: WP H3; EL H1 to H6 or a div (div); SP a span. Columns: SP 2, 2 and 1 on the desktop, a tablet and a phone; BI a grid at a row width of 25 %; KB a column layout per device. EL opens an item in 400 ms. The title's alignment: KB left; EL start, centre, end or stretch per device; SQ an alignment of its own. The gap: EL per device; SP 10 px per device; SQ a row padding. Per device: EL (the title's place, the gaps, the icon's size), KB (borders, columns), SP (gaps, the icon's size, columns).

The answers are rich text; other blocks inside an item are in no item.

### Tabs

Urd has no tabs (ELEMENTS.md #105); v0.8 ER-A builds them on the APG tabs pattern with panels that find-in-page can open, vertical tabs included.

| Setting | Offered by | Urd | Where |
|---|---|---|---|
| The orientation: the tabs above the panel, or beside it | EL, WS, KB, SP, ST | Missing | v0.8 ER-A (tabs, vertical tabs included) |
| The tab open at the start | WP, WS, BI, KB, SP, ST, PL | Missing | v0.8 ER-A (the tab open at the start) |
| The alignment of the tab row | WP, EL, BI, KB, SP, ST | Missing | v0.8 ER-A (the tab row's alignment) |
| The tabs' width, or tabs across the full width | EL, KB, ST | Missing | v0.8 ER-A (the tabs' width or full width) |
| An icon on a tab's label | EL, KB, SP, ST | Missing | v0.8 ER-A (an icon on a tab) |
| A look for the active tab | EL, BI, KB, SP, ST | Missing | v0.8 ER-A (a look for the active tab) |
| On a phone, a tab row that scrolls sideways, or the panels stacked | EL, SP, ST | Missing | v0.8 ER-A (a row that scrolls sideways or the panels stacked on a phone) |
| A minimum or equal tab height | KB, ST | Missing | v0.8 ER-A (a minimum or equal tab height) |
| A transition between panels | EL, ST | Missing | v0.8 ER-A (a transition, with a still panel under reduced motion) |
| The gap between tabs | EL, KB, ST | Missing | v0.8 ER-A (the gap between tabs) |

**Values.** The orientation: EL horizontal or vertical (horizontal), its nested tabs in four directions (above, below, or at either side) per device; WS horizontal or vertical; KB a layout per device (tabs), its choices kept in code; SP a style per device (hstyle1 on the desktop, vstyle6 on a tablet, stack1 on a phone); ST horizontal or vertical. The tab open at the start: WP index 0; BI 1; KB 1, and a start tab per device; SP 0; ST and PL a tab named by its key («tab1» in PL). The tab row's alignment: WP left, centre, right, space between or stretch; BI centre, space between, space around, left or right; EL start, centre, end or stretch per device; KB left; SP left, its titles centred; ST per device. The tabs' width: EL a navigation width in %; KB a tab width of 4 on the desktop; ST a width per device, or full width (off). An icon on a tab: EL with its own icon when active; KB beside the title or alone, on the right; SP on the left at 16 px per device (off); ST shown (off). The active tab: EL a background, a border and a shadow; BI a background of its own; KB a title colour, background and border; SP a background and a text colour; ST a background, border, padding and size of its own. The phone: EL a horizontal scroll (off) from a chosen breakpoint (mobile); ST «Scrollable on mobile» (on); SP the stacked style. Height: KB a minimum per device; ST a minimum per device and equal tab heights (off). Gaps: EL per device; KB 10 on the desktop; ST per device. Transition: EL a duration; ST an effect. Only WS lets the arrow keys move focus without opening a tab (automatic or manual activation) and loops focus round the row; PL mounts the panels one at a time or all at once. Per device: EL, KB, SP and ST.

### Table

Urd: the table block (ELEMENTS.md #40).

| Setting | Offered by | Urd | Where |
|---|---|---|---|
| A caption | WP, KB | Missing | v0.8 ER-C (table options, the caption also the name of the box a wide table scrolls in) |
| A header row | WP, KB | Has | - |
| Striped rows | WP, KB | Has | - |
| A fixed layout or column widths | WP, KB | Missing | v0.8 ER-C (table options) |
| The text alignment in the cells | WP, KB | Missing | v0.8 ER-C (column alignment) |
| Lines between the rows or round every cell | KB | Has: «Lines»: «Row lines», «Grid» or «None» | - |
| A wide table scrolling sideways | KB | Has: a wide table scrolls in its own surface | 0.7.43.2 (the table: a fade at the edge where there is more, which none of the eleven is found to have; decided 24 December 2026) |
| A header column and a footer row | WP (footer), KB (first column) | Missing | v0.8 ER-C (table options) |
| Border colour and width, and a row's height | WP, KB (per device), WX | Missing | v0.8 ER-C (the lines' colour and thickness, and a row's height, in numbers; decided 24 December 2026) |
| A number format per column: number, currency, percent, date or text, fewer or more decimals, negatives with a minus, in brackets or in red, the thousands separator off | None of the eleven (cells are text); the spreadsheets and two table plugins (below) | Missing: cells are text | v0.8 WR-2 (Pictures and files inside a text: a table's number formats, the numbers kept as numbers and written in the site's language, chosen 1 December 2026) |
| A total row (sum, average, count, most, least) and subtotals per part | None of the eleven; WP has a footer section with no sums | Missing | v0.8 WR-2 (the same item: a total row from Σ, and subtotals in three ways the owner chooses) |
| Readers sorting by a column, and a search box | PL (a data grid) | Missing | v0.8 WR-2 (the same item: sorting with the header and total rows in place, the numbers sorted as numbers, and a search box) |
| Fill per cell, column or row, merged cells, alignment down and wrapping | KB (column and row fills, each with a hover colour) | Missing | v0.8 WR-2 (the same item: fill from the theme's colours, merging, alignment across and down, wrapping) |
| A header that stays while scrolling | KB (Pro, with a maximum height) | Missing | v0.8 WR-2 (the same item) |
| Cells pasted from a spreadsheet, or a CSV | None of the eleven | Missing: a paste lands in one cell | v0.8 WR-2 (cells pasted from a spreadsheet become a table, read as numbers where they are) |
| Rows stacked on a phone | None of the eleven; the table plugins: TablePress scrolls, folds the cut-off columns into a row that opens, shows them in an overlay, stacks each row's cells or swaps rows and columns, Ninja Tables stacks each row as a small table, and Wix's Table Master shows the first column and opens a row by a tap, or scrolls ([responsive tables](https://tablepress.org/modules/responsive-tables/), primary; the research archive of 30 November 2026) | Missing: the table scrolls sideways | v0.8 WR-2 (the same item: sideways or stacked, a choice) |
| The number of rows and columns | WP (asked for when the table is new), KB (numbers in the settings) | Partial: a row or a column added or taken away at the end, one at a time | 0.7.43.2 Editing an element («Row» and «Column» on the bar, «Rows» and «Columns» as numbers in the settings, and a plus at the selected table's lower and right edge; decided 24 December 2026) |
| A name and a keyboard stop on a table that scrolls sideways | None of the eleven; W3C's own design system ([tables](https://design-system.w3.org/styles/tables.html), primary) | Missing | v0.8 ER-C (table options) |
| Airy and dense rows | PL | Missing | Not taken: the row's height as a number does it |

**Values.** WP: a style, regular or stripes (regular), a fixed layout (on), a caption, a header, a body and a footer section, and a text alignment. KB: a caption (off) aligned centre; the first row and the first column as headers (both off); even and odd row colours (off) with hover colours; a text alignment (left) and a header alignment (centre) per device; a maximum height and width; horizontal scrolling (off); a row height per device; borders per device, or on rows only (off); cell padding in named steps (xxs). Per device: KB (alignments, row height, borders).

Only Gutenberg has a footer row, and only Kadence a first column as header; ER-C's table options take both. Plasmic's rich table is a data grid (rows from data, row selection, density, export), a different element.

**Beyond the builders (read 30 November 2026).** Number formats, sums and readers' sorting are a spreadsheet's and a table plugin's, never a hosted builder's: WP's table block, KB, WX's table element, SQ, WF, FR, GH and SH keep cells as text. Google Sheets, Excel, Numbers and LibreOffice Calc all format a number, a currency, a percent and a date, show negatives in brackets or red, and total a column (Excel's AutoSum: sum, average, count, most and least) ([Sheets](https://support.google.com/docs/answer/56470), [Excel number formats](https://support.microsoft.com/en-us/office/available-number-formats-in-excel-0afe8f52-97db-41f1-b972-4b46e9f1e8d2), [Excel total row](https://support.microsoft.com/en-us/office/total-the-data-in-an-excel-table-6944378f-a222-4449-93d8-474386b11f20), [Numbers](https://support.apple.com/guide/numbers/quickly-calculate-a-sum-average-and-more-tan64d39ee67/mac), primary). Notion and Airtable total a column at its foot ([Notion](https://www.notion.com/help/database-properties), [Airtable](https://support.airtable.com/articles/7344081006-using-the-summary-bar-in-airtable-views), primary). Among the WordPress table plugins, wpDataTables sets decimals per column and sums, averages, least and most in the footer, recounted after a reader filters, and TablePress evaluates formulas at build and lets readers sort, search and page by default, though merged cells and sorting cannot go together ([wpDataTables](https://wpdatatables.com/faqmd/selectors-sum-avg-min-max/), [TablePress](https://tablepress.org/documentation/), primary). Among the hosted builders only WX's Table Master app lets readers sort ([Table Master](https://support.wix.com/en/article/adding-and-setting-up-the-table-master-app), primary, 17 Sep 2026). A sortable header is a button inside the `th`, `aria-sort` on the sorted column alone, and a mark that changes shape ([APG sortable table](https://www.w3.org/WAI/ARIA/apg/patterns/table/examples/sortable-table/), [aria-sort](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-sort), primary); a wide table scrolls in a box with `role="region"`, `tabindex="0"` and a name from its caption ([W3C Design System](https://design-system.w3.org/styles/tables.html), primary). `Intl.NumberFormat('nb-NO')` writes «−1 234 567,89 kr» with a no-break space and a real minus sign, and «25,6 %» ([NumberFormat](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat/NumberFormat), primary), as Språkrådet wants a hard space between groups ([mellomrom](https://sprakradet.no/godt-og-korrekt-sprak/rettskriving-og-grammatikk/mellomrom/), primary, search extract).

### Countdown

Urd: the countdown block (ELEMENTS.md #161).

| Setting | Offered by | Urd | Where |
|---|---|---|---|
| The end date and time | KB, SP, ST | Has | - |
| A time zone | KB, ST | Missing: the visitor's own time | v0.8 ER-H (the site's time zone) |
| A repeating or evergreen timer | KB, ST | Missing | Not taken: false urgency |
| What happens at the end (a message, hiding, a redirect) | KB, SP, ST | Partial: a text at the end | Hiding: v0.8 ER-H (a date window); a redirect: Not taken (ELEMENTS.md #161) |
| The units shown | KB, SP, ST | Partial: the seconds can be hidden | ER-H |
| Own words for the units | KB, SP, ST | Missing: the site language's words | Not taken: the units follow the site's language |
| A separator between the units | KB, SP | Missing | v0.8 ER-K (Small settings) |
| A box round each unit | SP, ST | Has: the «Boxes» design, or «Plain» without boxes | - |
| The units' alignment in the block | KB, SP, ST | Missing: the units start at the left | v0.8 ER-K (Small settings: the units' alignment) |
| A colour for the digits, the words and the boxes | EL (its paid version), KB, SP, ST | Missing: the digits are always the accent | v0.8 ER-K (the digits' colour); v0.8 ER-I (a background, a border and corners for the boxes) |
| A way to pause it, and what a screen reader hears | KB (a pause button, off), SP (announced or not, off) | Missing | v0.8 AC-3 (the site-wide pause, and the countdown read as one sentence) |
| Words before and after the numbers | KB | Missing | Not taken: a text above or below does it, though it stays after the day has passed |
| The end's text seen while it is written | Not found | Partial: written in the settings, seen only once the time has passed | 0.7.43.2 Editing an element («Before» and «After» beside the field; decided 23 December 2026) |

**Values.** The kind: KB a date (default), an evergreen timer of hours and minutes that resets after 30, or a repeat (off) with a daily frequency; SP a date (default); ST a due date (default) or a restart interval. The units: KB days, hours, minutes and seconds, each on; SP the same four, each on; ST the same four, each on, with two digits kept or not. The words: SP DAYS, HOURS, MINUTES and SECONDS, shown (on); ST Days, Hours, Minutes and Seconds; KB empty until set, with a word before and after the timer. The separator: SP on, a colon by default; KB a divider (off). At the end: KB none (default) or a redirect; SP the timer stays at zero (default), a redirect among its other choices; ST a message. The box: SP square (on), transparent by default, with a width per device, and the units in a column per device; ST a box (off) with a gap. The alignment: KB per device; SP centre per device; ST per device. Only KB adds a pause button (off) at the top right, and only SP sets how a screen reader hears the ticking (off). Per device: SP (alignment, box width and direction), ST (alignment, gaps), KB (alignment).

**Read again 23 December 2026.** `role="timer"` is the role a screen reader does not announce at every change; WCAG 2.2.2 (level A) asks for a way to pause what updates by itself beside other content, unless it is essential.

### Icon

Urd: the icon block (ELEMENTS.md #67).

| Setting | Offered by | Urd | Where |
|---|---|---|---|
| An icon from a library | WP, EL, KB, SP, ST, SH | Has: 56 drawn icons, characters by category or an own image, with a search in every admin language (0.7.10.6) | - |
| Size and colour | EL, KB, SP, ST, SH | Has: 8 to 400 px, a theme or custom colour | - |
| A colour for each part (the icon, the shape behind it, its edge, or each colour of an own SVG) | EL, KB, ST | Missing: one colour for the whole icon | 0.7.43.3 The pickers (icons in several colours, a row named for each part) |
| An own picture in its own proportions | EL («Fit to Size» for an uploaded SVG), SH | Has: the icon block draws an own picture in its own proportions | 0.7.43.3 The pickers (a crop or a shape for it, and an animated picture kept moving) |
| A hover colour | EL, KB, SP, ST | Missing | v0.8 ER-K (small settings: an icon's colour on hover) |
| A link, with a target | EL, KB, SP, SH | Missing | v0.8 ER-G (any block as a link) |
| A background shape (circle, square, framed) | EL, KB, SP, ST | Missing | v0.8 ER-I (icon designs with a badge background); 0.7.43.3 The pickers (a colour or an image behind an icon, cut to a shape from the shape window) |
| Rotation | WP, EL, SP, ST | Has: the frame's rotation | - |
| An accessible name, or decorative | KB, SP, ST | Partial: always decorative | v0.8 ER-G (an accessible name for an icon made a link) |
| Alignment | EL, KB, SP | n/a: the icon stands centred in its frame, which is placed freely | - |
| One stroke weight (thin, default, heavy) for every drawn icon on the site | SH | Missing | v0.8 ER-K (Small settings) |
| An icon flipped sideways | WP | Missing | v0.8 ER-K (Small settings) |

**Values.** EL's view is default, stacked or framed (default default) with the shape square, rounded or circle (default circle), and its alignment start, centre or end (default centre). The size starts at 50 px in KB and 40 px in SP, SP's colour at #333 and its rotation at 0, and SP has an accessibility mode with a description, where ST takes an aria label. WP alone flips an icon horizontally or vertically. KB sets several icons in a row in one block, and gives each a tooltip. Per device: EL (size, rotation, alignment), KB (size), SP (size, alignment) and ST (size). EL's Primary and Secondary Color change meaning with the view: stacked, the primary is the background and the secondary the icon; framed, the primary is the icon and its frame ([icon.php](https://github.com/elementor/elementor/blob/main/includes/widgets/icon.php), code, read 1 December 2026). KB colours the icon, its background and its border, and ST the icon, its shape and the shape's outline, with Multicolor, a colour for each path of an own SVG, in its premium plugin ([multicolor](https://docs.wpstackable.com/article/359-how-to-use-multicolor-for-icons), primary, search extract). SH's Horizon sets one stroke for all its drawn icons in the theme settings, «Icons» › «Stroke»: Thin, Default or Heavy (Default) ([Horizon](https://github.com/Shopify/horizon/tree/dfad90d), code).

A list with an icon per item has a section of its own, «Icon list», and an icon with a title and a text another, «Icon or info box», both below.

### Testimonial or quote

Urd: the quote block (ELEMENTS.md #31, #32, #137 and #138).

| Setting | Offered by | Urd | Where |
|---|---|---|---|
| The quote and who said it | WP, EL, KB, SP, SQ | Has: the quote and a name | - |
| A role or company | EL, KB, SP | Has: the role | - |
| A portrait, its position, its size and its shape | EL, KB, SP | Partial: a round portrait in the card design, framed, turned and finished in the image editor (0.7.29.4); no position choice | v0.8 ER-K (Small settings: the portrait's place in both looks, its size, and round or square) |
| A star rating | KB, SP | Missing | Not taken: low value |
| Alignment | WP, EL, KB, SP, ST | Missing | v0.8 ER-K (small settings: the quote's text alignment) |
| A style variant | WP, KB, SP | Partial: «Large quote» and «Card with portrait»; no plain quote with a line at its side (SP) | v0.8 ER-K (Small settings: a line at the side and no mark, as a third design) |
| Several quotes in a grid or a carousel, with autoplay | KB, SP | Missing | v0.8 ER-D (a carousel view, with a quote source) |
| The card's background, border or picture | KB, SP, ST, SQ | Partial: «As a card» on the theme's surface with a line in the accent colour | v0.8 ER-I (the quote card's background and border) |
| A quote mark: shown or hidden, its icon and size | KB, SP | Partial: «Large quote» draws a mark in the quote's colour and «Card with portrait» none, with no choice | v0.8 ER-K (Small settings: the quote mark shown or hidden, its icon and size) |
| Bold, italics and links in the quote | WP, ST | Missing: plain words | v0.8 ER-K (Small settings) |
| A link on the name or the source | EL, KB (on the picture) | Missing | v0.8 ER-G (any block as a link); Not taken: as a setting of the name |
| A font, a size and a colour for each of its words | EL, SP, ST | Missing | v0.8 DS-2 (A text style for each of a block's words, on every block) |

**Values.** EL puts the portrait aside or on top (default aside) and SP's testimonial below by default, the quote block's author picture on the left; EL aligns start, centre or end (default centre, per device) and SP's quote starts on the left. KB's testimonials start at the style basic in a grid of one column at each of six breakpoints, with a carousel waiting 7 s and a 400 ms transition, a rating of 5 and a quote icon of 50 px; SP's carousel plays by itself every 2 s with arrows and dots, one column on every device, stacking on tablets and below by default, with equal heights as a switch. WP's quote styles are default and plain. SP's quote shows a Tweet link by default (Not taken in Urd, ELEMENTS.md #31). Per device: EL (alignment), KB (columns), SP (columns, spacing) and ST (the container's width).

### Counter or stats

Urd: the stats block (ELEMENTS.md #115, #117 and #122).

| Setting | Offered by | Urd | Where |
|---|---|---|---|
| The start and end number | EL, KB, SP | Partial: it always counts from 0 | v0.8 ER-C (a start number) |
| Prefix and suffix | EL, KB, SP, ST | Has | - |
| The duration | EL, KB, SP, ST | Missing: 1.2 s | v0.8 ER-C (a count-up duration) |
| A thousands separator and decimals | EL, KB, SP | Partial: the number is kept as typed; no choice of the separator, the decimal mark or the number of decimals, and a typed thousands mark is read as a decimal while it counts | v0.8 ER-C (the figure written in the site's language) |
| A title, its tag and its position | EL, KB, SP, ST | Partial: a label under the number | Not taken: the label's place follows the design |
| An icon above the number, or a shape behind it | SP, ST | Missing | v0.8 ER-C (an icon above the figure) |
| A bar or circle | EL, KB, SP, ST | Missing | v0.8 ER-C (a progress bar and ring) |
| The number's colour and size | EL, KB, SP, ST | Missing | v0.8 ER-C (the figure's colour and size) |
| The alignment of the number and its title | EL, KB, SP, ST | Missing: centred in every design | v0.8 ER-K (Small settings: the stats block's alignment) |
| The gap between the number and its words | EL, SP | Missing: the design's own | No place: the design sets it |
| A colour under the pointer | KB | Missing | No place: the figure is not pressed |

**Values.** The count runs from 0 to 100 in EL and KB and from 0 to 80 of 100 in SP, over 2 s in EL, 2.5 s in KB and 1.5 s in SP (Urd 1.2 s). EL's thousands separator is default, dot, space, underline or apostrophe, SP's starts as a comma, and KB keeps 2 decimals by default. EL's title tag is h1 to h6, div, span or p (default div), placed before, after, at the start or at the end. KB's bar is a line, a circle, a semicircle or a line mask (5 stars by default), easing in, out, in and out or linear (default in and out), and fills only once in view; SP's layout starts as a number, with a circle (230 px, a stroke of 8) and a bar beside it; EL's progress bar takes the types default, info, success, warning and danger. Per device: EL (the title's position and alignment, the number's alignment), KB (the title's and the number's alignment), SP (alignment, icon size) and ST (bar thickness, text alignment).

### Timeline

Urd: the timeline block (ELEMENTS.md #123). Only Spectra and Stackable have a timeline.

| Setting | Offered by | Urd | Where |
|---|---|---|---|
| The line on one side, or alternating | SP, ST | Has: «Line on the left» and «Alternating sides» | - |
| An icon per item, and the dot's size and colour | SP, ST | Partial: a filled dot or a ring, in the accent colour | v0.8 ER-C (an icon or picture per event) |
| The line's colour and thickness | SP, ST | Partial: the colour | v0.8 ER-K (Small settings) |
| The gap between items | SP, ST | Missing | v0.8 ER-K (Small settings) |
| A heading level for the titles | SP | Missing | v0.8 ER-C (the timeline's settings) |
| A background, a border and corners on each event's card | SP, ST | Partial: «Alternating sides» draws the events as cards in one look | v0.8 ER-I (box styles on more blocks) |
| Bold, italics and links in an event's text | ST | Missing: plain words | v0.8 ER-K (Small settings) |
| A colour for the event in focus while the page scrolls | SP | Missing | Not taken: little use |

**Values.** SP: the line in the centre per device, 3 px wide in #eee with a fill colour (#0693e3) and its icon's colours on focus; an icon per event (calendar-days, 12 px per device) in a connector 35 px wide per device; gaps of 10 px across and 15 px down per device; a date in «F j, Y»; the titles as H4; the events stacked from tablet width; and a timeline drawn from posts (6 posts, an excerpt of 15 words). ST: the line's position, thickness, offset and gap, a dot's size and rounding, an accent colour and a background colour.

Only Spectra formats a date per item and stacks the line on phones; Urd's year is free text, and the alternating design turns into one line on a narrow block.

### Social or share

Urd: the links block (ELEMENTS.md #142 and #143).

| Setting | Offered by | Urd | Where |
|---|---|---|---|
| A list of networks, each with its address | WP, EL, SP, SQ, SH | Has: the site's links, registered once, and the block's own | - |
| Brand colours or own colours | WP, EL, SP, SQ | Partial: one colour for every icon | v0.8 ER-I (links designs with brand colours) |
| A background shape (square, rounded, circle, pill) | WP, EL, SP, SQ | Missing | v0.8 ER-I (the same) |
| Size and spacing | WP, EL, SP, SQ | Partial: size 24 to 64 px | v0.8 ER-I (the same) |
| Alignment and layout | WP, EL, SP, SQ | Missing | v0.8 ER-I (the same) |
| The name beside each icon | WP | Has: the «Icon and name» design | - |
| Hover colours for the icon and its background | EL, SP | Partial: the icon brightens under the pointer, with no colour of its own | v0.8 ER-K (Small settings: hover colours on the links block) |
| A border and padding around each icon, and a movement on hover | EL | Missing | v0.8 ER-I (links designs with a circle or square around each icon) |
| A new tab as a choice | WP, EL | Partial: every link that leaves the site opens in a new tab | Not taken: as a choice; a link that leaves the site opens in a new tab by design |
| A colour of its own on one link | EL, SP | Missing: one colour for every icon | v0.8 ER-I (links designs) |

**Values.** WP's styles are default, logos only and pill shape; EL's shape is square, rounded or circle (default rounded), its colour Official Color or a custom one for all the icons or per icon, and its columns run from auto to 6 (per device), with a padding, a border and its corners per device, and on hover two colours, a border colour and an animation; SQ draws no border, a square, a circle or a rounded square in Knockout, Outline or Solid with a thickness, in sizes XS to XL. SP's icons start at 30 px with a gap of 10, and EL's spacing at 5. WP shows the names and opens a new tab only when asked (both off by default). SP's share block lies horizontally by default and takes a picture in place of an icon. SQ keeps one list for the site that knows about 40 networks, draws any other address or an email with a plain link or mail icon and takes no icon pictures of the owner's own, reordered by a drag, with a «Show Social Icon» switch ([social icons](https://support.squarespace.com/hc/en-us/articles/205814598-Adding-social-icons), primary, 19 Oct 2026); SH's Dawn has nine fixed fields, Facebook, Instagram, YouTube, TikTok, X, Snapchat, Pinterest, Tumblr and Vimeo ([Dawn](https://github.com/Shopify/dawn/blob/258f00f/config/settings_schema.json), code, read 19 Oct 2026). Per device: EL (size, spacing, columns, alignment) and SP (size, gap, alignment).

Sharing the current page (Spectra's social share) was removed from the links block in its version 2, since the share links led nowhere a visitor wants (ELEMENTS.md #143).

### Navigation or menu

Urd: the menu, set in the Nav panel (ELEMENTS.md #80 to #83).

| Setting | Offered by | Urd | Where |
|---|---|---|---|
| An item's label and link | WP, KB, SQ, SH | Partial: a page and a spot on it, a web address, email, phone or a file (0.7.27); no link to one collection entry | v0.8 entry pages |
| A new tab and rel per item | WP, KB | Has (0.7.27) | - |
| A description or title per item | WP, KB | Has: a one-line description, shown in the submenus and the mobile menus (0.7.13.21) | - |
| A description's own colours, type, spacing and place, set apart for the item and in its dropdown | KB | Partial: the description in the menu's colours and type, under the item's label | 0.7.43.9.15 (a menu entry's custom design) |
| The menu's font, size and case, set once for the whole menu | SH, SQ | Partial: «Text size» for the whole menu, 12 to 28 px; no font, weight or capitals | 0.7.43.9.27 (The menu's letters: «Font», «Weight» and «Capitals» for the whole menu, decided 16 December 2026) |
| Submenus that open on hover or on a click | WP, WS, KB, SQ | Has: hover, hover closed by a click, or click only | - |
| More than one submenu level | WP, KB, SH | Has: three levels under the bar (0.7.30.6), the second beside the panel or as a headed group in columns and the flyout (0.7.13.21) | - |
| The submenus' text size, set apart from the bar's | SH | Missing: the submenus take the menu's text size | Not taken: they follow the menu's text size (decided 16 December 2026) |
| The submenus' colours, set apart from the bar's for every submenu | SH | Missing: the submenus take the menu's background, and «Pill items» a pill colour | Not taken: the colours follow the menu's background, and the five submenu designs carry the rest (decided 16 December 2026) |
| A phone menu behind a button | WP, KB, SQ, PL | Has: a panel below the bar or a full-screen sheet; the button's drawing and word chosen (0.7.13.21); the items' alignment, the submenu arrow, and the bar alone beside the sheet with its tools in the sheet's foot (0.7.13.17) | - |
| The current page marked, and an on-page link marked while its section is in view | WS, KB, SQ | Missing | v0.8 AC-10 (the current page marked, and a menu link to a spot marked while its section is in view) |
| The gap between items | KB, SQ, PL | Has: the item spacing | - |
| The submenu arrow: shown, and its look | WP, KB, SQ | Partial: an arrow on every item with a submenu, shown or hidden in the phone menu (0.7.13.17); no look of its own | v0.8 ER-O (an image as the submenu arrow, with an open animation) |
| A mega menu: a wide panel with columns, pictures and icons | KB, SH | Partial: submenus in one to four columns and a full-width flyout, the second level as headed columns (0.7.13.21); no pictures or icons in the panel | Not taken: pictures or blocks in the panel until a real site needs one (ELEMENTS.md #81) |
| The phone menu as a drawer from one side, with its width | KB | Partial: «Full screen» enters from the top, the bottom, the left or the right, or fades in; no drawer narrower than the screen | v0.8 ER-G (the phone menu as a drawer from one side, with its width) |
| The page behind the drawer dimmed, in a colour of its own | KB | Missing | v0.8 ER-G (the phone menu as a drawer, the page behind it dimmed in a colour of its own, black at 60 % to start; decided 16 December 2026) |
| The phone menu's own padding, border and corners, and its items at the top, the middle or the bottom | KB | Partial: the full-screen sheet's background and the items' alignment across | Not taken: the panel takes the menu's look, and colours of its own are v0.8 ER-O (decided 16 December 2026) |
| A delay before a submenu opens or closes on hover | WS | Partial: a fixed close delay of 250 ms, with no setting | v0.8 ER-G (a delay before a submenu opens or closes) |
| The menu button's size and line thickness | KB, SQ | Missing: the drawing at one size | v0.8 ER-G (the menu button's size and line thickness) |
| The menu button's and the close button's own colours, background, padding, border and corners | KB, WP (the close button) | Missing: both in the menu's text colour | Not taken: they follow the menu's text colour, and their size and thickness are v0.8 ER-G (decided 16 December 2026) |
| The close button as an icon, a word or both | WP | Partial: a cross | Not taken: the menu button has its word, and the cross says itself (decided 16 December 2026) |
| Lines between the phone menu's items | SH | Missing | Not taken: the submenu design «Underline list» draws them in the submenus (decided 16 December 2026) |
| The width at which the menu folds behind its button | EL, WF, PL | Missing: the menu folds behind its button by itself when its links do not fit | Not taken: the menu folds by itself when the links do not fit (decided 16 December 2026) |
| The phone menu's colours of its own | WP, KB, SH, Klubbnettside | Partial: the full-screen sheet's background, opacity, blur and text colour; none for the panel below the bar | v0.8 ER-O (own nav colours for the desktop and the phone) |
| A menu item put in a quick menu on phones | Klubbnettside | Missing | Not taken: the phone menu holds the desktop's items (30 November 2026) |
| An item that only groups the items under it, not clickable | KB, SQ (a dropdown folder), Spond (a category) | Partial: «No link (only opens the submenu)» on an item that already has a submenu | 0.7.43.9.11 (Pages as the menu's tree: «New» makes a submenu) |
| An item's own text colours: normal, hover and current | KB | Missing | 0.7.43.9.15 (a menu entry's custom design) |
| An item's own type: size, weight, case and more | WP, KB | Missing | 0.7.43.9.15 (a menu entry's custom design: size and weight) |
| An icon or a picture on an item, or the icon alone | KB | Missing | 0.7.43.9.15 (a menu entry's custom design) |
| A highlight label on an item, a badge | KB | Missing | 0.7.43.9.15 (a menu entry's custom design) |
| An item hidden on phones or on desktops | WP, KB | Missing | 0.7.43.9.15 (a menu entry's custom design: «Shown on») |
| An item's own box: background, border, corners, shadow and spacing | KB | Partial: «Shown as» «Button» on an item of the top level | 0.7.43.9.15 (a menu entry's custom design) |
| An item's own dropdown: its design, width, alignment, colours, corners, shadow and lines, and opening on a click | KB | Missing: one design, way of opening and number of columns for every submenu | 0.7.43.9.15 (a menu entry's custom design: the design, the opening and the columns); Not taken: its own width, alignment, colours, corners, shadow and lines, since the colours follow the menu's background and the five submenu designs carry the rest (decided 16 December 2026) |
| An item shown only under conditions | KB | Missing | Not taken: one menu for every visitor, and «Shown on» covers the phone and the screen (decided 16 December 2026) |
| The items spread over the whole bar | WP, EL | Missing: the items stand at the left, in the middle or at the right («Menu placement») | Not taken: left, centred and right cover it (decided 16 December 2026) |
| Items filled by themselves from a page's subpages | WP | Missing | Not taken: the menu's tree is the pages' tree (0.7.43.9.11, decided 16 December 2026) |
| A password on a menu item | Klubbnettside | Missing | Not taken: a static site has no sign-in (FEATURES.md «Password-protected site or pages») |

**Values.** Submenus: WP open on hover, on a click or always (hover), with an arrow (on), nested up to 5 levels; KB opened by a click (off), a mega menu (off) 400 px wide per device with a picture or an icon per item, and a highlighted label; SQ on hover, one level, the dropdown icon's style, size, thickness, spacing and roundness set for the whole site, a fixed arrow on phones; SH two levels under the top item, drawn as dropdowns or a mega menu with columns and promotional pictures; WS a delay before a submenu opens, and a shorter one when the pointer moves between items. The phone menu: WP an overlay on phones (default), its button the «handle» drawing (on), its close button an icon, a word or both (icon); KB an off-canvas panel sliding from the left per device, 400 px wide per device, its button's icon 25 px per device with lines of 2 px, and a close icon of the same size; SQ the menu folding behind an icon whose style and thickness are set, when the links do not fit; PL a breakpoint of its own; SH's Horizon the phone menu as an accordion («Accordion», off) with its first group open («Expand first group», off) and lines between the items («Dividers», off) ([header menu](https://github.com/Shopify/horizon/blob/dfad90d/blocks/_header-menu.liquid), code, read 19 Oct 2026); Klubbnettside colours of the phone menu's own («Mobilmeny») ([farger og logo](https://klubbnettside.no/support/grunnleggende/farger-og-logo), primary, undated), and a switch per menu item that puts it in a quick menu on phones, and an optional password per item ([meny og innhold](https://klubbnettside.no/support/grunnleggende/meny-og-innhold), primary, undated; the password from the research archive of 28 November 2026). The phone menu's look: KB dims the page behind its off-canvas panel (black at 60 %) and gives the panel a background, padding, a border, corners and its items' place across (left) and down, and its button and its close icon each colours with their hover, a background, padding, a border and corners, all per device; WP's close button takes colours, type, padding and a border beside its icon or word; SH's Horizon gives every drawer on the site one background, text and border colour ([Horizon's settings](https://github.com/Shopify/horizon/blob/dfad90d/config/settings_schema.json), code, read 19 Oct 2026), and its header menu a «Navigation bar» switch (off) with a background and a text colour, whose drawing the theme's settings do not say (header menu, above). The fold: EL folds the menu at the phone, the tablet or never, and WF at a breakpoint it is given, with an easing and a time ([SURVEYS.md](SURVEYS.md#the-navigation-bar-what-the-builders-offer-for-its-size-16-september-2026)). The menu's letters: SH's Horizon sets the menu's font as Body, Subheading, Heading or Accent (Heading), its top level at 10, 12, 14, 16 or 18 px (16), its submenus Small, Medium or Large (Medium) and its case as typed or in capitals (header menu, above); SH's Dawn gives the submenus a colour scheme apart from the bar's («Menu color scheme») ([Dawn](https://github.com/Shopify/dawn/blob/258f00f/sections/header.liquid), code, read 19 Oct 2026); SQ sets the menu's font, size and colour once in the site's styles and always underlines the current item ([styling navigation](https://support.squarespace.com/hc/en-us/articles/205816038-Styling-navigation), primary, 19 Oct 2026). An item's extras: KB's description takes colours for the normal, hover and current states, its own type, spacing and place, set apart for the item and in its dropdown, and its highlight label (the badge) its words, colours, type, an icon, spacing and a side, per device; WP's page list fills the menu by itself from a parent page's subpages; WP spreads the items over the bar with its justification «space-between» or «stretch», and EL with «stretch». Link kinds: SQ a web address, a file, email, phone, or a collection filtered by a category or a tag; SH the home page, search, collections, products, pages, blogs, posts, policies, the customer's account pages, web addresses and email. Per device: KB (its link colours, dropdowns, mega menu and off-canvas panel); none in WP, WS or PL.

Only Kadence offers a highlighted label on an item; only Gutenberg sets the overlay's colours and a limit on nesting.

### Header and footer

Urd: the menu and the footer, set once for the site (ELEMENTS.md #11 and #12). Only Kadence ships a header builder in the code read: rows with a layout, a background and a transparent version, a border, a minimum height, a maximum width, and the gap and vertical alignment of their items, with sections and columns placed in them. Gutenberg keeps a header or a footer as a template part with an area and a tag. SQ and SH set their headers and footers as their help centres describe them (read on 19 October 2026).

| Setting | Offered by | Urd | Where |
|---|---|---|---|
| A layout: where the logo, the menu and the tools stand, set apart for the phone | KB, SQ, SH | Partial: six variants (a bar, three floating shapes, a side column on the left or the right) with «Menu placement», and the phone's own layout and logo place, «In the middle» among them; on a desktop the logo always stands at the start of the bar | v0.8 ER-G (The bar in two rows: the logo in the middle over the entries, decided 16 December 2026); the logo in the middle or at the end of a bar in one row to be weighed with it |
| The header in two rows: the logo above the menu, or the menu, the search and the language each in the top or the bottom row, with a colour per row and a line between | SH | Missing: in a bar across the top, the logo, the menu and the tools share one line | v0.8 ER-G (The bar in two rows: a seventh form of the menu, the logo in the middle over the entries, decided 16 December 2026); a colour per row and the line between to be weighed with it |
| A sticky header: always, on scrolling up, or not at all | KB, SQ, SH | Has: «Sticky menu», and «On scrolling» as «Always show», «Shrink the menu» or «Hide, show on scroll up» | - |
| A header laid over the first section, transparent until the page scrolls | KB, SQ | Has: «Place the menu on top of the top section» and «Transparent at the top of the page», for the whole site | - |
| A logo and link colours of the header's own while it is stuck | KB | Missing | Not taken: the transparent header's own logo and text colour are v0.8 ER-G (decided 16 December 2026) |
| The header's colour changing once the page scrolls | WX | Partial: «Transparent at the top of the page» turns to the menu's background as the page scrolls | Not taken: the change from transparent to the background covers it (decided 16 December 2026) |
| The header's height and width, full or inset | KB, SQ, SH | Has: four size steps with «Thickness» and «Side padding», «Align to content width», and the phone's own values | - |
| A minimum height and a maximum width for the header | KB | Missing: the height follows «Size» and «Thickness» | Not taken: thickness is padding ([ADR-0023](../adr/0023-navigation-bar-sizing.md); decided 16 December 2026) |
| A space under the header | SH | Missing | Not taken: the first section sets its own space (decided 16 December 2026) |
| The site title's font set apart for the phone | SQ | Partial: «Name size» on the phone; no font of its own there | Not taken: the name keeps the site's font on the phone, its size set apart (30 November 2026) |
| The logo hidden on the front page | SH | Missing | Not taken: the front page can go without the menu («Show on pages»; decided 16 December 2026) |
| The logo's link switched off, or opened in a new tab | WP | Missing: the logo always links to the front page | Not taken: it leads to the front page, as visitors expect (decided 16 December 2026) |
| A background: a colour, a gradient or a picture | KB, SQ, SH | Partial: the sections' background layers behind the menu, where an image's «Cover» and «Show all» do nothing | 0.7.43.9.31 (A background layer's new settings: the image's «Fit» kept with the layer, in the menu and the footer too; decided 23 December 2026) |
| A border and a shadow | KB, SQ, SH | Has: «Border» at the bottom, the top, both or all sides, with its width and colour, and «Shadow» soft or strong | - |
| The shadow's distance, blur and spread | SQ | Missing: «Shadow» soft or strong | Not taken: «Soft» and «Strong» cover it (decided 16 December 2026) |
| A button in the header, in one of the site's button styles | KB, SQ | Partial: a menu item «Shown as» «Button», filled in the accent colour (0.7.13.21); no choice of the button's style | The style of the button to be weighed with 0.7.43.9.15 (a menu entry's custom design: «Shown as» with the entry's own colours) |
| A cart in the header with its count, and its icon | SQ, SH | Partial: the basket in the tool cluster with its count, in one drawing | v0.8 ER-D (an icon choice for the basket button: cart, basket or bag) |
| The cart's size and border, its count's own colours, a «0» while it is empty, and a floating cart while the header's is hidden | SQ, SH | Partial: the basket drawn as the menu's other tools, its count in the accent colour and hidden while the basket is empty | Not taken: the count takes the accent colour and is hidden while the basket is empty, and the «Basket» block stands on any page (decided 16 December 2026) |
| Social links in the header, with their icon style and colour | SQ | Partial: «The site's links» as icons in the tool cluster, in the menu's text colour; no icon style or colour of their own | The icons' style and colour to be weighed with v0.8 ER-I (links designs with brand colours and a shape around each icon, as for the site's links in the footer and the links block, ELEMENTS.md #142) |
| Promoted links and sponsors in the header, up to four of each | Pitchero | Missing | Not taken: a menu item «Shown as» «Button», and the sponsors in a section (decided 16 December 2026) |
| A country or region selector in the header or the footer | SH | Missing | Not taken: Urd has no markets (decided 16 December 2026) |
| Search in the header | SH | Missing | v0.8 site search (to be weighed) |
| A language switcher | SQ, SH | Missing | After v1.0: multilingual content |
| An account or sign-in link | SQ, SH | Missing | Not taken: server; link out (FEATURES.md «Member accounts (sign-up and login)») |
| The header or the footer kept off chosen pages | SQ | Has: the menu kept off chosen pages, hidden or reached by the pointer at the top edge, a ghost there or a pull tab (0.7.13.21); the footer hidden per page | - |
| An announcement bar above the header | SQ, SH | Partial: one message with a link, closed by the visitor, following the menu or scrolling away, kept off chosen pages (0.7.13.5); no bold, italic or links in the words, and one message | v0.8 ER-N (Announcement content: bold, italic and links, several messages that rotate) |
| The announcement's font, size, weight, letter spacing and case | SH | Partial: a text colour for the bar; the words in the site's type | v0.8 ER-N (The bar's look: a text size and a font of its own); Not taken: the weight, the letter spacing and capitals (decided 16 December 2026) |
| The announcement bar's width and padding | SH | Missing | Not taken: a text size and a font of its own come instead (v0.8 ER-N; decided 16 December 2026) |
| A line under the announcement bar, and social icons in it | SH | Missing | Not taken: the site's links stand in the menu's tools and in the footer (decided 16 December 2026) |
| A footer built from sections and blocks | WP, SQ | Partial: ten footer templates with link columns, a link row, a bottom line, the legal line, the site's links, a call to action or a newsletter field and a background | After v1.0: synced global blocks (a synced section as the footer) |
| Menus, a newsletter field and social links in the footer | SQ, SH | Has: link columns, a link row, a newsletter field and the site's links | - |
| The footer's colours: a colour scheme, or a background and a text colour | SH | Partial: a background of the sections' layers; the words always in the theme's text colour | 0.7.43.9.28 (The footer's colours, space and width: «Section theme», a background lying over the theme's colour; decided 16 and 20 December 2026) |
| A space above and below the footer | SH | Missing: about 42 px above and 22 px below, fixed | 0.7.43.9.28 (The footer's colours, space and width: «Space above» and «Space below», «Auto» first) |
| The footer's width: the page's or the window's | SH | Partial: the background as wide as the window, the content at most 1080 px wide whatever the site's content width | 0.7.43.9.28 (The footer's colours, space and width: «Align to content width», the site's content width); the content as wide as the window to be weighed with it |
| A colour of its own for one menu in the footer | SH | Missing | Not taken: 0.7.43.9.28 colours the whole footer (decided 16 December 2026) |
| The gap between the footer's parts, and lines between them with a thickness and a colour | SH | Missing: set by the footer's design | Not taken: the ten designs set them (decided 16 December 2026) |
| A footer menu's space between its links, and a text style for its heading and its links | SH | Partial: a heading on each column; the space and the type set by the footer's design | Not taken: the ten designs set them (decided 16 December 2026) |
| The copyright's and the policy links' colour, size and case | SH | Missing: set by the footer's design | Not taken: the ten designs set them (decided 16 December 2026) |
| The policies opened in a pop-up | SH | Missing: the policies are pages of the site | Not taken: they are pages with an address of their own (decided 16 December 2026) |
| Payment icons in the footer | SH | Missing | Not taken: the checkout shows the ways to pay (decided 16 December 2026); payment marks beside the checkout are v1.1 SHOP-9 |
| A footer menu folded under its heading on phones, with a caret or a plus and lines between | SH | Missing: the columns stand open on a phone, one under the other | v0.8 ER-G (The footer's columns on phones: «Open» or «Folded», each column's heading opening its links, built on `<details>`; decided 16 December 2026) |
| The cart as a word in the header (up to 10 characters) | SQ | Partial: the basket's word shows only beside its icon in the full-screen menu's foot | v0.8 ER-G (the cart as a word in the menu bar) |
| A transparent header chosen per page type (home, product, collection), each with its own logo and text colour | SH | Partial: «Transparent at the top of the page» for the whole site | v0.8 ER-G |
| The header's tools (search, account, basket) as icons or as words, with the words' font, size and case | SH | Partial: the tools as icons | v0.8 ER-G |
| The phone menu opening its first group | SH | Missing | v0.8 ER-G |
| A logo of its own on the phone: another picture, its height and its place in the bar | SQ, SH, Klubbnettside | Partial: the logo's place in the bar on a phone («At the start», «In the middle» or «Hidden»), what of it «Shows» there, and its «Picture height» and «Name size» there; no picture of its own | v0.8 CV-6 (The phone settings the field has: a logo picture of its own on the phone) |

**Values.** KB: each row's layout, background and transparent background, border and rounding, padding, margin, minimum height and maximum width per device, and its items' gap (xs) and vertical alignment per device; a logo, link colours and button colours of their own for the sticky and the transparent header. WP: a template part's area and tag; the site logo a link (on), opened in the same tab or a new one. WX: the header's background changing once the page has scrolled («Color while scrolling») ([SURVEYS.md](SURVEYS.md#the-navigation-bar-what-the-builders-offer-for-its-size-16-september-2026)). Pitchero: up to four promoted links and up to four sponsors in its header builder ([header](https://help.pitchero.com/knowledge/header), primary; the research archive of 28 November 2026). SQ: a layout, a height and a full or inset width, set apart for the desktop and the phone; a logo of the phone's own with a height of its own there ([adding a site logo](https://support.squarespace.com/hc/en-us/articles/205812698-Adding-a-site-logo), primary, 19 Oct 2026), and the site title's font and size set apart for the desktop and the phone ([site title](https://support.squarespace.com/hc/en-us/articles/205815838-Add-a-site-title), primary, 19 Oct 2026); a fixed header, «Basic» or «Scroll back»; a solid, gradient or adaptive background; a drop shadow and a border; a button in the primary, secondary or tertiary style, an account login, social links with their icon style and colour, a cart, and a language switch; the cart as a cart, a basket or a bag, or up to 10 characters of text, with its size, border and count, the count shown with a «0» or not, and a floating cart while the header's is hidden ([cart icon](https://support.squarespace.com/hc/en-us/articles/360001038687-Customize-your-store-s-shopping-cart-icon), primary, 19 Oct 2026); the header and the footer hidden on chosen pages; the footer made of block sections; the announcement bar with bold, italic and links, the whole bar a link, closed by the visitor, on every page but cover pages. SH: a logo width, the menu as dropdowns or a mega menu, search, an account icon, a cart icon with a bubble, country or region and language selectors, sticky always or on scrolling up, and a colour scheme; the announcement bar with up to 12 messages stepped by arrows or rotating, a separator line and social icons; the footer with menus, an email sign-up, social icons, payment icons and policy links. SH's themes, read from their code: Horizon's logo 36 px high on the desktop and 28 px on the phone (12 to 100 px), its logo block a size of the phone's own in px or % behind «Custom mobile size» (off), and a footer menu shown as an accordion on phones («Show as accordion on mobile», off) with a caret or a plus and lines between the items; Dawn's logo centred or on the left on phones («Mobile logo position», centre) ([Horizon](https://github.com/Shopify/horizon/tree/dfad90d), [Dawn](https://github.com/Shopify/dawn/blob/258f00f/sections/header.liquid), code, read 19 Oct 2026). Horizon's header: the logo at the left, in the middle or at the right (middle); the menu, the search and the country and language selectors each placed in the top or the bottom row, with a background and a text colour for each row and a line between them of 0 to 5 px (0); the height Compact or Standard (Standard) and the width the page's or the window's; a bottom border of 0 to 5 px (0) with its colour; the search, the account and the cart as icons or as words (icons), the words with a font, a size of 12 to 18 px and a case; the cart's count in colours of its own; a transparent header on the front page, the product pages and the collections, each with an inverse logo and a text colour; and the logo hidden on the front page (off) ([header](https://github.com/Shopify/horizon/blob/dfad90d/sections/header.liquid), [logo](https://github.com/Shopify/horizon/blob/dfad90d/blocks/_header-logo.liquid), code, read 19 Oct 2026). Dawn's header: the logo top left, top centre, middle left or middle centre (middle left), a colour scheme for the header and another for its menu, and a space under the header of 0 to 100 px in steps of 4 (0) (Dawn, above). The announcement bar: Horizon's the page's or the window's width, a background, a line under it of 0 to 5 px (0), a padding of 0 to 100 px (15 above and below) and a new message every 2 to 10 seconds (5), each message with a font (Body), a size, a weight from Thin to Black, a letter spacing (Tight, Normal or Loose), a case and a text colour; Dawn's rotating every 3 to 10 seconds (5) when asked (off), with a colour scheme, a separator line (on), social icons (off) and country and language selectors (off) ([announcements](https://github.com/Shopify/horizon/blob/dfad90d/sections/header-announcements.liquid), [announcement](https://github.com/Shopify/horizon/blob/dfad90d/blocks/_announcement.liquid), [Dawn's bar](https://github.com/Shopify/dawn/blob/258f00f/sections/announcement-bar.liquid), code, read 19 Oct 2026). The footer: Horizon's background (the theme's text colour), a space above and below of 0 to 100 px (20), the page's or the window's width and a gap between its parts of 0 to 100 px (0); its bottom row a gap of 24 px and a line of 0 to 5 px (1) with its colour; a footer menu with a heading, a space between its links of 0 to 50 px (12), a text style for the heading and for the links, and a background and a text colour of its own; the copyright and the policy links each a text colour, a size of 10 to 18 px (12) and a case, and the policies opening in pop-ups ([footer](https://github.com/Shopify/horizon/blob/dfad90d/sections/footer.liquid), [policies and links](https://github.com/Shopify/horizon/blob/dfad90d/sections/footer-utilities.liquid), [menu](https://github.com/Shopify/horizon/blob/dfad90d/blocks/menu.liquid), code, read 19 Oct 2026). Dawn's footer: a colour scheme, a space above and below of 0 to 100 px in steps of 4 (36) and a margin above (0), with payment icons, policy links and country and language selectors as switches (on) ([Dawn's footer](https://github.com/Shopify/dawn/blob/258f00f/sections/footer.liquid), code, read 19 Oct 2026). Klubbnettside: a menu logo for a computer and another for phones ([farger og logo](https://klubbnettside.no/support/grunnleggende/farger-og-logo), primary, undated). Per device: KB (most row settings); SQ (layout, height and width, the logo and the site title); SH (the logo's size and place, the footer menu as an accordion); Klubbnettside (the menu logo).

The menu's own settings (its items, submenus and phone menu) are in Navigation or menu above. Only SH puts payment icons in the footer, and only Kadence gives the sticky and the transparent header a logo and colours of their own, while SH's Horizon has an inverse logo for a header laid over the first section ([Horizon](https://github.com/Shopify/horizon/blob/dfad90d/config/settings_schema.json), code, read 19 Oct 2026).

### Container or section

Urd: the section (ELEMENTS.md #1 and #2).

| Setting | Offered by | Urd | Where |
|---|---|---|---|
| The HTML tag | WP, EL, WS, KB, SP, GB | Partial: always a section | v0.8 AC-2 (a section's own landmark tag: header, article, aside or footer) |
| The content width, boxed or full | EL, BI, KB, SP, ST, SQ, SH | Has: the site's content width, and a section's own in Properties: the site's, full, or a width in px (0.7.10.20) | - |
| A minimum height, or the screen's height, with a height of its own on the phone | WP, EL, KB, SP, SQ | Partial: any CSS length and dragged edges, and on the phone «Room above the blocks» and «Room below the blocks»; no height of its own there | v0.8 CV-3 (A section as tall as the window: a section's height of its own on the phone, as rows or the window's height) |
| A flex or grid layout with gaps | WP, EL, PK, KB, SP, GB, SQ | n/a: free placement; «Change layout» offers six layouts | - |
| Vertical alignment of the content | WP, EL, KB, SP, SQ | n/a: free placement | - |
| A background image, video, gradient and overlay, with a background of its own on the phone | WP, EL, KB, SP, SQ, SH, WX | Partial: eight layer types; on the phone the desktop's background, a video's poster standing in only under reduced motion | v0.8 CV-6 (The phone settings the field has: a section background of its own on the phone, a picture with its own focal point, and a colour or a gradient of its own there, decided 23 December 2026); 0.7.43.9.31 (A background layer's new settings: a still image in place of a background video on phones, decided 23 December 2026) |
| A parallax or fixed background | WP, EL, KB, SP, ST, SQ, GJ | Partial: a parallax with a strength on the image and video layers; no picture that stays still while the page scrolls | 0.7.43.9.31 (A background layer's new settings: «While the page scrolls» as «Follows», «Stays still» or «Parallax» on an image; decided 23 December 2026) |
| A layer hidden without being removed (WF, Figma), and a blend mode for a layer (EL, KB, SP, ST, DV) | WF, EL, KB, SP, ST, DV, Figma | Missing: a layer is removed, and its strength alone mixes it with those behind it | 0.7.43.9.31 (A background layer's new settings: an eye on the layer's row, and «Blend mode» on every kind; decided 23 December 2026) |
| A gradient's shape and colours, and gradients saved for use again | WX, EL, KB, SP, WP, Figma | Partial: linear or radial, its colours at places on a bar with an opacity each; no conic or diamond shape, and none saved | 0.7.43.9.31 (A background layer's new settings: saved gradients, a layer keeping its own copy; decided 23 December 2026); v0.8 BE-5 (a mesh gradient); Not taken: a conic gradient (decided 23 December 2026) |
| A background image's size, repeat and place | WP, EL, GJ, KB, SP | Partial: «Plain» or «Tile», a size of 10 to 400 %, and a place dragged on a pad or set by two sliders; no named places and no repeat along one axis; «Cover» and «Show all» work out a size once, from the section, and do nothing in the menu, in the footer and on «Hero over a photo» | 0.7.43.9.31 (A background layer's new settings: «Fit» kept with the layer as «Cover», «Show all», «Own size» or «Tile», and nine places to press; decided 23 December 2026); Not taken: a repeat along one axis and a picture fixed to its own scroll, much detail for little use (decided 23 December 2026) |
| A colour over the background image itself, with its strength | WP, EL, KB, SP, ST | Partial: a colour layer laid over everything behind it; none that belongs to the image | 0.7.43.9.31 (A background layer's new settings: «Overlay» on the image, which goes with it when it is moved or hidden; decided 23 December 2026) |
| A background video played once, its speed, and whether it plays on phones | EL, SQ, WX | Missing: the file loops at its own speed, on phones too, its poster standing in only under reduced motion | 0.7.43.9.31 (A background layer's new settings: «Plays» in a loop or once, four speeds from 0.5× to 2×, and the poster as a still image on phones; decided 23 December 2026) |
| A background gallery that fades or slides, loops or ends, with arrows, dots and a pause | EL, KB | Partial: a cross-fade in a loop with its seconds and its transition time; no slide, no end, no arrows, dots or pause | 0.7.43.9.31 (A background layer's new settings: cross-fade or slide in four directions, in a loop or once, for the style that fills the background; arrows and dots, which bring a pause button with them, in a section alone, not in the menu or the footer; decided 23 December 2026); v0.8 AC-3 (a site-wide pause for motion) |
| A background set in from the section's edges with a coloured border, art shuffled by a press, and words that turn light or dark after the background | SQ, WP | Partial: «Shuffle» on the places in the image gallery alone | Not taken: a box block makes the border, the gallery shuffles its own places, and the section theme sets the words' colour (decided 23 December 2026) |
| Shape dividers at the top and bottom, laid over the content, with a line along the edge | EL, KB, SP, SQ | Partial: five shapes with height, colour, mirror and invert; none over the content, and no line along the edge | v0.8 BE-3 (more shapes, a divider over the content, and a line style for its edge) |
| A link on the whole container | EL, KB, SP | Missing | v0.8 ER-G (a section or a group of blocks as one link) |
| Text and link colours inside, or a colour theme per section | WP, EL, KB, SP, SQ, SH | Has: seven section themes beside «Standard» | - |
| Padding inside the section, with linked sides and named steps | WP, EL, KB, SP, ST, GB, GJ, PK | Partial: «Space» sets the top and the bottom of a section, each as None, S, M, L, XL or an exact number, linked or apart, hatched on the page while it is set (0.7.43.2.10); the sides are the content width's, and one scale for the whole site is missing | 0.7.43.4 The site's look («Spacing» in the Theme panel as Compact, Normal or Airy for every section without its own) |
| A play and pause button on a background video | EL, KB | Missing: the video plays while the section is in view, and stands on its poster under reduced motion | v0.8 AC-3 (a site-wide pause for motion) |
| A shape divider's width | EL, KB, SP | Missing: the divider spans the section | v0.8 BE-3 (a divider's width) |
| A YouTube or Vimeo video as the background | KB, SQ | Missing: a self-hosted file only | Not taken: a background cannot wait behind a cover, so the provider would be reached on every view ([ADR-0029](../adr/0029-the-privacy-page-follows-the-site.md) and the click-to-load rule of v0.8 PV-1 (Click-to-load frames)) |
| Overflow: content past the section's edge clipped or shown | EL, SP | Missing: a block may hang over the seam | v0.8 ER-K (Small settings) |
| A background video's start and end time | EL, SQ | Missing: the whole file loops | v0.8 ER-B |

**Values.** The tag: WP's group and cover a div by default; EL's v4 containers and WS a list of landmarks (div, header, section, article, aside, footer, main, nav and more); GB sixteen tags; KB a div; SP a div, its section block a section. The content width: EL boxed or full (boxed); BI 1,200 px; SP full with a wide inner width, its section block boxed at 900 px with an inner width of 1,140 px; SQ a content width on classic sections; SH's Dawn a page width of 1,000 to 1,600 px in steps of 100 (1,200), and Horizon narrow, normal or wide (narrow) ([Dawn](https://github.com/Shopify/dawn/blob/258f00f/config/settings_schema.json), [Horizon](https://github.com/Shopify/horizon/blob/dfad90d/config/settings_schema.json), code, read 19 Oct 2026). The height: EL default, fit to screen or a minimum (400 px, per device), and a container's minimum height per device; KB 0 px per device; SQ «Fill Screen» with a height, and a grid's row count set apart for the desktop and the phone ([style page sections](https://support.squarespace.com/hc/en-us/articles/46489938125965-Style-page-sections), primary, 19 Oct 2026). The padding (the panels walked through on 28 November 2026): WP named steps linked by axis, drawn as a blue overlay while dragged; EL four linked sides per device under Advanced; KB named steps from SM to XXL per device (SM at the top and the bottom by default), drawn as a green band; SP four sides linked by default per device (20 px on its section block); ST named steps for all sides with a switch for each side, drawn as a green band; GB «Link all sides»; GJ four sides in px, %, em, rem, vh or vw; PK a vertical padding of 0 to 160 px in steps of 8; SH a space between sections for the whole site, 0 to 100 px in steps of 4 in Dawn (0), with a grid's horizontal and vertical space of 4 to 40 px (8) (Dawn, above). The steps the builders' scales hold (read 2 January 2027): WP's Twenty Twenty-Five theme 10, 20 and 30 px and then fluid sizes up to 70 to 140 px ([theme.json](https://raw.githubusercontent.com/WordPress/twentytwentyfive/trunk/theme.json), code); KB MD 32, LG 48, XL 64, XXL 80, 3XL 104, 4XL 128 and 5XL 160 px ([its CSS](https://raw.githubusercontent.com/stellarwp/kadence-blocks/master/includes/class-kadence-blocks-css.php), code); Relume's sections for WF 48, 80 and 112 px on the desktop ([reference](https://github.com/one4four/webflow-client-first), secondary); SQ S, M and L without a number (style page sections, above). Urd's are None 0, S 32, M 64, L 96 and XL 128 px. The shape dividers: EL its shapes kept in code, a width in % and a height per device, flip, invert and «Bring to Front»; KB none by default, white, 100 px high and 100 % wide per device; SP none, #333, 100 % wide, a height per device, the bottom one inverted by default, and the content above the shape (off); SQ at the bottom only, its shapes picked or shuffled, and a line along the edge, solid, dotted or none, S, M, L or a custom thickness. The background's layers (read again 23 December 2026): the image's size is auto, cover or contain in EL and GJ and custom with a unit in KB and SP; its place is one of nine in EL (the centre) and GJ (the top left) and a focal point in WP's cover and SP; it repeats both ways, along one axis or not at all in EL and GJ, and scrolls with the page or stands fixed in EL, with «local» besides in GJ; KB and SP hold the same choice (scroll, not repeated), ST a switch for a fixed background, and WP's cover a switch for each (off). The overlay: EL the background's own kinds and ten blend modes (normal, multiply, screen, overlay, darken, lighten, colour dodge, saturation, colour and luminosity); KB a second colour, gradient or image at 30 % with a blend mode (none); SP a colour, a gradient or an image with a place and a size of its own and a blend mode (normal); ST a tint with its strength, and a blend mode; WP a colour or a gradient with a «Dim ratio» (100). WP's cover also keeps whether its background is dark (`isDark`), which turns the words light. The gradient: EL two colours with their places, linear at an angle or radial from nine centres; SP places per device and ready gradients; WX linear, radial, conic or fluid with up to eight stops, saved under «My color gradients» and «My fluid gradients» ([section background](https://support.wix.com/en/article/studio-editor-changing-and-customizing-the-background-of-a-section), primary, read 23 Dec 2026); Figma linear, radial, angular or diamond ([fills](https://help.figma.com/hc/en-us/articles/360041003694-Guide-to-fills), primary, read 23 Dec 2026). The background gallery: EL an endless loop (on), 5,000 ms a picture, a fade or a slide to the right, the left, up or down in 500 ms, lazy loading, and Ken Burns in or out ([background slideshow](https://elementor.com/help/background-slideshow/), primary, read 23 Dec 2026); KB a fade or a slide in 400 ms, 7,000 ms a picture, arrows in four looks (none), dots in four looks or none (dark) and a pause button in the lower right corner (`src/blocks/rowlayout/style-controls.js` in [Kadence Blocks](https://github.com/stellarwp/kadence-blocks), code, read 23 Dec 2026). SQ: an image effect (none, liquid, film grain, parallax, refracted circles or refracted lines), and an image «Full Bleed» or «Inset» with a colour for its border ([background images](https://support.squarespace.com/hc/en-us/articles/4424798177549-Section-background-images), primary, read 23 Dec 2026), and «Randomize» and «Invert colors» on its art ([background art](https://support.squarespace.com/hc/en-us/articles/4424780922509-Section-background-art), primary, read 23 Dec 2026). The background video: WX a focal point, a strength, a speed and a loop (section background, above); EL a source with a start and an end time, autoplay, mute and loop (on) and controls (on), «Play On Mobile» (off) and a fallback picture («Background Fallback»); KB a local file, YouTube or Vimeo, looped and muted, with buttons (off); SP a fallback picture and an overlay; SQ an upload of up to 60 seconds or a YouTube or Vimeo link, a playback speed and a fallback picture on phones, and no video in power-saving mode ([background videos](https://support.squarespace.com/hc/en-us/articles/218562738-Add-background-videos-to-page-sections), primary, 19 Oct 2026). The background on the phone: WX Studio a colour or a gradient per breakpoint (section background, above); EL the colour, the picture, its position, its size, its repeat and a gradient's angle per device ([background.php](https://github.com/elementor/elementor/blob/b4ca769/includes/controls/groups/background.php), code); SH's Horizon a hero's media of the phone's own, a picture or a video in each of its two slots («Show different media on mobile», off) ([hero](https://github.com/Shopify/horizon/blob/dfad90d/sections/hero.liquid), code, read 19 Oct 2026). Hiding per device: EL «Hide On» on sections and containers; KB its row layout on the desktop, a tablet or a phone; SQ a section, as a block, on the desktop or on mobile from the right-click menu (see [What every element can carry](#what-every-element-can-carry)). Overflow: EL default, hidden or auto; SP visible. Per device: EL, KB and SP vary nearly every layout setting, ST its padding, SQ the grid's row count.

A section carries a name beside its stable id (0.7.27); hiding a section is v0.8 AR-5, and a section hidden on phones or shown only there, as a block can be, is v0.8 CV-6 (The phone settings the field has).

### Columns

Urd has no columns element (ELEMENTS.md #3: n/a): blocks are placed freely on the section's grid, and the phone's row grid stacks them ([ADR-0019](../adr/0019-synced-mobile-model.md)); each row names what covers the setting in Urd.

| Setting | Offered by | Urd | Where |
|---|---|---|---|
| The number of columns and a layout preset | WP, EL, BI, KB, SP, ST | n/a: «Change layout» offers «Two columns» and the split layouts | - |
| A width per column | WP, EL, BI, KB, SP, ST | n/a: the dragged «Width %» | - |
| The gap between columns and rows | EL, BI, KB, SP, ST, GB | n/a: the placement itself, and on phones «Space between blocks on the phone» per section with a site default (Delivered 0.7.3.7) | Not taken: a gap of its own between two blocks that stack, since a block's own room does it (decided 23 December 2026) |
| Stacking on phones, and its order | WP, BI, KB, SP, ST, SH | n/a: the row grid and the phone order, and an icon on the section's bar in the phone view, «Reset the phone's changes» | 0.7.43.2 Editing an element («Use desktop's layout» in words in the section's «Phone», beside its order; decided 23 December 2026); Not taken: stacking at another width, since the readable floor decides ([ADR-0034](../adr/0034-readable-text.md); decided 23 December 2026) |
| Vertical alignment | WP, EL, KB, SP, ST, GB | n/a: aligning a multi-selection | - |
| A background or an overlay per column | EL, KB, SP | n/a: a shape block placed behind the blocks | - |
| A link on a whole column | BI, KB | Missing | v0.8 ER-G (a group of blocks as one link) |

**Values.** The count: SP 2; KB about twenty layout pictures on a new row (walked through on 28 November 2026); ST seven ratio pictures on a new columns block. Stacking: WP on phones (on); BI at tablet width, on phones or never (tablet), reversed when stacked (off); SP on phones, reversed per device; KB an order per device; SH's Horizon a section's, a group's or a card's row of blocks turned upright on phones («Vertical on mobile», on) ([Horizon](https://github.com/Shopify/horizon/tree/dfad90d), code, read 19 Oct 2026). The gap: BI 20 px; SP 10 px; KB a gutter and a row gap per device, and a gap for the stacked columns alone (`collapseGutter`); ST a column and a row gap per device; GB a horizontal and a vertical gap per device. Vertical alignment: WP top, centre, bottom, stretch or space between; EL default, top, middle, bottom, or three ways of spreading. Only Kadence makes a column sticky, with an offset per device, which «Pin while scrolling» with «Distance from the top» does for any block in Urd; Spectra's columns block also carries the section's shape dividers.

### Shape

Urd: the shape block, apart from the line and the arrow, which stand under «Spacer or divider» (ELEMENTS.md #300). None of the eleven projects has a shape element; the rows come from the help pages of SQ, WX, DU, CV (Canva) and FI (Figma), read for the shape window of 0.7.43.3 The pickers and again on 23 December 2026.

| Setting | Offered by | Urd | Where |
|---|---|---|---|
| The outline | SQ (30), DU (20), WX, CV | Partial: five shapes | 0.7.43.3 The pickers (the shape window: a library in eight groups, sliders and drawing by hand) |
| A fill in any colour, with its opacity | CV, FI, WX, SQ, DU | Partial: a theme colour or one of the owner's own, with no opacity of its own | 0.7.43.3 The pickers (the fill, the edge and the opacity) |
| An edge beside the fill: its colour and thickness | CV, FI, WX, SQ | Partial: a shape is filled or has an edge, never both | 0.7.43.3 The pickers (the same) |
| A dashed or dotted edge | SQ (dash, gap and end caps), WX, CV | Missing: the line and the arrow have four styles | 0.7.43.3 The pickers (the edge's line; decided 23 December 2026) |
| Corners, a star's points and its inner depth | CV, SQ (the square) | Partial: a rounded square | 0.7.43.3 The pickers (the shape window's sliders) |
| The edge inside, on or outside the outline | FI | Missing: on the outline | Not taken: a drawing program's detail |
| A colour for each part of a shape | FI | Missing | 0.7.43.3 The pickers (a shape drawn by hand has a colour for each part) |
| A shadow along the outline | SQ, DU, FI | Missing | v0.8 ER-I (box styles on more blocks) |
| A blend mode | SQ | Missing: the image block has one | v0.8 BE-8 (A blend mode on a shape) |
| Words in the shape | CV, DU | Partial: a text block laid over it | v0.8 BE-8 (Words or an image in a shape) |
| An image as the fill | DU | Missing | v0.8 BE-8 (the same) |

### Spacer or divider

Urd: the «Space» block, the line shape and the chapter divider (ELEMENTS.md #6 and #7).

| Setting | Offered by | Urd | Where |
|---|---|---|---|
| A spacer's height | WP, EL, PK, KB, ST | Has: the «Space» block's frame, with a height of its own on the phone (Delivered 0.7.3.26.2) | Blocks panel |
| The line style: WP's default, wide or dots, and a style solid by default with a drawn pattern's size (EL, KB, SP) | WP, EL, KB, SP | Partial: solid, dashed, dotted and double on the line and the arrow (0.7.10.34); no drawn patterns | v0.8 ER-J (Lines) |
| Width, thickness and colour, or a gradient (WP) | WP, EL, KB, SP, ST | Partial: the length and the thickness, and the four theme colours or an own colour (0.7.10.34); no gradient | v0.8 ER-J (Lines) |
| A text or an icon in the line, with its tag, its place along the line and its gap | EL, SP | Partial: a word, and a drawn icon or a character as the line's mark (0.7.10.34); no choice of its place along the line, its gap or its tag | v0.8 ER-J (Lines) |
| Alignment | WP, EL, KB, SP | n/a: placed freely | - |
| The line's opacity | WP, KB | Missing | 0.7.47 (Lock, hide and opacity: an opacity on every block) |
| A dash's length and the gap between dashes | KB (stroke width and gap), EL (size and amount of a pattern), SP (pattern size) | Missing | v0.8 ER-J (Lines) |
| The line's ends: rounded, an arrow, a circle or a square | WH (dashes and ends, 11 June 2026), SQ (the shape block's end caps), CV (arrows, circles, bars or none, with «Swap line ends») | Partial: the arrow's head | v0.8 ER-J (Lines) |
| The line's width: the content's, the page's or its own | WP (centre, wide or full), EL (100 % per device), KB (80 %), SH (a length of 5 to 100 %) | Partial: «Length» and the dragged frame | v0.8 ER-J (Lines: a width as the ribbon has it) |
| A curved or elbowed line | CV (straight, curved or elbow), WH (a direction) | Missing | Not taken (0.7.43.2 Editing an element): little use |
| A spacer across as well as down | WP (a spacer's width), PK (vertical, horizontal or both) | n/a: placed freely, the «Space» block takes any width | - |

**Values.** The spacer's height: WP 100 px, the same on every device, with a width for a spacer across; EL 50 px per device, in px, em, rem or vh; KB 60 px per device; PK 24 px, vertical, horizontal or both; ST per device; SQ's spacer block only in its classic editor. The line: WP's styles default, wide or dots (default), with a colour or a gradient and an opacity; EL a style kept in code (divider.php), solid by default, a weight of 1 for the plain styles and a size and an amount of 20 for the drawn patterns, 100 % wide per device, #000, a gap of 15 per device; KB the divider on by default, a style (solid, no list in the records), an opacity of 100, #eee, 80 % wide and 1 px thick per device, and a pattern's rotation of 40, stroke width of 4 and gap of 5; SP a style (solid, no list), 100 % wide and 3 px thick per device, a pattern size of 5 per device, #333; ST a colour, a height and a width per device; SQ's line block in the section theme's line colour at a fixed thickness, and its section dividers solid, dotted or none, S, M, L or «…» thick, a new divider taking the first one's settings ([style page sections](https://support.squarespace.com/hc/en-us/articles/46489938125965-Style-page-sections), primary); SH's divider 0.5 to 5 px thick, rounded only above 1 px, 5 to 100 % long, with no style ([`_divider.liquid`](https://github.com/Shopify/horizon/blob/main/blocks/_divider.liquid), code); CV's lines solid, dashed or dotted with rounded ends ([lines](https://www.canva.com/help/lines-in-canva/), primary, search extract); and outside the builders Figma's dashed stroke with a dash, a gap and a dash cap, or a typed pattern ([strokes](https://help.figma.com/hc/en-us/articles/360049283914-Apply-and-adjust-stroke-properties), primary). The text or icon: EL «Divider» in a span, placed left, centre or right with a gap per device, or a star icon in a default, stacked or framed view with its size and rotation per device; SP «Divider» as an H4, or a circle-check icon 30 px wide per device, with a gap of 15 per device. Alignment: WP centre, wide or full; EL, KB and SP per device.

### Contact

Urd: the contact details block (ELEMENTS.md #286 and #160). No project read has a contact-details element. The nearest are Elementor's contact buttons, a floating bar whose buttons each pick a platform (phone, email with a subject and a message, WhatsApp, Messenger, SMS, Viber, Waze and more), and the person cards of Spectra and Stackable (a name, a role, a picture and its position, and links to social profiles); Kadence's identity block is the site's logo and title. The help-centre records add SQ's contact bar on phones (email, call, map and opening hours, from the business details) and SH's brand block in the footer.

Urd has the contact details block in eleven designs, read from the site's contact settings (address, phone, email, the legal line, a map, a QR code, a vCard, a call bar on phones, directions), and the team preset for people (portrait, name, role and email as text). Missing: social links per person (v0.8 AR-4, the people kind); WhatsApp and SMS in the call bar (v0.8 ER-G); opening hours (v0.8 ER-C); several places (v0.8 ER-G).

| Setting | Offered by | Urd | Where |
|---|---|---|---|
| Contact actions: call, email, map, WhatsApp and SMS | EL, SQ | Partial: call, email and directions in the buttons design and the call bar on phones; no WhatsApp or SMS | v0.8 ER-G (WhatsApp and SMS actions in the call bar) |
| A bar docked to the bottom on phones | EL, SQ | Partial: «Call bar on phones» with call, email and map, one per page (0.7.24.5.2); no bar on every page, no light or dark look and no hiding while the page scrolls | v0.8 ER-C (a site-wide call bar on phones, light or dark, hidden while the page scrolls) |
| A floating button that opens a short list of contact links | EL | Missing | v0.8 ER-G (a docked button that opens a short list of contact links) |
| Opening hours with an open-now status | SQ | Missing | v0.8 ER-C (opening hours in the Legal tab's «Contact», with an «open now» status) |
| A person card: portrait, name, role, text and social links | SP, ST | Partial: the team preset with a portrait, a name, a role and an email as text; no social links per person | v0.8 AR-4 (the people kind, with social links per person) |
| The portrait's place and shape (above or beside, square or round) | SP | Partial: the portrait is an image block placed freely, with three corner choices; no round crop | v0.8 BE-2 (mask shapes on the image block) |
| The site's logo, name and tagline together | KB, SH | Has: the menu's logo and name, and the footer's brand as text, a logo or both, with a tagline | - |
| Words of the owner's own on a contact button | EL | Missing: the site language's words | v0.8 ER-G (the visitor texts reworded, the call bar's among them) |

**Values.** EL's contact buttons pick a platform from a list built in code (phone, email with a subject and a message, WhatsApp, Messenger, SMS, Viber, Waze and more), in three sizes (small, medium, large), with corners round, rounded (the default) or sharp, a 12-hour clock (the default) or a 24-hour one in the chat bubble, a place across (start, centre, end) and up or down (top, middle, bottom; bottom by default) with offsets, full width on phones by default, and open and close animations at three speeds. SP's person card puts the picture above by default (a thumbnail, 100 px wide), titles the name as h3, links Twitter, Facebook, LinkedIn and Pinterest, and stacks from tablet width; KB's identity block sets the logo left of the title by default, the title shown and the tagline hidden. SQ's bar holds email, call, map and hours, light or dark, on every page, on phones only and not on tablets, hidden while the page scrolls ([mobile information bar](https://support.squarespace.com/hc/en-us/articles/206545547-Adding-a-mobile-information-bar), primary, 19 Oct 2026). Per device: EL (the offsets, the box's width, the animations) and SP (the picture's width, the gaps).

### Table of contents

Urd: the contents of one text or of the privacy page in their «Contents at the side» design (0.7.24.2.4, `buildContents` in doc-look.js): the second-level headings as entries, a sticky list on the left or the right, the entry in view marked, folded into one row on a phone. A whole page's index is not there yet (ELEMENTS.md #85 and #87); v0.8 ER-M (Page index block) builds a page index block that lists the page's sections and their H2 and H3 headings as links, with a sticky placement and the entry in view marked, and the names of 0.7.27 give it stable targets.

| Setting | Offered by | Urd | Where |
|---|---|---|---|
| The heading levels it lists | WP, KB, SP, ST | Partial: a text's second-level headings | v0.8 ER-M (Page index block: the sections, and the H2 and H3 headings when chosen) |
| Smooth scrolling with an offset | KB, SP, ST | Has: every link to a spot lands under the menu, smoothly only without reduced motion (0.7.27.1) | - |
| A numbered or a bulleted list | WP, KB, SP, ST | Missing | v0.8 ER-M (Page index block: a numbered or bulleted list) |
| A title above the list | KB, SP, ST | Missing | v0.8 ER-M (Page index block: a title above the list) |
| Folding, closed at the start | KB, SP | Partial: folded into one row on a phone | v0.8 ER-M (Page index block: folding closed at the start) |
| Columns | KB, SP, ST | Missing | v0.8 ER-M (Page index block: columns) |

**Values.** The levels: WP up to a maximum level; KB H1 to H6, each on; SP all six on; ST H2 to H6 on and H1 off. The list: WP numbered (on); KB a disc, with a link style (underline); SP a disc marker, or no bullets (off); ST numbered or not, with a list type and an indent. The title: KB «Table of Contents», shown (on); SP «Table Of Contents»; ST shown (on). Folding: KB a toggle (off) closed at the start (off) with an arrow; SP collapsible (off), closed at the start (off), with an angle-down icon, and nested entries that fold to a depth of 5 (off). Scrolling: KB smooth (off) with an offset of 40 and the entry in view marked (off); SP smooth (on) with an offset of 30 px; ST smooth, with an offset per device. Columns: KB 1; SP 1 per device; ST per device with a gap. A line between the entries: SP none (1 px, 15 px apart per device, when set). Per device: SP (width, columns, the line's gap), ST (columns, gaps, the offset), KB (the title's padding, the width).

Of the projects read, only Kadence marks the entry in view; Urd's document contents do too.

### Menu anchor

Only Elementor has an anchor element, Menu Anchor, with one setting: the id. Its v4 elements and every other project carry the anchor on the element itself (see [What every element can carry](#what-every-element-can-carry)). Urd puts a name on any section or block beside its stable id (0.7.27), so it needs no anchor element (ELEMENTS.md #84).

**Values.** Beside what the survey of 21 October 2026 holds ([SURVEYS.md](SURVEYS.md#what-a-link-can-point-to-and-what-every-element-carries-21-october-2026)), read in the same code: EL checks the id's characters on the server; KB moves the focus to the spot and writes its address in the address bar; ST can put an id on the link itself; and WS says «Selected page has no sections» where the chosen page has no spot to pick. No builder lists the links that lead to a spot.

Urd's redraw (decided 23 December 2026): the empty «Link name» shows in grey the code the section already has, which never changes and which links made in Urd hold, and a button gives the heading's words instead (0.7.43.2 Editing an element). A name that is changed or removed keeps working, with a switch that is on from the start, and «Links here», which reads this page, the menu and the footer today, lists the links from every page (0.7.43.9.33 A link name that keeps working). Not taken (decided 23 December 2026): an offset for each spot (EL, ST), since the menu's height is used by itself; a name that follows the heading (WP, ST), since a link from outside needs it to stand still; and a list of every named spot on the page, which the link editor's own picker gives.

### Posts or collection

Urd: the collection block (ELEMENTS.md #14, #88, #252 and #254).

| Setting | Offered by | Urd | Where |
|---|---|---|---|
| The number of items | WP, KB, SP, ST, SQ | Has: up to 100, or all | - |
| The order and what it sorts by | WP, KB, SP, ST | Partial: newest or oldest by date | v0.8 AR-3 (a sort order, its first choice «The collection's order») |
| A filter by category, tag or author | WP, KB, SP, ST, SQ | Missing: entries have no category or tags | v0.8 AR-2 (a category and tags on entries); v0.8 AR-3 (collection filters, by author and tag too) |
| An offset | WP, KB, SP, ST | Missing | v0.8 AR-3 (an offset that skips the first entries) |
| Columns | KB, SP, ST | Missing: the cards fill the width | 0.7.43.2 («Columns», decided 26 December 2026); v0.8 ER-D (the views' own) |
| Showing or hiding the parts (image, date, the date updated beside it, author, excerpt, read more) | WP, KB, SP, ST, SQ, SH | Missing | v0.8 ER-D (the parts shown per view) |
| The excerpt's length | WP, KB, SP, ST | Partial: «Text lines» keeps a card's text to its lines, ending in an ellipsis (0.7.9.5); no length in words | ER-D |
| A read-more link | KB, SP, ST, SQ | Missing: the title is the link | v0.8 ER-D (the entry's link as a button) |
| The image's size, ratio and position | WP, KB, SP, ST, SQ | Partial: a frame shape, rounding and focal point per entry, set in the image editor; none for the view | v0.8 ER-D (the picture's size and place on a card); v0.8 DS-3 (the cards' image ratio) |
| Pagination, with previous and next links and the page numbers around the current one | WP, SP, GB, SQ, SH | Missing | v0.8 ER-D (pagination as a named navigation with the current page marked) |
| An item template built from elements | WP, WS, GJ, GB, PL | Missing: three fixed views | v0.8 entry pages (a card bound to the entry's fields) |
| Which collection or post type it lists | WP, WS, PL, KB, SP, ST, GB, SQ | Has: a collection | - |
| The layout (grid, list, masonry, side by side, carousel) | PL, SP, SQ, SH | Partial: cards, a list and an archive by year | v0.8 ER-D (one layout per view: grid, carousel or editorial, and a wall layout) |
| A grid that turns into a carousel on the phone, with the cards' width there | SH | Missing | v0.8 ER-D (one layout choice per collection view, with «carousel on the phone» for the grid and a phone card width) |
| A carousel's autoplay, speed, arrows and dots | SP, SQ, SH | Missing | v0.8 ER-D (a carousel view with autoplay, a pause, dots and looping) |
| Load more, or infinite scroll | SP, SH | Missing | v0.8 ER-D (load more, and infinite scroll as a third choice, which a list of stories offers beside paging, decided 19 December 2026) |
| Featured or sticky entries first | WP, KB, SQ | Missing | v0.8 AR-2 (a featured flag, to be weighed) |
| A message when there is nothing to show | WP, SP, GB, SH | Missing: an empty collection shows visitors nothing | v0.8 AR-3 (an editable message when a collection or its filters show no entries) |
| Equal card heights in a row | SP | Partial: the cards of a row stand at one height; their title, date and text do not line up across it | v0.8 ER-D (the cards' rows lined up with subgrid) |
| A separator in the meta line | KB, SP, ST | n/a: a card's meta line is its date alone | - |
| Leaving out the entry being read | SP, ST | Missing: no entry has a page of its own | v0.8 entry pages (a related list on each entry page) |
| The whole card, or its picture, as the entry's link | WP, SP, ST | Missing: the title is the link | v0.8 ER-D (the whole card or its picture as the entry's link) |
| The heading level of a card's title | KB, SP, ST | Missing: the title is bold text | v0.8 ER-D (the heading level of a card's title) |
| A «View all» link from a list to its collection page | SH (Dawn) | Missing | v0.8 ER-D |
| The alignment of a card's text | SP, ST, SQ, SH | Missing | v0.8 ER-D (The collection card's parts, one setting for the product's cards too) |
| The image behind a card's text, with a colour over it | SP | Missing | v0.8 ER-D (one of the collection designs) |
| The cards entering one by one | - | Partial: the product's cards do, the collection's enter as one | v0.8 ER-D (The collection card's parts) |
| Entries picked by hand, and entries another list on the page shows left out | WF (by hand), KB (left out) | Missing | Not taken: the featured flag, the filters and the offset of v0.8 AR-2 and AR-3 cover both |
| The order of a card's parts | ST | Missing | Not taken: a design decides it |
| The way from the list to its collection | SQ (the product block's «Edit Products», which closes the page; none on the summary block), SH (a shortcut that opens a new tab) | Partial: a dropdown on both blocks, and buttons on the product's alone | 0.7.43.2 Editing an element (the dropdown with «New entry» or «New product» and «Edit collection» under it, on both blocks; decided 24 December 2026) |

**Values.** The number shown defaults to 5 (WP's latest posts) or 6 (KB, SP, ST, Urd), and SQ shows 1 to 20 posts a page. WP, KB, SP and ST sort newest first by date by default. The excerpt runs 55 words (WP), 40 (KB) or 15 (SP). Columns default to 3 (KB, SP), SP's stepping to 2 on tablets and 1 on phones, and ST's vary per device with no default in the records; Urd's cards fill the width at about 220 px each. The picture: WP's a thumbnail aligned left, centre or right; KB's beside the text at 2:3; SP's large and on top; ST's full size. Pagination shows 2 page numbers on each side of the current one (WP) or 3 (GB); GB moves between pages with a reload («standard», the default) or in place («instant»), as WP's Query Loop does with «Enhanced pagination» (off), SP's pagination runs by script, and SP's masonry loads more with a «Load More» button. KB divides the meta line with a dot and the categories with a vertical line, SP its terms with a comma, and KB can show the date a post was updated beside its published date (off), with a label of its own. SP's carousel plays by itself every 2,000 ms with a 500 ms slide, arrows and dots; its grid gives the cards one height and titles them as h4 by default, and says «No post found!» when empty. SQ lays a blog out as Basic grid, Masonry, Single column, Side by side or Alternating side by side, and a summary as Carousel, Grid, List or Wall, with text sizes S to XL. SH's Horizon turns a grid of collections, products or posts into a carousel on the phone («Carousel on mobile», off, on for posts), its cards then 60 or 44 % of the list's width («Mobile card size»), or keeps one or two columns there («Mobile columns», 2), and SH's Dawn shows one or two columns on phones, or swipes them as a carousel (off) ([collection list](https://github.com/Shopify/horizon/blob/dfad90d/sections/collection-list.liquid), [Dawn](https://github.com/Shopify/dawn/tree/258f00f), code, read 19 Oct 2026); Dawn shows «View all» under its featured blog (on) and its collection list (off) (the theme records of 19 October 2026). Per device: KB, SP and ST (the columns, the gaps, the picture's ratio); SH (a carousel, the cards' width or the columns on phones).

### Post page parts

Urd: no page per post today. A news story gets a page of its own with 0.7.43.7, made from a story template, and so do a notice, a publication and a custom entry (decided 19 December 2026), and what every story's page shows (the date, the author, the image, the reading time, related stories, a table of contents) is set on the collection's named design, never on one story (decided 13 and 14 December 2026); a product's page comes with v0.8's product pages, and the rest with v0.8 entry pages (ELEMENTS.md #119, #143 and #257 to #264). The rows come from the post blocks of Gutenberg, read from its code on 21 October 2026, and from SH's themes Horizon and Dawn, read from theirs on 19 October 2026; each is offered by one project, and they stand here, outside the rule above, as the field for the news story's page and the entry pages.

| Setting | Offered by | Urd | Where |
|---|---|---|---|
| The author's byline text, the avatar and its size, the bio, and a link to the author's posts | WP | Missing: no author on an entry | v0.8 entry pages (an author from the AR-4 people kind, with portrait and bio, drawn as coming in v0.8 in a news story's settings) |
| The date and the author shown or hidden on the post | SH | Missing: no page per post | v0.8 entry pages (switches on the collection's named design, decided 13 December 2026) |
| The excerpt's length in words, and its more text on a line of its own | WP | Missing: no excerpt on an entry | v0.8 AR-2 (a story's lead, drawn as coming in v0.8 in its settings); v0.8 ER-D (the excerpt's length) |
| The featured image as a link, or the post's first image when none is set | WP | Missing: no page per post | 0.7.43.7 (a news story's cover, drawn by the story template, decided 14 December 2026); v0.8 entry pages (a story with no cover showing its first image on its card, decided 19 December 2026) |
| The featured image's ratio, and its width on the desktop and on the phone | SH | Missing: no page per post | v0.8 entry pages (the entry pages' named designs) |
| The terms with a separator, a prefix and a suffix | WP | Missing: no category or tags | v0.8 AR-2 (a category and tags); v0.8 entry pages |
| The reading time, as a time or a range, at an average speed | WP | Missing | v0.8 entry pages (the readers' reading time, computed at publishing) |
| Share buttons on the post | SH | Missing: removed 15 October 2026 (ELEMENTS.md #143) | Not taken: the share links led nowhere a visitor wants (ELEMENTS.md #143) |

**Values.** WP's author block, deprecated in the version read, shows the avatar (on) at 48 px, the bio (no default) and a byline of its own words, and links to the author's posts (off) in the same tab; its excerpt runs 55 words with the more text on a new line (on); its featured image is a link (off) and takes the post's first image (off); its post terms are joined by «, » with an empty prefix and suffix; its Time to Read shows a range (on), as a time, at 189 words a minute. Horizon's blog post holds the title, the details, the featured image and the content, its details with «Date» and «Author» (both on), its featured image's ratio Auto, Portrait, Square or Landscape (Auto) and its width Fit, Fill or Custom on the desktop (Fill), with a width of its own on the phone ([Horizon](https://github.com/Shopify/horizon/tree/dfad90d), code); Dawn's blog post holds the featured image, the title, the content and a share block ([Dawn](https://github.com/Shopify/dawn/tree/258f00f), code). Per device: SH (the featured image's width).

### Product and cart

Urd: the product block, the basket and the checkout (ELEMENTS.md #206, #208, #212 to #219 and #228 to #232). In the code read, commerce lives outside these projects: the WooCommerce and SureCart blocks were not read. Spectra's SureCart product and checkout blocks carry only the shared WordPress supports, and Stackable's pricing box and price are containers of ordinary blocks, so no product or cart setting reaches two of the eleven projects. The rows come from the help-centre records of 19 October 2026 (SQ, SH), the two builders' help pages read on 29 November 2026, SQ's product page help and the WX and SH pages on a design per product read on 12 December 2026, and, offered by «-», patterns common in commerce themes.

| Setting | Offered by | Urd | Where |
|---|---|---|---|
| Options the owner names, each variant with its own price, picture and stock | SQ, SH | Partial: sizes and colours, a colour with its own picture; one price per product | v1.1 SHOP-2 (variants with their own price, SKU and image, and options the owner names); v1.1 SHOP-3 (stock per variant) |
| The choices as buttons, a dropdown or swatches | SQ, SH | Partial: size and colour chips as buttons, a colour's picture shown while the pointer rests on its chip | v0.8 AC-7 (variant choices as radios, a dropdown for an option with many values, and colour swatches with the colour named); v1.1 SHOP-2 (the look chosen per option) |
| A swatch's shape, size and border | SH | Missing: a colour choice is its name in words, with no swatch drawn | v0.8 AC-7 (colour choices drawn as swatches, each colour given its value); v0.8 ER-I (product card designs, the chips for sizes and colours among them) |
| Sold out per variant, its label, or the product hidden | SQ, SH | Partial: the badge can say «sold out», typed by hand | v1.1 SHOP-3 (sold out from the published stock, said in text, and sold-out products hidden) |
| A low-stock label below a threshold | SQ, SH | Missing | v1.1 SHOP-3 (a «few left» label below a threshold) |
| A «from» price when the variants' prices differ | SQ | Missing: one price per product | v1.1 SHOP-6 («from» the lowest price) |
| A sale price beside the old one, with a sale badge | SQ, SH | Partial: a member price beside the price, and a badge typed by hand | v1.1 SHOP-6 (the sale price first and the old price struck through, both named in text) |
| A note that taxes are included, beside the price | - | Missing | v1.1 SHOP-6 («inkl. mva» on prices when the site is registered for MVA) |
| The parts a card shows (picture, title, price, text, choices, buy button, quick view) | SQ, SH | Missing: a card shows what its entry holds | v0.8 ER-D (the parts shown on product cards) |
| The picture's ratio, shape and focal point | SQ, SH | Partial: a frame shape, rounding and focal point per product, set in the image editor; none for the block | v0.8 ER-D (the picture's aspect ratio on product cards); v0.8 DS-3 (the cards' image ratio) |
| A grid with columns, or a carousel | SQ, SH | Partial: a grid of 1 to 6 columns, or as many as fit; no carousel | v0.8 ER-D (a carousel view for products) |
| Sale and sold-out badges, their place, shape and colour | SQ, SH | Partial: one badge per product, typed by hand, over the picture | v0.8 DS-3 (badge tokens: radius, position, sale and sold-out colours) |
| A quick view, with a link to the product's own page | SQ, SH | Partial: a quick view in a dialog with the pictures, the text and the choices; no product page to link to | v0.8 product permalinks («See the product page» in the quick view, which looks the same for every product whatever design its page uses, decided 12 December 2026) |
| Zoom on the product's pictures | SQ, SH | Missing | v0.8 product permalinks (a closer view, by zoom or the lightbox, that works on a phone too by a press and pinching, decided 12 December 2026) |
| A product page's layout | SQ, SH, WX | Missing: no page per product | v0.8 product permalinks (named designs on the collection, «Standard» used by every product until another is chosen, made by picking a shipped design, building one freely or picking one and changing it, SQ's Simple, Wrap, Half and Full first among the shipped designs with one of Urd's own, each picked from its picture; decided 12 and 13 December 2026) |
| Some products on a design of their own | SH, WX | Missing | v0.8 product permalinks (which design a product uses is one setting, in the product's settings and as «Page design» on its page's product section; a design's ⋮ holding «Use for all products», «Rename», «Duplicate» and «Delete»; Urd asking about the products on another design when the one every product uses changes; decided 12 and 13 December 2026) |
| The product page's gallery: a slideshow, stacked pictures or a carousel, with thumbnails, its ratio, place and width | SQ | Partial: the quick view's gallery of the product's picture and its colours' pictures | v0.8 product permalinks (several pictures per product, and the gallery's options shown only under the designs they act in) |
| The description above or below the buy button, the add button beside the quantity, the text and the content aligned, and the form's width | SQ | Missing: no product page | v0.8 product permalinks (each option shown only under the designs it acts in) |
| Breadcrumbs or a link back on a product page | SQ | Missing | v0.8 product permalinks |
| Additional information, related products and reviews under the product | SQ, SH | Missing | v0.8 product permalinks («Additional information» a text field of the product shown in folds or tabs, a size chart among them, and related products with an «Off» per product, decided 12 December 2026); After v1.0: reviews, only in a server version of Urd |
| A quantity field beside the buy button | SQ, SH | Partial: a quantity field on a product with limits (0.7.10.26), else one at a time | v0.8 ER-D (a quantity field beside the buy button and in the quick view) |
| The quantity field's look: square, rounded, a pill or the number alone, with its colours | SQ | Partial: a number field between minus and plus on a product with limits (0.7.10.26), in the theme's one look | 0.7.43.4 The site's look (form fields in the Theme panel: shape, look, border width, colours) |
| The buy button's style, shape and padding | SQ | Partial: one look, filled in the accent colour with the theme's small corners | v0.8 DS-3 (component tokens for buttons: radius, border width, case); v0.8 ER-I (product card designs: the card and its buy button) |
| A most per order | SQ, SH | Has: a least and a most per basket line, 1 to 99, held by the payment (0.7.10.26) | - |
| What follows an add: a notice or the basket drawer opening | SQ, SH | Partial: «Added to basket!» on the button for a moment | v0.8 ER-D (a notice on the page or the basket drawer opening) |
| Straight to the checkout, past the basket | SQ, SH | Missing | v0.8 ER-D (straight to the checkout after an add, and a buy-now choice on one featured product) |
| Express pay buttons beside the buy button | SH | Missing | Not taken: the payment starts from the checkout (ELEMENTS.md #214) |
| The basket's button: a cart, basket or bag icon, or words, with its count | SQ | Partial: «Button with text» or «Icon only», with the count as a badge | v0.8 ER-D (an icon choice for the basket button: cart, basket or bag) |
| A note from the buyer, or questions of the owner's own | SQ, SH | Partial: a comment field in the checkout | v1.1 SHOP-4 (a few order questions the owner adds) |
| A discount code field in the basket or the checkout | SQ, SH | Missing | v1.1 SHOP-5 (a code field in the checkout and in the basket drawer) |
| A way on from an empty basket | SQ, SH | Partial: «Your basket is empty.» in words | v0.8 ER-D (an empty basket linking to a page the owner picks) |
| Questions asked when a product is added (an engraving, a name on a shirt) | SQ | Missing | v1.1 SHOP-11 (questions asked when a course is added to the basket, the admin marking the health data among the answers, decided 12 December 2026); After v1.0: shop extensions (item modifiers on other products) |
| The currency and how prices are written | SQ, SH | Partial: a «Currency word» per block and on the menu's basket, «kr» by default | v1.1 SHOP-6 (one currency for the site, prices in the site language's format; the product cards, the basket block, the menu's basket and the checkout following it together, the menu's word kept until then, decided 16 December 2026) |
| A second picture of the product's own on hover | SQ, SH | Partial: a colour's picture shown while the pointer rests on its chip; no second picture of the product's own | v0.8 ER-D (a second picture of the product's own on hover) |
| A basket page of its own beside the drawer | SQ, SH | Missing: the drawer and the checkout page, which lists the order, stand for it | v1.1 the shop (SHOP-9) |
| The item count in the basket drawer's heading | - | Missing: the heading says «Basket» | v0.8 ER-D |
| An add-to-basket animation, the picture flying to the basket, on or off for the site | - | Missing | v0.8 ER-D |
| A product card's quick add on the phone, and the product's pictures as dots, a counter or thumbnails there | SH | Missing | v0.8 ER-D (a product card's quick add and its pictures' dots on the phone) |
| The alignment of a product card's text | SQ, SH | Missing | v0.8 ER-D (The product card's settings) |
| The gaps inside a product's card | SH | Missing | v0.8 ER-D (The product card's settings) |
| The image cut to a shape on every card | SH (Dawn, eight shapes) | Partial: each image framed in the image editor | v0.8 ER-D (The product card's settings) |
| The drawer's heading in the owner's words, a line between the products and the size of their images | SH | Missing | v0.8 ER-D (The basket's details) |
| A «0» on an empty basket | SQ | Missing: no count while it is empty | v0.8 ER-D (The basket's details) |

**Values.** SQ takes up to 6 options and 250 variants a product, SH 3 options and 2,048 variants; SQ's choices are buttons or a dropdown, SH's pills, dropdowns or colour and image swatches. SQ's sold-out label is the owner's own words («Class Full»), its dropdown adds «(Sold out)» and its buttons dim; SH hides sold-out products through a collection rule. SH's cart opens as a drawer, a page or a pop-up notice, with a note field and chosen products in an empty drawer; SQ confirms an add with the mini cart's badge and View cart and Checkout, or «Added!» on the button alone, and its cart page links «Continue Shopping» to a chosen page and holds up to 500 items. SQ's header basket is a cart, basket or bag icon or up to 10 characters of text, its count with an optional 0; SH caps each item in the cart, at 50 by default for a store under 250 sales. SQ's store page shows 200 products a view, its columns, spacing and picture ratio set per page, and its product page has four layouts (Simple, Wrap, Half, Full): only Simple takes the content's width, the gallery as a slideshow, stacked or a carousel with thumbnails beside a slideshow, the choices as buttons or a dropdown (the other layouts a dropdown), the text and the content aligned, the form's width, the product navigation, the description's place, the add button beside the quantity, the gallery's ratio, place and width, the carousel's arrows, a press doing nothing, zooming or opening the lightbox, and a hover action, while every layout takes a section theme for its colours; «Any changes apply to all product details pages on the same store page», and its zoom is not on phones ([product pages](https://support.squarespace.com/hc/en-us/articles/231746347-Customize-the-design-of-store-and-product-details-pages), primary, 5 Nov 2026; [quick view and zoom](https://support.squarespace.com/hc/en-us/articles/228183708-Add-quick-view-image-zoom-and-hover-effects-to-your-store-page), primary, 24 Nov 2026). SH gives a product a template of the owner's own, up to 1,000 templates a theme ([templates](https://help.shopify.com/en/manual/online-store/themes/theme-structure/templates), primary, 19 Oct 2026), and WX shows different products in different versions of its Product page ([multiple product pages](https://support.wix.com/en/article/wix-stores-creating-multiple-product-pages), primary, 24 Sep 2026). Urd: 1 to 6 columns or as many as fit, up to 100 products or all, a least and a most per basket line from 1 to 99, and the currency word «kr» by default. The records name no setting per device beyond SQ's phone settings on its single-product block; SH's Horizon, read from its code, gives a product grid a card size on phones (small or large) and a quick add of its own there («Mobile quick add», off), and a product's pictures dots, a counter, a hint or thumbnails on phones («Mobile pagination»), and shows the currency code on product pages, product cards, the cart's items and its total, each by a switch of its own (on) ([Horizon](https://github.com/Shopify/horizon/tree/dfad90d), code, read 19 Oct 2026). SH draws a colour option's swatch as a circle, a square or none in its variant picker ([category metafields](https://help.shopify.com/en/manual/custom-data/metafields/category-metafields/using-category-metafields), primary); SQ's variant buttons take the radio look of its form styles, its quantity field is text only, square, rounded or a pill with a border and a background colour, and its buy button solid, outline or raised, square, rounded or a pill, with a small, medium or large padding ([store pages](https://support.squarespace.com/hc/en-us/articles/231746347-Styling-store-pages), primary, updated 5 November 2026); both read on 29 November 2026. In commerce themes a round swatch of about 30 px with a thin border is a common default, and a note that taxes are included can stand by the price.

Urd has product cards over a products collection (columns, a maximum count, a quick view, a badge, a picture on hover, size and colour choices; ELEMENTS.md #206), the basket as a button or an icon with a drawer (#228 to #230), and the checkout block (#232) with its payment settings: Vipps, a card at Vipps or Stripe, PayPal, when Stripe takes the money, and payment instructions with a name and a text (0.7.28). The shop of v1.1 ([ADR-0027](../adr/0027-a-shop-without-a-database.md)) adds variants with their own price, published stock, shipping tables, discount codes and MVA (v1.1 SHOP-2 to SHOP-6).

### Icon list

Urd: the text block's lists, with plain bullets or numbers and links inside items (ELEMENTS.md #34).

| Setting | Offered by | Urd | Where |
|---|---|---|---|
| An icon per item, or one for the whole list | EL, KB, SP, ST | Missing: plain bullets or numbers | v0.8 ER-D (lists with icon bullets) |
| The icon's colour and size | EL, KB, SP, ST | Missing | v0.8 ER-D (the icon's colour and size) |
| Stacked or inline | EL, SP | Missing | v0.8 ER-D (an inline layout) |
| Columns with a gap | KB, ST | Partial: a list in a text set in columns flows over them (0.7.9.5) | v0.8 ER-D (columns for icon lists) |
| Dividers between items | EL, ST | Missing | v0.8 ER-D (dividers) |
| A link per item | EL, KB, SP | Has: links inside items, through the link editor (0.7.27) | - |
| Numbered items and nesting | KB, ST | Has: numbered lists and indent in the text tools | - |
| Alignment | EL, KB, SP, ST | Has: the text's alignment | - |
| A colour for linked items on hover | EL, KB, SP | Missing | v0.8 DS-2 (link styles in text, hover) |
| The space between items | EL, KB, SP, ST | Missing: the text's line height only | v0.8 ER-K (Small settings: the gap between an icon list's items) |
| A shape behind each icon, and the icon's colour on hover | EL, KB, SP | Missing | v0.8 ER-K (Small settings: a shape behind each icon, and its hover colour) |

**Values.** EL lays a list out traditional or inline (default traditional), with dividers solid, double, dotted or dashed (1 px and #ddd by default); SP's layout starts vertical. The icon starts at 14 px in EL and 16 px in SP and stands at the item's middle in KB and SP; EL starts with a check, KB with a check in a circle and SP with an arrow in a circle. KB keeps 10 between icon and text and 5 between items in one column. Per device: EL (icon size, alignment, space between items), KB (columns, gaps), SP (icon size, gap, layout) and ST (columns, column gap, icon size, row gap).

### Icon or info box

Urd: the feature-card presets, an icon block above a text box with a lift, and the card presets of blocks (ELEMENTS.md #68, #49, #16 and #129).

| Setting | Offered by | Urd | Where |
|---|---|---|---|
| An icon or a picture, above or beside the text | EL, KB, SP, ST, PK | Has: an icon or an image block placed freely beside the text box, with its own place in the phone's order | - |
| A title with its level, and a text | EL, KB, SP, ST, PK | Has: the text box's heading and words | - |
| A link on the whole box | EL, KB, SP | Missing: a link on the button or on words | v0.8 ER-G (a group of blocks as one link) |
| A «Learn more» link or button | KB, SP | Has: a button block in the card | - |
| A shape behind the icon (stacked, framed, circle or square) | EL, KB, SP, ST | Missing | v0.8 ER-I (icon designs with a badge background) |
| A surface under the whole box: background, border and shadow | KB, SP, ST, PK | Partial: the text box's colour, border, shadow and glass under the words, with the icon above it | v0.8 ER-I (a box surface under an image and its text as one card) |
| Alignment of the content | EL, KB, SP, ST | Has: the text box's alignment | - |
| Colours under the pointer on the title, the icon and the box | EL, KB, SP, ST | Partial: the shared lift, with no colour under the pointer | v0.8 ER-K (Small settings: hover colours on the info box) |

**Values.** EL's icon stands on top by default, or at the start, the end or the bottom, and its picture box's image on top, left or right (default top), both per device; KB's media starts on top and is an icon, a picture or a number; SP's starts above the title. EL's title tag is h1 to h6, div, span or p (default h3), SP's h3 and KB's level 2; SP adds a prefix above the title (h3), a separator line and a call to action («Read More», none by default). EL's icon view is default, stacked or framed with the shape square, rounded or circle (default circle), and SP's icon shape starts at circle. KB links the whole box or only its «Learn More». PK's card is card or flat (default flat). Per device: EL (positions, alignment, spacing), KB (alignment, maximum width), SP (alignment, icon size, image width) and ST (the container's width and alignment).

### Audio

Urd: the audio block, the browser's own player for an uploaded file with a title and a loop (ELEMENTS.md #61 and #62).

| Setting | Offered by | Urd | Where |
|---|---|---|---|
| A file, or a link or embed from another host | WP, EL, SQ | Partial: an uploaded file only | v0.8 PV-1 (one click-to-load frame for other providers, SoundCloud among them) |
| A title or caption | WP | Has: a title over the player, written on the page | - |
| A download link | EL, SQ | Missing | Not taken: a link to the file does it (0.7.27.9) |
| A playlist with a track list | WP | Missing | Watch: a publications collection covers podcasts (ELEMENTS.md #62) |
| Autoplay | WP, EL | Missing | Not taken: sound starts only when the visitor presses play (WCAG 1.4.2 asks for a way to stop any that starts by itself) |
| The player's look | EL, SQ, WP | Missing: the browser's own player | v0.8 ER-B (the audio player's look) |

**Values.** WP's audio takes autoplay, loop and preload, where Urd loops on a switch and always preloads the metadata, as on the video. EL's audio is a SoundCloud link whose player switches the buy, like, download and share buttons, the artwork, the comments, the play counts and the user name on or off (all on by default) and colours its controls; SQ takes an .mp3 or .m4a of up to 160 MB, or a link, in a Minimal player, light or dark, or a Classic one, with Apple Podcasts metadata. WP's playlist orders its tracks ascending and shows the track list, pictures, artists, numbers and lengths by default, with a waveform drawn as bars, mirror, line, blocks, dots or a seek bar. Nothing is set per device.

### Alert or notice

Urd: a text box with an icon block beside it makes a note (ELEMENTS.md #41, Partial); v0.8 ER-F adds callout types (info, success, warning, danger), each with its colours and icon, and a dismiss the browser remembers.

| Setting | Offered by | Urd | Where |
|---|---|---|---|
| A type that sets the colours and the icon (info, success, warning, danger) | EL, WS, ST | Missing | v0.8 ER-F (callout types) |
| A title and a text | EL, SP | Has: a text box with a heading and its words | - |
| Colours of its own | EL, SP | Partial: the text box's background, border and shadow | v0.8 ER-F (each callout type with its colours) |
| A close button, remembered after closing | EL, SP, ST | Missing | v0.8 ER-F (a dismiss the browser remembers, as the announcement bar's does) |

**Values.** EL: info, success, warning or danger (info), a title and a text, a dismiss icon (shown), a background colour and a side border's colour and width. WS: note, tip, important, warning or caution (note). SP: a title as an H4 and a text, a notice colour (#FFD54F), a layout (modern), a highlight 10 px wide, a dismiss remembered for 1 day when cookies are on (off), aligned left. ST: a type kept in code, dismissible (on), the close button's size and colour. Per device: SP (padding, the icon's size).

### Modal or popup

Urd: no popup of the owner's own content (ELEMENTS.md #107, Partial: the lightbox, the product quick view and the calendar's event card open on `<dialog>`), no tooltip (#108) and no popover the owner places (#109); v0.8 ER-A builds a popup block opened by a click, with a drawer variant and popup links, an anchored variant beside its button, and a tooltip behind a gate.

| Setting | Offered by | Urd | Where |
|---|---|---|---|
| Opened by a button, a link, an icon or a picture | SP, WS | Missing | v0.8 ER-A (a popup block opened by a click, and popup links) |
| Opened by itself: after a time, a scroll or a number of page views, on chosen pages and devices, shown again after a while | SQ, SH | Missing | Not taken: the popup never opens on a timer or on leaving the page (ELEMENTS.md #107, BACKLOG ER-A) |
| A layout: a centred box, the full page or a corner | SQ, SH, SP | Missing | v0.8 ER-A (the popup's layouts: a centred box, full page, a corner) |
| A drawer from the side of the page in place of a box | - | Missing | v0.8 ER-A (the drawer variant, with its side and width) |
| A backdrop, closed by Escape, a click on it or a close button | SP, WS | Missing | v0.8 ER-A (closed with Escape and a backdrop click, focus returned) |
| A sign-up form or buttons inside | SQ, SH | Missing | v0.8 ER-A (a newsletter form inside the popup) |
| Anchored beside its button: the side and the alignment | WS | Missing | v0.8 ER-A (an anchored variant that opens beside its button) |
| A tooltip on hover and focus | WS | Missing | v0.8 ER-A (a tooltip, `popover="hint"` behind a gate) |

**Values.** SP's modal: opened by a button (default), a text, an icon or a picture; 600 by 350 px per device, at most 90 vh high; an appear effect; Escape on and a backdrop click off; the close icon at the top right, 25 px. SP's popup builder: 700 px wide per device, a position across and down, an overlay (on) that stops the page behind, dismissable (on), Escape and a backdrop click on, and the content pushed (on). SQ: one pop-up at a time, part or all of the page, with or without a picture or a slideshow; a newsletter sign-up or up to two buttons and a message after sending; shown after a time or a scroll depth on the first page or chosen pages, again after a day up to never, hidden after a sign-up, on phones or not. SH: floating with a position, or an overlay; by device, by page type, and on the first to the third page view, at once or delayed; several at a time. WS: a popover's and a tooltip's side (top, right, bottom or left), alignment (centre, start or end) and offset (4 px), kept in view; a tooltip's delay; a dialog's title from H1 to H6 (H2). Per device: SP (size, position).

### Show more

Urd: no «show more» yet (ELEMENTS.md #30, Missing); v0.8 ER-A builds it on `<details>`.

| Setting | Offered by | Urd | Where |
|---|---|---|---|
| Content folded away behind «Show more», opened in place | KB, ST | Missing | v0.8 ER-A («show more» on `<details>`) |
| The height shown while folded, with a fade over the cut | KB | Missing | v0.8 ER-A (a folded height, with a fade over the cut) |

**Values.** KB: «show more» and «show less» (on), open at the start per device (off), a folded height of 250 px per device, and a fade over the cut (off), 50 px high. ST builds it from inner text and button blocks, so its words and look are those blocks' own; its own records hold only the shared layout settings.

### Call to action or hero

Urd: the «CTA banner» and the hero section templates («Hero», «Hero, centred», «Hero over a photo», «Hero with floating photos»), text and button blocks placed freely on the section's background (ELEMENTS.md #156 and #10).

| Setting | Offered by | Urd | Where |
|---|---|---|---|
| A heading, a text and one or two buttons | SP, ST, SH | Has: the templates' text and button blocks, two buttons in «Hero, centred» | - |
| A background picture with an overlay, and the height | ST, SH | Has: the section's background layers, a colour layer laid over the picture, and «Minimum height» | - |
| The whole hero as one link | - | Missing: a link on its button or its words only | v0.8 ER-G (a section or a group of blocks as one link) |
| A picture or a video of its own on the phone | SH | Has: a block shown only on the phone beside one hidden there (Delivered 0.7.3.8) | - |
| The text beside the buttons or above them, stacked on phones | SP, ST | n/a: the blocks are placed freely, and the phone's row grid stacks them | - |

**Values.** SP: a title as an H3 and a text, aligned left per device; a button («Read More», primary) with an arrow icon, a second button (off); the button in the middle beside the text, 70 % and 30 % of the width per device, stacked from tablet width, the buttons 15 px apart per device; a link in a new tab (off). ST: the call to action and the hero built from inner blocks, aligned per device. SH: the image banner's height (adapting to the picture), the text's place and the opacity of the box behind it, and a colour scheme; the hero with media and nested text and button blocks. On phones, read from SH's theme code: Horizon's hero takes media of the phone's own, a picture or a video in each of its two slots («Show different media on mobile», off), its media stacked («Stack media», off) and its content upright («Vertical on mobile», on); Dawn's image banner stacks its pictures («Stack images», on) and aligns its content left, centre or right on phones, as its image with text does («Mobile alignment», left) ([hero](https://github.com/Shopify/horizon/blob/dfad90d/sections/hero.liquid), [Dawn](https://github.com/Shopify/dawn/tree/258f00f), code, read 19 Oct 2026).

### Newsletter sign-up

Urd: the footer's newsletter sign-up, and a form block sent by mailto or to an endpoint (ELEMENTS.md #163). Of the eleven projects only Kadence's form sends to a mail service; the other sources are the help-centre records (SQ, SH).

| Setting | Offered by | Urd | Where |
|---|---|---|---|
| An email field, with a first and last name to add | KB, SQ, SH | Partial: the footer's sign-up takes an email; a form block takes any fields | v0.8 PV-3 (a newsletter sign-up preset); Not taken: the names in the footer's sign-up, since a form block on a page takes any fields (decided 16 December 2026) |
| A heading and a text above the field | SQ, SH | Has: a heading and a line under it in the footer's sign-up; on a page, text beside a form block | - |
| Where the address goes: the builder's own list, a mail service, a sheet | KB, SQ, SH | Partial: an endpoint the owner sets, or an email by mailto | v0.8 PV-3 (a plain form post to the email service's form address: Mailchimp, Brevo, Buttondown); a list kept by the site: Not taken: needs a server (FEATURES.md «Lead capture») |
| A message after signing up, or a redirect | SQ, SH | Partial: a success text | v0.8 ER-E (a redirect after sending) |
| A confirmation email (double opt-in) or a captcha | KB, SQ, SH | Partial: a honeypot | v0.9 (Turnstile, the footer newsletter's too); double opt-in: Not taken: the mail service does it (FEATURES.md «Lead capture») |
| An unticked consent to marketing, with a small print | SQ, SH | Missing | v0.8 PV-3 (an unticked consent split into member information and offers, with a link to the privacy page) |
| The layout (stacked, side by side, full width) | SQ, SH | Partial: the field and its button in a row that wraps when narrow, or «Large centred» in the footer | v0.8 ER-E (the form's designs in the design picker) |
| The button as words or an arrow, inside the field or beside it | SH | Partial: the footer's sign-up button in words, beside the field | v0.8 ER-E (the form's designs in the design picker) |
| The field's border all round, underlined or none, and its corners | SH | Missing: one look, the engine's | v0.8 ER-E (the form's designs in the design picker); 0.7.43.4 The site's look (form fields in the Theme panel, the newsletter's field among them) |
| The sign-up in a pop-up, opened by a click or by itself | SQ, SH | Missing | v0.8 ER-A (a corner popup holding a newsletter form, opened by a click); opening by itself: Not taken: an overlay the visitor did not ask for (FEATURES.md «Promotional pop-ups») |

**Values.** SQ's sign-up adds a first and last name, each optional and requirable, a title, a description and a disclaimer; lays out as Stack or Float; ends with a message (HTML allowed) or a redirect; and needs reCAPTCHA, a confirmation email or both when it keeps the addresses itself, in up to 20 lists. SH's sign-up section holds one heading, one paragraph and one email form, with a colour scheme and a full-width choice, and its pop-up floats in a corner or covers the page, shown on all devices, the computer or the phone, on chosen page types, at once, after a delay or on the first to third page view, with a discount as a reward if the owner wants. SH's Horizon draws its sign-up field with a border all round, underlined or none (all round), with corners of 0 to 100 px (100), and its button as words or an arrow (words), beside the field or inside it (beside) ([email signup](https://github.com/Shopify/horizon/blob/dfad90d/blocks/email-signup.liquid), code, read 19 Oct 2026). KB's form sends to MailerLite groups or FluentCRM lists and tags, double opt-in off by default. Urd's footer sign-up has a heading, a line, the button's words («Sign up» by default), an endpoint or a mailto recipient, a success text and «Large centred». The records name no setting per device.

### Search

Urd: a search field in the calendar block over its events (ELEMENTS.md #91 and #92); a search over the site is v0.8 site search, to be weighed.

| Setting | Offered by | Urd | Where |
|---|---|---|---|
| A search over the whole site | WP, KB, SP, SQ, SH | Partial: a search field in the calendar block over its events | v0.8 site search, to be weighed |
| What it searches: everything, or one kind (posts, products, events) | WP, KB, SQ, SH | Partial: the calendar's titles, places and descriptions | v0.8 site search (results grouped by kind: pages, entries, products); v0.8 AR-3 (a search field on the collection views) |
| A button: words or an icon, its side, or none | WP, KB, SP | Missing: the calendar's field filters as it is typed in | v0.8 site search (named clear and submit buttons) |
| An icon that opens the field, or a search over the whole screen | KB, SQ, SH | Partial: the calendar's field folds behind an icon on phones | v0.8 site search (the field or an icon in the menu bar, the icon opening the field or a full-screen search) |
| Results while typing | SQ, SH | Partial: the calendar's events filter as the visitor types, the count read out | v0.8 site search (results while typing, the count announced once) |
| A suggestion in the empty field, before anything is typed | - | Missing | v0.8 site search, to be weighed (an empty field shows a suggestion the owner picks) |
| A results page with filters, sorting and pages | SQ, SH | Missing | v0.8 site search (a link to all results); v0.8 AR-3 (filters and sorting) |
| Typo tolerance, synonyms and results pinned to a term | SH | Missing | v0.8 site search (typo-tolerant matching, a synonym list, pinned results) |
| The field's width | WP, KB, SP | n/a: a block's frame is its width | - |
| A visible label, or the owner's own placeholder | WP, KB, SP | Partial: the calendar's field says «Search the events» for everyone and to screen readers | v0.8 site search, to be weighed (a visible label or the owner's own placeholder) |

**Values.** WP's button stands outside the field by default (its other places live in edit code the records did not reach), as words unless an icon is chosen, with the label shown; KB's search stands in place («standard», its other style in edit code) with no button, the button on the right when shown, a search and a close icon, and can search products only; SP lays out a field and a button by default, the placeholder «Type & Hit Enter», the button an icon or the word «Search», the field 100 % wide and the button 60 px. SQ's search block searches the whole site or one blog, events, gallery or store page, with a drop-down of live results and the /search page every site has; SH suggests 10 results by default, puts sold-out products last and searches in 33 languages. SH's theme settings switch the suggestions on or off and show or hide a product's vendor and price in them ([theme settings](https://help.shopify.com/en/manual/online-store/themes/customizing-themes/theme-editor/theme-settings), primary, read 29 November 2026). Urd's calendar field says «Search the events» and reads out the count of matches. Per device: KB (the field's width, the close icon's size).

### Filters

Urd: the calendar block's filter chips (ELEMENTS.md #203, #204, #227 and #265 to #267); filters on collections and products are v0.8 AR-3.

| Setting | Offered by | Urd | Where |
|---|---|---|---|
| Filtering by category or tag | WP, SP, SQ, SH | Partial: the calendar's chips, one per calendar or title prefix; none on collections or products | v0.8 AR-2 (a category and tags on entries and products); v0.8 AR-3 (collection filters) |
| The values as links or chips | WP, SP, SQ, SH | Partial: chips in the calendar | v0.8 AR-3 (checkboxes drawn as chips, in a row or a side column) |
| The filters in a row above the list or in a side column | SQ | Partial: the calendar's chips in a row above its events; no side column | v0.8 AR-3 (the filters in a row or a side column) |
| A count beside each value | WP, SP, SQ | Missing | v0.8 AR-3 (a category list with counts) |
| Nested categories, or the top level only | WP, SP, SQ | Missing | v0.8 AR-3 (nested categories, up to three levels, as shop navigation) |
| Facets on products: price, availability, options, tags | SQ, SH | Missing | v0.8 AR-3 (facets for a price range, availability, size and colour; filters by tag) |
| A sort choice for the visitor | SH | Missing | v0.8 AR-3 (sort keys: newest, oldest, title, price both ways) |
| A filtered view at an address of its own | WP, SQ | Missing | v0.8 AR-3 (a filter set from the page address) |
| A tag cloud | WP, SQ | Missing | v0.8 AR-3 (a tag cloud sized by count, with the count as text) |
| An archive by month or year, or by category, tag or author, with counts | WP, SQ | Partial: the collection's archive view by year | v0.8 AR-3 (month grouping, and a list of periods with their counts); v0.8 AR-2 (the category, tags and author it would group by) |
| The values as a dropdown | WP, SQ | Missing: chips only | v0.8 AR-3 (the values as a dropdown) |
| Empty categories shown or hidden, and the order of the values | WP, SP | Missing | v0.8 AR-3 (empty categories shown or hidden, and the order of the values) |

**Values.** WP's category list is links by default (or a dropdown), flat, without counts, children shown, empty categories hidden and its label shown; its tag cloud shows 45 tags in a default or outlined style, counts off; its archives group by month; its term query lists 10 by name, ascending; a term count sits in round brackets by default (none, round, square, curly, angle). SP's taxonomy list is a grid of 3 columns (2 on tablets, 1 on phones) or a list with disc bullets, counts shown, empty terms hidden and no hierarchy. SQ keeps up to 1,000 categories in three levels as store navigation at the top or the side, as a dropdown, a sub-menu or buttons, and up to 10 tag filters of 50 tags on stores of 200 products or fewer; SH has up to 25 filters drawn as lists, swatches or pictures, joined by «and» across filters and «or» within one, and none on collections over 5,000 products. SQ's archive block groups one blog's, calendar's or store's items by month, year, category, tag or author, as an Index of headed groups or a List of links to the groups, with sorting, columns, dates and group counts ([archive blocks](https://support.squarespace.com/hc/en-us/articles/206543327-Archive-blocks), primary, 19 Oct 2026). Per device: SP (the columns, the gaps).

### Price list

Urd: none of its own; the table block stands in (ELEMENTS.md #125). Of the eleven projects only Spectra has one, its restaurant menu; SQ's restaurant menu block is the other source.

| Setting | Offered by | Urd | Where |
|---|---|---|---|
| Items with a title, a description and a price | SP, SQ | Partial: the table block's text cells | v0.8 ER-C (a price list with a description line per item and the price aligned right) |
| Sections under headings | SQ | Missing | v0.8 ER-C (sections under headings) |
| A picture per item, its side and size | SP | Missing | v0.8 ER-C (a picture per item) |
| A line between items, or dotted leaders to the price | SP | Partial: the table block's row lines | v0.8 ER-C (dotted leaders) |
| Columns | SP | n/a: blocks are placed freely, so two lists stand side by side | - |
| Several lists as tabs in one block | SQ | Missing | v0.8 ER-A (several price lists as tabs in one block) |

**Values.** SP's list has 2 columns (2 on tablets, 1 on phones) with 10 px gaps and stacks from tablet width; a dashed line, 100 % wide and 1 px thick, runs between items, and each item's title is an h4; a picture sits left, aligned to the top, medium, 100 px wide; a new item says «Menu Item» at «$9». SQ writes its menus in a text format of its own for sections, items, prices and descriptions, with several menus as tabs in one block. Per device: SP (the gaps, the line's width, the picture's width).

### Calendar

Urd: the calendar block over public iCal feeds, in 41 designs (ELEMENTS.md #131 and #316).

| Setting | Offered by | Urd | Where |
|---|---|---|---|
| A list or a month grid | WP, SQ | Has: 41 designs over eight views: list, cards, month, agenda, next, week, day and year | - |
| Arrows between months | SQ | Has: arrows through the months, a year back and 400 days ahead | - |
| Past events shown | SQ | Has: «Show earlier events», the last 90 days folded under «Earlier», at most 50 | - |
| An event's start and end, timed or all day | SQ | Has: from the feed, all-day events included, in the site's time zone; a feed's Windows zone names read (0.7.0.64) | - |
| A place, with a map | SQ | Partial: the place links to the map service the site chose; no map with the event | Not taken: a feed's place carries no coordinates (BACKLOG «Known Limitations») |
| Categories and tags, filtered | SQ | Has: «Show calendar filter», a chip per calendar or per title prefix | - |
| A featured event | SQ | Missing: a feed has no featured mark | v0.8 events as a collection kind, with AR-2's featured flag (to be weighed) |
| Add to calendar: Google and iCal | SQ | Has: a Google Calendar link and a downloaded .ics per event, a repeating event as its series (0.7.19.11, 0.7.0.64) | - |
| An event's details from the grid | SQ | Has: a press opens the event in a pop-up with its description | - |
| A narrow calendar | SQ | Has: a design of its own on a phone (0.7.19.21) | - |
| A month grid of the site's own entries | WP, SQ | Missing: the calendar shows feeds | v0.8 events as a collection kind (event entries in a month view) |
| A date to go to, or opening on a chosen month and year | WP | Missing: arrows through the months only | v0.8 CD-12 (Calendar options: a go-to-date picker, or opening on a chosen month); the admin's own date picker opens the months and the years from the month's name and the year (0.7.43.3 The date picker, chosen 23 December 2026), a way that can serve here too |
| A refresh interval, or a reload control for the feeds | - | Missing: feeds kept 10 minutes in the visitor's browser | v0.8 CD-12 (Calendar options: a refresh interval or a reload control) |
| A place filter | - | Partial: the search finds an event by its place; the chips go by calendar or title prefix | v0.8 CD-12 (Calendar options: a place filter) |
| A reminder (`VALARM`) in the downloaded .ics | - | Missing | v0.8 CD-12 (Calendar options: a reminder in the .ics) |
| «Add to calendar» links for Outlook.com and Yahoo per event | - | Missing: a Google link and an .ics per event | v0.8 CD-12 (Calendar options: Outlook.com and Yahoo links per event) |
| Which parts an event shows (time, place, picture, excerpt) | SQ, WX (one switch each) | Partial: each design draws its own parts; the description's place and the table design's time and place columns are choices | v0.8 CD-12 (Calendar options: the parts an event shows per block) |
| An event's parts shown or hidden apart on the phone | WX (a second set of the same switches) | Partial: a design of the phone's own | Not taken: the phone's design does it |
| Colours for today, the weekdays and the lines of the month grid | The Events Calendar (seven colours) | Partial: some designs have them | v0.8 CD-9 (A text colour per surface) |
| A week as a plain view | WX | Partial: three designs draw a week, none of them plain | v0.8 CD-12 (Calendar options) |
| What each kind of calendar is chosen by | WX (its settings sorted by area: header, calendar, day, pop-up, badges) | Partial: one dropdown for «Plain»'s view, and a row in Design for each text the design draws (0.7.43.2.5) | 0.7.43.2 Editing an element (the five plain views as five pictures in the gallery; decided 24 December 2026) |

**Values.** WP's calendar takes a month and a year, the current month when neither is set. SQ lays events out as a list or a month grid, with times in 5-minute steps, the end required and no all-day events; it shows up to 30 past events, 250 upcoming and 350 in a month, up to two years ahead, and has no recurring events, sign-up or booking; its month block shows titles alone under 300 px. Urd: eight views in 41 designs; 1 to 3 events in the «next» card and 0 to 10 under «Later»; a maximum count, with the rest folded under «Show all» when chosen; the week from Monday, Sunday or the site language («Auto»); a 24-hour clock or a 12-hour one; repeating events read from the feed; and feeds kept 10 minutes in the visitor's browser. Per device: SQ's month block narrows to titles, and Urd draws a design of its own on a phone.

The rows offered by «-» are gaps in Urd's own inventory of 21 October 2026 (the calendar), which no project read offers.

### Marquee or ribbon

Urd: the ribbon block and the gallery's ribbon view (ELEMENTS.md #28). None of the eleven projects' records holds a marquee; the rows come from SQ's scrolling block, read on its help page on 29 November 2026.

| Setting | Offered by | Urd | Where |
|---|---|---|---|
| The items, and what stands between them | SQ, SH | Has: words with a dot, a dash, a slash or a star between them, none, or a character of the owner's own | - |
| The direction, left or right | SQ, SH | Has | - |
| The speed | SQ | Has: 10 to 300 px a second | - |
| A pause on hover | SQ | Has: on by default, beside a pause button or a pause on touch | - |
| A fade at the edges | SQ | Has: on by default | - |
| The space between the items | SQ, SH | Has: 8 to 120 px | - |
| A link on the whole band | SQ | Missing | v0.8 ER-G (any block as a link) |
| Still under reduced motion | SQ (on iOS) | Has | - |
| A wave in the words, with its intensity and width | SQ | Missing | v0.8 ER-K (Small settings) |
| The words in the heading or the body style, a size of the owner's own, and a solid or dotted stroke with its colour and thickness | SQ | Partial: four sizes and one outline | v0.8 ER-K (Small settings) |
| Icons and logos rolling among the words in one band | SH (text, icons, logos and dividers in one band) | Partial: words in the ribbon block and pictures in the gallery's ribbon view, never both | v0.8 ER-K (Small settings) |
| The space over and under the words | SH | Partial: the frame's height, dragged | v0.8 ER-K (Small settings) |

**Values.** SQ: a speed of 0.5x, 1x or 2x, words in the paragraph or heading style at S, M, L or a custom size, a wave with its intensity and width, a solid or dotted stroke with its colour and thickness, one link for the whole block, and no scrolling on iOS under Reduce Motion ([scrolling blocks](https://support.squarespace.com/hc/en-us/articles/4678429988493-Scrolling-blocks), primary, updated 5 November 2026). Commerce themes roll text, icons, logos and dividers in one band, about 24 px apart. Urd rolls, sways, steps or stands still, at 60 px a second by default, with a dwell of 0.5 to 10 s for the step, 40 px between the items, up to three stripes, a tilt of up to 10 degrees, four sizes, capitals, bold or outlined words, and a reach over the canvas, the page or the block's own box; the gallery's ribbon view rolls pictures.

### Before and after

Urd: none yet (ELEMENTS.md #112, Missing); v0.8 ER-B builds a before/after comparison. None of the eleven projects' records holds one, so the rows are patterns common in commerce themes, offered by «-».

| Setting | Offered by | Urd | Where |
|---|---|---|---|
| Two pictures split by a handle the visitor drags | - | Missing | v0.8 ER-B (a before/after comparison) |
| The split across or down | - | Missing | v0.8 ER-B (a vertical orientation) |
| «Before» and «after» labels, at the start or the end of the split, on a background of their own | - | Missing | v0.8 ER-B («before» and «after» labels on the comparison) |
| The handle's colours, and the pictures' ratio (portrait, square, landscape) | - | Missing | v0.8 ER-B |

**Values.** The split runs across by default; the labels are off until switched on, and their place, text style, colour and background show only then; the pictures keep their own ratio or take portrait, square or landscape, and the handle takes colours of its own.

### Hotspots

Urd: none yet (ELEMENTS.md #110, Missing); v0.8 ER-B builds hotspots on an image. None of the eleven projects' records holds them, so the rows are patterns common in commerce themes, offered by «-».

| Setting | Offered by | Urd | Where |
|---|---|---|---|
| Pins on a picture, each placed across and down in percent | - | Missing | v0.8 ER-B (hotspots on an image) |
| A product shown from each pin, in a pop-over | - | Missing | v0.8 ER-B (hotspots on an image) |
| The pin's colours (ring and centre), and the picture's overlay and height | - | Missing | v0.8 ER-B |

**Values.** A new pin stands in the middle, 50 % across and down, drawn as a translucent ring around a solid centre; the picture takes an overlay and a height of its own (auto, 21:9, 16:9 or 4:3).

## Sources

The repositories as read on 21 October 2026, each a shallow clone of the default branch at the commit named, read without running anything. The one-record-per-setting extracts and the extraction scripts were kept outside the repository.

- **[Gutenberg](https://github.com/WordPress/gutenberg/tree/168e4f4) (code), 168e4f4.** Each block's `packages/block-library/src/*/block.json` was read for its attributes and its `supports`, with WordPress's defaults applied where a block leaves a support out (an extra class name, custom CSS, lock, renaming and the per-viewport visibility are on unless a block turns them off, in `packages/block-editor/src/hooks/`). The settings every child of a flex or grid parent takes came from `packages/block-editor/src/hooks/layout-child.tsx`, and the anchor field from `hooks/anchor.tsx`.
- **[Elementor](https://github.com/elementor/elementor/tree/b4ca769) (code), b4ca769.** The `register_controls()` calls in `includes/widgets/`, `includes/elements/` and the modules were parsed as PHP literals, with each control's tab, section, type, options and whether it varies per device. The Advanced tab every element shares came from `includes/widgets/common-base.php` and `includes/base/element-base.php`, the group controls (background, border, typography, flex and grid) from `includes/controls/groups/`, and the v4 atomic elements' style schema from `modules/atomic-widgets/styles/style-schema.php`. Controls marked as Pro promotions were kept and named as such; the Navigator's rename was read in `assets/dev/js/editor/regions/navigator/element.js`.
- **[Webstudio](https://github.com/webstudio-is/webstudio/tree/dabaeed) (code), dabaeed.** The `*.ws.ts` metas in `packages/sdk-components-react`, `-react-radix` and `-animation` were read for each component's props, the attributes every instance takes from `packages/html-data/src/__generated__/`, and the style panel's properties from `apps/builder/app/builder/features/style-panel/sections/`. The instance label that names a layer is in `packages/sdk/src/schema/instances.ts`.
- **[GrapesJS](https://github.com/GrapesJS/grapesjs/tree/f47fbde) (code), f47fbde.** The component types' default traits were read from `packages/core/src/dom_components/model/`, the style manager's sectors from `style_manager/config/config.ts` and its built-in properties from `style_manager/model/PropertyFactory.ts`, and the per-device styling from the selector and device managers. The layer manager's rename and lock (`navigator/`) and the symbols (`dom_components/model/SymbolUtils.ts`) were checked in the code.
- **[Puck](https://github.com/puckeditor/puck/tree/1839d14) (code), 1839d14.** The field types and their options were read from `packages/core/types/Fields.ts`, the component config and its permissions from `types/Config.tsx`, the rich-text extensions from `components/RichTextEditor/extension.ts`, and the demo app's components from `apps/demo/config/blocks/`.
- **[Builder.io](https://github.com/BuilderIO/builder/tree/c4497e9) (code), c4497e9.** The inputs of each built-in block were read from the Gen 2 SDK's `packages/sdks/src/blocks/*/component-info.ts` and the Gen 1 React blocks in `packages/react/src/blocks/`, and the fields every block carries from `packages/sdks/src/types/builder-block.ts`. The visual editor is closed source, so its panels were not read.
- **[Plasmic](https://github.com/plasmicapp/plasmic/tree/3254a11) (code), 3254a11.** The `CodeComponentMeta` literals of the first-party packages in `plasmicpkgs/` (basic components, rich components, nav, tabs, link preview, embed CSS) were read for their props. The built-in elements and the style panel live in `platform/wab` as a model, not a registry, and the wrappers of third-party libraries were left out.
- **[Kadence Blocks](https://github.com/stellarwp/kadence-blocks/tree/a30a69b) (code), a30a69b.** Each block's `block.json` under `src/blocks/` and `includes/blocks/` was read for its attributes and supports, with the device variants of an attribute counted as one; the edit panels in `edit.js` were not parsed, so the labels are the attribute names made readable.
- **[Spectra](https://github.com/brainstormforce/wp-spectra/tree/ea0852c) (code), ea0852c.** Each block's `src/blocks/*/block.js` (`registerBlockType`, its title and supports) and the `attributes.js` beside it were read, with spreads and imports resolved; the extension every block gets (display conditions, per-device hiding, position, z-index and animation) came from `src/blocks/extensions/`. The six post blocks without an `attributes.js` were left out.
- **[Stackable](https://github.com/gambitph/Stackable/tree/d207f37) (code), d207f37.** Each block's name came from its `block.json`, its supports from `src/block/*/index.js`, and its attributes from `src/block/*/schema.js`, expanded through the attribute templates of `src/block-components/`; the separator and link composers could not be resolved.
- **[GenerateBlocks](https://wordpress.org/plugins/generateblocks/) (code), 2.5.0.** The git clone failed, so the wordpress.org build of 2.5.0 was read: the version 2 blocks' `dist/blocks/*/block.json` attributes and supports, and the version 1 blocks' `defaults()` in `includes/blocks/`. The version 2 style controls live in the built bundle and were not parsed.
- **[Silex](https://github.com/silexlabs/Silex/tree/1fe592f) (code), 1fe592f, and [Onlook](https://github.com/onlook-dev/onlook/tree/423e2e9) (code), 423e2e9.** Read for a registry and found without one: Silex registers a container block, a few traits (`editor/grapesjs/img.ts`, `li.ts`, `semantic.ts`) and style sectors on top of GrapesJS, and Onlook edits React and Tailwind code with generic style controls.
- **Popularity:** GitHub's repository counts and wordpress.org's plugin pages, both read on 21 October 2026 ([Gutenberg](https://wordpress.org/plugins/gutenberg/), [Elementor](https://wordpress.org/plugins/elementor/), [Kadence Blocks](https://wordpress.org/plugins/kadence-blocks/), [Spectra](https://wordpress.org/plugins/ultimate-addons-for-gutenberg/), [GenerateBlocks](https://wordpress.org/plugins/generateblocks/), [Stackable](https://wordpress.org/plugins/stackable-ultimate-gutenberg-blocks/)) (primary).
- **The help-centre records of SQ and SH, 19 October 2026 (primary).** The two builders' help centres were read article by article into 1,009 records, one per function, each with the options its article documents, the article's URL and the date read; from 28 November 2026 those options are taken here beside the source code as the builders' own documentation. The records and the decisions made on them were kept outside the repository.
- **The walkthroughs of 28 November 2026 (walked through).** WordPress 7.1.5 with Twenty Twenty-Five, Elementor 4.4.2 (its classic widgets), Kadence Blocks 3.9.2, Spectra 2.20.7, Stackable 3.20.3 and GenerateBlocks 2.5.1 ran in WordPress Playground, and the GrapesJS 0.22.2 webpage demo and the Puck demo in the browser, all without an account or a licence: a heading, a button and a section were selected, given a colour, another look and padding, and set at phone size, with each step's panel recorded. The steps, screenshots and accessibility trees were kept outside the repository.
- **The help pages of SQ and SH, read 29 November 2026 (primary).** SH's [theme settings](https://help.shopify.com/en/manual/online-store/themes/customizing-themes/theme-editor/theme-settings) (search suggestions, the cart, badges, the page width, theme styles) and [category metafields](https://help.shopify.com/en/manual/custom-data/metafields/category-metafields/using-category-metafields) (swatches); SQ's [store pages](https://support.squarespace.com/hc/en-us/articles/231746347-Styling-store-pages) and [scrolling blocks](https://support.squarespace.com/hc/en-us/articles/4678429988493-Scrolling-blocks), both updated 5 November 2026. The rows offered by «-» outside the Calendar are patterns common in commerce themes, with no builder's own page behind them.
- **The phone settings, 30 November 2026.** SH's open themes, read from their code on 19 October 2026 with nothing run: [Horizon](https://github.com/Shopify/horizon/tree/dfad90d) (code), dfad90d, and [Dawn](https://github.com/Shopify/dawn/tree/258f00f) (code), 258f00f, each section's and block's schema with its settings, defaults and conditions, and the theme settings; Klubbnettside's help pages [farger og logo](https://klubbnettside.no/support/grunnleggende/farger-og-logo) and [meny og innhold](https://klubbnettside.no/support/grunnleggende/meny-og-innhold) (primary, undated); and more of the SQ help-centre records of 19 October 2026 (primary), each cited where it is used; with them, phone settings of Elementor, Kadence Blocks and Stackable taken from the records of 21 October 2026 above. The extracts were kept outside the repository.
- **The pickers, 1 December 2026** (the survey in [SURVEYS.md](SURVEYS.md#the-pickers-section-libraries-labels-closing-and-shapes-1-december-2026)). The icon and mask settings of Elementor, Kadence Blocks, Stackable and Spectra and SH's Dawn locale schema, read on their default branches that day with nothing run, and the help pages of SQ, Wix and Stackable, each cited where it is used; SH's icon stroke from Horizon's theme settings at the commit read on 19 October 2026 above. The notes were kept outside the repository.
- **The block families, 23 December 2026 (primary).** Read for the settings of each kind of block, beside the records above: SQ's [accordion](https://support.squarespace.com/hc/en-us/articles/4411581892749-Accordion-blocks), [form fields](https://support.squarespace.com/hc/en-us/articles/205814018-Form-fields-explained), [form](https://support.squarespace.com/hc/en-us/articles/206566737-Form-blocks), [summary](https://support.squarespace.com/hc/en-us/articles/206543337-Summary-blocks), [product](https://support.squarespace.com/hc/en-us/articles/205814508-Feature-a-product-on-any-page-with-a-product-block) and [calendar](https://support.squarespace.com/hc/en-us/articles/205814798-Calendar-blocks) blocks; WX's [accordion](https://support.wix.com/en/article/studio-editor-adding-and-customizing-an-accordion), [form fields](https://support.wix.com/en/article/wix-forms-managing-your-form-fields), [event list](https://support.wix.com/en/article/wix-events-customizing-the-event-list-design), [calendar layout](https://support.wix.com/en/article/wix-events-changing-the-event-list-layout) and [map](https://support.wix.com/en/article/wix-editor-adding-and-setting-up-google-maps); WP's [accordion](https://wordpress.com/support/wordpress-editor/blocks/accordion-block/); EL's [countdown](https://elementor.com/help/countdown-widget-pro/) and [form](https://elementor.com/help/form-widget/); KB's [countdown](https://docs.nexcess.com/software/kadence/countdown-block/); [The Events Calendar's colours](https://docs.nexcess.com/software/the-events-calendar/wordpress-customizer-events/); OpenStreetMap's [layers](https://raw.githubusercontent.com/openstreetmap/openstreetmap-website/master/config/layers.yml) (code); and the [timer role](https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Roles/timer_role) with [WCAG 2.2.2](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html). WF's pages on lists and choices refused the reading, so what is said of WF comes from search extracts.
