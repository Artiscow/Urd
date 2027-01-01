# Amendments to ADR-0033: Words of its own on the phone

The earlier wording of [ADR-0033](../0033-words-of-its-own-on-the-phone.md), newest first. Each section names an amendment and holds the wording it replaced: the whole ADR as it stood, for the amendments made until 27 November 2026, and the decisions that changed, for those made since.

## Until 2027-01-01

Decision 4 amended 1 January 2027 (the setting's name, without an article).

4. **The phone's words are marked and have their own way back.** A block with them carries a mark in the phone view, «Words on the phone» among its phone's settings says whether they are the desktop's or its own, and the section's «Blocks in their order» row has a round mark; each way back gives the block the desktop's words in one undo step. The resets of the phone's placement keep them, since they are content the owner wrote, as hiding a block on phones is intent.

## Until 2026-12-26

Decision 2 amended 26 December 2026 (the line «Text changes:» for six seconds at every press, and the decision written in plainer words; decided 25 and 26 December 2026 in the check of the whole canvas).

2. **Writing in the phone view writes the phone's words, writing on a phone writes every screen's, and formatting goes where the words are.** In the phone view on a computer or a tablet the words typed are for phones only. In the phone layout ([ADR-0041](../0041-the-admins-layout-follows-the-window.md)), where the owner edits the site and not its phone version, they change the desktop too, apart from words that are the phone's own already. While words that can be the phone's own are typed, on the page or in a field of the settings, a line over the page says «These words change» with the choice «Everywhere» or «Phones only», and one press chooses the other: «Phones only» gives the desktop back the words it had when the typing began, and «Everywhere» gives the desktop the phone's words. The editor keeps only the typed words that differ from the desktop's; words typed back to the desktop's are the desktop's again. Formatting made in the phone view (bold, italics, a colour) writes the words it is made on: shared words, so it reaches both layouts, or the phone's own, so it reaches the phone only. A style for the whole text is the design's and reaches both. Words that every screen shares, a list's entries and a table's cells among them, are written on the page in the phone view as well; they change the desktop too, and the typing says so. A table or an image inside a text is shared in the same way, also where the text has words of its own on the phone. A field in the block's settings is under the same choice where the block can have words of the phone's own, and it says that it reaches the desktop where it cannot. The desktop's frame is never written from the phone view.

## Until 2026-12-24 (2)

Decision 2 and the last of the alternatives rejected amended 24 December 2026 (words typed on a phone reach the desktop too, one press choosing between every screen and phones only, and a table or an image inside a text shared with the desktop; decided 24 December 2026 as the owed boards of the admin's redesign were redrawn).

2. **Writing in the phone view writes the phone's words, and formatting goes where the words are.** The typing says it is the phone's, and the editor keeps only the typed words that differ from the desktop's; words typed back to the desktop's are the desktop's again. Formatting made in the phone view (bold, italics, a colour) writes the words it is made on: shared words, so it reaches both layouts, or the phone's own, so it reaches the phone only. A style for the whole text is the design's and reaches both. Words that every screen shares, a list's entries and a table's cells among them, are written on the page in the phone view as well; they change the desktop too, and the typing says so. A field in the block's settings follows the same line: in the phone view it writes the phone's own words where the block can have them, and says that it reaches the desktop where it cannot. The desktop's frame is never written from the phone view.

- **Writing in the phone view writes the shared words:** a typo fixed on the phone would be fixed everywhere, but the phone could never say less than the desktop, which is what the phone view is for.

## Until 2026-12-24

Decision 2 amended 24 December 2026 (the words every screen shares written in the phone view too, and what a field in the settings writes there; decided 23 December 2026 in round 9 of the admin's redesign).

2. **Writing in the phone view writes the phone's words, and formatting goes where the words are.** The typing says it is the phone's, and the editor keeps only the typed words that differ from the desktop's; words typed back to the desktop's are the desktop's again. Formatting made in the phone view (bold, italics, a colour) writes the words it is made on: shared words, so it reaches both layouts, or the phone's own, so it reaches the phone only. A style for the whole text is the design's and reaches both. The desktop's frame is never written from the phone view.

## Until 2026-12-03

Decisions 2 and 4 amended 3 December 2026 (formatting in the phone view, the words' row among the phone's settings).

## ADR-0033: Words of its own on the phone

Status: Accepted. Extends the synced mobile model ([ADR-0019](../0019-synced-mobile-model.md)), whose per-block override held the placement only, with the words a block says on the phone. Chosen in the design pass of BACKLOG 0.7.3.16 on 13 November 2026; decision 5 amended 14 November 2026 (the review names the block whose desktop words changed, with ADR-0019 decision 5 narrowed), earlier text in [amended/](0033-words-of-its-own-on-the-phone.md).

2. **Writing in the phone view writes the phone's words.** The typing says it is the phone's, and the editor keeps only the typed words that differ from the desktop's; words typed back to the desktop's are the desktop's again. The desktop's props and frame are never written from the phone view. A text's style is the design's and reaches both texts.

4. **The phone's words are marked and have their own way back.** A block with them carries a mark in the phone view, «Words on the phone» in its Placement says whether they are the desktop's or its own, and the Phone panel's row has a round mark; each way back gives the block the desktop's words in one undo step. The resets of the phone's placement keep them, since they are content the owner wrote, as hiding a block on phones is intent.

## Until 2026-11-14

Decision 5 amended 14 November 2026 (the review names the block whose desktop words changed, with ADR-0019 decision 5 narrowed).

### ADR-0033: Words of its own on the phone

Date: 13 November 2026
Status: Accepted. Extends the synced mobile model ([ADR-0019](../0019-synced-mobile-model.md)), whose per-block override held the placement only, with the words a block says on the phone. Chosen in the design pass of BACKLOG 0.7.3.16 on 13 November 2026.

#### Context

In the phone view no block's words could be written: the blocks turned their editable fields off there, since the phone view was for the layout, and the text block's typing writes the desktop frame from the height its words need ([ADR-0025](../0025-the-sizing-model.md) decision 5). A short phone often wants fewer words than a wide screen (a headline that fits on one line, a paragraph that can go), and it was decided on 13 November 2026 that a text edited in the phone view is the phone's own.

What the field does: no builder in the comparison lets the words differ per device. The mobile overrides and breakpoints of SQ, FR, WH and WF override the layout and the style, and the content stays shared (comparison/ELEMENTS.md, the responsive delivery). A builder that draws each breakpoint's markup as a hidden copy leaves duplicated headings for readers and search engines (comparison/CODE.md, accessibility row 17). ADR-0019 rejected a separate mobile page for its double maintenance of the content.

A published page draws one DOM for the width it is opened at: it chooses the desktop or the phone by the site's breakpoint and draws the page again when the width crosses it.

#### Decision

1. **A block's words can be the phone's own, per block, for the props that hold words.** They are kept in an additive field beside `props`, `phoneProps`, keyed as `props` are, holding only the words that differ from the desktop's. Which props hold words is a registry per block type (`PHONE_WORDS`): the text block's text first, then the single text fields of other blocks. A list of words (questions, events, rows) is not among them, since its items would have to be matched one by one and an item added on the desktop would not reach the phone's copy, the double maintenance ADR-0019 rejected; collection and product words are the collection's, shared by every page.
2. **Writing in the phone view writes the phone's words.** The typing says it is the phone's, and the editor keeps only the typed words that differ from the desktop's; words typed back to the desktop's are the desktop's again. The desktop's props and frame are never written from the phone view. A text's style is the design's and reaches both texts.
3. **The phone draws its words in the desktop's place, in the editor and on the published page alike.** The words are merged in where a block is drawn, in the phone's viewport only, so the page holds one copy of its words at any width ([ADR-0001](../0001-hybrid-editor-model.md), the preview is production).
4. **The phone's words are marked and have their own way back.** A block with them carries a mark in the phone view, «Words on the phone» in its Placement says whether they are the desktop's or its own, and the Phone panel's row has a round mark; each way back gives the block the desktop's words in one undo step. The resets of the phone's placement keep them, since they are content the owner wrote, as hiding a block on phones is intent.
5. **A block with the phone's words counts as overridden for the mobile review** (ADR-0019 decision 5): an edit of its desktop words flags its section, so the owner sees that the phone's copy may need the same change.

#### Alternatives rejected

- **Words per device as a second copy of the block**, one shown and one hidden by width: two blocks to keep in step, and the hidden copy stays in the page for readers and search engines.
- **Every block's words at once, lists included:** an item added, removed or moved on the desktop would leave the phone's list behind, with nothing to tell which of its items is which.
- **Writing in the phone view writes the shared words:** a typo fixed on the phone would be fixed everywhere, but the phone could never say less than the desktop, which is what the phone view is for.

#### Consequences

- The data contract gains `phoneProps` on a block (docs/SCHEMA.md); older data lacks it and is drawn as before, so it needs no migration ([ADR-0005](../0005-versioning-and-migration.md)). A block migration that reshapes a word prop reaches `phoneProps` in the same step.
- A page's words can differ by width, so a page opened at phone width says what the owner wrote for the phone; the desktop's words are what a reader without the page's script, or a page baked at the desktop width, reads.
- The text editor's tools (the text toolbar, links, the caret after an undo) work in the phone view, since the text is written in place there.
- The mobile review flags more sections than before: those whose blocks have the phone's words, as well as those with blocks placed by hand.
