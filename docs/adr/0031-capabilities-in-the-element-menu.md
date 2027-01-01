# ADR-0031: Capabilities in the selection's settings

Date: 9 November 2026
Status: Accepted. Builds on the setting rows of the row kit ([ADR-0016](0016-panel-language.md), 0.7.33.10), which let every row tell whether the block holds a value of its own. Chosen on the Design canvas «Adding a Setting» on 9 November 2026 (BACKLOG 0.7.33.11). Decision 1 amended 1 January 2027 (hiding on phones a capability beside «Phone», and showing at once a row), earlier text in [amended/](amended/0031-capabilities-in-the-element-menu.md).

## Context

A block's menu draws every group it can have, used or not: a text block shows its motion, its box, its pinning while scrolling, its name for links and its decor, though most text blocks use none of them. «Extra settings: Added from a menu» hides rows inside a group behind a ⋮, but it saves no room for a group of two, and it costs a click and a line where it does.

The field was surveyed on 9 November 2026 (comparison/SURVEYS.md «Adding a setting»). Unity and Blender add capabilities as cards from a list, Webflow, Elementor 4, Figma and Plasmic add an effect with a «+» on its heading, and WordPress keeps a ⋮ in the panel's heading. Capabilities as cards were chosen, since they take the least room, in five forms of the way to add.

## Decision

1. **A capability is a group of settings a block can carry but does not use, and it takes no room until it is added.** The capabilities stand in one pure catalogue, `editor/src/menu/capabilities.js`. Each entry says:
   - its tab;
   - the block types and the view that carry it;
   - when the block uses it;
   - what adding it sets (a switch-like capability is switched on);
   - how it is taken back.

   The catalogue is read wherever the settings are drawn, including where effects do not run. The shared capabilities stand on every block: the motion, the box (where the block has one), pinning while scrolling, hiding on phones, showing on phones only and the name for links, apart from the motion and the pinning on a block that draws nothing. The two for phones stand in «Phone» as well, with the phone's other settings ([ADR-0016](0016-panel-language.md) decision 3). A block's own capabilities are listed with its family.
2. **A capability in use always stands as a card, and one added this session stands on its block until the admin is loaded again.** «In use» is read from the block, so it holds after a reload; «added» is kept for the session per block and is never stored.
3. **A card holds every setting of its capability and a way back; what the capability does is told where it is added.** It is drawn as the capability's name over its settings, with a bin at its right. A capability that is one switch is drawn as that switch alone, which is its own way back. The way back takes every setting to the standard in one undo step, and the capability back to where it is added from. The name for links is taken away only while no link on the page, in the menu or in the footer reaches the block by it.
4. **What reads every capability draws every card.** The search's copy of the settings draws them all, so a setting is found where it stands. A tool on the block's bar opens its capability whether the block uses it or not, and a change made there puts the capability in use.
5. **One way to add, beside the search.** A quiet column of the capabilities' names stands at the foot of each tab; a name pressed adds its card in the name's place, and the cards fold to one line at their name. The settings' search finds a capability the block does not hold and adds it the same way. No other way to add is offered ([ADR-0030](0030-admin-designs.md)).
6. **A group that is not a capability folds its extra settings behind «+ N more».** The settings a block type marks as extra stand folded, their count in the group's last row ([ADR-0016](0016-panel-language.md) decision 1); a card shows all its settings.

## Consequences

- `tests/capabilities.test.mjs` holds each capability's way back to taking it out of use, adding a switch-like one to putting it in use, the name for links to its links, and every capability's words to the three core dictionaries.
- `tests/menu-render.test.mjs` holds a card to standing while its capability is in use or added, in the search's copy and in its tool's panel, and nowhere else. `tests/bar-tools.test.mjs` lets a tool open a capability's card as it opens a fold.
- The history joins the changes of one step of its own into one undo step (`lib/history-model.js`), so a way back that clears several settings is undone at once.
- A family that moves a group into a capability takes the group's settings out of the reset and the count of the group it left.
- The image's and the calendar's own capabilities stand with the shared ones; a block's own capability whose card a tool of its bar opens keeps the id of the fold it was, so the tool finds it. Of the other families' groups, the button's colours, the ribbon's stripes and an uploaded film's playback, a group that starts with nothing on, are capabilities; every other group stands as a fold, a block's content and its look being its core, and a group that is on from the start (the checkout's seller) staying a fold. A calendar's texts are no capability: each text the chosen design draws is a row that always stands in Design ([ADR-0016](0016-panel-language.md) decision 3).
