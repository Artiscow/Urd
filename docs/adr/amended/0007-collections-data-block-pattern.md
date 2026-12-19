# Amendments to ADR-0007: Collections (the data block pattern)

The earlier wording of [ADR-0007](../0007-collections-data-block-pattern.md), newest first. Each section names an amendment and holds the decisions that changed.

## Until 2026-12-19

Decisions 1, 4, 6 and 7 amended 19 December 2026 (a title taking the same text tools as a text in every kind, and a notice, a publication and a custom entry having a page of their own as a news story does, while a product opens beside the page; decided 19 December 2026 in the news round of the admin's redesign).

## ADR-0007: Collections (the data block pattern)

Date: 19 July 2026. Status: accepted (v0.6 M2). The fields are in [SCHEMA.md](../../SCHEMA.md#contentsamlingeridjson-collections). Decisions 1, 4 and 6 amended and decision 7 added 16 December 2026 (a news story's own page, its title plain words and its body text and blocks, written on its page; decided 14 and 16 December 2026 in the news round of the admin's redesign), earlier text in [amended/](0007-collections-data-block-pattern.md).

1. **Collections are data in content/.** One file per collection, `content/samlinger/<id>.json`: `{ schemaVersion, id, name, kind, entries }`. Entries have shared field names (`id`, `title`, optional `date`, `text`, `image`, `href`; English identifiers like the rest of the data model), so views can be reused across kinds. `kind` (`news`/`notices`/`publications`/`custom`) controls which fields the editor shows, and gives a news story its own page and a body of text and blocks (decisions 4 and 7). The contract lives in `schema/collection.schema.json` and is lifted with the same stepwise migration pattern as page and site files.

4. **Entry text is rich text, and a news story's body is text and blocks.** An entry's `title` and `text` are safe rich text with EXACTLY the same visitor protection as the text blocks (the shared sanitiser in engine/sanitize.js), edited with the shared text tools directly on the page. A news story's title is one line of plain words instead, with no text tools over it, and its body is a list of text and blocks: its text written as one flow under the same protection, and any of Urd's blocks between its paragraphs, in one column and never placed freely, so a phone stacks them as they stand, each block keeping its own props, version and migrations ([ADR-0005](../0005-versioning-and-migration.md)). A story stored before keeps its text as its body's first text, and the views' cards and the feed take the story's lead, or its first paragraph while it has none.

6. **Drafts like everything else.** Collections are edited in Content, a news story written on its own page with its settings in Content's panel, and drafted like everything else, with the preview rendered from the DRAFT via the bridge.

7. **A news story has a page of its own.** Each news story has a page at its own address, the collection's part and the story's, drawn from the story template Urd ships, and its title leads there unless another place is chosen. The page is published and served as the site's pages are. The pages of the other kinds' entries, a template the owner lays out, the sitemap and the share tags baked into the page come with the entry pages of v0.8 (BACKLOG «Entry pages»).

## Until 2026-12-16

Decisions 1, 4 and 6 amended and decision 7 added 16 December 2026 (a news story's own page, its title plain words and its body text and blocks, written on its page; decided 14 and 16 December 2026 in the news round of the admin's redesign). Decision 7 had no earlier wording.

## ADR-0007: Collections (the data block pattern)

Date: 19 July 2026. Status: accepted (v0.6 M2). The fields are in [SCHEMA.md](../../SCHEMA.md#contentsamlingeridjson-collections).

1. **Collections are data in content/.** One file per collection, `content/samlinger/<id>.json`: `{ schemaVersion, id, name, kind, entries }`. Entries have shared field names (`id`, `title`, optional `date`, `text`, `image`, `href`; English identifiers like the rest of the data model), so views can be reused across kinds. `kind` (`news`/`notices`/`publications`/`custom`) only controls which fields the editor highlights. The contract lives in `schema/collection.schema.json` and is lifted with the same stepwise migration pattern as page and site files.

4. **Title and entry text are rich text.** Both `title` and `text` are safe rich text with EXACTLY the same visitor protection as the text blocks (the shared sanitiser in engine/sanitize.js), and are edited with the shared floating text editor directly in the block.

6. **Drafts like everything else.** Collections are edited in a dedicated Collections panel and drafted like everything else, with the preview rendered from the DRAFT via the bridge.

