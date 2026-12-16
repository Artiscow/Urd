# ADR-0007: Collections (the data block pattern)

Date: 19 July 2026. Status: accepted (v0.6 M2). The fields are in [SCHEMA.md](../SCHEMA.md#contentsamlingeridjson-collections). Decisions 1, 4 and 6 amended and decision 7 added 16 December 2026 (a news story's own page, its title plain words and its body text and blocks, written on its page; decided 14 and 16 December 2026 in the news round of the admin's redesign), earlier text in [amended/](amended/0007-collections-data-block-pattern.md).

## Context

Association websites consist largely of LISTS of similar entries: news, notices, publications/issues, events (the calendar block) and products (the shop). Static section templates where each card is hand-placed blocks are right for curated front pages, but wrong for ongoing content: adding a news item should be WRITING A NEWS ITEM, not moving frames. The survey of ApeironLF and the association sites (18 July 2026) showed the pattern clearly: entries as data, several views over the same data.

## Decision

1. **Collections are data in content/.** One file per collection, `content/samlinger/<id>.json`: `{ schemaVersion, id, name, kind, entries }`. Entries have shared field names (`id`, `title`, optional `date`, `text`, `image`, `href`; English identifiers like the rest of the data model), so views can be reused across kinds. `kind` (`news`/`notices`/`publications`/`custom`) controls which fields the editor shows, and gives a news story its own page and a body of text and blocks (decisions 4 and 7). The contract lives in `schema/collection.schema.json` and is lifted with the same stepwise migration pattern as page and site files.
2. **Index file, not directory listing.** `content/samlinger.json` lists the collection ids (same precedent as `plugins/plugins.json`): static hosts cannot list directories.
3. **One core block renders collections.** The `samling` block is an ordinary block in an ordinary section, with three built-in views: `cards` (responsive card grid), `list` (rows with a date badge) and `archive` (grouped by year). The INNER layout of the views is flow, not frames per entry: the block is one frame element, and mobile stacking remains trivial.
4. **Entry text is rich text, and a news story's body is text and blocks.** An entry's `title` and `text` are safe rich text with EXACTLY the same visitor protection as the text blocks (the shared sanitiser in engine/sanitize.js), edited with the shared text tools directly on the page. A news story's title is one line of plain words instead, with no text tools over it, and its body is a list of text and blocks: its text written as one flow under the same protection, and any of Urd's blocks between its paragraphs, in one column and never placed freely, so a phone stacks them as they stand, each block keeping its own props, version and migrations ([ADR-0005](0005-versioning-and-migration.md)). A story stored before keeps its text as its body's first text, and the views' cards and the feed take the story's lead, or its first paragraph while it has none.
5. **Never crash.** A missing collection, an empty collection or missing fields give calm empty states (an instruction in the editor preview, nothing for visitors), the same philosophy as the image block's placeholder.
6. **Drafts like everything else.** Collections are edited in Content, a news story written on its own page with its settings in Content's panel, and drafted like everything else, with the preview rendered from the DRAFT via the bridge.
7. **A news story has a page of its own.** Each news story has a page at its own address, the collection's part and the story's, drawn from the story template Urd ships, and its title leads there unless another place is chosen. The page is published and served as the site's pages are. The pages of the other kinds' entries, a template the owner lays out, the sitemap and the share tags baked into the page come with the entry pages of v0.8 (BACKLOG «Entry pages»).

## Consequences

- The calendar block reuses the view forms, but fetches entries from a FEED instead of content/; the pattern is the same (entries → views).
- The shop's product catalogue becomes a collection with more fields (price, variants); the schema is extended additively then.
- «Save as template» and the template split are not affected: collections are user data under content/** which the publishing guard allows.
- A story's body changes the collection schema in the three places, with the step that brings a stored story's text into its body; the RSS feed and the cards read the lead or the first paragraph.
- A news story's address follows a page's rule: «Keep … working» after it changes once published, through the site's redirects ([ADR-0015](0015-redirects-ownership.md)).
- Views are delivered by the core; plugin-provided views are a natural later extension of the registry pattern, but are kept out for now.
