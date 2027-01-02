# Backlog

This is the running task list for Urd's development: concrete tasks, bug fixes and suggestions. [ROADMAP.md](ROADMAP.md) owns the phases and the goals; this list owns the concrete tasks. The open steps of v0.7 and v0.8 stand in a file for each stage, in [backlog/v0.7/](backlog/v0.7) and [backlog/v0.8/](backlog/v0.8), and those of v0.9 and later in a file for each phase; here each has one line that leads to it. Move things between the sections as needed, and strike an item with `[x]` when it is done (finished items are cleared out at a release). New milestone items get a «Done when:» line with observable conditions.

Fully finished milestones (e.g. v0.a.xyz) are cleared out at the releases; see [CHANGELOG.md](CHANGELOG.md) for what was delivered. Incoming suggestions and findings are sorted straight into the milestone or the phase where they are best taken; documented limitations without a plan stand in a section of their own at the bottom.

An entry inherits the number of the backlog item the work belongs under, plus one digit for order (0.6.6.5 → 0.6.6.5.1, 0.6.6.5.2 …). The digit is added only when the milestone gets more than one commit: if the whole milestone lands in one commit, the number is the milestone's own (0.7.1), and later commits under the same milestone continue at 0.7.1.2. The phase's standing item is four-part (0.7.0.x).

How an item is written:

- A milestone or a stage opens with a short paragraph: what it is for, and the approach where one is decided. Its steps stand under it.
- A step is about one commit of work, in fixed lines: its name and what it brings; «Exists today:», what the code already holds that the step builds on, with its files; «Needs:», what must come first; and «Done when:», what can be observed. A step that builds something drawn on a design canvas also has a «Drawing:» line with the canvas, the page and the boards by name, or that it is to be drawn.
- A step is written for a reader who has never seen it: whole sentences in plain words, the thing named before what happens to it, and a word the reader may not know explained where it first stands. Each condition under «Done when» says what a person does and what they then see. A step's length follows from that; it is never shortened to fit a length, and never padded.
- A step whose «Done when» grows past a handful of conditions is split in two. Sources are named as references, not retold, and an item says nothing of where it stood before ([backlog/MOVES.md](backlog/MOVES.md) holds that).
- A delivered step is one line with its commit number; its full text stands in the phase's delivered file.

Moves between phases, old place to new: [backlog/MOVES.md](backlog/MOVES.md)

## For v0.7 «Foundations and the admin designed again». Remember: read comparison/ before starting

Delivered milestones and parts of this phase: [backlog/delivered-0.7.md](backlog/delivered-0.7.md)

The order of work in what remains of the phase, as the roadmap lists the milestones, each numbered in the order it is built (decided 19 December 2026):

1. **0.7.43 The admin designed again**, in the order item 1 of its «How it is worked» gives; its stage 0.7.43.9, Admin features built with their panels, is built along with the other stages, each of its steps with the part of 0.7.43 that its «Needs:» line names. Until its stages are built, no other milestone's features are started; bugs are fixed as they come (decided 28 November 2026).
2. **0.7.47 The layers panel**, before 0.7.49, since the keyboard work of 0.7.49 builds on the layers panel's list.
3. **0.7.48 The accessibility audit in the editor**.
4. **0.7.49 The accessibility round, the admin**.

- **0.7.0 Løpende** (Norwegian for «ongoing»; the standing item of the phase, as 0.6.0 was in the phase before): the place for workflow, code reviews and maintenance that belong under no milestone; their CHANGELOG entries are numbered 0.7.0.x. The item has no «Done when» line, since it never closes.
  - [ ] The watch list of web platform features Urd may use but that are not ready yet, and of the field's features the comparison maps mark «Watch», each with its gate, the condition that must hold before it is built: [backlog/watch-list.md](backlog/watch-list.md)

