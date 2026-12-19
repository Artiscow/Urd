# ADR-0040: Naming buttons and functions

Date: 16 December 2026
Status: Accepted. Decided in the news round on the canvas «News round · writing on the page», while the answers to a contributor's suggestion were named (US4 and US6.2).

## Context

The admin names what it does in two ways. Most names are a verb and what it acts on: «Publish», «Copy link», «Save to drafts», «Suggest deleting». Others are short sentences with an article or a pronoun: «Publish it» and «Open the draft» on a suggestion's card, «Hide the keyboard» and «Show the keyboard» on the phone's bar, «Fold the text tools» on the strip, «View the published site» in the Publish menu. In the en-GB admin dictionary about 350 entries pair a verb with «the», «a» or «it», though not all of them name something pressed: choices, headings and status lines are among them.

The sentence form reads as an explanation rather than a control. It is longer in each of the five dictionaries, and it gives one function two names: «Publish» in the top bar and «Publish it» on a card.

The platforms name a button by its action:
- Apple's guidelines start a button's label with a verb, a few words that say what it does, in the example «Add to Cart» ([Buttons](https://developer.apple.com/design/human-interface-guidelines/buttons)). They aim an alert's buttons at one or two words that describe the result, such as «View All», «Reply» or «Ignore», with no ending punctuation ([Alerts](https://developer.apple.com/design/human-interface-guidelines/alerts)). For buttons and links they prefer a verb to anything clever ([Writing](https://developer.apple.com/design/human-interface-guidelines/writing)).
- Material Design writes an assist chip like a button, starting with a verb, at 20 characters or fewer, and drops articles to save space ([Chips](https://m3.material.io/components/chips/guidelines)). Its buttons are never cut or wrapped ([Buttons](https://m3.material.io/components/buttons/guidelines)).
- Microsoft's guidance prefers a specific verb to a generic one and writes buttons in sentence case without punctuation ([User interface content](https://learn.microsoft.com/en-us/power-platform/well-architected/experience-optimization/user-interface-content)).

## Decisions

1. **Whatever is pressed to act is named by what it does: a verb, and what it acts on only where the verb alone does not say it.** This covers a button, a menu's row, a command in the search, and the name a mark carries in its tooltip and to a screen reader. Examples: «Publish», «Approve», «Deny», «Open draft», «Copy link», «Save to drafts», «Hide keyboard». A name holds no article and no pronoun: never «Publish it», «Open the draft» or «Hide the keyboard».
2. **One function, one name.** A function keeps its name wherever it stands: as a button, as a menu's row, in its tooltip with its shortcut, in the search and in the help. The status line that answers it takes the same word: «Save to drafts» is answered by «Saved to drafts 14:32». A second name for the same function elsewhere is a finding. Answering a suggestion is a function of its own: «Approve» publishes the suggested change, and stands beside «Deny».
3. **Short, plain and in sentence case.** A name is the shortest ordinary words for the action, usually one to three, in the owner's words, never the code's: «Save to drafts», not «Commit». It is written in sentence case («Open draft», not «Open Draft») and without a full stop. An ellipsis («Move to…») marks only a function that asks for more before it acts.
4. **A removal names what it removes at its second press.** A removal that acts at its second press may then name what goes, as «Suggest deleting Sommerfesten flyttes til lørdag» does. At rest it keeps its short name.
5. **Every language follows the rule.** The dictionaries name a function by its verb and what it acts on in each language's shortest ordinary form («Publiser», «Åpne utkast»). A translation is never a sentence where the English is a name.
6. **A name changes with its surface.** A new or changed key follows the rule at once. A name already built is renamed when its surface is redrawn on a canvas or rebuilt, in the same commit as that surface, so a name and its look change together. The dictionaries are never swept on their own.

## Consequences

- The card on which someone who can publish answers a suggestion reads the bin, «Deny», «Open draft» and «Approve»; «Publish it» and «Open the draft» go from US4 and US6.2.
- Names on the agreed canvas that change when their surface is next drawn or built: «Hide the keyboard» and «Show the keyboard» on the phone's bar, «Fold the text tools» on the strip, «Insert an image», «Insert a table», «Insert a footnote» and «Insert a line» in the strip's «Insert», and «View the published site» in the Publish menu; in the news round's boards, drawn before this decision, «Use the image» in the shared image picker, «Take the image place away» on a new story's cover, and «Use the title» and «Add a tag» in a story's settings; and on the agreed boards of earlier rounds: «Edit the image» and «Remove the image» on an image in a text, «Remove the table», «Back to the text», «Show the text tools», «Remove the link», «Outdent it», «Clear the search», «Delete the page», «Choose an image», and in Content and Site «Delete the selected», «Delete the selected files», «Remove the address», «Remove the option», «Remove the point», «Remove the redirect» and «Take the picture away».
- The rule covers what is pressed to act. A choice's value («From the top»), a heading, a field's label and a status line are not names of functions. A field's label stays a noun («Notes»), and the status lines are settled with the notifications.
- A rename changes the key's words in all five dictionaries in the same commit; the parity test holds the keys, not the words.
