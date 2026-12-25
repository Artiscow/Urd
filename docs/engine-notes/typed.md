# typed.js

The full text of the longer comments in the engine's `typed.js`, in the file's order, under the name each one explains: a declaration by its name, a comment inside a function by the names around it and the code it stands before. The code keeps a short version of each in its place.

## The module

A section is drawn again when the window crosses the width where its phone layout begins, the whole page when it crosses the site's phone breakpoint, and the page once more when a newer page file has arrived. Each time a form's block draws a new form, and what the visitor had typed, ticked and chosen is carried over from the one before it.

Nothing is stored. The form before is read where it is, out of the page but still holding its fields' values, so what was typed lives as long as the open page does and never reaches the browser's storage ([ADR-0029](../adr/0029-the-privacy-page-follows-the-site.md)), nor anything that outlives the page.

## `standing`

The key is the block's id, the same however the section is drawn. The fields go by name and not by their order, since a block can hold its own words on a phone ([ADR-0033](../adr/0033-words-of-its-own-on-the-phone.md)) and a newer page file can hold other fields: a field with the same name takes the value, and one that is gone takes it along.

## `carryTyped`

A form can be drawn again while its message is on its way, and the answer then belongs to a form that has left the page. So a form says how its sending goes through the function `carryTyped` returns, which draws it on whichever form stands by then and keeps it for one drawn later: the button is held on the new form too until the answer is in, so the message is never sent twice, and the words of the answer stand where the visitor looks. `again` tells a form that it repeats what the one before it drew, so a checkout's confirmation is not drawn and scrolled to a second time.

## `emptyTyped`

The form that took a sent one's place is emptied with it, so a message that has been sent never stands ready to be sent once more.