- [ ] **0.7.43 The admin designed again**: the whole admin gets a new design before more features are added, drawn on a canvas until one design is agreed and then built from the UI kit. How it is worked, the order of its steps and the design canvases stand in its own file. [Full text](backlog/v0.7/0.7.43.md)
  - [ ] **0.7.43.1 The shell**: the frame every other stage is built inside: the rail of destinations, the top bar with its one search, the status line, Urd settings, undo and the sign-in window, on a computer, a tablet and a phone. [Full text](backlog/v0.7/0.7.43.1.md)
  - [ ] **0.7.43.2 Editing an element**: the settings of what is selected on the page, the bar over a selection, the text tools with the phone's «Aa» room, and everything a block or a section has for the phone. [Full text](backlog/v0.7/0.7.43.2.md)
  - [ ] **0.7.43.3 The pickers**: every place where the owner picks a look or a value, made to look and behave alike: designs, sections, colours, fonts, icons, links, the image editor and the shape window. [Full text](backlog/v0.7/0.7.43.3.md)
  - [ ] **0.7.43.4 The site's look**: the Theme panel, which opens on the site's fonts and colours as they stand, with the presets and a few simple choices under them. [Full text](backlog/v0.7/0.7.43.4.md)
  - [ ] **0.7.43.7 Every other panel on the new design**: the insides of the panels and windows the stages above do not rebuild, a commit each: the pages and the menu, the collections and the news stories, the calendars, the import and the export, History, publishing and the rest. [Full text](backlog/v0.7/0.7.43.7.md)
  - [ ] **0.7.43.8 The words, the guides and the last walk**: the admin's texts in three languages, the guides, the design pictures and the eight tasks walked again on the built admin. Needs: every other stage of 0.7.43. [Full text](backlog/v0.7/0.7.43.8.md)
  - [ ] **0.7.43.9 Admin features built with their panels**: new features, each built together with the panel it stands in, so that no panel is rebuilt twice. [Full text](backlog/v0.7/0.7.43.9.md)
- [ ] **0.7.47 The layers panel**: the whole page as a list where every block can be found, named, put in order, locked and hidden. Needs: the shell (0.7.43.1). [Full text](backlog/v0.7/0.7.47.md)
- [ ] **0.7.48 The accessibility audit in the editor**: a panel that finds a page's accessibility and search faults before it is published, and, to be weighed, a view of the page as someone with a vision impairment sees it. [Full text](backlog/v0.7/0.7.48.md)
- [ ] **0.7.49 The accessibility round, the admin**: the admin can be used by keyboard and screen reader alone. Needs: 0.7.43 and the layers panel (0.7.47). [Full text](backlog/v0.7/0.7.49.md)

## For v0.8 and up. Remember: check comparison/ before starting

### v0.8

- [ ] **Archiving and person collections** (AR-1 to AR-5): an owner archives and restores entries in one action, filters and searches collections, keeps a board per period, and hides a section, a page or a block without deleting it. Needs: the ADR on entry states (AR-1) before the rest. [Full text](backlog/v0.8/AR.md)
  AR-1 Survey and an ADR «Entry states and archiving» · AR-2 The entry model · AR-3 Collection filters · AR-4 The people kind · AR-5 Section hide
- [ ] **The design system** (DS-1 to DS-8): an owner sets the site's type, spacing and corner scales, text styles, button and card tokens, saved themes and site-wide defaults in the Theme panel, each starting from today's look, with a glass level for the menu and colours kept as typed. Needs: nothing first; it comes before own looks from design tools and before v1.0. [Full text](backlog/v0.8/DS.md)
  DS-1 The token model and scales · DS-2 Text styles · DS-3 Component tokens · DS-4 Themes and the style book · DS-5 Site-wide defaults and tones · DS-6 Theme and section presets · DS-7 The menu's glass · DS-8 Colour entry
- [ ] **Own looks from design tools** (OL-1 to OL-5): a look made in a design tool becomes the face, the style or the tokens of an Urd element, without any code entering the page. Needs: the token contract of the design system (DS-1 to DS-3). [Full text](backlog/v0.8/OL.md)
  OL-1 The pointer as custom properties · OL-2 The inline SVG sanitiser · OL-3 Faces · OL-4 Scoped CSS styles · OL-5 The tokens importer
- [ ] **More calendar designs** (CD-1 to CD-12): the calendar gets its stylised families, retro first, a card of its own for every design, sizes drawn for each design, more year wheels, a text colour per surface, a loading state that reads as a calendar, one «Subscribe» button in every look and more options. Needs: the retro designs (CD-8) and the loading state (CD-10) before the other families. [Full text](backlog/v0.8/CD.md)
  CD-1 Stylised designs, fairy tale · CD-2 Stylised designs, future · CD-3 Stylised designs, graphic styles and nature · CD-4 Stylised designs, objects · CD-5 A card of its own for every design · CD-6 Designed sizes per design · CD-7 More designs of the year wheel · CD-8 Stylised designs, retro · CD-9 A text colour per surface · CD-10 A loading state that reads as a calendar · CD-11 One «Subscribe» button · CD-12 Calendar options
