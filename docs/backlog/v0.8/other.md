# v0.8, the items without a stage code

The v0.8 items that have no stage code, listed in [BACKLOG.md](../../BACKLOG.md).

## The shortcut's fetched icon

- [ ] **The shortcut's fetched icon**: a shortcut is a link tile in the menu bar's link launcher, the button that opens the shortcuts as a panel. A shortcut without an icon of its own gets the linked site's icon, fetched once while the owner edits and saved in media/ as an ordinary uploaded image, so the visitor's page never loads it from the linked host. A Pages Function (server code that runs on Cloudflare Pages beside the published site) reads the target's `<link rel="icon">` or /favicon.ico on the server side. The function refuses private addresses through an anchored regex and caps the size it reads. Locally, where functions do not run, the owner gives a shortcut its icon by uploading an image by hand, as today.
  Exists today: a shortcut's own image or drawn icon in the menu's link launcher (`nav-launcher.js`), its image uploaded in the launcher's panel and written into media/ on publish (`panels/nav/NavLauncher.svelte`); a Pages Function that fetches a picture from another host behind an anchored host pattern and a size cap (`template/functions/api/photo.js`, `template/functions/_lib/photos.js`). No function reads a site's icon.
  Needs: nothing first.
  Done when: on the published page, a shortcut without its own icon shows the linked site's icon, and the visitor's browser does not contact that site. A shortcut whose linked site offers no icon keeps the shortcut's default.

## Reactions on elements: triggers, effects and sound

