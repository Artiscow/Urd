# Amendments to ADR-0007: Collections (the data block pattern)

The earlier wording of [ADR-0007](../0007-collections-data-block-pattern.md), newest first. Each section names an amendment and holds the decisions that changed.

## Until 2026-12-16

Decisions 1, 4 and 6 amended and decision 7 added 16 December 2026 (a news story's own page, its title plain words and its body text and blocks, written on its page; decided 14 and 16 December 2026 in the news round of the admin's redesign). Decision 7 had no earlier wording.

## ADR-0007: Collections (the data block pattern)

Date: 19 July 2026. Status: accepted (v0.6 M2). The fields are in [SCHEMA.md](../../SCHEMA.md#contentsamlingeridjson-collections).

1. **Collections are data in content/.** One file per collection, `content/samlinger/<id>.json`: `{ schemaVersion, id, name, kind, entries }`. Entries have shared field names (`id`, `title`, optional `date`, `text`, `image`, `href`; English identifiers like the rest of the data model), so views can be reused across kinds. `kind` (`news`/`notices`/`publications`/`custom`) only controls which fields the editor highlights. The contract lives in `schema/collection.schema.json` and is lifted with the same stepwise migration pattern as page and site files.

4. **Title and entry text are rich text.** Both `title` and `text` are safe rich text with EXACTLY the same visitor protection as the text blocks (the shared sanitiser in engine/sanitize.js), and are edited with the shared floating text editor directly in the block.

6. **Drafts like everything else.** Collections are edited in a dedicated Collections panel and drafted like everything else, with the preview rendered from the DRAFT via the bridge.