- [ ] **Editing backgrounds and elements as Canva does** (to be weighed; BE-2 to BE-8): an owner gets mask shapes on images, more section dividers, gradient fills beyond backgrounds, a mesh gradient, a text stroke, a look over the whole site, and words, an image or a blend mode in a shape. Needs: the weighing of the other tools. [Full text](backlog/v0.8/BE.md)
  BE-2 Mask shapes on the image block · BE-3 More section divider shapes · BE-4 A gradient fill beyond backgrounds · BE-5 A mesh gradient · BE-6 A text stroke on the text block · BE-7 A look over the whole site · BE-8 What a shape holds and how it blends
- [ ] **The shortcut's fetched icon**: a shortcut without an icon of its own shows the linked site's icon, fetched once while editing, so the visitor's browser never contacts that site. [Full text](backlog/v0.8/other.md#the-shortcuts-fetched-icon)
- [ ] **The Element round** (ER-A to ER-O): the missing elements a static builder can offer natively: tabs and popups, media and file lists, data displays, collection carousels, richer forms, registration and donations, navigation aids, timed motion and more block designs, with the line's styles, small settings across the blocks, the menu over the hero, a page index, the announcement's content and the menu's colours per colour mode. [Full text](backlog/v0.8/ER.md)
  ER-A Disclosure and overlays · ER-B Media and files · ER-C Data display · ER-D Collections and carousels · ER-E Forms · ER-F Associations and conversion · ER-G Navigation and utility · ER-H Motion and time · ER-I Block designs and box styles · ER-J Lines · ER-K Small settings · ER-L Nav in the hero · ER-M Page index block · ER-N Announcement content · ER-O Nav colours per colour mode and the submenu arrow
- [ ] **The plugin guide and an AGENTS.md for plugins** (PG-1 to PG-6): a plugin author or a coding agent builds a block plugin from an English guide alone, and its fields and designs behave in the editor like a core block's, a field shown only where its condition holds. A plugin can also change how the admin looks. [Full text](backlog/v0.8/PG.md)
  PG-1 The guide rewritten in English · PG-2 An AGENTS.md for plugins · PG-3 The gaps the reading found in the editor · PG-4 Conditions in the plugin field contract · PG-5 An image, a longer text and a list among a plugin's settings · PG-6 The admin's look changed by a plugin
- [ ] **Animation files: Lottie, Rive and 3D as local plugins, and a portal for exported code** (AF-1 to AF-5): Lottie, Rive and 3D files play on a page from players kept in the site, and exported code runs in a sandboxed frame. Needs: the ADR (AF-1) and the plugin guide. [Full text](backlog/v0.8/AF.md)
  AF-1 ADR-0026 «Animation files» · AF-2 The files and the lottie plugin · AF-3 The dotlottie and rive plugins · AF-4 The model plugin · AF-5 The portal