- [ ] To be designed: **Reactions on elements: triggers, effects and sound** ([comparison/DESIGN.md](../../comparison/DESIGN.md#recommendations) D24, D45): one model for every block. In the element menu, the owner pairs a trigger (something the visitor does, or something that happens on the page) with an effect. A reaction stays silent until the visitor's first gesture on the page, and is held back by reduced motion, the visitor's system setting that asks for less movement. It is the native, dependency-free answer to the interaction timelines other builders offer (D45), and it stays within the motion intensity setting of D24 (off, subtle or expressive). Its own design round on the Design canvas and an ADR come before building.
  Done when: the steps below are delivered.
  - [ ] The reactions model, and sound: a «Reactions» setting, first in the element menu, pairs a trigger with an effect. The triggers are hover, press, click, release, focus, the block entering or leaving view, page load, a timer, the countdown's tick per second, minute, hour or day, its start and its end, a form sent, an item added to the cart, and a calendar event beginning. A block can hold several reactions, run in order. The owner previews them in the editor, and they never run while the editing chrome (the editor's bars and handles over the page) is on. The first effect is a sound, from a small built-in set or an uploaded file in `media/`, with a volume and a cut-off. Browsers play sound only after the visitor's first gesture on the page (the autoplay policy), so the sound waits for it. The sound also follows a site-wide mute set by the visitor (WCAG 1.4.2: a sound longer than three seconds can be paused or muted).
    Exists today: the element menu (`menu/ElementMenu.svelte`); the countdown ticking each second with setInterval (`blocks/countdown.js`); sound only in the audio block's own player (`blocks/audio.js`), and no site-wide mute.
    Needs: its own design round on the Design canvas and an ADR.
    Drawing: to be drawn in the item's design round on the Design canvas.
    Done when: on a published page, a button plays a chosen sound when clicked, and a countdown plays a chosen sound at every minute and at its end. Both stay silent until the visitor's first gesture on the page. Both are muted by the site-wide mute, and by reduced motion where the effect moves. The reactions are set in the element menu, and they are still there after the block is drawn again (a re-render). A block without reactions renders exactly as before.
  - [ ] Motion effects: a reaction's effect can be one of the animations of `animations/core.js`, a shake, a pulse or a glow, or one of the editor's six press feels (Ripple, Press in, Nudge, Sink, Ring and Spring), the small animations the admin's own buttons make when pressed. The press feels serve a block's press and click, and its hover where the feel fits. An effect that loops (pulse, float, glow) runs until it is paused, and is held back by the site-wide pause and by reduced motion (WCAG 2.3.3: motion started by interaction can be turned off; the audit of 22 October 2026).
    Exists today: the entrance animations and «Lift on pointer» (`animations/core.js`), set in the element menu's motion fold (`menu/MotionFold.svelte`); the six press feels on the admin's own buttons (`lib/press-feel.js`, 0.7.23); no site-wide pause.
    Needs: the reactions model above.
    Drawing: to be drawn in the item's design round on the Design canvas.
    Done when: a looping glow on a block stops when the site-wide pause is on, and it stops under reduced motion.
  - [ ] Swaps and held states: a trigger swaps an icon or a colour for another (the idea of an easy animation for an icon, taken in from the suggestions). An effect can also hold its new state until the next trigger.
    Exists today: icons drawn from one library (`icons.js`) and a button's own hover fill (`blocks/button.js`); nothing swaps an icon.
    Needs: the reactions model above.
    Drawing: to be drawn in the item's design round on the Design canvas.
    Done when: when the visitor points at a block whose icon is set to swap on hover, the icon swaps.
  - [ ] Effects on the page around: an effect that shows, hides or toggles another block, or scrolls to a spot on the page (the audit of 22 October 2026).
    Exists today: links to a named spot on a page (`anchor-model.js`, `nav-model.js`); nothing shows or hides another block.
    Needs: the reactions model above.
    Drawing: to be drawn in the item's design round on the Design canvas.
    Done when: a button set to toggle another block shows it on one click and hides it on the next.
  - [ ] A secret behind a hidden trigger: a key sequence or a number of presses that shows what the owner hid on the site.
    Exists today: nothing of its own.
    Needs: the reactions model above.
    Drawing: to be drawn in the item's design round on the Design canvas.
    Done when: a secret set behind a hidden trigger (a key sequence, a number of presses) shows only when the trigger is met.

## Typed custom fields per collection

- [ ] To be weighed: **Typed custom fields per collection**: a collection is a list of entries the site keeps, such as news or products, and its kind decides which fields the editor highlights. Today Urd has one shared set of field names per kind. This item lets the owner add fields of chosen types to a collection. It belongs with «Events as a collection kind» below. What is to be weighed is whether typed fields fit the schema (the data contract in `schema/`) and the migration contract, the rule that a change to the data's shape comes with a new version and a migration, so an update never breaks a built site.
  Done when: the steps below are delivered.
  - [ ] Weighed: typed fields against the schema and the migration contract, among the types boolean, number, time, colour, multi-image, video, audio, file, email, phone, address, tags, option, reference and multi-reference.
    Exists today: the kinds news, notices, publications, products and custom, with one shared set of entry fields (`schema/collection.schema.json`, `collections.js`).
    Needs: nothing first.
    Done when: typed fields have been weighed against the schema and migration contract, and they are either built or recorded as not taken, with the reason.
  - [ ] If built, the typed fields, a repeating group and the podcast feed: the typed fields, a number among them; a repeating group, a set of fields an entry can hold several rows of; and an audio field that makes a dated collection a podcast. A dated collection is one whose entries carry a date, as news, notices and publications do. For a podcast, the RSS writer adds an `<enclosure>` per entry, the tag that points to the episode's audio file, with the channel and episode tags (owner, category, explicit, cover, duration) ([comparison/FEATURES.md](../../comparison/FEATURES.md#open) C120, 19 October 2026; the audit of 22 October 2026).
    Exists today: an RSS 2.0 feed per news, notices and publications collection, each entry with a title, a link, a plain description and a date and no enclosure (`feeds.js`, `state/publish.svelte.js`).
    Needs: the weighing above.
    Done when: if built, entries sorted by a number field stand in numeric order. An entry with a repeating group holds several rows of it. The podcast feed carries the channel and episode tags.

## Publish-time files for search engines and AI agents

- [ ] **Publish-time files for search engines and AI agents** (the comparison of 11 October 2026): publishing writes the files search engines, feed readers and AI agents read, from the pages and the owner's choices in admin, and a switch keeps a site being built out of search.
  Done when: the steps below are delivered.
  - [ ] llms.txt, a Markdown twin per page, the robots.txt signals and a fuller sitemap: publishing writes `llms.txt`, a file at the site's root written in Markdown for AI agents. Each page gets a Markdown twin, the page's text as Markdown, linked from the page with `rel="alternate" type="text/markdown"`. robots.txt gets a Content-Signal line, which says whether the content may be used for search, as AI input and for AI training, and a choice about AI crawlers, both set by the owner. sitemap.xml gets `lastmod` and image entries.
    Exists today: publishing writes sitemap.xml with each page's address and no `lastmod`, and robots.txt with the admin kept out and the sitemap named (`feeds.js`, `state/publish.svelte.js`); no llms.txt and no Markdown twin.
    Needs: nothing first.
    Done when: a published site serves llms.txt and a Markdown twin per page. Its robots.txt carries the signals the owner chose. Its sitemap.xml has a `lastmod` per page.
  - [ ] The owner's llms.txt, llms-full.txt and agents.md: llms.txt text the owner can edit, an llms-full.txt with every page's text (the audit of 22 October 2026), and an agents.md beside llms.txt and llms-full.txt (the map round of 28 November 2026).
    Exists today: nothing of its own; the files publishing writes beside the pages (`state/publish.svelte.js`).
    Needs: llms.txt (the step above).
    Done when: an agents.md is served beside llms.txt.
  - [ ] A site-wide «keep out of search engines» switch for a site being built: while the switch is on, publishing writes `Disallow: /` in robots.txt and `noindex` on every page, the two signals that keep search engines away, and the admin's top bar shows a mark ([comparison/FEATURES.md](../../comparison/FEATURES.md#open) C118, the comparison of 19 October 2026).
    Exists today: `noindex` per page, which also leaves the page out of sitemap.xml (`seo.js`, `feeds.js`, `schema/site.schema.json`); the top bar (`shell/TopBar.svelte`).
    Needs: nothing first.
    Done when: with the switch on, robots.txt disallows everything and every page carries `noindex`, and the top bar shows the mark. Switching it off restores both robots.txt and the pages at the next publish.
  - [ ] Verification and the owner's own files: a field for the Search Console verification, and a Bing verification tag beside Google's. Verification files under `/.well-known/` and root text files such as ads.txt and security.txt are written from a field in admin. Lines the owner adds to robots.txt stand below the generated ones (the audit of 22 October 2026).
    Exists today: robots.txt written whole by publishing (`feeds.js`); no verification field, and nothing written under /.well-known/.
    Needs: nothing first.
    Done when: a security.txt typed in admin is served at `/.well-known/security.txt`. The lines the owner adds to robots.txt follow the generated ones.
  - [ ] Fuller feeds: a feed discovery link (`rel="alternate"`) in the head of each page that shows a collection with a feed, so a feed reader finds the feed from the page; a feed for a dated custom collection when the owner switches it on; and the post's formatted text in the feed (`content:encoded`) beside the plain description (the audit of 22 October 2026).
    Exists today: an RSS feed per news, notices and publications collection, the entry's text as a plain description (`feeds.js`); no discovery link among the head's tags (`seo.js`).
    Needs: nothing first.
    Done when: a page showing a news collection carries the feed's discovery link. A feed entry carries its formatted text.
  - [ ] A feed per category and per tag, from the categories and tags of AR-2 (the map round of 28 November 2026).
    Exists today: one feed per dated collection (`feeds.js`); no category or tag field on an entry (`schema/collection.schema.json`).
    Needs: the categories and tags of AR-2 (The entry model).
    Done when: a category's feed lists only that category's entries.

## Site search

- [ ] To be weighed: **Site search** ([comparison/FEATURES.md](../../comparison/FEATURES.md#open) C61, 19 October 2026): visitors search the site's pages, entries and products. How it is built is researched when the phase starts, among the options an index made at publishing and filtered in the browser, a library such as minisearch, and others.
  Done when: the steps below are delivered.
  - [ ] Weighed: whether site search is built, and how.
    Exists today: no search for visitors; the admin's own search across the site ranks what it finds and finds a word a letter or two off (`lib/site-search.js`, the engine's `palette-search.js`).
    Needs: nothing first.
    Done when: site search has been weighed, and it is either built or recorded with the reason.
  - [ ] The search field and its results: the field is a combobox, a text field that opens a list of results as the visitor types, with named clear and submit buttons. The number of results stands in a status region, which a screen reader reads aloud when it changes. The results are grouped by kind (pages, entries, products), with a link to all results. An empty field shows a suggestion the owner picks. The field has a visible label, or the owner's own placeholder (the map round of 28 November 2026).
    Exists today: nothing for visitors.
    Needs: the weighing above.
    Done when: if built, typing in the field shows results, and their count is announced once. The arrow keys move through the results, and Escape closes the list. An empty field shows the owner's suggestion. The field shows its visible label, or the owner's placeholder when one is set.
  - [ ] The search in the menu bar: the search field or an icon in the menu bar, the icon opening the field or a full-screen search (the audit of 22 October 2026).
    Exists today: the menu bar's tools beside the menu: light and dark, the cart and the shortcuts (`nav.js`, `nav-launcher.js`).
    Needs: the weighing above.
    Done when: the search opens from the menu bar.
  - [ ] Finding what was meant: typo-tolerant matching, a synonym list the owner keeps, and results the owner pins to the top (the audit of 22 October 2026).
    Exists today: a word a letter or two off found by the admin's search alone (`lib/site-search.js`, `palette-search.js`).
    Needs: the weighing above.
    Done when: a search for a misspelt word still finds its page. A result the owner pinned stands first for its term.

## Visitor speed findings

- [ ] **Visitor speed findings** (measured on the demo 11 October 2026, [comparison/CODE.md](../../comparison/CODE.md#part-3-the-generated-site-measured)): visitors get a stylesheet without editor rules, ordered in cascade layers (`@layer`). The site sends a short `Link` header, naming the few files a page needs first (its stylesheet, its main image and its boot module), so that Cloudflare Pages sends 103 Early Hints, an early response that lets the browser start fetching those files before the page arrives. Once pages are baked («Baking» below), each page gets its own module list, the JavaScript modules it preloads. That changes ADR-0013's two conditions (the modulepreload test, and the copy-refresh duty that keeps the slug copies of index.html byte-identical to the root), and ADR-0013 is rewritten.
  Exists today: base.css holds what a visitor's page draws and the engine's `preview.css` the editing layer's rules (0.7.37.3.3, 0.7.37.3.15, 0.7.37.3.16), held apart by `tests/stylesheets.test.mjs`, and base.css has no `@layer`; the root index.html and its slug copies carry 22 modulepreloads of boot.js's static import closure (`template/index.html`, `tests/modulepreload.test.mjs`); `template/_headers` sets HSTS (0.7.0.100) and no `Link` header.
  Needs: baked pages, for the per-page module lists («Baking» below).
  Done when: loading the published demo, the browser receives a 103 response. The stylesheet a visitor's page loads holds no editor rule.

## contentHash for media file names is 32-bit

- [ ] **contentHash for media file names is 32-bit**: every file in media/ carries a hash in its name, a short code computed from the file's content (`contentHash`). Today the hash has 32 bits, so two different images with the same name can get the same hash (a collision, about 1 in 4 billion) and silently share one file. A longer hash in media file names makes sure that can never happen; it is to be considered in the image work.
  Exists today: `contentHash`, a djb2 hash of 32 bits written as eight hex digits, in the name of every file in media/ (`imageTools.js`, mediaPath).
  Needs: nothing first.
  Done when: a file uploaded to media/ is named with a hash longer than 32 bits. Two different images uploaded with the same name are stored as two files.

## Entry pages

- [ ] **Entry pages** ([comparison/FEATURES.md](../../comparison/FEATURES.md#open) C4b): a permalink page per collection entry, a page of its own at a lasting address, generated at publishing from one template, one URL per entry. It belongs with the baked HTML work («Baking» below).
  Done when: the steps below are delivered.
  - [ ] A page per entry, with its neighbours: each entry's own page is generated at publishing and listed in the sitemap, with previous and next links in the collection's order, for a course or a guide in steps ([comparison/FEATURES.md](../../comparison/FEATURES.md#open) C128, 19 October 2026). A named view-transition morph leads from a card to its entry page: the card turns smoothly into the entry page as the visitor follows it, and under reduced motion the change is a plain cut (DESIGN.md D27).
    Exists today: entries drawn as cards, a list or a yearly archive by the collection block, an entry linking to a page, a spot or an address (`blocks/collection.js`, `collections.js`); a sitemap of the site's pages alone (`feeds.js`); no view transition in the engine.
    Needs: the baked HTML at publishing («Baking» below).
    Done when: every entry of a collection with entry pages has its own URL in the sitemap. Each entry page links to its neighbours in the collection's order, and the first and the last have one link only. The links are plain anchors that a visitor can follow with JavaScript turned off, once the pages are baked.
  - [ ] The entry-page template: the owner designs it in the page editor with blocks bound to the entry's fields, so each block shows its field's value for the entry. Its h1 is bound to the entry's title, and the collection's name is the archive title. A block or section can be shown only when its field has a value, or hidden at a given value. A card gets the same binding, so a collection view draws each entry with a card laid out from blocks. One template can be shared by several collections, or copied and rebound to another (the audit of 22 October 2026).
    Exists today: the collection block's own card, list and archive layouts (`blocks/collection.js`); no block bound to a field.
    Needs: the page per entry above.
    Done when: an entry page drawn from the template shows the entry's fields, and a block whose field is empty for that entry is hidden.
  - [ ] An entry's address and search text: an editable entry slug, the part of the address that names the entry, suggested from the title and checked for uniqueness in the collection. Each entry also gets a search title and description, the words a search engine shows for its page, filled from the entry's fields by a pattern when left empty.
    Exists today: an entry's `id` and fields (`schema/collection.schema.json`); a page's own search title and description (`seo.js`).
    Needs: nothing first.
    Done when: a slug the owner types that another entry of the collection already uses is refused.
  - [ ] Structured data, the author and related entries: each entry page carries BlogPosting or Article JSON-LD, structured data in the page's head that search engines read. An author per entry is picked from the AR-4 people kind, and shown as a byline with portrait and bio. A related list is drawn from a reference field or a shared category.
    Exists today: the site's Organization JSON-LD alone (`seo.js`).
    Needs: the page per entry above; the people kind of AR-4, for the author.
    Done when: the entry page carries BlogPosting JSON-LD and shows the author's byline.
  - [ ] A page per category and per tag that lists its entries.
    Exists today: no category or tag field on an entry (`schema/collection.schema.json`).
    Needs: nothing first.
    Done when: a tag page lists the entries with that tag.
  - [ ] The cards and the entry's text: a read-more link on the cards whose text names the entry; pictures inside an entry's text; a reading time computed at publishing, shown on the entry page and the cards with its label in the site's language.
    Exists today: an entry's text drawn as rich text on its card (`blocks/collection.js`, `sanitize.js`).
    Needs: nothing first.
    Done when: the read-more link names its entry.

## Product permalinks

- [ ] **Product permalinks**: a real page per product, generated at publishing with the entry pages above and the baked HTML, and linked from the shop's quick view, the window a product card opens with the product's details.
  Done when: the steps below are delivered.
  - [ ] A page per product: generated at publishing, listed in the sitemap, and reached by a «See the product page» link in the shop's quick view.
    Exists today: product cards from a product collection, with a quick view in a native `<dialog>` holding a gallery, rich text and the product's choices (`blocks/product.js`, `shop.js`); no page of a product's own.
    Needs: the entry pages above and the baked HTML («Baking» below).
    Done when: every product in the catalogue has its own URL on the published site, which shows the product without the shop page around it. The quick view links to it. The product page is in the sitemap.
  - [ ] The product page template: arranged by the owner from the product's parts (title, pictures, price, choices, text and buy button), with the title as the page's `<h1>`, and an additional-information text shown in disclosures or tabs (ER-A) (the audit of 22 October 2026).
    Exists today: the quick view's own layout (`blocks/product.js`).
    Needs: the page per product above; the disclosures and tabs of ER-A, for the additional information.
    Done when: the product's name is the page's `<h1>`.
  - [ ] Pictures and video: several pictures and a video per product as a gallery with thumbnails and a closer view (zoom or the lightbox), on the product page and in the quick view; pictures and video inside the description.
    Exists today: a product's image, and a colour option's own image that swaps the card's (`schema/collection.schema.json`, `blocks/product.js`); the lightbox (`lightbox.js`).
    Needs: nothing first.
    Done when: a product's pictures open in the closer view from their thumbnails.
  - [ ] Search text and structured data: a search title and description per product, filled from its name and text by a pattern when left empty; Product JSON-LD with the offer's price and availability.
    Exists today: the site's Organization JSON-LD alone (`seo.js`).
    Needs: the page per product above.
    Done when: the page carries Product JSON-LD with price and availability.
  - [ ] Related products: a list from a shared category or picked by hand.
    Exists today: no category field on a product (`schema/collection.schema.json`).
    Needs: the page per product above.
    Done when: a related-products list shows products from the same category.

## Events as a collection kind

- [ ] **Events as a collection kind**: `kind: 'events'`, a new kind of collection, so an owner can keep the programme as entries stored in the site's own git repo instead of an ICS feed, the iCal calendar feed the calendar block reads today. It belongs with the entry pages, since each event wants a permalink, a page of its own.
  Done when: the steps below are delivered.
  - [ ] The events kind: entries with date, time and place fields, added, edited and archived in admin. Each entry carries the ER-F registration mode, a place that links to the site's map service, and categories that feed the same category chips, the small labels the calendar block shows and filters by.
    Exists today: the kinds news, notices, publications, products and custom (`schema/collection.schema.json`), edited in the collections panel (`panels/CollectionsPanel.svelte`); the calendar block drawing events from ICS feeds with a category chip per calendar (`blocks/calendar.js`, `ics.js`); a place linked to the site's map service (`map-links.js`).
    Needs: the registration mode of ER-F.
    Done when: in admin, an owner adds, edits and archives events as entries. A site that keeps its iCal feed renders as before.
  - [ ] The collection block's views of events: a list, an upcoming filter and a month view, and the programme view for multi-day events (week and day picker, accordion, overview; ApeironLF's fadderuke). ApeironLF is the reference site for the v1.0 gate.
    Exists today: the collection block's cards, list and yearly archive (`blocks/collection.js`); the calendar block's own views of an ICS feed (`blocks/calendar.js`).
    Needs: the events kind above.
    Done when: the collection block shows events as a list, an upcoming filter and a month view.
  - [ ] An event's own page, with Event JSON-LD and «Add to calendar».
    Exists today: Event JSON-LD per occurrence (`ics.js`, `blocks/calendar.js`) and «Add to calendar» on the calendar's event card (`blocks/calendar-card.js`).
    Needs: the entry pages above.
    Done when: once the entry pages exist, each event has its own page, carrying Event JSON-LD and «Add to calendar».

## Responsive pictures: srcset, aspect-ratio and AVIF

- [ ] **Responsive pictures: srcset, aspect-ratio and AVIF** ([comparison/CODE.md](../../comparison/CODE.md#open) T46; measured, [comparison/CODE.md](../../comparison/CODE.md#part-3-the-generated-site-measured)): a phone fetches a smaller picture, a picture holds its box while it loads, and pictures are stored in the AVIF image format where the browser can make it. It belongs with the media work. JPEG XL, another image format, accepted and served where the browser takes it as a later `<source>`, waits behind its gate in CODE.md, the condition that must be met before it is taken up.
  Done when: the steps below are delivered.
  - [ ] Several widths and `srcset`: a few widths of each picture are encoded at upload. The picture blocks get a `srcset`, the list of widths the browser picks from, with `sizes`, which tells the browser how wide the picture is drawn, taken from the block's width; and `sizes="auto"` once `srcset` exists. The extra widths add to the repo's size, which the media library panel of 0.7.45.9 shows.
    Exists today: one WebP per picture at up to 1600 px on its longest side (`compressToWebp` in `imageTools.js`); the first picture of a page fetched eagerly with high priority (`blocks/image.js`, 0.7.37.3.2); no `srcset` in the engine.
    Needs: nothing first.
    Done when: a picture uploaded in the editor is stored in at least two widths. On a phone, the published page fetches the smaller one, as the browser's network panel shows.
  - [ ] The picture's own width and height: recorded at upload and written on the image, so a gallery or a collection card holds its height before the file arrives.
    Exists today: `compressToWebp` returns the encoded width and height (`imageTools.js`), and no picture block writes them on its image (`blocks/image.js`, `blocks/gallery.js`, `blocks/collection.js`).
    Needs: nothing first.
    Done when: a picture in a gallery or a collection card keeps its box while the file loads.
  - [ ] AVIF where the browser can encode it: at upload, the owner's browser stores the picture as AVIF where it can write that format (`canvas.toBlob` with `image/avif`), with WebP as the fallback.
    Exists today: WebP alone, a canvas that cannot write WebP giving PNG (`imageTools.js`); media/ already takes an .avif file among its images (`imageTools.js`, MEDIA_FOLDERS).
    Needs: nothing first.
    Done when: in a browser that encodes AVIF the stored file is AVIF, and in one that does not it is WebP.

## The template model: export and whole-site templates

- [ ] **The template model: export and whole-site templates**: a template is a section, a group of blocks or a page the owner has saved to use again. With this item, templates leave a site and come to another as a file or a plugin, whole example sites are kept in Urd instead of in the user's repo, and saved templates are kept in order. It touches the template model, and can be taken together with the section template work in ER-D if that runs first.
  Done when: the steps below are delivered.
  - [ ] Export and import: a template or a group of templates exported as a file, or as a plugin, that another site imports.
    Exists today: the owner's templates of a section, a group of blocks or a page, saved in content/maler/ (`templates-model.js`, `state/templates.svelte.js`); no export.
    Needs: nothing first.
    Done when: the owner exports a template, or a group of templates, as a file or as a plugin, and another site imports it.
  - [ ] Whole-site templates: examples and suggestions of several pages plus site settings, kept in Urd instead of in the user's repo.
    Exists today: the page starter packs kept in Urd, each one page of core section presets (`page-presets.js`).
    Needs: nothing first.
    Done when: starting a new site from a whole example site gives it the example's pages and settings, and the example is not stored in that site's repo.
  - [ ] «My templates» kept in order: a saved template renamed, overwritten with the current selection or updated from a changed section, and categories in «My templates» (the audit of 22 October 2026).
    Exists today: «My templates», saved and deleted (`state/templates.svelte.js`); no renaming and no category.
    Needs: nothing first.
    Done when: a saved template can be renamed, overwritten from the selection and filed under a category in My templates.

## A finer patch protocol in the preview

- [ ] **A finer patch protocol in the preview** ([comparison/CODE.md](../../comparison/CODE.md#open) T4; the source study, [comparison/CODE.md](../../comparison/CODE.md#part-2-the-editor-read-from-source-code)): the preview is the real site the editor shows in a frame, and the editor sends it every change as a message. Today a change draws its whole section again. With this item the preview gets targeted patches, messages that carry only what changed, which makes the roadmap's v0.8 aim of no needless redraws in the preview concrete.
  Done when: the steps below are delivered.
  - [ ] Targeted patches: one block or one attribute sent to the preview and drawn alone, in place of its whole section.
    Exists today: a change sends its whole section (`urd-preview`, from `lib/previewBridge.js`), which the preview draws again (`urd.js`, `render.js`) through its draw queue (`preview-queue.js`).
    Needs: nothing first.
    Done when: when the owner changes one block's setting, the preview redraws only that block, and the other blocks of its section keep their elements.
  - [ ] Sliders and colour pickers preview by one custom property: while the owner drags a slider or a colour picker, the editor sets an ephemeral (short-lived) CSS custom property on the block, `var(--x, value)`, and the preview shows the new value without drawing the block again.
    Exists today: a block's changed value reaches the preview as its whole section (`state/blocks.svelte.js`, `lib/previewBridge.js`); a change to the theme's colours alone applies without a redraw (`preview-queue.js`).
    Needs: nothing first.
    Done when: while a slider or a colour picker is dragged, the preview changes one custom property on the block and draws nothing again.
  - [ ] Fewer messages and measures: the bridge is the channel that carries the editor's messages to the preview. Its messages are batched into one requestAnimationFrame, the browser's call before it draws the next frame. The selected block gets a ResizeObserver, and a MutationObserver on its parent, which measure it again only when its size changes by more than 0.5 px.
    Exists today: the bridge's messages posted one by one as they come (`lib/previewBridge.js`) and handled in order by the preview's draw queue (`preview-queue.js`); in the phone view the selected block measured once a frame for its bar (`preview-edit.js`), with no observer on it.
    Needs: nothing first.
    Done when: messages sent to the preview within one frame are handled in one requestAnimationFrame. The selected block is measured again only when its size changes by more than 0.5 px.

## Show the engine's lightness in numbers

- [ ] **Show the engine's lightness in numbers** ([comparison/CODE.md](../../comparison/CODE.md#open) T53): the editor, or the page «View site» opens, shows how many DOM nodes (elements) a page holds and how large the files it loads are, its payload. Urd's pages have few wrapping elements and little JavaScript, an advantage nobody sees; the numbers make it visible.
  Exists today: «View site» among the search's actions, opening the page in a new tab (`state/palette.svelte.js`); nothing counts a page's nodes or sizes what it loads.
  Needs: nothing first.
  Done when: the editor or «View site» shows the open page's DOM node count and the sizes of what it loads.

## Baking

- [ ] **Baking** ([comparison/CODE.md](../../comparison/CODE.md#open) T33; measured, [comparison/CODE.md](../../comparison/CODE.md#part-3-the-generated-site-measured)): at publishing, the collection data of data-driven pages is written into each page's static HTML (a build-time data bake), instead of being fetched and drawn by the engine in the visitor's browser, so pages read without JavaScript and in the site's language. It belongs with the work on baked HTML at publishing.
  Done when: the steps below are delivered.
  - [ ] The baked page: the collection data in static HTML at publishing, with the title, description, OG (the Open Graph tags, which give a shared link its title, description and picture) and JSON-LD in the HTML. Four changes come with it. `<link rel="expect" blocking="render">`, which holds the page's first drawing only until its main content has arrived, replaces the render-blocking boot.js. The hidden state of entrance animations applies only under a class the engine sets, so a visitor without JavaScript sees the content. `color-scheme` and theme-color meta are written. Declarative event delegation (`on:click`, `ref`), one listener per event type that reads attributes in the HTML naming what to run, is the enhancement layer, the behaviour added on top of a page that reads without it.
    Exists today: one HTML shell for every page, the slug copies byte-identical to the root, loading boot.js with `blocking="render"` (`template/index.html`); the head's meta and JSON-LD written by the engine as it runs (`seo.js`); collections fetched in the browser (`collections.js`); entrance animations hidden by their class alone (`template/assets/styles/base.css`).
    Needs: nothing first.
    Done when: with JavaScript turned off, a baked page shows its collection data, and its HTML as served carries its title, description and JSON-LD.
  - [ ] The site's language in the HTML: `<html lang>` written from the site language into the baked HTML.
    Exists today: the shells say `lang="no"` until the engine runs (`template/index.html`), which then sets it from the site language (`urd.js`).
    Needs: the baked page above.
    Done when: the pages of an English site carry an English `lang` in the HTML as served.
  - [ ] Structured data for the site and the FAQ: WebSite JSON-LD on the front page, with an alternate site name the owner sets, and FAQPage JSON-LD from the FAQ block (the audit of 22 October 2026).
    Exists today: the site's Organization JSON-LD (`seo.js`); the FAQ block (`blocks/faq.js`).
    Needs: nothing first.
    Done when: the front page carries WebSite JSON-LD with the alternate name. A page with a FAQ block carries FAQPage JSON-LD.

## An index or memory layer for fast admin queries

- [ ] v0.8 or later: **An index or memory layer for fast admin queries** ([comparison/CODE.md](../../comparison/CODE.md#open) T54): as collections grow, the admin answers its queries from an index instead of reading the repo on every keystroke; relevant only at scale.
  Exists today: the admin fetches every collection's file whole as it opens (`state/collections.svelte.js`) and searches the site from what it holds (`state/search.svelte.js`, `lib/site-search.js`).
  Needs: nothing first.
  Done when: with a large collection, a query typed in the admin is answered from the index, with no read from the repo per keystroke.

## `content-visibility` for sections below the fold

- [ ] **`content-visibility` for sections below the fold**: `content-visibility` is the CSS property that lets the browser skip rendering content until it nears the screen. With it, long pages with many sections skip rendering the sections below the fold, the ones visitors do not see yet. It is part of the phase's performance work, measured rather than assumed, since a wrong `contain-intrinsic-size`, the size the browser assumes for content it has not rendered, gives a jumping scrollbar.
  Exists today: `content-visibility` only in the open and close transition of a fold, in the document designs' sheet (`doc-look.css`) and the admin's (`app.css`); no section skips its rendering (`template/assets/styles/base.css`).
  Needs: nothing first.
  Done when: on a long published page, the sections below the fold skip their rendering until they near the view. A measurement shows a shorter first rendering. As the visitor scrolls to those sections, the scrollbar does not jump.

## MCP server v1, READ tools only + `urd_validate`

- [ ] **MCP server v1, READ tools only + `urd_validate`** (ADR-0017): an MCP server offers tools that the owner's own AI agent client calls, through the Model Context Protocol. This one is a dependency-free Node process in `template/mcp/` that lets an agent client read the site, writing nothing. Reading comes before writing because it is immune to the layout changes in 0.7.2 and 0.7.3, and lets the transport, the tests and the invariants mature without the risk of writing.
  Done when: the steps below are delivered.
  - [ ] The server and its guards: the server speaks raw JSON-RPC over stdio (JSON messages through the process's standard input and output) without an SDK, and answers only `initialize`, `tools/list` and `tools/call`. Its folder is given its ownership class, which says whether its files are Urd's or the site owner's (`ownedPaths` or `userPaths` in `template/urd.json`), and an invariant test holds the server's rules.
    Exists today: no MCP server in the repo; the ownership classes in `template/urd.json`, mirrored in `template/functions/_lib/guard.js` and held by the contract test; the decision in ADR-0017.
    Needs: nothing first.
    Done when: the tests in `tests/mcp-*.test.mjs` are green, the invariant test included (no npm import, no network, nothing outside `mcp/` imports from `mcp/`). `mcp/**` is classified in urd.json and guard.js, and the contract test is green.
  - [ ] The read tools: `urd_site_read`, `urd_page_list`, `urd_page_read` (with a `summary` mode that leaves out `frames`), `urd_block_types`, `urd_section_presets`, `urd_page_presets`, `urd_collection_list`, `urd_collection_read`, `urd_describe` and `urd_validate`, every list derived from the engine's own registries, never from copied lists.
    Exists today: the engine's registries (`registry.js`), its section presets (`sections/presets.js`) and its page starter packs (`page-presets.js`); the schemas (`schema/`) and the content validation (`editor/scripts/validate.mjs`).
    Needs: the server above.
    Done when: an agent client can connect, list the tools and read a page.
  - [ ] Typed abilities and agent instructions: the tools are typed abilities, whose inputs the schema describes, rather than raw file edits. A read tool returns agent instructions built from the theme tokens, the theme's named values that the site's styles read, so nothing is written outside the server's write surface (the comparison of 11 October 2026).
    Exists today: the theme's tokens (`theme.js`); the schemas (`schema/`).
    Needs: the read tools above.
    Done when: the tools are typed by the schema. A read tool returns agent instructions built from the theme tokens.

## The updater offers refreshed shipped plugins

- [ ] **The updater offers refreshed shipped plugins** (ADR-0014): the shipped plugins are the plugins that come with the template. The Updates panel offers their current versions as optional files, like `functions/**`: the update plan, the list of the files an update would change, lists `plugins/<id>/**` for the shipped ids present in the repo as opt-in entries, default unticked, never written silently. The offer concerns the shipped language pack `lang-sv` and any later shipped plugin under `plugins/**`, since map, form and calendar are core blocks riding with the engine atom group (the engine's files, the admin, index.html with its slug copies and urd.json, which an update always swaps together), and third-party plugins are never touched.
  Exists today: `plugins/**` are user paths (`template/urd.json`, `template/functions/_lib/guard.js`), left out of the update plan, while a file outside the engine atom group, `functions/**` among them, can be kept back one by one (`template/functions/_lib/update-plan.js`) with «Keep mine» in the Updates panel (`panels/UpdatePanel.svelte`, `lib/update-keep.js`); the engine's compatibility surface for plugins (`tests/plugin-compat.test.mjs`); the shipped plugin `template/plugins/lang-sv/`.
  Needs: nothing first.
  Done when: on a repo that holds the plugin copies of 0.6.11, the Updates panel shows the offer. A ticked offer replaces the plugin's folder with the release's copy. An unticked offer leaves the folder byte-identical.

## Print

- [ ] **Print** ([comparison/CODE.md](../../comparison/CODE.md#open) T78): the desktop page prints as it stands on screen, every block at its screen place and height, so a printed calendar list longer than the design runs over the next block on paper and a shorter one leaves a gap; print gets a flow of its own. What it trades: blocks side by side become one column, and deliberate overlaps stack.
  Done when: the steps below are delivered.
  - [ ] The print flow: in `@media print`, the styles for print, the canvas and its blocks are laid out in document flow, one after another down the page instead of at their screen places. They stand in reading order (sorted by desktop `y`, then `x`, written by render.js as a print order on each block). The heights of the blocks that follow their content are released, while pictures, shapes, video and maps keep their frame's height. Decor blocks, the decorative lines and shapes, are hidden. Pinned and docked blocks, which stay fixed on the screen as the page scrolls, are neutralised, and so is rotation. Blocks whose entrance animation has not run are made visible. The alternative, drawing the page as the mobile flow on `beforeprint`, is checked against a calendar that is still loading its feed.
    Exists today: print rules only for an order and a withdrawal form printed alone, and the draft view hidden (`template/assets/styles/base.css`); the picture layers still waiting drawn before a print (`render.js`); the mobile flow's reading order (`stackOrder` in `phone-order.js`).
    Needs: nothing first.
    Done when: in the browser's print preview, a page with a calendar list in a section and blocks below it prints with every block in reading order and nothing overlapping on paper. The calendar's printed list is the whole list, and the block below follows it. A decor shape is absent, and a rotated block stands straight. The screen page is unchanged.
  - [ ] The sheet: `@page` size and margins for the printed sheet, `print-color-adjust: exact` where a colour carries meaning, so the browser prints that colour as it is, and `break-inside: avoid` on blocks, so a block is kept whole on one sheet where it fits.
    Exists today: no `@page` rule (`template/assets/styles/base.css`).
    Needs: nothing first.
    Done when: a block shorter than a sheet is not split across two.

## As the items stood until 7 December 2026

The text of this file before its items were written as steps of about one commit each, word for word, for the detail a step leaves out:

- v0.8: **The shortcut's fetched icon**: the shortcut's icon fetched from the site it points to: the visitor's page can never load it from the linked host (every host would have to stand in `_headers`, which is hand-edited, and the visitor's IP would go there), so it is fetched ONCE while editing. A Pages Function reads the target's `<link rel="icon">` or /favicon.ico on the server side (the admin cannot read a foreign host's bytes itself, CORS), guarded against private addresses with an anchored regex and capped in size, and the editor saves the answer in media/ as an ordinary uploaded image. Degrades locally, where functions do not run: the manual image stays the way in
  Done when: a shortcut without its own icon shows the linked site's icon on the published page without the visitor's browser contacting that site, and a site that offers no icon leaves the shortcut's default.

- v0.8, to be designed: **Reactions on elements: triggers, effects and sound** (new 15 October 2026, from the wish for a sound on a button or a countdown; takes in «EZ animasjon for ikon» under Suggestions). One model for every block, a «Reactions» setting first in its menu: a trigger (hover, press, click, release, focus, the block entering or leaving view, page load, a timer, the countdown's tick per second, minute, hour or day, its start and its end, a form sent, an item added to the cart, a calendar event beginning) paired with an effect (a sound from a small built-in set or an uploaded file in `media/`, with volume and a cut-off; one of the animations of `animations/core.js` or a shake, pulse or glow; an icon or colour swap, the icon idea; a state held until the next trigger), several per block in order, previewed in the editor. The gates: browsers play sound only after the visitor's first gesture on the page (the autoplay policy), so a hover or load sound waits for it and never errors; a site-wide mute the visitor keeps, and WCAG 1.4.2 (sound longer than three seconds can be paused or muted) and 2.3.3 (motion from interaction can be turned off) tie every effect to reduced motion and the mute; nothing runs under the editing chrome. Needs its own design round on the Design canvas and an ADR before building; the field: [comparison/DESIGN.md](../../comparison/DESIGN.md#recommendations) D24 (motion intensity) and D45 (Webflow's interaction timelines, which this is the native, dependency-free answer to). From 3 November 2026: the editor's six press feels (0.7.23, `lib/press-feel.js`: Ripple, Press in, Nudge, Sink, Ring and Spring) offered as effects for a block's press and click, and for its hover where the feel fits. From the audit of 22 October 2026: an effect that loops (pulse, float, glow) until it is paused, held by the site-wide pause and reduced motion; effects that show, hide or toggle another block, or scroll to a spot on the page. Takes in, from Suggestions on 12 November 2026, a hidden trigger for a secret on the site (the original: «Påskeegg: mulighet til å legge inn hemmeligheter/easter eggs på nettsidene»).
  Done when: a button plays a chosen sound on click and a countdown a chosen sound at every minute and at its end on a published page, both silent until the visitor's first gesture, muted by the site-wide mute and by reduced motion where the effect moves; an icon swaps on hover; the reactions are set in the element menu and survive a re-render; and a block without reactions renders exactly as before. A looping glow stops on the site-wide pause and under reduced motion; and a button set to toggle another block shows it on one click and hides it on the next. A secret set behind a hidden trigger (a key sequence, a number of presses) shows only when the trigger is met.

- v0.8, to be weighed: **Typed custom fields per collection** (Webflow, Wix and Framer let the site owner add fields: boolean, time, colour, multi-image, video, audio, file, email, phone, address, tags, option, reference, multi-reference; Urd has shared field names per kind). Belongs with events as a collection kind. An audio field also makes a dated collection a podcast: the RSS writer adds an `<enclosure>` per entry ([comparison/FEATURES.md](../../comparison/FEATURES.md#open) C120, 19 October 2026). From the audit of 22 October 2026: number among the field types; a repeating group of fields on an entry; the podcast channel and episode tags (owner, category, explicit, cover, duration) beside the enclosure.
  Done when: weighed against the schema and migration contract, and either built or recorded as not taken with the reason. If built, a number field sorts numerically, a repeating group holds several rows on one entry, and the podcast feed carries the channel and episode tags.

- v0.8: **Publish-time files for search engines and AI agents** (from the comparison of 11 October 2026; Ghost, Webflow, Framer and Cloudflare have them): `llms.txt`; a Markdown twin per page linked with `rel="alternate" type="text/markdown"`; a Content-Signal line and an AI-crawler choice in robots.txt set by the site owner; `lastmod` and image entries in sitemap.xml; a field for the Search Console verification; and, from the comparison of 19 October 2026, a site-wide «keep out of search engines» switch for a site being built (`Disallow: /` in robots.txt and `noindex` on every page, a mark in the top bar while it is on; [comparison/FEATURES.md](../../comparison/FEATURES.md#open) C118) and a Bing verification tag beside Google's. From the audit of 22 October 2026: verification files under `/.well-known/` and root text files such as ads.txt and security.txt, written from a field in admin; own lines the owner adds to robots.txt below the generated ones; llms.txt text the owner can edit, and an llms-full.txt with every page's text; a feed discovery link (`rel="alternate"`) in the head of each page that shows a collection with a feed; a feed for a dated custom collection when the owner switches it on; the post's formatted text in the feed (`content:encoded`) beside the plain description. From the map round of 28 November 2026: an agents.md beside llms.txt and llms-full.txt; and a feed per category and per tag, from the categories and tags of AR-2.
  Done when: a published site serves llms.txt and a Markdown twin per page, robots.txt carries the chosen signals, and sitemap.xml has a `lastmod` per page. With the switch on, robots.txt disallows everything, every page carries `noindex` and the top bar shows the mark, and switching it off restores both at the next publish. A security.txt typed in admin is served at `/.well-known/security.txt`; the owner's robots.txt lines follow the generated ones; a page showing a news collection carries the feed's discovery link; and a feed entry carries its formatted text. An agents.md is served beside llms.txt; and a category's feed lists only that category's entries.

- v0.8, to be weighed: **Site search** (Ghost, Framer and Webflow have site search). How it is built is researched when the phase starts, among the options an index made at publishing and filtered in the browser, a library such as minisearch, and others. If built (19 October 2026, [comparison/FEATURES.md](../../comparison/FEATURES.md#open) C61): the field is a combobox over a results list with named clear and submit buttons; the result count is in a status region; results are grouped by kind (pages, entries, products) with a link to all results; an empty field shows a suggestion the owner picks. From the audit of 22 October 2026: the search field or an icon in the menu bar, the icon opening the field or a full-screen search; typo-tolerant matching, a synonym list the owner keeps, and results the owner pins to the top. From the map round of 28 November 2026: a visible label, or the owner's own placeholder, on a search field.
  Done when: weighed and either built or recorded with the reason; if built, typing shows results whose count is announced once, the arrow keys move through them and Escape closes the list, and an empty field shows the owner's suggestion; the search opens from the menu bar; a misspelt word still finds its page; a pinned result stands first for its term; and the field shows its visible label or the owner's placeholder when one is set.

- v0.8: **Visitor speed findings** (measured on the demo 11 October 2026, [comparison/CODE.md](../../comparison/CODE.md#part-3-the-generated-site-measured)): base.css split into the visitor's stylesheet and the editor's (about a tenth of its rules are editor or preview styles), with `@layer`; a short `Link` header so Cloudflare Pages sends 103 Early Hints (the 64 modulepreloads make it too long today); per-page module lists once pages are baked (ADR-0013's two conditions, the modulepreload test and the copy-refresh duty, change with it, and ADR-0013 is rewritten). HSTS is set in `template/_headers` since 0.7.0.100
  Found 23 November 2026: the visitor's stylesheet and the editor's were split in 0.7.37.3.3; the rules only the editing layer's modules write (the canvas colour picker's among them) moved to preview.css in 0.7.37.3.15; the parts a visitor module draws in the preview alone moved there in 0.7.37.3.16.
  Done when: the published demo sends a 103 response, and the visitor's stylesheet holds no editor rule.

- v0.8: contentHash for media file names is 32-bit; two different images with the same name and a hash collision (about 1 in 4 billion) would silently share one file. Consider a longer hash in the image work

- v0.8: **Entry pages** ([comparison/FEATURES.md](../../comparison/FEATURES.md#open) C4b, chosen 23 July 2026): a permalink page per collection entry, generated at publishing (the Webflow and Wix model: one template, one URL per entry); it belongs naturally with the baked HTML work. Added 11 October 2026 (DESIGN.md D27): a named view-transition morph from a card to its entry page, under reduced motion a plain cut. Previous and next links between entry pages in the collection's order, for a course or a guide in steps ([comparison/FEATURES.md](../../comparison/FEATURES.md#open) C128, 19 October 2026). From the audit of 22 October 2026: an entry-page template designed in the page editor with blocks bound to the entry's fields, its h1 bound to the entry's title and the collection's name as the archive title; a block or section shown only when its field has a value, or hidden at a given value; the same binding for a card, so a collection view draws each entry with a card laid out from blocks; one template shared by several collections, or copied and rebound to another; an editable entry slug, suggested from the title and checked for uniqueness in the collection; a search title and description per entry, filled from the entry's fields by a pattern when left empty; BlogPosting or Article JSON-LD on each entry page; an author per entry picked from the AR-4 people kind, shown as a byline with portrait and bio; a related list drawn from a reference field or a shared category; a page per category and per tag that lists its entries; a read-more link on the cards whose text names the entry; pictures inside an entry's text; a reading time computed at publishing, shown on the entry page and the cards with its label in the site's language.
  Done when: every entry of a collection with entry pages has its own URL in the sitemap, and each entry page links to its neighbours in the collection's order, the first and the last with one link only, as plain anchors that work without JavaScript once the pages are baked. An entry page drawn from the template shows the entry's fields, with a block hidden where its field is empty; a slug already used in the collection is refused; the entry page carries BlogPosting JSON-LD and the author's byline; a tag page lists the entries with that tag; and the read-more link names its entry.

- v0.8: **Product permalinks**: a real page per product, generated at publishing with the entry pages above and the baked HTML, and a «See the product page» link in the shop's quick view. From the audit of 22 October 2026: a product page template the owner arranges from the product's parts (title, pictures, price, choices, text and buy button), with the title as the page's `<h1>`; several pictures and a video per product as a gallery with thumbnails and a closer view (zoom or the lightbox), on the product page and in the quick view; pictures and video inside the description; an additional-information text shown in disclosures or tabs (ER-A); a search title and description per product, filled from its name and text by a pattern when left empty; Product JSON-LD with the offer's price and availability; a related-products list from a shared category or picked by hand.
  Done when: every product in the catalogue has its own URL on the published site that shows the product without the shop page around it; the quick view links to it; the product page is in the sitemap; the product's name is the page's `<h1>`; its pictures open closer from their thumbnails; the page carries Product JSON-LD with price and availability; and a related-products list shows products from the same category.

- v0.8: **Events as a collection kind** (sorted 22 September 2026 from 0.7.13): `kind: 'events'` with date, time and place fields, an upcoming filter and a month view in the collection block, so an association can keep its programme as git-owned entries instead of an ICS feed; belongs with the entry pages since each event wants a permalink; also the programme view for multi-day events (week and day picker, accordion, overview; ApeironLF's fadderuke). Each event entry carries the ER-F registration mode, a place that links to the site's map service, and categories that feed the same chips as the calendar block (19 October 2026)
  Done when: an owner adds, edits and archives events as entries in admin; the collection block shows them as a list, an upcoming filter and a month view; each event has its own page (with the entry pages) carrying Event JSON-LD and «Add to calendar»; and a site that keeps its iCal feed renders as before.

- v0.8: **Responsive pictures: srcset, aspect-ratio and AVIF** ([comparison/CODE.md](../../comparison/CODE.md#open) T46; belongs with the media work): an uploaded picture is encoded once, as WebP at up to 1600 px on its longest side (`compressToWebp` in imageTools.js), so a phone downloads the same file as a wide screen. Encode a few widths at upload and give the picture blocks a `srcset` with `sizes` taken from the block's width; write the picture's own width and height on the image, so a gallery or a collection card holds its height before the file arrives; and encode AVIF where the browser can (`canvas.toBlob` with `image/avif`), with WebP as the fallback. The extra widths add to the repo's size, which the media library panel of 0.7.45.9 shows. Added 11 October 2026 (measured, [comparison/CODE.md](../../comparison/CODE.md#part-3-the-generated-site-measured)): `width` and `height` recorded at upload, `sizes="auto"` once `srcset` exists, and JPEG XL noted as a later `<source>` (in all three engines once Firefox 158 ships, scheduled for 13 October 2026). The eager first image was delivered in 0.7.37.3.2. JPEG XL, accepted and served where the browser takes it, waits behind its gate in CODE.md.
  Done when: a picture uploaded in the editor is stored in at least two widths; on a phone the published page fetches the smaller one (seen in the network panel); a picture in a gallery or a collection card keeps its box while the file loads; in a browser that encodes AVIF the stored file is AVIF, and in one that does not it is WebP

- v0.8: **The template model: export and whole-site templates**: export a template or a group of templates, and export as a plugin; and whole-site templates, examples and suggestions kept in Urd instead of in the user's repo, as the starter packs in page-presets.js already are (several pages plus site settings). Touches the template model; can be taken together with the section template work in ER-D if that runs first. From the audit of 22 October 2026: a saved template renamed, overwritten with the current selection or updated from a changed section, and categories in My templates.
  Done when: a template or a group of templates exports as a file or a plugin that another site imports; a whole example site starts a new site with its pages and settings without being stored in that site's repo; and a saved template can be renamed, overwritten from the selection and filed under a category in My templates.

- v0.8: A finer patch protocol in the preview ([comparison/CODE.md](../../comparison/CODE.md#open) T4): send targeted patches (one block or attribute) instead of re-rendering the section at every change; it makes the roadmap's v0.8 aim of no needless redraws in the preview concrete. Added 11 October 2026 (the source study, [comparison/CODE.md](../../comparison/CODE.md#part-2-the-editor-read-from-source-code)): an ephemeral `var(--x, value)` so sliders and colour pickers preview by setting one custom property (Webstudio); bridge messages batched into one requestAnimationFrame; a ResizeObserver and a parent MutationObserver on the selected block that measure again only past 0.5 px (Puck).

- v0.8: Show the engine's lightness in numbers ([comparison/CODE.md](../../comparison/CODE.md#open) T53): DOM node counts and payload sizes in the editor or at «View site», so an invisible advantage (minimal wrappers, little JS) becomes visible

- v0.8: **Baking:** a build-time data bake for data-driven pages ([comparison/CODE.md](../../comparison/CODE.md#open) T33): bake the collection data into static HTML at publishing; it belongs with the work on baked HTML at publishing. Added 11 October 2026 (measured, [comparison/CODE.md](../../comparison/CODE.md#part-3-the-generated-site-measured)): the baked page carries title, description, OG and JSON-LD in the HTML; `<link rel="expect" blocking="render">` replaces the render-blocking boot.js; the hidden state of entrance animations applies only under a class the engine sets; `color-scheme` and theme-color meta; declarative event delegation after Shopify Horizon (`on:click`, `ref`) as the enhancement layer. From the audit of 22 October 2026: `<html lang>` written from the site language into the baked HTML (the shells say `lang="no"` until the engine runs, `index.html:2`, `urd.js:696`); WebSite JSON-LD on the front page, with an alternate site name the owner sets; FAQPage JSON-LD from the FAQ block.
  Done when: a baked page served with JavaScript off shows its collection data, its title, description and JSON-LD; the pages of an English site carry an English `lang` in the HTML as served; the front page carries WebSite JSON-LD with the alternate name; and a page with a FAQ block carries FAQPage JSON-LD.

- v0.8/later: An index or memory layer for fast admin queries as collections grow ([comparison/CODE.md](../../comparison/CODE.md#open) T54): do not read the repo on every keystroke; relevant only at scale

- v0.8: `content-visibility` for sections below the fold (finding 10 August 2026): the property is used today ONLY for the `<details>` transition in `base.css`, never to skip rendering content visitors do not see yet. Long pages with many sections are exactly the case it is made for; it belongs to the phase's performance work and must be measured, not assumed (a wrong `contain-intrinsic-size` gives a jumping scrollbar)

- v0.8: **MCP server v1, READ tools only + `urd_validate`** (ADR-0017): a dependency-free Node process in `template/mcp/`, raw JSON-RPC over stdio without an SDK, only `initialize`/`tools/list`/`tools/call`. Tools: `urd_site_read`, `urd_page_list`, `urd_page_read` (with a `summary` mode that leaves out `frames`), `urd_block_types`, `urd_section_presets`, `urd_page_presets`, `urd_collection_list`, `urd_collection_read`, `urd_describe`, `urd_validate`. Every list is derived from the engine's own registries, never from copied lists. Reading comes before writing because it is immune to the layout changes in 0.7.2 and 0.7.3, and lets the transport, the tests and the invariants mature without the risk of writing. Added 11 October 2026 (comparison): typed abilities over the schema rather than raw file edits (WordPress Abilities, Webflow MCP), and agent instructions built from the theme tokens and returned by a read tool, so nothing is written outside the server's write surface (Webflow, Framer Skills). Done when: an agent client can connect, list the tools and read a page; the tests in `tests/mcp-*.test.mjs` are green, the invariant test included (no npm import, no network, nothing outside `mcp/` imports from `mcp/`); `mcp/**` is classified in urd.json and guard.js with the contract test green; and the tools are typed by the schema and a read tool returns agent instructions built from the theme tokens.

- v0.8: **The updater offers refreshed shipped plugins** (added 16 September 2026, ADR-0014; rescoped 24 September 2026 after 0.7.18): `plugins/**` are user paths, so a site created from the template keeps the plugin copies it was created with (urd-web still runs the 0.6.11 copies against engine 0.7.1). Map, form and calendar are core blocks now and ride along with the engine atom group, so the offer concerns the shipped language pack `lang-sv` and any later shipped plugin under `plugins/**`; third-party plugins are never touched. The engine keeps the compatibility surface regardless (SCHEMA.md, tests/plugin-compat.test.mjs); the updater should additionally OFFER the current shipped plugins as optional files, like `functions/**`: the plan lists `plugins/<id>/**` for the shipped ids present in the repo as opt-in entries, default unticked, never written silently. Done when: the Updates panel shows the offer on a repo with 0.6.11 copies, a ticked offer replaces the folder with the release's copy, and an unticked offer leaves it byte-identical

- v0.8: **Print** (found in the review of 0.7.0.36-0.7.19.17p): the desktop page prints as it stands on screen, every block at its screen place and height, so a printed calendar list longer than the design runs over the next block on paper, and a shorter one leaves a gap. Print needs a flow of its own: in `@media print` the canvas and its blocks are laid out in document flow, in reading order (sorted by desktop `y`, then `x`, as `stackOrder` sorts the mobile flow, written by render.js as a print order on each block), the heights of the blocks that follow their content released while pictures, shapes, video and maps keep their frame's height, decor hidden, pinned and docked blocks and rotation neutralised, and blocks whose entrance animation has not run made visible. The sheet itself takes `@page` size and margins, `print-color-adjust: exact` where a colour carries meaning, and `break-inside: avoid` on blocks ([comparison/CODE.md](../../comparison/CODE.md#open) T78). What it trades: blocks side by side become one column, and deliberate overlaps stack. The alternative, drawing the page as the mobile flow on `beforeprint`, is checked against a calendar that is still loading its feed
  Done when: a page with a calendar list in a section and blocks below it prints with every block in reading order and nothing overlapping on paper, in the browser's print preview; the calendar's printed list is the whole list and the block below follows it; a decor shape is absent and a rotated block stands straight; a block shorter than a sheet is not split across two; the screen page is unchanged