- [ ] **Reactions on elements: triggers, effects and sound** (to be designed): an owner pairs a trigger on any block with a sound, an animation or a swap, silent until the visitor's first gesture and held by reduced motion. Needs: a design round and an ADR. [Full text](backlog/v0.8/other.md#reactions-on-elements-triggers-effects-and-sound)
- [ ] **Typed custom fields per collection** (to be weighed): an owner adds fields of chosen types to a collection, such as a number, a repeating group or an audio file that makes a podcast feed. [Full text](backlog/v0.8/other.md#typed-custom-fields-per-collection)
- [ ] **Publish-time files for search engines and AI agents**: publishing writes llms.txt, a Markdown twin per page, the owner's robots.txt signals and a fuller sitemap, with a switch that keeps a site being built out of search. [Full text](backlog/v0.8/other.md#publish-time-files-for-search-engines-and-ai-agents)
- [ ] **Site search** (to be weighed): visitors search the site's pages, entries and products from the menu bar, a misspelt word still finding its page. Needs: research into how to build it. [Full text](backlog/v0.8/other.md#site-search)
- [ ] **Visitor speed findings**: visitors get Early Hints and a stylesheet in cascade layers, and each page its own module list. Needs: baked pages for the module lists. [Full text](backlog/v0.8/other.md#visitor-speed-findings)
- [ ] **contentHash for media file names is 32-bit**: a longer hash in media file names, so two different images can never silently share one file. [Full text](backlog/v0.8/other.md#contenthash-for-media-file-names-is-32-bit)
- [ ] **Entry pages**: every collection entry gets a page of its own, those of news stories, notices, publications and custom entries coming earlier in 0.7.43.7 and a product's with the product permalinks, and every entry page a template the owner lays out, links to its neighbours, a place in the sitemap, an author, structured data, and a long story split over pages. Needs: baked HTML at publishing. [Full text](backlog/v0.8/other.md#entry-pages)
- [ ] **Product permalinks**: every product gets a page of its own with its pictures, structured data and related products, linked from the quick view. Needs: the entry pages and the baked HTML. [Full text](backlog/v0.8/other.md#product-permalinks)
- [ ] **Events as a collection kind**: an owner keeps the programme as entries in admin, shown as a list, an upcoming filter and a month view, each event with a page of its own. Needs: the entry pages. [Full text](backlog/v0.8/other.md#events-as-a-collection-kind)
- [ ] **Responsive pictures: srcset, aspect-ratio and AVIF**: a phone fetches a smaller picture, a picture holds its box while it loads, and pictures are stored as AVIF where the browser can make it. [Full text](backlog/v0.8/other.md#responsive-pictures-srcset-aspect-ratio-and-avif)
- [ ] **Fonts** (FO-1 to FO-4): an owner gets a larger choice of fonts, fonts of the site's own, curated pairs as one choice and weights from light to black, all served from the site itself. [Full text](backlog/v0.8/FO.md)
  FO-1 A larger choice of fonts · FO-2 Own fonts in a folder of the site's repo · FO-3 Curated font packs as one choice · FO-4 A font weight choice
- [ ] **The template model: export and whole-site templates**: an owner exports templates as a file or a plugin, starts a site from a whole example site kept in Urd, and renames and files saved templates. [Full text](backlog/v0.8/other.md#the-template-model-export-and-whole-site-templates)
- [ ] **A finer patch protocol in the preview**: the preview updates only the block or setting that changed, instead of drawing the section again at every change. [Full text](backlog/v0.8/other.md#a-finer-patch-protocol-in-the-preview)
- [ ] **Show the engine's lightness in numbers**: the editor shows a page's DOM node count and payload sizes, so the engine's lightness can be seen. [Full text](backlog/v0.8/other.md#show-the-engines-lightness-in-numbers)
- [ ] **Baking**: published pages carry their collection data, title, description and structured data in the HTML, so they read without JavaScript and in the site's language. [Full text](backlog/v0.8/other.md#baking)
- [ ] **An index or memory layer for fast admin queries** (v0.8 or later): the admin answers queries on large collections from an index instead of reading the repo each time; relevant only at scale. [Full text](backlog/v0.8/other.md#an-index-or-memory-layer-for-fast-admin-queries)
- [ ] **`content-visibility` for sections below the fold**: long pages skip drawing the sections a visitor has not reached yet, measured so the scrollbar does not jump. [Full text](backlog/v0.8/other.md#content-visibility-for-sections-below-the-fold)
- [ ] **MCP server v1, READ tools only + `urd_validate`**: an agent client connects to a local server that reads the site's pages, collections and presets and validates content, writing nothing. [Full text](backlog/v0.8/other.md#mcp-server-v1-read-tools-only--urd_validate)
- [ ] **The updater offers refreshed shipped plugins**: the Updates panel offers the current copies of the shipped plugins as opt-in files, never written silently. [Full text](backlog/v0.8/other.md#the-updater-offers-refreshed-shipped-plugins)
- [ ] **The canvas round** (CV-1 to CV-8): an owner floats an element where it is let go, works the canvas by keyboard and clipboard, sizes a section to the window, hides unused block types, gives a section settings of its own on the phone, fills the room beside the content width and gives a page or the whole site a background of layers. [Full text](backlog/v0.8/CV.md)
  CV-1 Float mode · CV-2 Canvas functions · CV-3 A section as tall as the window · CV-4 The seam grip keeps going · CV-5 The element manager · CV-6 The phone settings the field has · CV-7 Side areas · CV-8 The page's background as layers
- [ ] **Writing** (WR-1 to WR-3): a pasted or typed text keeps its form and nothing else, a text takes pictures, files, tables and footnotes at the caret, and the words and reading time of what is written stand beside it. [Full text](backlog/v0.8/WR.md)
  WR-1 Paste and text input · WR-2 Pictures and files inside a text
- [ ] **Print**: a printed page lays its blocks out in reading order, with nothing overlapping on paper. [Full text](backlog/v0.8/other.md#print)
- [ ] **Privacy defaults** (PV-1 to PV-4): embeds load only on a click, consent is asked for only where it is needed, images and forms carry credit and consent, and the legal notice gives what each country asks. [Full text](backlog/v0.8/PV.md)
  PV-1 Click-to-load frames · PV-2 Consent only where it is needed · PV-3 Images and forms · PV-4 The legal notice's further details
- [ ] **The accessibility round, the published site** (AC-1 to AC-11): the published pages meet WCAG 2.1 AA block by block, with named landmarks, a pause for motion, announced changes and form controls a screen reader reads. [Full text](backlog/v0.8/AC.md)
  AC-1 The published page audited · AC-2 Decorative images, a skip link, landmarks and language · AC-3 A site-wide pause for motion · AC-4 The form's status, captions and transcripts · AC-5 Animated images under reduced motion · AC-6 Announcements and names in the basket · AC-7 Variant choices as form controls · AC-8 Carousel semantics · AC-9 Form errors tied to their fields · AC-10 The current page marked · AC-11 Focus, pressed and visited styles
- [ ] **The site's library**: a page outside the site shows every piece the engine draws for visitors in more than one place, drawn by the engine's own code. [Full text](backlog/v0.8/SL.md)

### v0.9

- [ ] **The dress rehearsal**: the Urd Design site is built, and an update with a real migration reaches it. [Full text](backlog/v0.9.md#the-dress-rehearsal)
- [ ] **A translation round for nn and se**: the nynorsk and northern Sami texts have no gaps left unknowingly and describe what the editor does today. [Full text](backlog/v0.9.md#a-translation-round-for-nn-and-se)
- [ ] **The MCP server's WRITE tools**: an agent adds sections, edits blocks and entries and creates pages through tools that build structure with the engine's own factories, each tool switchable and every write logged. Needs: the v0.8 read tools. [Full text](backlog/v0.9.md#the-mcp-servers-write-tools)
- [ ] **Tidy up and complete the user guide**: the user guide covers everything the editor can do. [Full text](backlog/v0.9.md#tidy-up-and-complete-the-user-guide)
- [ ] **The documentation round**: the guides explain deploying again, give troubleshooting a file of its own and add a start-up tutorial, and give recipes such as a members' page and the rest of an own domain. [Full text](backlog/v0.9.md#the-documentation-round)
- [ ] **Release and updater hardening**: releases and updates get safer: docs-only releases, release candidates kept from the sites, every page of tags read, pages that heal after an update, and a release in one command. [Full text](backlog/v0.9.md#release-and-updater-hardening)
- [ ] **The comments reviewed before v1.0**: outside developers read comments that say what the code does, without restating it or telling its history. [Full text](backlog/v0.9.md#the-comments-reviewed-before-v10)
- [ ] **Touch-friendliness for the published page**: the published pages work by touch block by block. [Full text](backlog/v0.9.md#touch-friendliness-for-the-published-page)
- [ ] **Any static host**: the site is served, signed in to and published from hosts beyond Cloudflare Pages, with the setup guide covering each host. [Full text](backlog/v0.9.md#any-static-host)
- [ ] **Forms through the site's own function**: a form sends through the site's own function behind Turnstile, as a choice beside mailto and an outside endpoint. [Full text](backlog/v0.9.md#forms-through-the-sites-own-function)
- [ ] **Fixture and fuzz tests**: every block type and migration gets fixture tests, and a seeded fuzz test checks the push pass and the phone sync. [Full text](backlog/v0.9.md#fixture-and-fuzz-tests)
- [ ] **Scheduled publishing** (to be weighed): entries and pages dated ahead stay off the published site until their date, a news story going live at a set time among them. Needs: ER-H's date windows, or a scheduled job that publishes what waits on the drafts branch. [Full text](backlog/v0.9.md#scheduled-publishing)
- [ ] **An update tried on a copy of the site first** (to be weighed): an owner looks at a new release on a draft copy before it reaches the published site. [Full text](backlog/v0.9.md#an-update-tried-on-a-copy-of-the-site-first)

### v1.0

- [x] **A block props migration as a proof of its own** DELIVERED 0.7.28.1 (23 October 2026). [Full text](backlog/v1.0.md#a-block-props-migration-as-a-proof-of-its-own)
- [ ] **Swedish in full**: every text of Urd's own, on the pages and in the admin, is there in Swedish. [Full text](backlog/v1.0.md#swedish-in-full)
- [ ] **One way for which controls are tabs**: one of the two ways to show a control that swaps the rows under it is left, and the temporary Urd setting «Small tabs» that swaps them is gone. Needs: one of the two ways chosen. [Full text](backlog/v1.0.md#one-way-for-which-controls-are-tabs)
- [ ] **Security updates alone** (to be weighed): an owner stays on the version the site runs and takes only the updates that mend a security hole. Needs: the mark on a release that holds a security fix (0.7.43.1.12). [Full text](backlog/v1.0.md#security-updates-alone)

### No phase marked

- [ ] **Exporting a built site**: an owner exports a built site; exporting a template is v0.8's template model. [Full text](backlog/v1.0.md#exporting-a-built-site)
- [ ] **More languages**: Urd in French, German, Spanish, Finnish and Danish. [Full text](backlog/v1.0.md#more-languages)

### v1.1

- [ ] **The shop** (SHOP-1 to SHOP-12): a shop without a database: variants, published stock, shipping tables, discount codes, MVA, order notices, terms, a shop template, a course as a kind of product, and Store on the rail. Needs: the payment and collection index prerequisites the full text names; SHOP-9 needs the v0.8 product permalinks. [Full text](backlog/v1.1-shop.md)
  SHOP-1 ADR-0027 «A shop without a database» (delivered) · SHOP-2 Variants with their own price, SKU and image · SHOP-3 Published stock and sold out · SHOP-4 Static shipping tables · SHOP-5 Discount codes · SHOP-6 MVA and price display · SHOP-7 Notices and confirmations · SHOP-8 Terms and the withdrawal right · SHOP-9 A shop template · SHOP-10 Checkout fields · SHOP-11 A course, and a kind for each product · SHOP-12 Store on the rail

## After v1.0 (in the horizon) Always remember to check /comparisons

- [ ] **Full editing in both the desktop and the phone canvases**: an owner selects, drags and types on either canvas side by side, with one selection and one undo history. Needs: v0.8's finer patch protocol. [Full text](backlog/after-v1.0.md#full-editing-in-both-the-desktop-and-the-phone-canvases)
- [ ] **Import from an existing site**: a wizard brings an existing site's texts and pictures into new Urd pages. [Full text](backlog/after-v1.0.md#import-from-an-existing-site)
- [ ] **The order side of the shop: only in a server version of Urd**: an order list, refunds and customer accounts, and the reviews, waitlists, gift cards, downloads, membership fees and bookings built on them, need a store that keeps buyers' personal data, which is never built in Urd as it is, and stock that counts down on a sale waits with them (decided 13 December 2026). Needs: a server version of Urd. [Full text](backlog/after-v1.0.md#the-order-side-of-the-shop-only-in-a-server-version-of-urd)
- [ ] **Shop extensions**: bundles, a limit on an order's value, pre-orders and backorders, cart links, upsells, item questions, paid add-ons and a brand field on top of the shop. Needs: the v1.1 shop. [Full text](backlog/after-v1.0.md#shop-extensions)
- [ ] **Multilingual content**: a site in several languages, each page under its language's address, with a language switcher, right-to-left layouts and a translation state per page. [Full text](backlog/after-v1.0.md#multilingual-content)
- [ ] **Concurrency view in admin**: editors see who is editing which page right now. Needs: real-time infrastructure beyond static hosting and functions. [Full text](backlog/after-v1.0.md#concurrency-view-in-admin)
- [ ] **A gallery site of community templates and plugins**: an owner finds and installs plugins from a community gallery in admin, and sees when a newer version is out. Needs: a community. [Full text](backlog/after-v1.0.md#a-gallery-site-of-community-templates-and-plugins)
- [ ] **A GitLab or Gitea adapter for the publishing layer**: a site whose repo is not on GitHub publishes and gets updates. [Full text](backlog/after-v1.0.md#a-gitlab-or-gitea-adapter-for-the-publishing-layer)
- [ ] **External media storage (Cloudflare R2) as a plugin**: a picture-heavy site keeps its media outside the repo. [Full text](backlog/after-v1.0.md#external-media-storage-cloudflare-r2-as-a-plugin)
- [ ] **Own functions beside Urd's**: an owner or a plugin adds Pages Functions under a reserved path that publishing and updates never touch. [Full text](backlog/after-v1.0.md#own-functions-beside-urds)
- [ ] **A PR per draft, deploy previews and open authoring**: each draft is a branch with a preview address, and contributors propose changes through a fork without write access. [Full text](backlog/after-v1.0.md#a-pr-per-draft-deploy-previews-and-open-authoring)
- [ ] **Synced global blocks**: one block or section used on several pages and edited once, with overrides per use, a synced footer among them. [Full text](backlog/after-v1.0.md#synced-global-blocks)
- [ ] **A menu built freely**: an owner lays out a menu of any look anywhere on the page. Needs: ER-G's second menu as its first step. [Full text](backlog/after-v1.0.md#a-menu-built-freely)
- [ ] **Folding phones**: a folding phone half open with the fold across takes the admin's phone layout, read from the viewport's segments. Needs: the gate of the Viewport Segments API on the watch list. [Full text](backlog/after-v1.0.md#folding-phones)

## Bugs, (bad) functions and stuff that needs fixing
- [ ] **A story has no page for its feed to lead to** (found 13 December 2026, reading the code for the news round's field check): in the RSS feed written for a news, notices or publications collection, a story with no link of its own leads to the page that shows the collection, as the feed itself does, since a story has no page of its own.
  Exists today: `buildRssXml` in `feeds.js`; the page that shows a collection (`editor/src/lib/collection-page.js`); the feed written as its collection is published, in `editor/src/state/publish.svelte.js`, so a page with a new address stands in it from the next time the collection is.
  Needs: a news story's own page («A story's own page» in 0.7.43.7), where a story's title leads unless another place is chosen (decided 16 December 2026).
  Done when: the owner publishes a news collection and, reading its feed, finds every story leading to its own page or to the place chosen in its «Title leads to».
- [ ] **The user guide says how a form is sent to a Google sheet** (left over from a fault found 1 January 2027 and fixed in 0.7.0.129): the form, the checkout and the footer's newsletter reach a Google Apps Script, which got nothing before, and the guide names the two hosts it needs in `_headers`. How the script itself is made is not told, since no real one has been tried.
  Exists today: the JSON sent as plain text to `script.google.com` alone (`endpoint.js`), tried in a browser against a stand-in that answers as Google's server does; the five user guides' line on the form (`docs/languages/user-guide/`).
  Needs: a Google Apps Script in a Google sheet to try it on.
  Done when: a form, an order and a newsletter sign-up sent from a published site each stand as a row in the sheet, the visitor is thanked, and the guide in all five languages has the script to paste and the steps to set it up.

## Suggestions, Ideas and Wishes
- [ ] Static image as background - while you scroll, the image stays still
- [ ] Check if deployed site can detect if phone has a holepunch/floating island style camera, and if it can avoid filling that space
- [ ] Figcraft support (I think they use .figcraft files with support for other exports)
- [ ] The local servers are made for Linux. Let's check them for Windows

## URGENT

What is done before the admin of 0.7.43 is built, or while its last boards are drawn and checked (listed 25 December 2026). A step whose text names another place in this list is worked there; it stands here so that it is done first.

Before the UI kit is built:

- [x] **One build order for 0.7.43** DECIDED 0.7.43.5.10 (27 December 2026): item 1 of «How it is worked» states the order, in ten parts, and no step in it waits for one that comes later
- [x] **The field check of a round counted for its steps** DECIDED 0.7.43.5.10 (27 December 2026): a step drawn in a round rests on that round's field check, and what is new since the round is read and shown before the step is built («Check the field before building» in [AGENTS.md](../AGENTS.md))
- [x] **What the UI kit draws one way** DECIDED 0.7.43.5.10 (27 December 2026): each difference between the agreed boards has one answer, written into the step that builds its piece; all of them stand in [the record of 0.7.43](backlog/0.7.43-admin-redesign.md#one-way-for-each-piece)
- [x] **The pickers built in one step each** DECIDED 0.7.43.5.10 (27 December 2026): «The composite pieces» takes today's pickers into the UI kit as they are, and the steps of 0.7.43.3 give each its new design there
- [x] **The draft of «Raised to press, sunk to type» as decided** DONE 0.7.43.5.10 (27 December 2026): rule 2 in [AGENTS-RULES.md](AGENTS-RULES.md) has the shadow chosen, the chosen tab with no shadow and the two outlined buttons, and waits for its build step alone
- [ ] **What is not drawn, and what is not weighed**: one part of 0.7.43 has no drawing of its own, and three ideas are to be weighed before the parts they would touch are built.
  Exists today: the open steps of «The undo history said and shown» in 0.7.43.1, drawn (UH1 to UH6); the content-only editing mode (0.7.43.9.8) and the wheel of settings (in 0.7.43.9.7), both to be weighed; and how a story reaches readers by email, whose two ways stand under «Fuller feeds» in v0.8 ([backlog/v0.8/other.md](backlog/v0.8/other.md)), and which decides whether a news collection's settings or a published story's ⋮ show it as coming.
  Needs: nothing first.
  Done when: the undo history is drawn and agreed and its steps' «Drawing:» lines name the boards, and each of the three ideas is a step with its own criterion or is left out with the reason.

At any time, beside the drawing and the building:

- [x] **The bugs that need nothing first** DONE 0.7.0.128 (2 January 2027): thirty-four faults are fixed (0.7.0.118, 0.7.0.123, 0.7.0.124, 0.7.0.125, 0.7.0.128, 0.7.43.5.15 and 0.7.43.5.22), and each one left under [Bugs](#bugs-bad-functions-and-stuff-that-needs-fixing) waits for something its «Needs:» line names
- [ ] **A release before the rebuild**, to be weighed: 0.7.12, tagged 27 November 2026, is the last release, and nothing says how releases go while the admin is half rebuilt. A release now brings the mended faults, the top bar and the colour themes to the sites before the panels change.
  Needs: nothing first.
  Done when: it is decided whether a release is made before the UI kit reaches the panels, and how often one is made during the rebuild, and the answer stands in 0.7.43's «How it is worked»; if one is made, a site fetches it from Updates.
- [x] **How phone editors lay out their text tools** DONE 0.7.0.129 (2 January 2027): read in twelve editors, in «The editor on a phone» ([comparison/CODE.md](comparison/CODE.md#the-editor-on-a-phone)), and what it changes is written into «The «Aa» room» (0.7.43.2)
- [ ] **The colours of the grid, the guides and a drag's lines gone through again** (decided 25 December 2026): the choices «Guide colour», «Guide strength» and «Snap colour» under «Guides and grid» in Urd settings, and the colour of the grid's own lines, looked at in the running admin in one sitting.
  Exists today: the three choices, built (`guide-colours.js` and `preview.css` in the engine, `lib/settings-model.js`).
  Needs: «The guide lines on the phone» in 0.7.43.7.
  Done when: each colour has been seen on a light and on a dark site, in the desktop view and in the phone view, and either stands or has a step in the backlog that says what it becomes.
- [x] **The platforms' formats read** DONE 0.7.0.129 (2 January 2027): products go in and out to fourteen shop platforms and news to eight services as far as each has a way in and a way out, a row finds its entry by the platform's own key and by the title where there is none, and the rest stands in the steps of 0.7.43.9.25 ([backlog/v0.7/0.7.43.9.md](backlog/v0.7/0.7.43.9.md))
  Done when: that step's own «Done when:» holds.
- [x] **The open steps of v0.7 in a file per stage** DONE 0.7.0.129 (2 January 2027): they stand in [backlog/v0.7/](backlog/v0.7), with one line for each stage in this file
- [x] **More contrast on the fields Urd draws on the page** DONE 0.7.0.128 (2 January 2027): with «More contrast» on, the block search, the section search and the colour picker's fields on the page have the clear edge the panels' fields have

## Known Limitations (documented, no fix planned)

Documented limitations with no fix planned: [backlog/known-limitations.md](backlog/known-limitations.md)