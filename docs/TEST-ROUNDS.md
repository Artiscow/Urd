# Test rounds (the checklist for manual testing)

What has been delivered and waits for manual testing, in production or locally. **Items are struck only by whoever tests**; the assistant adds new items when something is delivered, but never removes anything here unless asked. A new delivery gets a «Test batch» section of its own at the top (newest first), and the batches are gathered into the areas below when asked. [BACKLOG.md](BACKLOG.md) owns the tasks; this list owns the testing of what is already delivered. Where something has been removed, it was checked and solved, listed as a known bug, or replaced by a later change (gathered by area on 28 October 2026: items already confirmed by use, repeated in another item or covered by a broader one were removed, and the rest merged).

### Test batch (0.7.43.2.14): A section's settings whole

In older items, a section's groups no longer fold, and its duplicate, move and delete stand on its bar and in its right-click menu, no longer in its settings.

In the admin, on a computer, in the Desktop view:

- [ ] Click in a section beside its blocks: the head says «Section 1», and its groups stand open under «Design» and «Placement», with «Phone» at the foot. Move the section down in its right-click menu: the head says «Section 2»
- [ ] Press «Bottom edge» and then «Wave»: the shape is on the page at once, and its height, colour, «Mirror» and «Invert» come under the pictures. Change the height and the colour and press «Cancel»: the edge is as before. Do it again with «Done»: one undo takes it all back
- [ ] Press a theme under «Section theme», and then «See all»: all eight stand beside the settings. Press three of them and then Esc: the theme is the one from before you opened it
- [ ] With «Bottom edge» open, click a block on the page: the pictures close, the shape stays, and the block's settings open
- [ ] With «Bottom edge» open, press «Colour»: the colours open over the pictures, and Esc closes the colours alone
- [ ] Open the three dots at «Top» in «Space» and type 70: «Reset group» stands in the head, and it sets both sides to M. Press the words beside it, «Link top and bottom» or «Top and bottom linked»: the two change together, or each by itself
- [ ] Choose «Own» under «Content width on large screens»: «Width» comes. Turn on «Own grid in section»: «Cell size» comes. «Reset group» takes both away, and one undo brings them back
- [ ] Type 600 in «Minimum height», and then empty the field: it says «Auto», and the section is as tall as its blocks
- [ ] Choose «Stagger (card group)» under «Animation in»: «Play animation» and the settings under it come, and a press plays it on the page
- [ ] Press «Phone»: what the section has for phones stands in the tabs' place, and the line over the page says that changes here are for phones only. Change «Space between blocks on the phone» and go back: «Phone» names it
- [ ] Type «mirror» in the settings' search: «Top edge» and «Bottom edge» are found
- [ ] Press the tool for edge shapes on the section's bar in a window about 1280 px wide: a small window with the two edges opens, and the pictures stand beside it

On a tablet held upright, and in a window as narrow as a phone or on a phone:

- [ ] Open a section's settings and press «Bottom edge»: the pictures stand in the sheet with «‹ Section 1» over them, and a press shows on the page over it. The way back leads to the row

### Test batch (0.7.43.3.2): The design picker by the number of designs

In older items, a design is no longer tried in a window and applied with «Use this design»: a press applies it, and «Cancel» takes it back.

In the admin, on a computer, in the Desktop view:

- [ ] Select a button and open Design: its designs stand as pictures at the top. Press one: the button changes on the page at once. With the focus on a picture, the arrow keys step through them
- [ ] Put an outlined button on a section where the outline does not stand out: «Outline» has a yellow mark, and a line under the designs says that it is hard to read on this section
- [ ] Select a «Contact details» block: five pictures and «See all». Press «See all»: every design stands beside the settings. Press three of them and then «Cancel»: the block is as it was, and the number beside «Publish» too. Do it again with «Done»: one undo takes it all back
- [ ] Select a calendar and press «See all» in Design: the full gallery opens. Choose a group in «Show», search for a name, and press a design: it is drawn large with your own events. «Cancel» and Esc both put the old design back
- [ ] In the calendar's Design, press «Pop-up» and choose another: the row says its name, and the page's pop-up has the new look
- [ ] In a «Contact details» block, open «Phone» and press «Phone design»: «Same» stands first. Choose another: the row says its name. Look at it in the Phone view
- [ ] In Design › Footer, open «Presets» and press «See all»: the page goes to the footer. Press two presets: the footer changes each time. «Cancel» puts your own back
- [ ] In Add › Blocks, press «All calendar designs …», mark a design and press «Add calendar»: the calendar is added in that design, and one undo takes it away
- [ ] In Design › Theme, press «See all» at the presets and choose one: the colours change, and the list closes
- [ ] In Site, the «Back to top» button's five designs stand as pictures, and a press changes the button

- [ ] With a button selected, press the top bar's search and choose «Change design»: Design opens with the focus on the design in use
- [ ] Press «See all» on a calendar, choose a design and press Ctrl+Z: the old design is back, the gallery stands open, and the arrow keys still step through the designs
- [ ] Set «Text size» larger in Urd settings and open the calendar's gallery: its words and pictures are larger too, and nothing is cut
- [ ] Press «+ New block» and «All calendar designs …», and change the page in the top bar: the gallery closes, and nothing is added

- [ ] Make the window about 1180 px wide, open a calendar's settings with the gear and press «See all»: the card goes out of sight, and it is back with the focus on «See all» after «Done»

On a tablet, or in a window of its width:

- [ ] Select a calendar and press «See all» in Design: every design stands in the sheet, and the page over it shows the one you press

In a window as narrow as a phone, or on a phone:

- [ ] Select a calendar, open its settings and Design, and press «See all»: the designs stand in the half sheet, two side by side, with the way back at the top. Press one: the page over the sheet shows it
- [ ] Press «+ New block» on the page and choose «All calendar designs …»: the designs stand in the sheet, and a press on one adds the calendar

### Test batch (0.7.43.2.13): Several blocks selected

In the admin, on a computer, in the Desktop view:

- [ ] Click a block and Shift+click two more in the same section: the settings say «3 selected» and «Blocks in Section 1», without tabs and without a search
- [ ] Press each of the six under «Align»: all three line up as on the page's own bar. Undo each: the blocks are back, and the undo button said what had moved
- [ ] Press «Across» and then «Down»: the spaces between the blocks are alike. With two blocks selected both are greyed
- [ ] Press «Pin as one group»: the switch is on, and the undo button says «Pin as one group: 3 blocks». Press it again: it is off
- [ ] Press «Duplicate»: three new blocks are selected. Press «Save as template» and give it a name: it stands under «My templates»
- [ ] Shift+click one of the three: «2 selected». Shift+click one more: the last one's own settings are back
- [ ] Make the window about 1370 px wide, select three blocks and press 1: a card with «3 selected» opens, and all three are still selected

Under «Phone» in the same settings:

- [ ] Press «Phone» and then «Group on phones»: «Ungroup on phones» comes, and the line over the page says that changes here are for phones only. Go back: the row «Phone» says «Their own». Open it again and Shift+click a fourth block: it stays open
- [ ] Give two blocks half the phone's width, select both and press «Right» under «In the row»: both go to the right side on the phone, and the desktop is as it was
- [ ] Pin three blocks on the phone over each other, select two of them and press «Send to back» and «Bring to front»: they go behind the third and in front of it

- [ ] In the Phone view, select three blocks and press the gear on the section: the section's settings open, and the blocks are let go

In a window as narrow as a phone, with a mouse:

- [ ] Shift+click two blocks and open their settings: the sheet says «2 selected», and «Align» is greyed there

### Test batch (0.7.43.2.12): A block's words in the settings and on the page

In older items, a word that is emptied shows its name while its block is selected, not only while its event is open, and an event's text is a row in the phone view too, not a field.

In the admin, on a computer, in the Desktop view:

- [ ] Select a quote and press «The quote» in Content: the caret stands at the end of the quote on the page
- [ ] Select a FAQ with its questions folded and press «The answers»: the first question opens, and the caret stands in its answer
- [ ] Empty a quote's «Role»: «Role» stands faintly in its place on the page and in its field. Select another block, and then press «Preview»: nothing stands there. Publish: the page has nothing there either
- [ ] Click a button's words on the page and write: «Text» in its settings follows. Drag the button by the space around the words: it moves
- [ ] Click the label of a form's field and write, and then the words on its button: both change. Empty a label and click elsewhere: a standard word is back
- [ ] Write in a timeline's year, title and text, in a table's cell, in a statistic's number and label, in an audio player's title and in a word of a ribbon. Undo each: one burst of typing is one step
- [ ] Paste words on two lines into a name: they land on one line. Press Ctrl+Z: they are gone again. Press Enter in it: nothing happens

In the Phone view, on a computer:

- [ ] Write in a FAQ's answer: «Text changes: Everywhere» stands over the page and leaves after six seconds, and the page stands still. The Desktop view has the same words. Try a table's cell, an event and a statistic's number too
- [ ] Type another name in a quote's settings: the field says «For phones only», the phone shows it, and the Desktop view keeps the old one
- [ ] With the line up, press a quote's words: the line goes

On a phone:

- [ ] Select a quote, open «Content» and press «The quote»: the sheet closes, and the caret stands in the quote
- [ ] Write in a FAQ's answer: the line stands over the page and covers no button

On the published page:

- [ ] A page with a quote, a FAQ, a timeline, a table, a statistic, a button, a form, an audio player, a countdown and a ribbon looks and works as before, and the form is sent

### Test batch (0.7.43.1.28): The keyboard in the latest changes, and the number beside «Publish» at Ctrl+Z

In the admin, on a computer:

- [ ] Make four changes, one of them on another page. Press Tab until the arrow beside undo and redo is framed, and press Enter: «Latest changes» opens with the newest change framed
- [ ] Press the down arrow twice: the frame moves two rows, and no tooltip lies over the rows. Press Enter: the two newest are undone, the page shows the change, and the list stays open
- [ ] Press End, and then the down arrow: the frame goes to the last row and then to the first
- [ ] Keep a point, and press the down arrow until it is framed. Press Tab: its three dots are framed, and the next Tabs go to the buttons under the list. Shift and Tab go back the same way, and up to «This page only»
- [ ] Press Escape: the list closes, and the arrow beside undo and redo is framed
- [ ] With the list open and a row framed, press Ctrl+Z: the change is undone, and the frame stays in the list
- [ ] Close the list. With one change made and «Undo» framed, press Enter: the change is undone, and «Redo» is framed. Press Enter again: it is back, and «Undo» is framed
- [ ] Rest the mouse on a row: its tooltip shows as before
- [ ] Open the Publish menu, the zoom and «Help» with Enter, go into each with Tab and press Escape: the button that opened it is framed. Where a tooltip shows, the first Escape closes that
- [ ] Move one block, and then another on the same page: the button says «Publish 1». Press Ctrl+Z twice and redo twice: it goes straight between «Publish 1» and «Publish», and never to 2

With a keyboard on a tablet and on a phone:

- [ ] Open «More» and «Latest changes»: the arrow keys, Enter and Tab work there too
- [ ] Press Enter on «Undo» and «Redo» in the bar: the frame stays in the bar

### Test batch (0.7.43.4.3): Presets and simple choices in the Theme panel

In older items, «Theme suggestions» is now «Presets», and «Light and dark mode» is now «Light and dark», a choice of its own under the presets. «Fonts», «Corners» and «Accent» stand open in the panel, and «All colours» opens beside it.

- [ ] Open «Design»: under the card stand «Presets», «Light and dark», «Accent», «Fonts», «Corners» and «All colours», all open but the last
- [ ] Press the other preset: the page and the card above change at once, and it has the frame and the tick. Press «See all» and choose «Night»: the window closes, and «Night» stands among the two
- [ ] Choose «Light»: the page is light, and the button for light and dark is gone from its menu. Choose «Both» again: the dark colours are back as they were. Do the same with «Dark»
- [ ] With «Both», set «Shown first» to «Dark», publish, and open the site in a private window on a device set to light: the site is dark. Press the button in its menu and load the page again: it is light. Set it back to «Device»: a new private window follows the device
- [ ] Set «Dark colours» to «Follow light» and change the accent: one row of accents stands there, and the dark accent follows. Set it to «Own»: there are two rows, and each sets its own mode
- [ ] Choose each ready accent, and a light yellow with «Custom»: the text on the buttons is easy to read in light and in dark
- [ ] Open «All colours»: five colours under «Light» and five under «Dark», each with its name and code. Change a few: the page and the card follow
- [ ] Choose «Night» and open «All colours»: the light colours stand under «Light», and the dark under «Dark»
- [ ] Undo each of these: one press takes back one choice, and a drag of a slider or in the colour picker is one step
- [ ] Search for «Shown first», «Corners» and «Text on the accent»: each leads to its row, and the last opens «All colours»
- [ ] Open a site built before this: it looks as it did, in light and in dark
- [ ] The same on a phone and on a tablet, where every choice is easy to hit and nothing is cut

### Test batch (0.7.43.2.11): The whole text set at once

In older items, «Font for the whole text» and «Size for the whole text» are now «Font» and «Level and size» under «The whole text».

In the admin, in the Desktop view:

- [ ] Select a heading: the settings say «Heading» and «Changes this heading», and «The whole text» stands first in Design with «Level and size», «Font», «Colour» and «Line height»
- [ ] Choose a colour: every word of the heading has it, also in a preview of the published page
- [ ] Select a text of two paragraphs and make the first a heading with the text tools: «Level and size» says «Mixed», and so does «Line height». Choose «Heading 2»: both lines are headings, and the settings say «Heading». One undo gives the paragraph back
- [ ] Open the list of levels: each name is drawn as the site draws that level
- [ ] Type 34 as the size and press Enter: the text takes it and the number stays. Empty the field: the site's own size is back, in grey
- [ ] Set a font, a line height and, under «4 more», a letter spacing: each row gets a way back. Press «Reset group» at the group's name: all of them go and the level stays. One undo brings them back
- [ ] A text with a list, a quote and a table: choose «Heading 3» for the whole text. The lines, the list and the quote become headings, and the table stays as it was
- [ ] A text with a link and no colour of its own: «Colour» is read as it stands on the page. Choose a colour: the link keeps the site's link colour
- [ ] Fold the settings away and press «The whole text» on the bar: a small window opens with the name once and «Reset group» in its head when something is set
- [ ] With a text selected, open the search in the top bar with nothing typed: «Colour», «Level and size» and «Font» stand there, and each leads to its row
- [ ] The terms of sale: «The whole text» has «Text size» and «Font»

In the Phone view, and on a phone:

- [ ] Change the size of a text without words of its own for phones: both views have it. Give the text words of its own, and change the size from each view: both sets of words take it, in one undo
- [ ] On a phone, press a heading: the bar says «Heading». Press «Design»: «The whole text» stands there and every row is easy to hit

Everywhere:

- [ ] Type a number in any number field, such as «Columns» or a width, and press Enter: the number stays

### Test batch (0.7.43.2.10): A section's space

In the admin, in the Desktop view:

- [ ] Press a section and open «Space» in Design: «Top» and «Bottom» each show a step, or the dots with a number where the space is between two steps
- [ ] Press S, M, L, XL and None at «Top»: the section's blocks move together, the space at the bottom stays, and the line under the rows says the step's px. Do the same at «Bottom»: no block moves
- [ ] While the pointer is on «Top» or «Bottom», that space is hatched on the page; away from them, the hatching goes
- [ ] Point at None, S, M, L and XL in turn without pressing: the hatching takes each step's size, None as a line, and no block moves. At «Bottom» it starts under the lowest block and reaches over the next section where the step is larger
- [ ] Leave the mouse on «Top» and press Tab on to the steps of «Bottom»: the hatching follows the keyboard. Move the mouse again: it follows the mouse
- [ ] Press «Link top and bottom» and then a step: both sides take it. Press «Top and bottom linked»: each is set by itself again
- [ ] Press the dots, type 72 and press Enter: the space is 72 px. Hold the field's arrow: it steps, and one undo takes the whole run back
- [ ] Drag the section's topmost block: the setting follows
- [ ] Undo and redo: each step is named «Space of» the section in the list of changes
- [ ] Set «Minimum height» to 70vh under Placement and press a step at «Top»: the height is still 70vh. Press a step at «Bottom»: it becomes a px height
- [ ] Drag the grip between two sections, by its pill and by each tab: it says «Space», with the step's name where there is one, and the space it changes is hatched
- [ ] Select a section and open the search in the top bar with nothing typed: «Space» stands first
- [ ] Press the «Space» tool on the section's bar: a small window with the same rows opens

In the Phone view, and on a phone and a tablet:

- [ ] «Space» stands in the settings there too, says «On the desktop», and changes nothing on the phone
- [ ] On a phone the steps stand on one line, with nothing cut

### Test batch (0.7.43.4.2): The Theme panel opens on the site's look

- [ ] Open «Design»: first in «Theme» stands a card with the site's two fonts written in themselves, its colours in light and in dark, a filled and an outline button and a card with lines of text in it
- [ ] Press «Headings» on the card: «Fonts» opens with the list of fonts open. Choose another: the card and the page change at once. Do the same with «Body text»
- [ ] Press the colours: «All colours» opens. Change the accent: the card follows
- [ ] Press the two buttons on the card: «Small corners» is marked. Press the card in its lower right corner: «Large corners» is marked. Drag each slider: the corners on the card follow
- [ ] Switch the page between light and dark with the button in its menu: the card follows the page
- [ ] Turn off «Light and dark mode» under «All colours»: one row of colours stands on the card, without «Light» and «Dark»
- [ ] Walk over the card with Tab: the line round each part is easy to see, on a light site and on a dark one
- [ ] The same on a phone and on a tablet, where every part is easy to hit

### Test batch (0.7.43.2.8): An entry in a list takes the column

In the admin, on a page with a timeline, a form, a gallery, a block of links and a calendar:

- [ ] Select the timeline with Content open: one line for each event, with its year and its title. Press one: the column holds its year and title, «The text» and «Remove», and the event is marked on the page
- [ ] Press another event on the page: that one opens. Press «Timeline» at the top: the list is back, with the focus on the line you came from
- [ ] Press and hold an event's line and drag it up: it moves up on the page. Alt and an arrow key move it too, and undo puts it back
- [ ] Press «The text»: the caret stands in the event's text on the page. Empty the text: «The text» stands faintly in its place while the event is open
- [ ] Press «Add event»: the new one opens. Press «Remove»: it is gone, the list is back, and one undo brings it back
- [ ] The form: change a field's kind to a dropdown, and write its options. Turn «Required» on, and the star stands on the page
- [ ] The gallery: a first press on a picture selects the gallery, the next opens that picture in the settings, and the next the image editor. An image without an alt text says so on its line
- [ ] «Replace» on a gallery's image: the new one has the same alt text and link
- [ ] The gallery as a carousel, as slides and as a ribbon: open an image far down the list, and it comes into view on the page
- [ ] The links: give a link an icon, a name and an address. One without an address says «No address» on its line
- [ ] The calendar: the site's calendars stand as switches, and the block's own under them. «Save in the site's calendars» moves one up among the switches
- [ ] Fold the settings and open «Events» from the block's bar: a press on a line brings the settings back with that event open
- [ ] The Footer tab, the menu, the FAQ and the quick links: the button under each list says «Add» and what it adds

In the Phone view and on a phone:

- [ ] Open an event: «Shared with the desktop» stands under its scope line, and the text is a field
- [ ] On a phone, tap another event on the page: it opens in the sheet, and no keyboard comes up

### Test batch (0.7.43.2.9): The text strip as the canvas narrows

Where the batch of 0.7.43.2.7 says that the strip stands in two rows, look for «⋯» near the strip's end.

In the admin, in the Desktop view:

- [ ] Click in a text with the window 1,320 px wide and no panel open: «Line», «Spacing», «Insert» and «Writing mode» stand in words
- [ ] Make the window narrower, or open Pages beside the page: the four turn to marks one at a time, then the level's and the font's names get shorter, and then «⋯» comes, with «Quote» and «Clear formatting» in it. Nothing is cut or lies over anything
- [ ] Mark a few words and press «Strikethrough» in «⋯»: the words are struck out. Open «⋯» again: the row has its tick
- [ ] In «⋯», open «Letter spacing», type 2 and press Enter: the letters stand further apart. Try «Highlight», «Alignment» and «Insert» from «⋯» where they stand there
- [ ] Open «⋯» with the keys and walk it with the arrow keys: the right arrow opens the menu beside a row, and the left arrow or Escape closes that one alone. From the colours of «Highlight» it is Escape that goes back
- [ ] In «⋯», open «Insert» and then «Special characters»: the three stand beside each other, and none covers another where the window has room
- [ ] Open «⋯» and make the window wide: the menu closes, and the text can be written on

On a tablet:

- [ ] Click in a text with the tablet upright and on its side: the strip stands in one row, and every menu in «⋯» opens inside the screen

### Test batch (0.7.43.1.27): «This page only» over the latest changes

- [ ] Open the list beside undo and redo before anything is changed: there is no switch. Make a change: «This page only» stands over the list
- [ ] Move a block on the front page, change a colour in the theme, move a block on another page, and go back to the front page and move one more. Turn on «This page only»: the front page's two changes stand without the page's name, with «2 hidden changes» between them
- [ ] Press the older of the two: the line at the foot says «Undone: 3 changes», and the row says «2 hidden changes, undone». «Redo everything» brings them all back
- [ ] Open the other page with the switch on: the list shows that page's change, and counts the others
- [ ] Make a change on the other page and go back to the front page: «1 hidden change» stands on top, on the fill of what is chosen
- [ ] Keep a point and publish everything: the point and the line «Published» stand in the list with the switch on too
- [ ] In Pages, turn on «Hide from search engines» for a page that is not open: the change is named by that page, and is hidden from the open page's list
- [ ] Change the front page's search title, move a block on another page, go back to the front page and press the search title's row: the front page stays open
- [ ] Reload: the switch stands as it was left
- [ ] On a phone and a tablet, open «More» and «Latest changes»: the switch stands over the list, and a press anywhere on its row turns it

### Test batch (0.7.43.2.7): The text strip

Where an older item here asks for the text bar or the text toolbar over a text, look for the strip over the page. To see the box, choose «Over the text» under «Text tools» in Urd settings.

In the admin, in the Desktop view:

- [ ] Click in a text: the strip stands over the page under the top bar. Click outside the text: it goes
- [ ] Mark a few words and try the level, the font, the size, bold, the colour, the highlight, a link, the alignment, a list and «Clear formatting»: each works, and the words stay marked
- [ ] Open the level menu with the mouse: one row is marked, the level in use, with its tick at the left. Open it with the keys: the focus line shows
- [ ] Give a word a colour and then another letter spacing: the colour stays
- [ ] Scroll to the top of a page that starts with a text and click in its first line: the page slides down until the line stands clear of the strip, and back when you click outside
- [ ] Stand in the middle of a long text and press «Insert», then «Image»: the image lands after the line, and the rest of the text stands under it. Undo once: the text is whole again. Try «Table» and «A block…» the same way
- [ ] «Line» under «Insert» puts a line in the text, and Ctrl+Z takes it away, as «Undo» does. Ctrl+Y puts it back. In a button's words and in an entry's title it is greyed
- [ ] Save two blocks as a template, stand in the middle of a text, and choose it under «My templates» from «Insert» and «A block…»: both land in the text, and nothing lies over anything
- [ ] «Special characters» puts a character where the caret stands
- [ ] «Footnote» and «Writing mode» stand as outlines, and a press on them does nothing
- [ ] Press the arrow at the strip's end: it folds to a small tab under the top bar. Press the tab: the strip is back. Reload while it is folded: it is still folded
- [ ] Make the window narrower: «Line», «Spacing», «Insert» and «Writing mode» turn to marks one at a time, and then the strip stands in two rows, with nothing cut
- [ ] In Urd settings, choose «See-through» under «The text editor»: the page shows through the strip. Choose «Over the text» under «Text tools»: the tools stand in a box of two rows over the text, and «The text editor» is gone
- [ ] Change «Size for the whole text» and undo: the text and the blocks under it stand as before

In the Phone view, and on a phone and a tablet:

- [ ] Click in a text in the Phone view on a computer: the strip stands over the phone. With «Over the text» chosen, the box stands beside the phone where there is room, and else over the text
- [ ] Put an image in the first of three cards on the desktop, and look in the Phone view: it stands in the first card's text, not after the third card
- [ ] On a phone, press in a text: the tools stand in a box by the text, inside the screen
- [ ] On a tablet held sideways, the strip stands in one or two rows with nothing cut, and every menu in it opens inside the screen

### Test batch (0.7.43.2.6): The right-click menu in its chosen rows

Where an older item here asks for the «?» on a block's or a section's bar, or for «To the front» and «To the back», look for «Help» in the menu, and for «Bring to front» and «Send to back» under «Order».

In the admin, in the Desktop view:

- [ ] Right-click a button: the menu has «Settings», then «Cut», «Copy», «Paste» and «Duplicate», then «Style», «Align», «Order» and «On phones», then «Save as template» and «Lock», marked v0.7.47, and «Delete» last on red. Press ⋮ on its bar: the same menu opens
- [ ] Rest the mouse on «Align»: its rows open beside it. Move the mouse to them at a slant: they stay open. Press «Centre»: the block stands at the middle of its section's width. «Middle» puts it at the middle of the section's height. Undo takes back one at a time
- [ ] «To other blocks» stands last under «Align», marked v0.8, and a press on it does nothing
- [ ] Lay three blocks over each other and select the lowest. «Bring forward» under «Order» puts it over one of them, and Ctrl+] over the next. Ctrl+[ takes it one back. On a Norwegian keyboard it is Ctrl with the key right of Å, and Ctrl+Å
- [ ] Copy a block, right-click another and press «Paste»: the copy lands in that section
- [ ] «Only on phones» under «On phones»: the block goes from the Desktop view and stands in the Phone view, where the row says «Show on all screens»
- [ ] Right-click a calendar and press «Help», just above «Delete»: the card opens, and the calendar stays selected. Press in the card: it stays. Press outside it, or Escape: it closes. A line has no «Help»
- [ ] Open the menu with Shift+F10 and walk it with the arrow keys: the right arrow opens the menu beside a row, and the left arrow or Escape closes that one alone
- [ ] Right-click a block near the foot and the right edge of the page: the whole menu, and the one beside it, stand inside the window
- [ ] Narrow the page until a section shows its phone layout, and press ⋮ on that section's bar: «Help» says why it is shown so

In the Phone view, and on a phone and a tablet:

- [ ] Open the menu of a calendar and press «Help»: the card opens, and scrolls
- [ ] «Align» moves a block that is narrower than the phone to the left, the middle and the right of its row, and «Top», «Middle» and «Bottom» are greyed
- [ ] On a phone, press ⋮ on a selected block and then «Order»: its rows open over or under the row, inside the screen

### Test batch (0.7.0.134): the image gallery as a background, hidden pages, the contents of a long text and phone links

In the admin:

- [ ] Give a section the background «Image gallery» with two pictures and the style «Fills the background»: the pictures fill the section and change, on the desktop and on the phone
- [ ] Link the link launcher, a footer column and the announcement to a page, and hide that page: the launcher and the footer leave it out, and the announcement stands without a link
- [ ] Hide the only page with a checkout while the cart's «Checkout page» names it: the field has the yellow mark «No page visitors can see has a checkout block yet», and Publish asks before it goes out

On the page itself:

- [ ] Open a long text with the contents beside it and press its last part, then scroll up into the one before: the mark follows
- [ ] Open a gallery picture with the look «Duotone» large: it has its colours at once
- [ ] On a phone, press a phone number written as «+44 (0)20 7946 0958»: the phone shows +44 20 7946 0958

### Test batch (0.7.43.1.26): Saved points in the list of changes

In the admin, on a computer:

- [ ] Change something, open «Latest changes» and press «Keep in browser cache»: a field holds the day and the time, marked, with «Kept in this browser's cache» under it. Type «Before the new theme» and press Enter: the point stands in the list, over the changes you had made
- [ ] Change the theme and delete a block, and press the point: the site is as it was, and «Went back to Before the new theme» stands at the top of the list. Press «Undo» on the line at the foot of the page: the new theme is back, and the block is gone again
- [ ] Press the point twice: the second time a line says that nothing has changed since
- [ ] Press «Keep in browser cache», type a name and press somewhere else on the page: the point is kept. Do it again and press Escape, and then the cross: no point is kept
- [ ] Type a name and press another row in the list: the point is kept, and the site goes to the row you pressed
- [ ] Type a name another point has: «You have a point with this name» stands under the field, and Enter does nothing
- [ ] The three dots on a point, «Rename»: a press elsewhere keeps the new name. Escape leaves the old one, and the list stays open
- [ ] The three dots, «Delete»: it turns to «Delete point», and the second press deletes the point. The changes stay as they were
- [ ] Keep a point while one page is open, open another page, change it and press the point: both pages are as they were
- [ ] Reload the admin, and open it in another tab: the points are in both
- [ ] Keep ten points: the button waits, and the line under it says to delete one
- [ ] On the published site: keep a point, change a page and publish it, and press the point: the page comes back as a draft, as it was before, and visitors see no change until you publish

On a phone and a tablet, under «More» and «Latest changes»:

- [ ] Keep a point by typing a name and tapping elsewhere in the list. Rename it and delete it
- [ ] Press a point: the site is as it was, and the line at the foot of the page has «Undo»

### Test batch (0.7.43.2.5): A part of a block takes the column

In the admin, on a page with a ribbon and a calendar:

- [ ] Select the ribbon and open Design: «The words' look» is a row that says what the words are set to. Press it: the column holds the words' settings alone, with «Ribbon» over them. Press «Ribbon»: Design stands as you left it, scrolled to the same place
- [ ] Change the words' size: «Reset group» stands at the foot of the column. Press it: the size goes back, and the button is gone. Undo brings the size back
- [ ] Press «Stripes» among the names at the foot of Design: the column opens with the stripes' settings. Press «Remove»: the stripes are gone from the page, and Design is back
- [ ] With Design open, press a stripe on the page: «Stripes» opens. Press the words: «The words' look» opens. Press the words once more: the caret stands in them
- [ ] With Content open, press the ribbon's words: no part opens
- [ ] Select the calendar and open Design: «Texts» has one row for each text, each with what it is set to. Press the title of an event on the page: «Title» opens. Change its size, and the titles follow
- [ ] Choose a calendar design without large numerals, such as a table: «Large numerals» is not among the texts
- [ ] Search for «text size» in the ribbon's settings: the words' settings show without leaving the search. Empty the search, and Design stands as before
- [ ] Press «The words' look» on the ribbon's bar: the same view opens, also when the settings are folded away

On a phone:

- [ ] Select the ribbon and open its settings: a part opens in the sheet, and the way back stands at the top of it
- [ ] Press a calendar's text with Design open: that text's settings open in the sheet, and the page keeps its place

### Test batch (0.7.0.133): content that could not be read, redirects, CSV and the menu

In the admin, with the browser's developer tools open on «Network»:

- [ ] Open a page while the network is off: the page you were on stays in the canvas, and a line says that the other could not be read. Turn the network on and press «Try again»: it opens with its content
- [ ] Block the file of one page in `/content/pages/` and load the admin with that page in the address: another page opens, and the line with «Try again» stands. Unblock the file and press it: the page opens
- [ ] Slow the network down, load the admin, and press Publish before the collections are in: no collection is gone afterwards
- [ ] With the network slow, open another page: the page you were on stands until it is covered, and the other one comes in its place. Change a block there, go back to the first page and undo: the changed page opens, with the block as it was
- [ ] Block `/plugins/plugins.json` and load the admin again: «Plugins» says that the list could not be read, and nothing waits to be published
- [ ] Block the file of one collection in `/content/samlinger/` and load the admin again: «Collections» says that they could not be read, and nothing waits to be published

In the admin, with the network as usual:

- [ ] Turn and flip a picture on a story and give it a look, export the collection as CSV and import the same file: nothing has changed
- [ ] In Redirects, send `/old/bestå` to the front page: it is taken, and shown with its å. Publish, and the old address leads to the front page
- [ ] Send a folder with a * to another address, where a page stands at the folder's own address: the redirect is marked, and says which page it hides
- [ ] Put a page in a submenu of a submenu and delete the page: the item is gone, and the menu's other items stand as they were. Undo brings it back
- [ ] Delete a published page and send its visitors to the front page, then make a page with the same name and publish: the new page opens at its address
- [ ] Give a video block a YouTube link with `t=90`: the film starts a minute and a half in

On the page itself:

- [ ] A collection as cards on a site in English has its dates as «19 Jul 2026», and on a site in Norwegian as «19. jul 2026»

### Test batch (0.7.0.132): the canvas's drags and keys, a phone design of its own, and the device's theme

In the admin, on a page with several blocks:

- [ ] Drag a block, and a set of two, and press Escape before you let go: they stand where they stood. The same when you turn a block, and when you drag one docked to the window
- [ ] Scroll until a block that pins while scrolling is pinned, drag it and press Escape: it stands pinned where it was, also when you scroll on
- [ ] In the phone view, drag a block pinned there and press Escape: it goes back
- [ ] Press the right mouse button on a block and move the mouse: the block stays, and its menu opens
- [ ] Select a block, press «Preview» and then Delete: the block is still there when you come back
- [ ] Select two blocks, press a button in a panel, then Ctrl+D: both are copied
- [ ] Move a block ten steps with the right arrow and ten with the left: it stands where it stood
- [ ] Write `#f00` as a colour's code: the colour turns red

On the page itself:

- [ ] On a phone, a gallery with another design on the phone than on the desktop: every picture shows, and what stands under it is not covered
- [ ] With a page open that you have chosen no theme on, change the device between light and dark: the page follows, and one press on the theme button changes it

### Test batch (0.7.0.129): a Google script gets what a form sends

On a published site, with a Google Apps Script in a Google sheet that adds a row for each message, and `script.google.com` and `script.googleusercontent.com` in connect-src in `_headers`:

- [ ] Give a form the script's address as «Endpoint URL», publish, and send the form: the message stands as a row in the sheet, and the page thanks you
- [ ] The same with the checkout: the order stands in the sheet, the basket is emptied, and the confirmation is shown
- [ ] The same with the footer's newsletter: the email address stands in the sheet
- [ ] A form sent to another service, such as Formspree, arrives as before
- [ ] The privacy page names both of Google's hosts where it says what the form and the order send

In the admin:

- [ ] Choose «External endpoint» in a form's settings and hold the pointer over «Endpoint URL»: the tip names both of Google's hosts. So do the tips of the checkout's and the newsletter's address, and the help card on the form

### Test batch (0.7.0.128): two tabs, undo after a publish, the feed and the basket

On a published site, in any window:

- [ ] Open the same page in two tabs of the admin and write a word in one: it stands in the other when you look there, and its list of changes says «Changed in another tab». Publish from either tab: the word goes out, nothing waits in either, and nothing is asked
- [ ] The same with a change in the site's settings and a story in a collection
- [ ] Write a word in the one tab, and press «Undo» in the other: the word is gone from both, and «Redo» brings it back
- [ ] Put a new icon on the site and a new picture on a page, publish, and write a word on another page. Undo the word: only what you changed since waits, and «Site settings» does not
- [ ] Publish a news collection, and open its feed (`/content/samlinger/<id>.xml`): the feed and each story without a link lead to the page that shows the collection

In the admin:

- [ ] In «Colour theme», choose each theme, in Norwegian, English and Turkish, on a computer and on a phone: no name has its last letter on a line of its own
- [ ] Turn on «More contrast» and open the block menu, the section presets and a text's colour picker on the page: each field has a clear edge. Turned off, they look as before

On a published site with a shop:

- [ ] Block what the site may keep in the browser's settings and put two products in the basket: the first says under its button why the basket is gone on the next page, and how to order. So do the basket and the checkout. Allow it again, and nothing is said
- [ ] Press a product's title: it opens in the middle of the window

### Test batch (0.7.0.127): «Custom» tells what is hard to see

These take the place of what the batches 0.7.43.5.4 and 0.7.43.5.11 say of «Passes», «Fails» and «All pass».

- [ ] In «Urd settings», choose «Custom» in «Colour theme» and give it colours that go together: the row «Contrast» says «All easy to see», and opened it lists seven parts under «Easy to see», each with a sample and a figure
- [ ] Set Background to #f0f0f0, Panels to #1a1a1a, Text to #eeeeee, Accent to #16b89a and Text on accent to #04211b: the row says how many are hard to see, and under «Hard to see» stand «Text on background», «Quiet text on background» and «Focus line on background», their samples as hard to read as they are in the admin
- [ ] Press «Adjust background»: the Background takes the colour shown on the button, the row says «All easy to see», and a message says «Background adjusted». «Undo» in it brings your colour back. Press the button again and change a colour yourself, or choose another theme: the message leaves, and your choice stands. On a phone the message shows once Settings is closed
- [ ] Give the accent and its text two colours close to each other: the button is named after the one colour it changes
- [ ] Turn on «More contrast»: the list follows, and the button still makes everything easy to see
- [ ] With the admin in Norwegian and in Turkish: no word in the list is cut

### Test batch (0.7.0.126): the calendar, the basket, the checkout and shared photos

On a published site with a calendar block fed by a real calendar:

- [ ] Give an event in the calendar a reminder by email: the page shows the event's own title, text and times
- [ ] Move one date of a weekly event to another week: it stands on the new day alone. Delete one date: it is gone. Take the place away from one date: that date has none, and the others keep theirs
- [ ] Give a weekly event an end date: its last day is shown

On a published site with a shop:

- [ ] Put a product in the basket, change its price in the admin and publish, and put the same product in again: the whole line has the new price
- [ ] Open the basket and use the keyboard alone: plus, minus and remove each leave the focus on the line, or on the close button when the last line is gone
- [ ] Open a product's quick view and reach the small pictures with Tab: Enter shows the picked one
- [ ] With a payment provider on, the checkout has no comment field. With none, it has one, and the comment stands in the order that is sent
- [ ] With a test payment, press a pay button and then «Back» in the browser: the button can be pressed again
- [ ] Place a test order with four or more products: the payment's text in the provider's portal begins with the name and a way to reach the buyer, at Vipps the phone number alone where the order is long, and ends in «…» where the products did not all fit
- [ ] With a payment provider on, the privacy page names no comment among what an order sends. With none, it does

On a published site with a shared photo folder:

- [ ] Put a picture with «#» in its name in a Nextcloud folder: it is shown

### Test batch (0.7.0.125): two tabs, and cards on a light colour

On a published site, where someone else can publish too, or you from another browser:

- [ ] Open a page in the admin. Let the other publish a change to it, and open the admin in a second tab. Change a word on the page in the first tab, reload it and press «Publish now»: it says «Someone else has published» and names the page
- [ ] Let the other publish a page, open the admin anew and change that page, and publish from a tab that was open before: nothing is asked, and both changes are live
- [ ] Publish from one tab while a page with changes waits in another: the page still waits, and goes out from there

On any site, in the light and the dark look:

- [ ] Give a section the theme «Inverse» and a light colour as its background, and put in product cards, a contact card, a form, a statistic in a card, a quote and a calendar: every word can be read, and the cards are a lighter shade of the colour. The same with «Deep» and «Accent», and with a dark colour, where the cards are darker
- [ ] In such a section, give a shape, a button and a word in a text the theme colours «Text» and «Background», and lay the theme colour «Text» over the section: each picked colour stays as it is without a colour over the section
- [ ] In such a section, give a button a fill of its own, colour a word in a product card, and give a calendar a surface of its own: the button and the card look as they do without a colour over the section, and the calendar's words can be read both in its boxes and outside them
- [ ] A text box and a question in such a section, with no colour of their own, are as dark as the theme has them, with light words and links that can be read. With «Glass effect (frosted)» on, they follow the section's colour instead
- [ ] Take the colour away again: the section looks as «Inverse» did before
- [ ] Look at sections with a theme and no colour over it, and with a picture over it: they look as before

### Test batch (0.7.0.124): a change made during a publish

On a published site, in any window:

- [ ] Press «Publish now» and change a word on the page before the publish has gone through: «Publish» still shows one change waiting, and the word goes out with the next publish
- [ ] The same, and open another page before the publish has gone through, then go back: the word stands there, and it waits to go out
- [ ] Press «Publish now» and change a colour in the theme, an entry in a collection and a redirect before it has gone through: all three wait for the next publish
- [ ] Press «Publish now» and undo the last change before the publish has gone through: what was sent is live, and the undo waits to go out
- [ ] Delete a page, press «Publish now» and undo the deletion before the publish has gone through: the page and «Site settings» wait, and the next publish puts the page back with everything on it. The same with the undo after the publish has gone through, and with a collection
- [ ] Publish without changing anything meanwhile: nothing waits, and «Published» stands over the newest change in «Latest changes»

### Test batch (0.7.0.123): nine bug fixes

On a computer:

- [ ] Scroll far down a long page, change something and press Ctrl+Z and Ctrl+Shift+Z: the page does not flicker to its top
- [ ] Undo three changes, and press an earlier row in «Latest changes»: the undone ones still stand in the list, and «Redo everything» brings them back
- [ ] Open a block's settings in the card beside it, press in the search and press Escape: the card closes, and an arrow key moves the block
- [ ] Open a setting from the top bar's search and press Escape: Urd settings closes, and the focus line stands on «Settings» in the rail
- [ ] Open each panel in the rail, pinned and not, and press Escape with the focus in it: it closes, and the focus is on the rail
- [ ] Type in a panel's search and press Escape twice: the words go first, then the panel
- [ ] Open a list or a colour picker in a panel and press Escape: only the list closes
- [ ] Press in the selection's settings at the window's right and press Escape: they fold
- [ ] Pin the Drafts window and press Escape: it closes
- [ ] Press Escape with the focus on the page while a panel is pinned: the block is let go and the panel stands
- [ ] Give a section the theme «Inverse», then «Deep» and «Accent», with a heading, a text, a form and a FAQ in it: all can be read on the light and the dark look, in the editor and on the published page
- [ ] In such a section, give a text box a white colour of its own, and then a black one: its words can be read on both
- [ ] Remove a rule in «Redirects» opened from a pinned panel, and press Escape: the dialog closes and the panel stands
- [ ] Hold Ctrl+Z down over many changes: no empty stretch stands under the page afterwards
- [ ] Mark a text with a size of its own, empty the size in the text toolbar and press Enter: it takes the paragraph's size, and one undo brings its own back. The same with a font and a letter spacing
- [ ] Open «+ New section» and the canvas's colour picker in English and Norwegian: every name, code and number is read whole
- [ ] Drag a colour along a gradient's bar: one undo takes the whole drag back

With two people, or two browsers:

- [ ] Both open the admin. The first publishes «Om oss»; the second, who has changed «Om oss», publishes the front page alone and then «Om oss»: «Before you publish» says that someone else has published changes to it
- [ ] The same with the second's admin reloaded in between
- [ ] The second has not changed «Om oss» before the first publishes it: nothing is asked when the front page is published
- [ ] One person alone: publish «Om oss», then delete it and publish: nothing is asked about others
- [ ] The second discards the older draft of «Om oss», changes the page again and publishes: nothing is asked
- [ ] The second undoes «Discard drafts» after the first has published «Om oss», and publishes: the question comes

On a phone and a tablet:

- [ ] The link editor on a phone: «Open link in new tab» stands on one line with its switch, and the addresses do not cover the pages' names
- [ ] Drag a block's rotation, the crop in the image editor and a colour on a tablet, and let a call or a system gesture break it off: the drag ends

### Test batch (0.7.43.1.25): The last publish stands as a line in the list, and a clearer template README

On the published site, on a computer:

- [ ] Change two blocks, publish everything and open «Latest changes»: «Published» with the time stands as a line over the two changes
- [ ] Change two more blocks: they stand over the line, and the two that are live under it
- [ ] Reload the admin: the line is where it was
- [ ] Publish everything again: the line has moved to the top, with the new time, and there is only one
- [ ] Change two pages, untick one of them and publish: the line does not move
- [ ] Write in a text, publish, and write on in the same text: the new words are a change of their own over the line
- [ ] Undo back past the line and redo again: the line stands between the same changes all the time
- [ ] Undo everything, publish, and open the list: the line stands right over «Before these changes»
- [ ] Move a block into another order on the computer without looking at it in the phone view, so that «Before you publish» comes up. Then write in a text, press «Publish now» and «Cancel», and write on in the text: it is still one change, and there is no new line
- [ ] Undo the last publish in History: when the admin has reloaded, no «Published» line stands in the list
- [ ] Publish with more than eleven changes in the list: the line scrolls with the rows and can be read in a light and a dark colour theme

On a phone and a tablet:

- [ ] «More», «Latest changes» after a publish: the line stands between the rows, with its time

The template's README, in `urd-template` on GitHub after the next release:

- [ ] Read it in English, bokmål and Turkish: the notice that Urd is under development stands at the top, the links between the languages work, and each link leads to a page in the same language, or says that it is in English
- [ ] Follow «Try it on your own computer»: the site and the editor open at the two addresses

### Test batch (0.7.43.1.24): Undo and redo say what they did, and show it

On a computer:

- [ ] Move a block, scroll far down the page and press Ctrl+Z: the page scrolls back to the block, which has a blue outline for about a second and a half, and the line at the foot says «Undone: Moved …» with «Redo» on it
- [ ] Press «Redo» on the line: the block moves again, the page shows it, and the line says «Redone: Moved …» with «Undo»
- [ ] Undo a change to a block that is in sight: the page stands still, and the block is outlined
- [ ] Make five changes, open «Latest changes» and press the fifth from the top: the line says «Undone: 4 changes». «Redo» on it brings back all four, and the outline goes by itself
- [ ] Undo a change, and then change something else: the line goes away at once
- [ ] Delete a block and press Ctrl+Z: the block is back, outlined
- [ ] Change a colour in the theme and press Ctrl+Z: the line names the colour, and nothing on the page is outlined
- [ ] Change a block on Hjem, open Kaker and press Ctrl+Z: Hjem opens with the block outlined. Open Kaker again and press Ctrl+Shift+Z: Hjem opens again, with the change back
- [ ] With less motion chosen on the computer, undo a change far up the page: the page is at the block at once
- [ ] Double-click «Redo» on the line: the change comes back once, and the line says «Redone» with «Undo»
- [ ] Undo a change, and then open a saved draft from «Drafts» to look at it: the line goes away
- [ ] Open the Phone panel, undo a change and rest the mouse on a row in its list at once: the row's block stays outlined while the mouse is there

On a phone and a tablet:

- [ ] Undo with the button in the top bar while the changed block stands at the foot of the screen: the page moves so the line does not cover the block

In the languages:

- [ ] The line in bokmål («Angret: …» with «Gjør om», «Gjentatt: …» with «Angre»), Turkish and Swedish

### Test batch (0.7.43.1.23): A change in the list shows where it is on the page

On a computer:

- [ ] Change a few blocks on Hjem and one on Kaker, and open «Latest changes» with Hjem open. Rest the mouse on a change made on Hjem: its block gets a blue outline, and the page stands still. The outline goes when the mouse leaves the row
- [ ] Rest the mouse on the change made on Kaker: nothing on the page is outlined
- [ ] Press the change made on Kaker: Kaker opens with the block selected and in sight, and the list is still open
- [ ] Press a change further down in the list, far down the page: the page scrolls to the block
- [ ] Press the change the site already stands on, the bold one: nothing is undone, and the page shows its block
- [ ] Move a section, and move several blocks together: the mouse on each change outlines the section, or all the blocks
- [ ] Press a change of the theme: the site goes back to it, and nothing is outlined
- [ ] Press a change, and scroll the page yourself while it moves: the page stays where you scroll it
- [ ] Press several changes on Hjem and Kaker quickly after each other, before the pages have opened, and then «Redo everything»: both pages have their own content, with every change back. The same with Ctrl+Z and Ctrl+Y held or pressed quickly
- [ ] With an outlined block on the page, press «Redo everything»: the block of the last change is selected, and no outline is left on another

On a phone and a tablet:

- [ ] On a phone: pull the list in «More» up to its full height and press a change. The list drops to half height, and the block stands over it, selected
- [ ] On a tablet: select a block so its settings are open, open the list in «More» and press several changes: the list stays open each time, and the block is in sight

In the phone's order (the «Phone» panel):

- [ ] The mouse on a row outlines its block with the same solid blue line, and a press selects it and scrolls to it

### Test batch (0.7.43.1.22): The latest changes and their button

On a computer:

- [ ] Undo, redo and the arrow beside them stand in one raised button, as high as «Preview». Each part lights up by itself under the mouse, and the arrow has no tooltip
- [ ] Open a site with nothing changed: undo and redo are grey. Rest the mouse on the arrow: the list «Latest changes» opens and says «No changes yet»
- [ ] Change a few things and open the list: the change the site stands on is bold on a fill, and the last row is «Before these changes»
- [ ] Press «Before these changes»: the site is as it was before the first change in the list, and that row is the one on the fill. «Redo everything» brings every change back
- [ ] A change made just now says «just now», an older one from today its time, and one from yesterday «yesterday» and the time
- [ ] Make more than eleven changes: the rows scroll, and «Latest changes» and the buttons under the rows stand still. In a low window the list takes 60 % of its height
- [ ] Undo with Ctrl+Z while the list is open: the fill moves down a row, and the row is kept in sight
- [ ] The same in a light theme, and with a larger «Text size» in Urd settings

On a phone and a tablet:

- [ ] «More», «Latest changes» (it was «Steps», in the older batches too): the same list, each row easy to hit. With many changes only the rows scroll, and «Discard drafts» stays in sight

### Test batch (0.7.43.1.21): Undo and redo tell you what was changed

On a computer:

- [ ] Move a button, make another wider and delete a third, and rest the pointer on the arrow beside undo and redo: the list says «Moved …», «Size of …» and «Deleted …», each with the button's words, and the page after it. The tooltips of undo and redo say the same
- [ ] Change a button's colour in its settings: the step is «Text colour of …», or the name its row has
- [ ] Write in a text: the step is «Typed in …» with the text's first words. A long text has six words and three dots, over two lines in the list
- [ ] Select several blocks and move them together: the step says how many
- [ ] Press a block, open «Phone» and change «Width on phones»: the step is «…: width on phones»
- [ ] Change the corners in Design: «Theme: …». Change a section's background: the section's name or first words stand in the step
- [ ] Change a product's price in Content: «Price of …». Add, delete and move an entry, and rename a page: each is named
- [ ] Reload the page: the names are still there. A step made before this version has its old words, until it is the newest one and something more is done
- [ ] Change something on Hjem, open Kaker and change something there. Undo both, and redo both: both changes are back. Press the lowest and the topmost row in the list: the same
- [ ] Save a template and add a redirect: each step has the name of it

In Norwegian:

- [ ] In Content, the undo list and the guides an entry is «innlegg» everywhere; «innslag» and «oppføring» in the older batches are the same thing

In Turkish:

- [ ] The names in the undo list read well to someone who speaks Turkish

On a phone and a tablet:

- [ ] «More», «Steps»: the same names, and a long one takes a second line

### Test batch (0.7.43.2.4): The settings every block shares

On every device:

- [ ] Press a quote and open Placement: the frame's numbers stand first, then «Size», «Height» and «On narrower screens». A text and a gallery have those of them they can have in the same order
- [ ] Set «Size» to 130 %: «+ 2 more» comes under it, and a press brings «Smallest text» and «Largest text». At 100 % it is gone
- [ ] Choose «Own height»: «Content in the box» comes under it, and H can be typed. With «Follows the content» H is grey
- [ ] An image, a video, a shape and an icon have neither «Size» nor «Height»
- [ ] «Lock» and «Align and match to other blocks» in Placement, and «Opacity» over «Motion» in Design, are outlines with a version, and a press does nothing. A shape has no such outline for «Opacity»
- [ ] Give a section a motion where the blocks come in one after another: its blocks have «Shows at once» in Placement. Other blocks have it only while it is set on them
- [ ] Press «Hide on phones» at Placement's foot: it is a switch there, it is on in «Phone» too, and the «Phone» row says «Hidden on phones»
- [ ] Press «Pin while scrolling» at Placement's foot: its group comes, and the bin in its head takes it away
- [ ] Open «Phone» and press «Width on phones»: the choices stand where the row stood. Choose ½ and go back: the row says «Its own width». Give the block a size of its own there too: it says «2 of its own»
- [ ] Drag a block to a row of its own in the Phone view: «Phone» says «Its own position», and the block has no width, height or order there. The arrow beside «Position on phones» lets it go. «Place on the phone» in the older batches is «Position on phones», and the other names end in «on phones»
- [ ] Give a gallery the phone design «Ribbon»: the «Phone» row says «Ribbon»
- [ ] With «Phone» open and the width ½, write «alignment» in the search: it is found
- [ ] In a contact block, press «Contact details · Site › Legal»: Legal opens at the address, the phone and the email. The calendar, the share links, the products and the checkout have such rows too

On a phone:

- [ ] The group with a button's words says «Shared with the desktop»; on a computer it does not
- [ ] The choice bars are as high as the fields, and each choice is easy to hit

### Test batch (0.7.43.2.3): The settings from top to foot

On every device:

- [ ] Press a button: its settings have, from the top, «Button» with «Changes this button» under it, the tabs Content, Design and Placement, the search, the groups, and «Phone» at the foot. Only the groups scroll. The tab «Style» is now «Design», in the older batches too
- [ ] Press a text: it has no tab Content. Press a button with Placement open, and then another block: Placement is still the open tab
- [ ] Scroll far down in Placement, open Design and go back: Placement stands where you left it
- [ ] Press «Phone» at the foot: «Phone: changes here are for phones only» stands over the page, and the settings have everything the block has for phones. The block's name at the top takes you back, and the line goes, in the Phone view too
- [ ] With «Phone» open, press another block: its own tabs are shown, and the line is gone
- [ ] Set «Size on the phone» to «Its own» and go back: the row says «Its own». Press ↶ beside it in «Phone»: the row says «Same»
- [ ] Turn on «Hide on phones» on a text: only that switch and «Only on phones» are left in «Phone». On a gallery «Phone design» stands there too, since a narrow gallery draws it on a computer as well
- [ ] Write «size» in the search: it finds the size in Placement and the phone's own under «Phone». What it finds is shown from the top, also where the settings were scrolled far down. A press on a tab empties the search and opens that tab
- [ ] At the foot of Design and Placement the names of what can be added stand as quiet words with a plus, one on each line

On a computer:

- [ ] Open «Phone» in the card and drag the window wider than 1440 px: «Phone» is still open, in the column
- [ ] Press a section and then its gear: the head says «Section» and «Changes this section», with the tabs Design and Placement over the search, and no «Phone» row

On a tablet:

- [ ] With the page in the Desktop view, open «Phone» in a text's settings: the page still looks as on a computer

### Test batch (0.7.43.2.2): Where the settings stand

On a computer, in a window at least 1440 px wide:

- [ ] Press a block: its settings stand in a column at the right, under its name, with the search and the tabs Content, Style and Placement. Press another block: the same tab stays open. With nothing selected the column has a short hint. This replaces the menu in two columns and «Top of the menu» in the older batches
- [ ] «Fold» takes the column to a slim tab at the window's edge, and it is still folded after a reload. The tab brings it back, and so does the gear on a block
- [ ] Press another tool on a block's bar, such as Motion: its group opens in the column. Fold the column and press it again: the group opens alone in a small window beside the block
- [ ] Write a word in the settings' search and press Motion on the bar: the search is emptied and the group opens
- [ ] Write a word in the settings' search with Content open, and drag the window narrower than 1440 px: the card opens beside the block with the word and the caret still in the search
- [ ] The head has the name and «Fold» alone; copy, «To the front», «To the back» and delete are in the block's right-click menu
- [ ] Press «Preview»: the column is gone with the rest of the tools, and «Back to editing» brings it back
- [ ] Choose «Phone»: «Blocks in their order» stands beside the column, and both fold

In a narrower window, 1280 to 1439 px:

- [ ] The gear opens the settings in a card beside the block, never over it, on the page and in the Phone view. «Close», Esc and a press on the page close it
- [ ] Drag the card by its head and open another block's settings: the card stands where you left it, and the link button in its head puts it beside the block again
- [ ] The gear on a section's bar opens the section's settings in a card under the bar
- [ ] «Settings», «Panels», «The selection's settings»: «Always docked» gives the column here too

In a window under 1280 px:

- [ ] Open «Content» and press a block: its settings take the panel's place. Press Esc: Content is back. Press the block again and then «Content» in the rail: Content comes at once, and the next block's settings take its place again
- [ ] «Fold» on the settings there closes them and Content, and the page has the room

On a phone and a tablet:

- [ ] A block's settings open in a sheet over the lower half, with the block's name and the button that opens all groups in the head. On a phone, pulled up by its handle, it stops just under the top bar

On every device:

- [ ] Type half a word in «Search settings …» and change the window's width: the settings take their new place with the word and the cursor kept
- [ ] The keys 1, 2 and 3 choose the tabs, and / goes to the search

### Test batch (0.7.43.1.20): Publishing while GitHub is down

On the deployed site. GitHub's outages cannot be called up, so the first item waits for one (githubstatus.com tells):

- [ ] With the admin open and signed in, publish while GitHub is down: the line at the foot of the page says «Publishing failed: GitHub is not answering right now», with «Try again» and no raw error text, and stays until you close it. The changes still wait under «Publish». Once GitHub is back, «Try again» publishes them
- [ ] Block the address `/api/github/latest` in the browser's developer tools (Network, «Block request URL»), change something and publish: it goes through
- [ ] Open the admin in two browsers and block the address in the first. Publish from the second, then from the first: the line says «Someone published just now - try publishing again», and the change stays a draft. With the address let through again, the publish goes out, after a question where both changed the same part
- [ ] Block the address before the admin opens, then publish: «Before you publish» says that others' changes cannot be checked. Cancel, and press «Publish now» again: the same question comes

### Test batch (0.7.43.1.19): The sign-in window

On the deployed site, on a computer and on a phone:

- [ ] Open `/admin/` signed out: a window with the rune circle, «Log in to edit», «Log in with GitHub» and «View published site» stands alone, and nothing else of the admin is seen. «View published site» opens the site. This replaces the «Log in» in the top bar and under «More» in the older batches
- [ ] «Log in with GitHub» leads to GitHub and back to the admin
- [ ] Log in with an account that is not in `ALLOWED_LOGINS`: the window comes back and says that the account has no access
- [ ] Change something, and press «Log out»: the window comes. Log in again: the change is still there as a draft
- [ ] With the admin open in two tabs, log out in one: the other soon says at the foot of the page that the sign-in has run out, with «Log in». Close that line and open the Publish menu: the line comes again, and «Publish now» is greyed
- [ ] Empty `ALLOWED_LOGINS` at Cloudflare and deploy again: the window says that no one can publish yet, with «Open Cloudflare» as its one button. Put the list back afterwards

On the local server:

- [ ] The admin opens straight away, with no window and no line on a sign-in

### Test batch (0.7.43.1.18): What is current, on a fill and in bold

- [ ] Open «Pages»: the page you edit has its whole row on a lighter fill (darker in a light theme) with bold words. Open another page: the mark follows. Look at it on a phone too
- [ ] On a computer, press the gear on a page in «Pages»: in the list at the left the open page is bold on a fill, and the mark follows as you press another
- [ ] Change something twice and open the list of steps beside undo: the step you stand on is bold on a fill, and the mark follows as you press an earlier step
- [ ] Choose «Phone» and press a block on the page: its row in «Blocks in their order» is bold on a fill
- [ ] Change a setting in «Settings»: «Restore defaults» stands on the red without a bin, and «Reset group» does not stand on the red until it is pressed once

### Test batch (0.7.43.1.17): The layout button and «Layout»

On a computer, and in a tablet's window:

- [ ] Open the admin: a round button stands at the lower left of the page, and is gone after about six seconds. It comes up again when the window's size changes
- [ ] Press it: «Phone layout», «Tablet layout» and «Computer layout» are listed, the one in use ticked, and the button stays while the menu is open. In a window narrower than 1024 px «Computer layout» is not listed, and in a phone's window the button never comes up
- [ ] Choose «Tablet layout» and reload: the tablet layout stands. In another browser the admin still takes its layout from the window
- [ ] «Settings» › Panels: «Layout» shows the same choice, with «This browser» after its name. Choosing there changes the layout, and the settings stay at Panels. «By the window» goes back to the window's own. «Layout» is no longer among the outlines named in the batch 0.7.43.1.12
- [ ] Choose a layout, then «Reset group» in Panels: the layout goes back to the window's, and «Undo» is still there and brings the choice back
- [ ] With a panel open over the page in the tablet layout, the button stands right of the panel; a line at the foot of the page stands clear of it

On a laptop with a touchscreen:

- [ ] Use the mouse, wait until the button is gone, and press the page or a panel with a finger: the button comes up and the layout stays. It comes up again at the next press with the mouse

On a tablet wider than 1024 px:

- [ ] Choose «Computer layout»: the computer's bar stands whole, with the search in the middle

### Test batch (0.7.43.1.16): The person's menu

Signed in on the deployed site, on a computer:

- [ ] Press the round mark with your first letter: the menu shows your name with «Signed in with GitHub», «Also here now» as an outline, «GitHub profile», «Who can publish» with «Site › Access» at its right, and «Settings». «Log out» stands last, in the middle, and is not red. This replaces the menu in the older batches, where «Log out» is on the red
- [ ] «GitHub profile» opens your profile on GitHub in a new tab, «Who can publish» opens Access in Site, and «Settings» opens the settings
- [ ] Open the menu with the keyboard: the arrow keys move through the rows, and Escape closes it with the focus back on the round mark
- [ ] «Log out» logs you out
- [ ] In Norwegian (bokmål), «Hvem kan publisere» and «Nettsted › Tilgang» stand beside each other on one line

Signed in on a phone and on a tablet:

- [ ] «More», your name: «Who can publish» is a row with «Site › Access» at its right, and opens Access. The older batch on «More» still calls it an outline

On the local server:

- [ ] The round mark has a person in place of a letter, and its menu says «Local server» and «Not signed in». «GitHub profile» and «Log out» are greyed, and the pointer resting on «Log out» shows why
- [ ] In a phone's and a tablet's window, «More» begins with «Local server», and the reason stands under the greyed «Log out»

### Test batch (0.7.43.1.15): Urd settings on a tablet, and their name

On every device:

- [ ] «Urd settings» is named «Settings» in the rail, under «More» on a phone, at the top of the settings and in the search, and in the rail in Norwegian «Innstillinger» stands whole or breaks as «Innstil-linger». The batches under this one still say «Urd settings»

On a tablet, or in a window with the tablet layout:

- [ ] Press «Settings» at the foot of the rail: the list of groups stands beside the rail, with «Find a setting» and «Close» at its top, and Look's page beside it. Press another group: only the page changes, and the group in the list is marked. This replaces the window in the batch 0.7.43.1.12
- [ ] Press «Updates» at the list's foot: it opens beside the list
- [ ] Change «Moving rows» in «Editing»: «Reset group» stands at the page's foot, sets the group back at the second press, and leaves «Undo»
- [ ] Type «text» in «Find a setting» and press «Text size»: «Size» opens with the setting in view and marked, and the search is empty
- [ ] Turn the tablet on its side and back: the same page stands open
- [ ] «Close», Escape on a keyboard and the tablet's back all land on the page you edit. A press on «Pages» or another place in the rail closes the settings and opens that place
- [ ] With the settings open, press «More», «Preview»: the page can be scrolled and pressed, and «Back to editing» brings the settings back
- [ ] With the settings open, choose «Phone» in the button for the views: the settings close and the page stands in the phone view
- [ ] Drag «Text size» up until the list and the page no longer have room beside each other: the page «Size» stays, and the slider can be dragged on

In a narrow tablet window, such as 600 × 500 px:

- [ ] «Settings» opens on the list alone. A group opens in the list's place, and «‹ Settings» goes back to it. The tablet's back does the same, and from the list it closes the settings

### Test batch (0.7.43.1.14): the Access tab in Site

On a published site, signed in as someone who can publish:

- [ ] Open «Site» and press «Access», the last tab: every login in `ALLOWED_LOGINS` stands there, spelled as in the list, each with when it last published, as «Last published 2 days ago» or with a date
- [ ] «How to change who can publish» shows three steps. «Open Cloudflare» lands at Workers & Pages in your account, and «Open GitHub» on the repository's page of who has access
- [ ] «Owns the repository» names the owner. An organisation has no mark; a person has a yellow edge and a line on what happens if they leave. «Open on GitHub» opens the repository
- [ ] «Access log» opens the organisation's audit log (an owner of the organisation sees it), or your own security log when a person owns the repository
- [ ] «How to hand over the site» opens the setup guide. Before the next release it opens at the guide's top, and after it at «Handing over the site»
- [ ] Add a misspelled login to `ALLOWED_LOGINS` and one that GitHub knows but that has no write access to the repository, and deploy again: the first card has a red line on the spelling, the second a yellow one on write access. Take both out again
- [ ] With your login alone on the list: «Only you can publish» comes at the foot of the page as the admin loads, «Show» opens Access with the warning at its top, and the line does not come at the next load in the same browser
- [ ] Log out and open Access: «Log in to see who can publish.»

On the local server:

- [ ] Access says «Who can publish is read from the published site.»

On a phone:

- [ ] «Site», «Access»: «Open on GitHub» stands beside the owner's name, and everything is reached by scrolling the sheet

In Norwegian (bokmål):

- [ ] The four tabs of «Nettsted» stand inside the panel, which does not slide sideways, also at «Text size» 150 %

### Test batch (0.7.43.1.13): Urd settings on a phone, and where a setting acts

On a phone:

- [ ] «More», «Urd settings»: the settings fill the screen, with «Find a setting» at the top, «Close» in the head and «Look» open. A closed group says its values on a line under its name. «Close» lands on the page, and so does the phone's back
- [ ] Every setting the computer shows is there, and some say where they act after their name: «Panels open on hover · with a mouse», «Search in the bar · on a computer», «The phone view · on a tablet or a computer»
- [ ] Change «Moving rows» in «Editing»: «Reset group» stands in the group's head, turns red as «Press again to reset» on the same line, and leaves «Undo» after the second press
- [ ] «Text size» in «Size»: the slider stops where the window has no room for more, at 120 % on a phone 390 px wide, and the track after it is hatched
- [ ] Turn the phone on its side: the head, the search and the settings are all within reach

On a phone and on a computer:

- [ ] Type «text» in «Find a setting»: a line says how many it found, and under it stand the settings, each with what it does and its place, as «You › Size». Press «Text size»: its group opens with the setting in view and marked, and the search is empty. This replaces the heading over «Corners» in the batch under
- [ ] Scroll far down among the groups and type in «Find a setting»: the first of what it found is at the top. Type «zzzz»: it says that no setting matches
- [ ] On a computer, with a word standing in «Find a setting», search for «Spell check» in the top bar and open it: the setting is in view, marked and with the focus, and «Find a setting» is empty
- [ ] On a computer, choose «Text size» 150 %, make the window as narrow as a phone's and press the right arrow on the slider: nothing changes, and the wide window still has 150 %
- [ ] Open «Updates» at the foot of Urd settings, close it and open it again: it has something to show each time
- [ ] Signed in on a published site, right after the admin has loaded, search for «History» in the top bar and open it: the list of publishes comes, and does not stay at its loading line

### Test batch (0.7.43.1.12): the «Urd settings» panel

On a computer:

- [ ] Press «Urd settings» at the foot of the rail: a panel opens beside the rail, with «Look» open and the other groups closed, each saying its values at its right
- [ ] Open «Editing» and close «Look», close the panel and open it again: the groups stand as you left them
- [ ] Change «Moving rows»: «Reset group» stands in the head of «Editing». Press it: it says «Press again to reset». Press again: the setting is back at its default, and «Undo» takes it back to your choice
- [ ] Change a few settings, the language among them, and press «Restore defaults» twice: everything under your own groups is back at its default, «This site» and «Grid» untouched. «Undo» brings your choices back, and the button then asks for two presses again
- [ ] With Pages open, open Urd settings and reload the page: Pages opens again
- [ ] Type «corner» in «Find a setting»: «Corners» stands under the heading of its group. Empty the field: the groups are back
- [ ] «Blocks shown first» in «Editing»: add a few blocks, and press «+ New block» on the canvas. The menu begins with «Suggested», with «Recent» when that is chosen, and with the groups alone on «Off». Add › Blocks begins the same way
- [ ] The outlined settings («Layout», «Text tools», «Week numbers» and the others with a version beside them) do nothing yet
- [ ] A browser where one of the old admin designs or a form was chosen: the admin opens as usual, with the bar on a block, the element menu and the panels in their default form
- [ ] The bars on a block and a section, on the desktop and in the phone view, stand and work as before
- [ ] In the text strip, a link's window and the search, the tabs follow «Small tabs», which now stands in «Size»

On a phone and a tablet:

- [ ] «More», «Urd settings» on a phone: the settings fill the screen, with the same groups to open, and «Reset group» and «Restore defaults» work
- [ ] On a tablet the window has the groups at the left and their settings at the right

After a release is out, on a site with an older version:

- [ ] A yellow mark stands on «Urd settings» in the rail and on «Updates» at the panel's foot, which says «Urd» and the version «is out», and a press opens Updates. Where the release holds a security fix, the row says «Security update»

### Test batch (0.7.43.5.23): faint edges on fields and tracks

- [ ] Open Site with «The site» and «Content width» open, in a dark theme and in a light one: every text field, number, tab strip and choice has the same faint edge, and an empty field can still be found
- [ ] «Fold» at the top of a panel, a tick box and a switch have a clear edge, as before
- [ ] Turn on «More contrast» in Urd settings: the fields, the tab strips and the choices get a clear edge, in the top bar too. Turn it off: the edge is faint again
- [ ] Press in a text field: a thin line shows round it while you type
- [ ] Open the search in the top bar: its list has the same edge, round corners and shadow as the menu under «Desktop», with no white line. Press Escape: the list closes, and the field shows the thin line while the caret stands in it
- [ ] Desktop, Phone and Both: the room over and under the chosen one looks the same, also with the browser at 110 %, 125 % and 150 %
- [ ] On a phone and a tablet: the fields and the tab strips have the faint edge, and «Show the page as» in More on a phone looks as the other choices do
- [ ] On a computer with a contrast theme on (Windows: Settings, Accessibility, Contrast themes): fields have an edge, Desktop, Phone and Both stand in a whole frame with round corners, and the open search has a frame in the highlight colour
- [ ] The admin loads, and the element menu, the panels, the dialogs, undo and the canvas work as before (Svelte 5.63.0 and Vite 8.4.6)

### Test batch (0.7.43.1.11): the top bar in a narrow window

On a computer, in a mouse's window:

- [ ] Make the window narrower, from full width down to 1024 px: the search narrows first, then the page's name, and the bar stays whole inside the window with «Publish» in it
- [ ] At 1024 px, in English, Norwegian and Turkish: signed in, Desktop, Phone and Both are three buttons. Signed out, English has three, and Norwegian and Turkish one button for them. On a computer whose font is wide, one button may stand signed in too
- [ ] The one button: its menu opens as the mouse rests on it and at a press, and holds Desktop, Phone, Both and the sizes. Escape goes from the sizes back to the views, and then closes the menu with the focus on the button
- [ ] Open a page with a long name in a narrow window: the name is cut in the bar, and stands whole at the top of its menu. In a wide window it stands whole in the bar, and the menu does not repeat it. Short names, as «Home», have no dots after them at any «Text size»
- [ ] Drag the page's right edge: the width stands in the button of the view shown, as «820 px». Press it and choose «Desktop» at the top of its menu: the page takes its own width again
- [ ] Undo, save a draft and publish at 1024 px: the bar keeps its form all the while
- [ ] «Search in the bar» set to «On the left» in Urd settings: the bar stays inside the window at every width down to 1024 px
- [ ] «Text size» at 120 % in a window 1366 px wide: the computer's bar, whole inside the window. At 150 %: the phone layout

On a phone and a tablet:

- [ ] With a section that needs a look on the phone, the tablet's button for the views has its number, and its menu leads there
- [ ] On a phone the page's name is cut at the same width however wide the window is
- [ ] Signed out, the top bar on a computer, and «More» on a phone and a tablet, say «Log in»

### Test batch (0.7.43.1.10): the status line

On the local server, on a computer:

- [ ] Change a word on the page: nothing about saving stands in the top bar, and no line comes over the page
- [ ] Undo and redo a few times: one line in the middle at the foot of the page, «Undone» or «Redone», which leaves by itself after some six seconds (from 0.7.43.1.24 the line names the change, and stands ten seconds)
- [ ] Delete two entries in a collection: the line has «Undo» and a cross. It stands while the pointer is over it, or the focus is in it, and leaves some ten seconds after
- [ ] Delete two entries again and change something else: the line with «Undo» leaves at once
- [ ] In Redirects, import a file with no redirects in it: the line that says so is still there when the window is closed, and leaves some six seconds after
- [ ] Copy a block while a line with a button stands: two lines, the newest at the bottom. As the lower one leaves, the other falls into its place
- [ ] Open a panel, and «Both»: the line stands in the middle of the page's room, whatever stands beside it
- [ ] With «Text size» at 150 %, and with reduced motion on in the computer's settings: the line stands whole, and comes and goes without moving

On the deployed site, signed in:

- [ ] Open the Publish menu: its first row tells the last publish and when, also while changes wait
- [ ] Write in a text and press Ctrl+S with the caret in it: «Saved to drafts» with the time comes at the foot of the page, and the browser's own window for saving the page does not. The Publish menu then begins with the same words
- [ ] Save a draft in one browser and open the admin in another: «1 draft saved on another device» with «Show», no yellow mark in the top bar, and «1 new» on «Drafts» in the Publish menu. «Show» opens Drafts under «Publish», and once «Saved» has been looked at, «1 new» is gone
- [ ] Publish: «Publishing…», then that the site is being built, then that it is live, each in the place of the one before. The menu's first row says «Published» with the time, also where a part is kept for later, and after a reload
- [ ] With autosave on, no line comes as it saves, and the menu's first row tells of it

On a phone and a tablet:

- [ ] The line stands over the tab bar on a phone, and an open sheet covers it. A line with a button, or one that tells of a fault, is still there when the sheet closes
- [ ] On a tablet it stands in the room beside an open panel, and over the sheet of a selected block's settings
- [ ] In Preview it stands over the way back to editing

### Test batch (0.7.43.1.9): the search's list

On a computer:

- [ ] Select a button and press Ctrl+K: under «For the selected button» stand «Change design», «Colours» and «Goes to». Press each in turn: the design picker opens, and the two settings open lit in the button's menu
- [ ] The same with an image («Edit image», «Corners», «Alt text»), a text, a calendar and a section
- [ ] The same with each choice in Urd settings under «Where the menu opens»
- [ ] With nothing selected: «All colours», «Fonts» and «Search title», each opening where it stands
- [ ] Shift-click two blocks and open the search: no suggestions, only what was opened last and the shared shortcuts
- [ ] Open something from the search, and open the search again: it stands under «Recent», and nothing stands twice
- [ ] Type a word: the tab «Pages» ends in the outline «Search text on all pages», a press on it does nothing, and no other tab has it
- [ ] Left and right arrow, and Tab and Shift+Tab, switch the tabs, also with words typed. Ctrl and Shift with an arrow still move in the words
- [ ] Open and close the search a few times: no scrollbar shows on the way. In a low window the list scrolls, with its scrollbar there from the start
- [ ] The pin stands on the marked row alone. Press it: the row stands under «Shared shortcuts» with a filled pin. «Change design» and the settings have none

On a phone and a tablet:

- [ ] Select a text and open the search: its three settings stand there, and a press on one closes the search and opens the setting lit
- [ ] A shared shortcut has its filled pin, and a press on the pin takes it away

### Test batch (0.7.43.1.8): the layout by window

On a computer, in a wide window:

- [ ] Drag the window's edge from wide to narrow with Content open: at 1024 px the tablet layout comes with Content over the page, at 600 px the phone layout, and dragged back the computer's layout with the same panel
- [ ] The same with the caret in a text on the page, half a word typed: go on typing after the change, and the letters come where the caret was
- [ ] The same with a half typed name in Pages, and with a few letters in the search
- [ ] The same with Urd settings open and a few letters in «Find a setting»: go on typing at each width
- [ ] Scroll far down the page before the window is made narrow: the same section stands at the top
- [ ] Make the window low, about 500 px high and 1100 px wide: «Store · v1.1», «Help» and «Urd settings» stand whole down the side. Lower still, and the phone layout comes
- [ ] Urd settings, «Text size»: move it to 150 %. The admin's text and the page grow at once, and the layout stands until Urd settings is closed. On a small laptop it is then the phone layout
- [ ] With «Text size» 120 % and no panel open, the zoom reads a little under 100 %, and 100 % in its menu shows the page at the admin's own size. Zoom in and out, and drag the page's edge: both follow the hand
- [ ] «Desktop» › a laptop's size, «Phone» and «Both» at «Text size» 100 and 130 %: the page fits the room it has

On a phone:

- [ ] Turn it on its side: the page stands in its desktop form, at the place it was scrolled to. Open Content: it stands beside the page, which shrinks and keeps its form
- [ ] On its side, «More» › «Show the page as» › «Phone»: the phone form. Turn it upright and on its side again: the choice holds
- [ ] Upright, look at a saved draft from Drafts, turn the phone on its side and press «Back to mine»: the page stands in its desktop form
- [ ] Urd settings, «Text size»: it stops before the phone's text breaks the layout, at 120 % on most phones
- [ ] Write a text and turn the phone while the keys are up: nothing changes until the text is left, and nothing written is lost

On a tablet:

- [ ] Write a text on the page and in a panel: the keys come up, and the layout stays
- [ ] Open «More» or «Publish» and turn the tablet: it is still open
- [ ] With a keyboard or a mouse attached, or taken off, while the admin is open: the layout stays

### Test batch (0.7.43.1.7): the shell on a tablet, and «Store»

On a tablet, or in a browser window 820 px wide, signed in where a point says so:

- [ ] Open the admin: the destinations stand down the side, and the bar has the page's name, the search, «Desktop», undo, redo, «More» and «Publish». No word is cut, in Norwegian, English and Turkish
- [ ] Press each destination in turn: its panel lies over the page beside the rail, one at a time, and «Close» and a second press both close it
- [ ] «Desktop»: the menu holds Desktop, Phone, Both and «Phone sizes». «Both» is grey upright and can be chosen in a window 1024 px wide or wider, where the page then stands beside its phone form
- [ ] «Desktop» › «Phone sizes»: choose a size, and the page is shown at it. The way back leads to the menu
- [ ] «More»: open Zoom, Steps, Help and, signed in, your name, and go back with «More» each time
- [ ] The search: it opens under the bar with the caret in its field, finds a setting and opens it, and «Close» closes it
- [ ] Change something and press «Publish»: what waits stands under the bar, and the rows are easy to hit
- [ ] Tap a block: its settings open in a sheet over the page's lower half, and the block stands in sight with its bar. Pull the sheet up and down by its tip
- [ ] Scroll the page with a finger that starts on a block, many times and with quick swipes: the page scrolls each time, and nothing is selected or moved
- [ ] Tap a text twice and write with the keys on the screen: the layout stays as it is
- [ ] With Pages open, make a line come at the page's foot, for example by hiding a section: it stands beside the panel, whole
- [ ] Press the tablet's Back with a panel, a pop-up and a sheet open: each closes one at a time
- [ ] Turn the tablet on its side and back with a panel open and with a block selected: both are still there
- [ ] Urd settings, «Text size» 120 %: the bar and the rail stand whole
- [ ] In light and in dark

On a computer:

- [ ] A window about 900 px wide with a mouse takes the tablet layout with the same large targets. Made wide again, the computer's layout comes back with the same panel and block
- [ ] In that window, Ctrl+K and then Escape: Enter opens the search again
- [ ] A window 960 px wide and 500 px high: the rail is lower, and «Store» and «Urd settings» stand whole
- [ ] In a wide window the top bar, the zoom and size menus, the panels and the bars on the page look and work as before
- [ ] In English: the Site panel, the block list, the presets and the page templates say «Store», and in Norwegian «Butikk» as before. Older points in this list that name «Shop», «Shop currency» or «List the shop's blocks» mean «Store», «Store currency» and «List the store's blocks»

### Test batch (0.7.43.1.6): the shell on a phone

On a phone, or in a browser window 390 px wide, signed in where a point says so:

- [ ] Open the admin: the top bar has the page's name, the search, undo, redo and «Publish», and six destinations stand along the bottom. No word is cut, in Norwegian, English and Turkish
- [ ] Press each destination in turn: it opens in a sheet over the lower half of the screen and is marked in the bar, and a second press closes it
- [ ] Pull the sheet by its tip: up makes it taller, down closes it, and a small pull lets it fall back. A tap on the tip changes between the two heights. Swipe up from a destination: the sheet follows the finger
- [ ] With a sheet open, press the phone's Back: the sheet closes, and the page in it stays where it was
- [ ] «More»: open Steps, Help and, signed in, your name, and go back with «More» over the name each time. «Shop» and «Who can publish» are outlines that cannot be pressed. Pull the sheet up: «Log out» stands last, in the middle
- [ ] «More» › «Show the page as»: Desktop shows the whole page small, and Phone brings it back
- [ ] «More» › Preview: the page fills the screen, with «Back to editing» at its foot, which can be read and pressed
- [ ] Drafts and Urd settings fill the screen, and the cross and the phone's Back both land on the page
- [ ] Tap a block on the page: its settings open in the sheet, and the block stands in sight over it with its bar. The name on the bar leads to the section, «Design» opens its look, and «More» opens the menu
- [ ] Tap a text twice and write: the sheet closes, and the words can be written in
- [ ] Scroll the page with a finger that starts on a block: the page scrolls, and nothing is selected or moved
- [ ] The search, from its mark in the top bar: it comes down from the top, finds a setting and opens it in the sheet
- [ ] Change something, press «Publish» and look at what waits: the rows are easy to hit, and the count stands on the button
- [ ] Content: open a collection and an entry, change a word and go back. Pages: open a page's settings and go back
- [ ] «More» › Steps: press «Discard drafts» and say yes to the question, then close the sheet: the line «The drafts are discarded» stands over the tab bar with «Redo everything», which brings the changes back
- [ ] Turn the phone on its side: Content opens at the left with a cross, «Publish» at the right, and the page is seen beside each. Scroll the page down: both bars slide away, and a scroll up of about a finger's width brings them back
- [ ] On its side, tap a block: its settings stand at the left with the block's name whole in the head, and «More» on the block's bar opens its menu, which stays open
- [ ] On a page with a long name, with changes waiting: the name is cut with «…», and «Publish» with its count stands whole in the top bar
- [ ] Urd settings, «Text size» 120 %: both bars stand whole, and the search's sheet fills the width and follows the finger as it is pushed up
- [ ] Look at a saved draft from Drafts: the destinations are grey until it is closed, and «More» opens
- [ ] In light and in dark, and with less motion chosen on the phone: the sheet then opens at once

On a computer:

- [ ] Make the window narrower than 600 px and wide again, with a panel open and with a block selected: the same panel and the same block are there in both layouts
- [ ] Zoom the browser to 400 %: the bars slide away as the page is scrolled, and the page can be read
- [ ] The top bar, the panels, the Publish menu, the list of steps and the settings of a block look and work as before
- [ ] Preview with the keyboard: Enter on «Preview», and Enter again brings you back with the focus on «Preview»

### Test batch (0.7.43.5.22): raised to press, sunk to type, in the whole admin

On the kit's page (`npm run kit` in `editor/`):

- [ ] Go through «Controls» and «Composite pieces» in some themes, light and dark: the tiles, the field that holds several values, the person's mark, and the buttons with a count, with a picture and for choosing a file. What is pressed stands raised, what is typed in stands sunk, and every word can be read

In the admin, once with a light «Colour theme» and once with a dark one:

- [ ] The top bar: open the page's name, Desktop, Phone, the zoom, the steps beside undo, the person's menu and Publish, one after the other. Each opens and closes as before, and the number on «Publish» stands in the middle of its circle
- [ ] Open each panel in the rail: its head has «Fold» with an arrow, which closes the panel, and a «?» that opens its introduction
- [ ] With no panel open, rest the mouse on a destination in the rail: its panel lies over the page, with «Keep open» in its head. It closes as the mouse goes away, and a press on «Keep open» puts it beside the page
- [ ] Add › Blocks and Design › Menu: every tile has its whole name under its picture, also in Norwegian. A press on a tile in Add places the block, and in Menu the chosen one has a frame and a tick
- [ ] Walk Add › Blocks and Site › The site with Tab: the line comes to «Image» and «Change icon» as to any other button, and Enter and the space bar open the computer's window for choosing a file
- [ ] A product in Content: add a size with Enter, add several with commas between them, take one away with its bin, and take in a saved list of sizes. The sizes on the page follow
- [ ] Content: open a collection and go back. The focus is on the collection you came from
- [ ] Design › Menu › Link launcher: the launcher's mark, and that of a shortcut, is chosen as before, from the icons, from your own pictures and from a file
- [ ] Import a CSV file into a collection: the numbers at the top, the ticks and «Import» work as before
- [ ] The Drafts window: its tabs, saving, opening and deleting a draft, and folding the window to its pill and back
- [ ] The text toolbar: type a size, step it with the arrows in the field and with the arrow keys, and set the letter spacing. The text follows, and the caret stays where it was. Then mark other words, press the letter spacing's field and Enter: they get the same spacing
- [ ] A link that is there already, opened from a text and from a button's settings: the switch and the three buttons in the link editor are read whole, in a wide and in a narrow window, and «Remove the link» removes it
- [ ] Redirects: the addresses are in letters of even width. Choose one from the list the arrow opens, add a rule, paste a list and remove a rule
- [ ] With each choice of «Button press» in Urd settings: «Change icon» in Site and the image tile in Add answer the press as the other buttons do
- [ ] Add an extra to a block with each choice of «Adding extras» in Urd settings, and take it away with its bin
- [ ] Press the button with two arrows in a panel's head and in a group that holds groups: it opens and folds them all, and the arrows turn to point away from and at each other
- [ ] In Urd settings, set «Settings window» to «In the panel»: the settings stand beside the page, and nothing in them runs past the edge
- [ ] Delete a page and a collection: the question has a red button with a bin, and Cancel leaves everything as it was. The button that clears a field on several selected entries is red with a bin too
- [ ] The same panels at a phone's width and with «Density» on Compact: nothing is cut or lies on something else

### Test batch (0.7.43.5.20): the canvas's bars, menus and handles

On the kit's page (`npm run kit` in `editor/`), under «On the canvas»:

- [ ] Go through the pieces in some themes, light and dark: every piece is drawn, the bars and menus follow the theme, and nothing is cut. Make the window as narrow as a phone: the same
- [ ] «Handle»: walk the points with Tab. The one with the focus is white and larger, with a dark dot in its middle, and no line stands around it

In the admin, on a page with a text, an image, a button and a calendar:

- [ ] Select a block with each choice of «Toolbar» in Urd settings: the bar has the same tools as before, and each does what it did: move with the grip, duplicate, forwards and backwards, the phone, the gear, and the bin at one press
- [ ] Right-click a block, a section and the site's menu, and open the block's and the section's with ⋮ too: every row works. Escape, a scroll and a press outside close it
- [ ] Select two blocks, then three: align them, spread three out, move them with the bar's grip, pin them, save them as a group and delete them, from the bar over them
- [ ] With «Toolbar» on «Every action», rest the mouse on a section: its bar moves the section up and down, duplicates it, opens its settings, and deletes it at the second press. With «Every group» each of its tools opens its group of settings
- [ ] Set the Desktop to an own width of 720 px, on a page with a section of several narrow columns such as «Categories»: «Phone layout at this width» stands on it with its «?», and «Edit on the phone» opens it in the phone view
- [ ] Drag each of a block's eight handles, a corner with Shift held: the size is shown while it is dragged. Turn it with the round handle. Do it on a text too, which has three handles
- [ ] Between two sections: drag the pill to make the room larger, and the tabs to make it smaller
- [ ] The same bars, menus, handles and grip in the phone view, once for each choice of «Bars in the phone view», and once on a phone
- [ ] The image editor: drag a corner and an edge, and move a corner with the arrow keys. The handles are seen over a light and a dark picture
- [ ] The shape window, once «Shape manually» is pressed: drag a point, move one with the arrow keys, with «Mirror» on and with it off: the selected point is filled with the accent colour, and with «Mirror» on the point across from it follows
- [ ] Drag the pill beside the page, with the mouse and with a finger on a touch screen, and move it with the arrow keys: the page's width follows

### Test batch (0.7.43.5.19): menus, windows, pickers and help cards

On the kit's page (`npm run kit` in `editor/`), under «Composite pieces»:

- [ ] Go through the pieces in some themes, light and dark, and at both densities: everything can be read, and nothing falls outside its frame. Make the window as narrow as a phone, and open the menus and the pickers there: they stay inside the window
- [ ] «Menu», «In a panel, from a row's ⋮»: press the three dots. The row is marked while the menu is open. Walk the rows with the arrow keys, press «Delete»: a warning comes, and the second press closes the menu. Escape closes it too, and the focus is back on the three dots
- [ ] «Menu», «Over the page»: rest the mouse on «Align», or press the arrow to the right on it: a menu opens beside it with its first row level with «Align». The arrow to the left goes back
- [ ] The same menu with the mouse alone: rest on «Align», then press it. The menu beside it stays, also when the mouse goes away, and the next press closes it
- [ ] «Search's list»: write in the field, walk the rows with the arrow keys and the tabs with Tab: the caret stays in the field. Pin a row: the mark stays on it. In the last one, with Norwegian words, the five tabs stand on one line
- [ ] «Head of a panel»: «Fold» is outlined, with its arrow to the left in the panel at the left and to the right in the settings

In the admin, once with a light «Colour theme» and once with a dark one:

- [ ] Rest the mouse on a button in the top bar and on a block's bar: the tooltip stands on the panels' colour with an edge, and a shortcut after it in letters of even width
- [ ] Press a «?», one in Site › Legal and one on a calendar's or a table's bar: the card's edge is easy to see over the page, several points stand as a list, and a click outside, Escape or a second press on the «?» closes it
- [ ] Choose a date in a countdown and in a news entry, with and without a time, and type the time: the button says the new date
- [ ] With «Collections editor» in Urd settings on «Table over the page», open an entry with a date, press the date and then Escape: the date picker closes, and the table stays
- [ ] Delete a page that is published, open the list at «Another page» in the question and press Escape: the list closes and the question stays. Escape again cancels it, and the page is still there
- [ ] Choose a colour from each of the three tabs, change its opacity with the slider and with the number, and use the eyedropper where the browser has it. Open the colours of a colour set, and make a new set
- [ ] Choose an icon, a character and a picture for an icon block, and the mark of the link launcher in Design › Menu
- [ ] Choose a design for a block, for the footer and for «Back to top»: search, look at one, close with Escape, and choose one
- [ ] Open a dropdown at the foot of a panel and one at the foot of a floating block menu: the list opens upwards, or is moved up, and stands inside the window
- [ ] Open the Drafts window, drag it to each edge of the window: its whole edge is seen on all four sides. No empty strip stands at the admin's right edge
- [ ] Open a panel with nothing in it, such as History without a connection, or Content on a site without collections: quiet words, and a box only where there is a button
- [ ] The same pickers and the Drafts window on a phone
- [ ] On a phone, press the «?» at «Orders» in Site › Legal, once with it at the foot of the window and once near the top: the card stands clear of the «?», scrolls inside, and closes at a second press on the «?»

### Test batch (0.7.43.5.18): the panels on the kit's rows

In the admin, once with a light «Colour theme» and once with a dark one:

- [ ] Open each panel (Pages, Add, Design with its four tabs, Content, Site with its three), every group in it, and the settings of some blocks and a section: every row looks as on the kit's page, and nothing is cut or falls outside the panel. The theme's colours and a gradient's colours stand side by side, as before
- [ ] The same in a window as narrow as a phone
- [ ] Short choices are buttons side by side, and each changes the page as before: Design › Footer («Alignment», «Show brand as», «Alignment of split column», and «Type» in «Call to action» once it is on), a block's «Shadow» and «Height», a section's «Card effect», a gradient's «Shape», a picture layer's «Fit», its «Direction» with «Rolling bands» chosen, and «Months» and «Years» in Site › Legal once «For a set time» is chosen. A form's «Send mode» is small tabs
- [ ] Give a block «Own height», set «Content in the box» to the middle, and press «Own height» again: the text stays in the middle
- [ ] Design › Footer: press the «?» beside «Alignment of split column»: a card says what the setting does
- [ ] A number's unit stands in its field, as «ms» at «Duration» in a block's motion and «px» at the size of an icon. Type a number and step it with the arrows: the unit stays
- [ ] Give a colour, a slider, a dropdown and a design a value of their own in a block's settings: each gets the arrow ↶, which takes back that one alone, and Ctrl+Z brings the value back
- [ ] Design › Footer, «Columns»: open a column, change its heading, drag a link to another place, and move one with Alt and the arrow keys. Remove a link and a column: the right one goes
- [ ] Design › Menu: open an item, move it with the buttons at the foot of its card, drag one onto the middle of another, and give one a link by typing a page's name in its field
- [ ] Site › Site, «Back to top» button: change each colour and take it back with its arrow. Site › Site, «Shop currency»: write «kr»: a line under the field says what is wrong
- [ ] Site › Legal: add a contact point, fill it in, move it and remove it. An empty field the law asks for has a yellow edge and a dot by its name
- [ ] Site › Plugins: switch the Swedish language pack off and on by the switch in its card, and open the card
- [ ] Content: open a news entry and a product, change the title, the price, a size and a colour, and go to the next entry with the arrows at the top
- [ ] A block's settings: add «Pin while scrolling» and «Shows at once». The first is its name with a bin over its rows, the second a switch alone. The bin takes the first away
- [ ] «Urd settings», «Top of the menu»: try «Pinned settings» and «Pinned as tiles», with some settings pinned: the pins stand beside their names, and unpinning puts the setting back in its place
- [ ] With «Ring» chosen as the design of «Back to top», search the admin for «ring colour», and for a setting in a panel: the panel opens with its group open, and the row is marked
- [ ] Walk a panel with Tab: every row that is pressed, typed in or switched is reached in the order it stands, and the focus is not lost when a row, a card or an arrow goes away

### Test batch (0.7.43.5.17): the UI kit's rows

On the kit's page (`npm run kit` in `editor/`), under «Rows»:

- [ ] Go through the rows in some themes, light and dark, at both densities: every name and value can be read, and nothing falls outside its frame. Make the window as narrow as a phone: the same
- [ ] «Setting», «With a value of its own»: press the arrow ↶. The value goes back, the arrow goes away, and the slider and its field stay where they were
- [ ] «Link row»: write «contact» and press Enter: the field says «Contact». Write an email address, a phone number and a web address: each stands, also a web address with an @ in it. Write some nonsense: a line under the field says that no page has this name, and that it is no address. Empty the field: the link is gone
- [ ] «Colour row»: press anywhere on a row, on its name too: the colours open under it, and the row says the new colour's name. Press ↶ beside «Custom»: the row says «None»
- [ ] «Look choice»: press another picture: it takes the frame and the tick
- [ ] «Fold»: open and close one with the mouse and with Enter. It says its value only while closed, and «Reset group» stands in its open head while something in it is changed. In «Open, with a long name» the name breaks before «Reset group»
- [ ] «Group that was added»: fold it by its name, and hold the mouse over the faint bin of «Link name»: it says why it cannot be used
- [ ] «List of cards»: open a card: it is a step darker than the closed ones, and the fields and «Remove role» show clearly in it. Drag a card by its head, and move one with Alt and the arrow keys
- [ ] Walk the rows with Tab: the line that shows the focus stands round the whole of a row that is pressed, a row with a switch too. Press an arrow ↶ and a bin with Enter: the focus stays in the row, or goes to the next one

In the admin, whose panels still have the older rows (where an older point below says «Reset this group» or «All designs», the button says «Reset group» or «See all»):

- [ ] Change something in a group of a block's settings: the button at the group's foot says «Reset group», and works as before
- [ ] In «Urd settings», set «Choosing a design» to «Pictures in place», and open the settings of a calendar: the last of its designs says «See all», and opens the design picker
- [ ] The arrows of the groups in the panels and in a block's settings are grey, like the values beside them

### Test batch (0.7.43.5.16): small tabs, grey or on the accent

In the admin, once with a light «Colour theme» and once with a dark one:

- [ ] Open «Urd settings», «Look and language»: «Small tabs» stands right after «Selection colour», on «Grey». The view in use in the top bar is grey
- [ ] Choose «Theme accent»: the view in use in the top bar stands on the accent at once. Reload the admin: it still does
- [ ] With each of the two, look at these: where a link goes, with «Link editor» in «Urd settings» on «Dialog» and on «Beside the field»; «Theme», «Custom» and «Palette» in the colour picker; «Icons» and «Images» in the icon picker, which opens from the mark under «The button» in Design's Menu tab, «Tools», «Link launcher», once «Show in the menu» is on; «Source» in a video's settings, also with «Top of the menu» in «Urd settings» on «Pinned settings»; and the tabs in the top bar's search. The open one is grey with «Grey» and on the accent with «Theme accent»
- [ ] In «Urd settings», set «Where the menu opens» to «Docked, with tabs». With each of the two, open a block's settings: the open one of «Content», «Style» and «Placement» is grey. A choice that sets a value, such as «Density» in «Urd settings», stands on the accent
- [ ] Press «Phone» in the top bar and let the mouse rest on it: it keeps its fill
- [ ] Reach the tabs in the colour picker, the icon picker, the link editor «Beside the field» and a block's settings with Tab, and walk them with the arrow keys: the rows under them change, and the line that shows the focus is easy to see
- [ ] Look at a saved draft from the Drafts window: the two choices on the banner over the page follow the setting, and work as before
- [ ] With «Link editor» on «Dialog» and «Theme accent» chosen, walk to the kinds of link with Tab: the line that shows the focus is easy to see round the chosen one, and the arrow keys move it
- [ ] On a phone, the tabs in the pickers, in a block's settings and in the link editor are easy to hit, and none falls outside at the right
- [ ] Try both ways for a while, and note which one you want: one of them is taken away before v1.0

On the kit's page (`npm run kit` in `editor/`):

- [ ] Choose «Theme accent» at «Small tabs» at the top: the two rows named «Small» under «Tabs» stand on the accent, and the one named «With a tab open» stays grey

### Test batch (0.7.43.5.15): the admin's controls, raised to press and sunk to type

In the admin, once with a light «Colour theme» and once with a dark one:

- [ ] Open Design and Site with their groups open: buttons, dropdowns and the groups' rows stand a little lighter than the panel, with a small shadow. Fields stand darker, with an edge all the way round. No field, button or tab has a line along one side
- [ ] Drag a slider, then write a number in the field beside it and press Enter, then use the field's two arrows: the slider and the page follow each time. Both arrows are whole, and the number stands in the middle of its field
- [ ] Look at every search you know: in a block's settings, in Add, in Content, in «Find a page», in the icon and design pickers, in the link editor, in «Urd settings», in the top bar, and in «+ New block» and «+ New section» on the page. All have the same magnifying glass. In a panel, press the glass: the cursor stands in the field
- [ ] In a block's settings, press «/», write a word and press Enter: the setting is reached as before, and Escape empties the search
- [ ] Go through the tabs in Design and Site with the mouse and with the arrow keys: the open tab is bold on its fill, and the panel changes as before
- [ ] In Site, look at «Content width» and «Side margin», and in Design's Phone tab at «When touched»: four choices stand two and two. Press one on the other line: the marker slides to it
- [ ] In Design's Phone tab, «Place the menu on top of the top section» stands above its three choices, and not squeezed beside them
- [ ] Open and close groups in the panels and in a block's settings: each shows its value at the right while closed. A long name such as «Placement, layer and rotation» stands without a value, not with a single letter
- [ ] «Density» on Compact: rows are lower, and every field and button still has the same height as those beside it
- [ ] Let a link lead to a block by its name, and open that block's settings: the bin on the card «Link name» is faint, and its icon can be seen
- [ ] Select an image and open the image editor: its sliders have their numbers in fields, and each works as before
- [ ] In the image editor, hold an arrow of «Zoom» down for a second: one press on undo takes the whole step back
- [ ] Empty a number field in Design and press Tab: the number it had comes back
- [ ] Add a «Gradient» layer to a section's background and step the first colour past the second with its arrow: only that colour moves, and the rows change places when you leave them

On a phone:

- [ ] Open Pages, Design and Site: every button, field and choice is easy to hit, a page's name stands whole on a line above its address and buttons, and nothing falls outside at the right

On the kit's page (`npm run kit` in `editor/`):

- [ ] Go through Controls in some themes, light and dark, at both densities: a text field, a switch and a tick box marked «Disabled» are told apart from the others, and the button on the accent is as high as the plain one

### Test batch (0.7.43.5.14): the page that shows the admin's shared pieces

On a computer with Node, in a terminal in the folder `editor/` (after `npm install`):

- [ ] Run `npm run kit`: the browser opens a page called «UI kit», with Controls, Rows and Composite pieces in the list at the left. A press on a name in the list goes to that piece
- [ ] Choose each colour theme at the top, in light and in dark: the whole page follows. Choose Compact: the rows and the plain buttons are lower. Reload: the page looks the same
- [ ] Hold the mouse over some buttons, press them and walk on with Tab: they answer as in the admin, with the ripple, the focus line and the tooltip
- [ ] Try some pieces: write in a field, drag a slider, open a dropdown, the date picker and the colour picker, drag a row in «List of rows», open the window and move it by its head
- [ ] Make the browser window as narrow as a phone: everything stands under each other, and nothing falls outside at the right

In the admin, since the code that draws its look has moved:

- [ ] In «Urd settings», under «Look and language», change the colour theme, light and dark, «Text size», «Density», «Corners», «More contrast» and «Selection colour»: each shows at once, and is still there after a reload
- [ ] In the same place, try each «Button press»: buttons answer in the way chosen, and only «Ripple» draws a ring

### Test batch (0.7.43.5.13): quiet text that can be read on every ground

In the admin, once with a light «Colour theme» and once with a dark one:

- [ ] In Pages, on a light theme: the address on the open page's row, the addresses in the fields beside the names and the example text in «Name of new page» are easy to read
- [ ] Open a block's settings and look at a number field that is empty: the grey number in it is easy to read
- [ ] Close every group in Design: the words at the right end of each closed row are easy to read, and still quieter than the row's name. Open one: its head stands on a darker fill, and its words are as easy to read
- [ ] Open the colour picker: the names of its tabs and of the strengths under «Palette» are easy to read, the chosen one and the others
- [ ] In Site, open «Legal»: the small labels on its rows are easy to read, with the group's row open too
- [ ] Open a collection with «Collections editor» in «Urd settings» on «Table over the page», and import a CSV file with fewer entries than the collection has: the entries that are not in the file are quieter than the new ones, and can still be read
- [ ] In the shape window, the sizes under the four samples are easy to read
- [ ] «Northern lights», dark: the chosen button in the rail and an open group's head stand out from the panel, and every word on them is easy to read. With «More contrast» on, the fill of what is chosen is fainter, and still seen
- [ ] On the page, right-click a block: the shortcuts at the right are easy to read, and turn to the row's own colour under the mouse. Select two blocks: «2 selected» on their bar is easy to read
- [ ] Open «+ New block» and «+ New section»: the example text in the search is easy to read, and so is «No matches» when you search for something that is not there
- [ ] In a collection, select some entries and open the three dots: the number at the end of «Delete selected» is easy to read on the red, also with the mouse over it
- [ ] Change something and open the menu under «Publish», with one of the changes unticked: «1 kept for later» is easy to read, and so are the names under the latest publishes, also with the mouse over them
- [ ] In the phone view, press blocks in the phone's column: the number on the chosen row is easy to read. Hide a block on phones: its name is quieter, and its eye is as clear as before
- [ ] Hide the page you have open: its name in Pages keeps the accent colour. Another hidden page's name is quiet
- [ ] In the Drafts window, untick a change: its name and its picture are fainter than the ticked ones, and its words can be read
- [ ] Open what can be added to a block: what stands under «On the block» is quieter than the rest, and can be read
- [ ] What cannot be used now, such as «Create page» before a name is written, is still faint, so it is told apart from quiet text
- [ ] The same in Pages, a group's rows and a collection's entry on a phone

### Test batch (0.7.43.5.12): keyboard focus on the canvas's bars and handles, and an image cropped with the arrow keys

In the admin on a computer, with the Tab key and the arrow keys:

- [ ] Select a block and walk its bar with Tab: one line stands on each button's own edge, and no ring around anything. On the bin it stands a little inside, in the colour of the icon. With the mouse over a button its fill changes and it has no line
- [ ] The same with every «Toolbar look» in «Urd settings»: the line is easy to see on each, and in «Small captions» the words under the icons are whole
- [ ] Walk a section's bar and a block's «?»: each has the line on its edge. Go on with Tab to the grip between two sections: its bar comes into view, with the line on the grip
- [ ] Open a block's right-click menu with Shift+F10 and go down with the arrow keys: the row you come to is framed. A row that cannot be used has faint words, and does not light up under the mouse
- [ ] Open «+ New block», write in the search and go down with the arrow keys: the row you come to is framed, and one row at a time. Walk to a row with Tab and press an arrow key: the walk goes on from that row, and what you write next goes into the search
- [ ] In the same menu, press a group with the mouse: it opens, and no row is framed before you press an arrow key
- [ ] Open «+ New section» and walk its pictures with Tab: the picture you come to has the line, and the bin on a template of your own shows when Tab comes to it
- [ ] In a section that shows its phone layout, walk to the «?» on its bar: the line stands on the button's edge, clear of the question mark
- [ ] Hide a block on the phone and walk to its yellow phone button, in several toolbar looks: the dark line inside it is easy to see
- [ ] With a dark «Colour theme», write in the search of «+ New block»: the words are light and easy to read
- [ ] With «More contrast» on in «Urd settings», the line round the search field in «+ New block» is thicker
- [ ] Walk to the handle at the right edge of the page: it is white and larger than before, and the arrow keys change the page's width. Do it with the page as wide as the window too: the handle stands whole on the page's edge
- [ ] In the shape window, walk to a point on a light picture and on a dark one: it is white and larger than the others. Select a point: it is filled with the accent colour. The icon in the middle has a white line round it when Tab comes to it
- [ ] In the image editor, walk to a corner of the frame: it is white and larger than the others. The arrow keys move it, Shift moves it further, and the opposite corner stands still. Wait a moment and undo: the whole move is taken back at once. Enter on a corner leaves the editor open, and Enter on the picture closes it with the changes kept
- [ ] Make the frame as small as it goes with the arrow keys and press on: nothing changes, and the first press back moves the corner. The same at the largest on a picture that is straightened
- [ ] The same with the shape «4:3»: the frame keeps its shape. The same on a picture turned a quarter, and on one that is mirrored: the corner goes the way the arrow points
- [ ] Turn a picture a quarter and move the whole frame with the arrow keys: it goes the way the arrow points
- [ ] With the computer set to forced colours (Windows: «Contrast themes»): the focus on the canvas's bars and menus shows in the system's colour, what is chosen has a thicker border, a row that cannot be used is grey, and the colour picker in the settings shows its colours

### Test batch (0.7.43.5.11): keyboard focus as a line, and a tick on what is chosen

In the admin on a computer, with the Tab key and the arrow keys:

- [ ] Walk the top bar and a panel with Tab: one line moves from control to control, on each control's own edge and never outside it, and no ring stands around anything. The control keeps its fill and its shadow
- [ ] Walk to «Publish» and to a removal, such as «Delete the page»: the line stands a little inside the button, in the colour of its words. With the mouse over it the button changes its fill and has no line
- [ ] Press in a text field, a number and a search field: the edge turns to a thin line. With «More contrast» on in «Urd settings» it is thicker. A field that holds an error keeps the error's colour while it is typed in
- [ ] Walk to a row that holds only a switch: the whole row is framed. With a pin or a «?» in the row, the line stands round the switch alone
- [ ] Walk to a slider: its thumb grows, and the arrow keys move it. In the image editor, «Brightness» and the other sliders do the same, and the picture follows
- [ ] Open a group in a panel: its head stands on a fill of its own while it is open
- [ ] Under «Theme suggestions» in Design, choose a theme, and in an element's settings another design: the chosen picture has a frame in the accent colour and a tick in its corner. Walk to the picture beside it with Tab: it has the line, and the two are easy to tell apart
- [ ] The same in the shape window, the icon grid, the colours in the colour picker, the templates for a new page in Pages and «Section theme» in a section's settings
- [ ] Write in a text on the page, open the colours in the text bar and walk to the two round ones: the line is seen on both. The same on the handles of a gradient in a section's background, and on the picture in a collection's entry, light or dark
- [ ] Press «Discard drafts» with the mouse: the question «Discard the drafts?» opens with the line on the button Enter would press
- [ ] Search in the top bar and go down with the arrow keys: the row you come to is framed. Move the mouse over another: that row is lit, and the frame is gone. The same in the page menu
- [ ] In «Urd settings», choose «Custom» in «Colour theme»: the row «Contrast» is closed and says «All pass» with a tick. Give the accent and its text two colours close to each other: the row says «1 fails», or more, with a warning mark, and opened it lists «Focus line» after «Text on accent»
- [ ] Try the eight themes, dark and light: the line is easy to see on every surface it comes to
- [ ] With the computer set to forced colours (Windows: «Contrast themes»): the focus shows as a line in the system's colour, what is chosen has a thicker border, with a tick before its words or in a picture's corner, and what is open has the thicker border
- [ ] On a phone: what is chosen has its frame and tick, and a field you type in has its line

### Test batch (0.7.0.118): the bug round before the admin is built again

What a visitor sees, on the published site:

- [ ] Fill in half a form and half a checkout on a phone, with a ticked box and a chosen option, and turn it sideways and back: every field keeps what was typed. Load the page again: the fields are empty
- [ ] Send a form that was filled in, and turn the phone afterwards: the fields stay empty
- [ ] With the device set to light, switch the site to dark, and open a form's dropdown and its date field: the fields, the open list and the calendar are dark with light words. With the device set to dark and the site switched to light, all of them are light with dark words
- [ ] The form's send button has the same colours as the checkout's, and its words are easy to read on the light and the dark look
- [ ] Send a form, a checkout and a newsletter with a field missing or wrong, on the light and the dark look: the red words are easy to read in all three
- [ ] With card, Vipps and PayPal on: the card's button has the site's own button colours, PayPal's is gold with black words, and Vipps's is orange with white words
- [ ] With a payment service on and neither an email address nor a web address for orders, the checkout shows the payment buttons alone, with no «Confirm purchase»
- [ ] On a site where no page is chosen for the basket and one page holds a checkout, «Go to checkout» in the basket leads there
- [ ] The statistic with «4,800» on a site in English and «4.800» or «4 800» on one in Norwegian counts from 0 to its value, with no decimals on the way
- [ ] Show a calendar with five coming events in a «Coming up» design, such as «Billboard» or «Split card»: the second event stands first among the later ones, and none is missing
- [ ] With a screen reader, on a site in Norwegian: a link with an icon and no name is read by the icon's Norwegian name

In the editor:

- [ ] Clear a countdown's date: the block says «Nothing is shown without a date», and the published page shows nothing there
- [ ] A form set to «Email client (mailto)» with no address: the form in the editor says «Visitors can't send this form yet». Set to «External endpoint» with no address and with an email address kept from before, a test send in the editor names that email address
- [ ] Add a «Dropdown» field: it has two options. Write «Gulrotkake, uten nøtter» on a line of its own: it stays one option. Change the field to «Text» and back: the options are still there
- [ ] On a site with no checkout, the basket's «Checkout page» has the yellow mark with «No page visitors can see has a checkout block yet», and the question before a publish says «The basket leads nowhere». With a checkout on a page, the field names that page in grey
- [ ] «Reset this group» on the checkout's «Payment»: the payment instructions stand as they were typed
- [ ] Paste an OpenStreetMap link with zoom 12 in a map: the map and its «Zoom» say 12. Type an address and press Tab: it is looked up. Paste a Google Maps link: a red line under the field refuses it, and the map stands as it was
- [ ] The collection block's list offers no collection of products
- [ ] With «Archive (per year)» and a «Max count» lower than the number of entries, the newest entries are the ones shown, and «Newest first» is not among the settings
- [ ] Open an entry whose title holds a bold word in Content: «Title» shows the word bold. Paste text from a web page into it: it comes in as one line
- [ ] Type «youtube.com/watch?v=…» without «https://» in a video block: the film is shown

With two people who can publish, on the deployed site:

- [ ] One saves a draft and the other saves two and presses «Discard drafts»: the question says that two saved drafts go too, and the first person's still stands in Drafts

### Test batch (0.7.43.7.11): what a visitor reads when a form, a checkout or a newsletter has nowhere to send

- [ ] On the published page, send a form set to email with no recipient: it says «Your message wasn't sent, because this form has no address to send it to yet. Please contact us another way.» on a site in English, and the same in the site's own language
- [ ] Send an order from a checkout with no payment service, no recipient and no web address: it says «Your order wasn't sent, because this checkout has no address to send it to yet. Please contact us another way.», and the basket keeps what is in it
- [ ] Sign up for a newsletter in the footer that has no recipient and no web address: it says «You weren't signed up, because this newsletter has no address to send to yet. Please contact us another way.»
- [ ] At phone width the three texts wrap inside their form, with nothing cut at the edge

### Test batch (0.7.0.117): Svelte 5.62.0

- [ ] The admin loads, and the element menu, the panels, the dialogs, undo and the canvas work as before

### Test batch (0.7.43.7.8): the desktop view named Desktop, and Svelte 5.61.1 with Vite 8.4.4

- [ ] The admin loads, and the element menu, the panels, the dialogs, undo and the canvas work as before
- [ ] The view beside «Phone» in the top bar reads «Desktop» in English, «PC» in Norwegian, «Masaüstü» in Turkish and «Dator» in Swedish, in its tooltip too, and a size chosen before the update is still chosen
- [ ] Look at a saved draft from Drafts: in the line over the page the choice between the two views reads «Desktop» and «Phone» in English, «PC» and «Mobil» in Norwegian

### Test batch (0.7.0.115): an archive's undated heading, a new entry's date, and the editor's build tools

- [ ] Show a collection holding an entry without a date in a collection block set to «Archive (per year)»: the heading over that entry reads «Uten dato» on a site in Norwegian, «No date» in English and «Tarih yok» in Turkish, in the editor and on the published site, never «ui.noDate»
- [ ] Set the computer's clock to 00:30 and add a news entry in Content: it is dated today, not yesterday
- [ ] With the editor built by the new versions of its tools: the admin opens, a page is edited, a picture added, an entry written and a publish goes through as before

### Test batch (0.7.0.114): a collection's changes in the undo history, and a calendar's web page

- [ ] Change an entry's title in Content, then open the list of steps beside undo: the step is named «Changed a collection», not «Changed a block»
- [ ] Change an entry's picture in the picture editor: the step is named «Changed a collection» too
- [ ] Rename a collection, add an entry, and move ticked entries to another collection: each step is named «Changed a collection»
- [ ] With a page open, change an entry, then open the Publish menu: the change stands under the collection, not under the page
- [ ] Change the menu's logo, the footer's logo and the site icon in the picture editor: the steps are named «Changed the nav», «Changed the footer» and «Changed the site settings», not «Edited a picture», and stand under «Site settings» in the Publish menu, not under the page
- [ ] In Site › Calendars, type «example.org» in a calendar's «Web page»: the field becomes «https://example.org», and the event card says «More about …» with that address
- [ ] Type «HTTPS://example.org»: the field becomes «https://example.org»
- [ ] Type «not a page» in «Web page»: a red line under the field says it is not a web address and is not saved, and the event card shows no «More about» link; closing the calendar's card and opening it again takes the line away
- [ ] Empty the field: the red line goes, and the web page is removed
- [ ] Content › Produkter holds three products, with no empty «New product» entries

### Test batch (0.7.43.1.4): the search in the top bar, and a publish of many pictures

- [ ] The top bar has a search field at the bar's true centre; Urd settings › «Search in the bar» › «On the left» moves it after the page's name, where the save state keeps its full words
- [ ] Ctrl+K opens the search outside a text (inside a text it still opens the link editor), and Ctrl+Shift+P opens it anywhere
- [ ] The field and its list are one box, the field darker than the list, with the tabs All, Settings, Pages, Add and Actions under it; Tab and Shift+Tab switch the tabs while the cursor is in the field
- [ ] With nothing typed, «All» shows the shared shortcuts, then «Recent» once something was opened from the search, then the suggestions for what is selected
- [ ] Type «corners»: «Shape» is found by its other name, shown in brackets; a word with a letter wrong stands under «Close to it»
- [ ] Each group ends in «See all», with no count, which opens its tab
- [ ] History, Updates, Selection settings and Drafts are found by their names and open
- [ ] Rest the pointer on one row and press ArrowDown twice: only the marked row is lit and shows its pin, and the rows light at once
- [ ] Enter on a fold opens its panel on its tab with the fold lit; on a row inside a fold («Show footer», «Site language») the row is lit too; on an Urd setting, Urd settings open at that row
- [ ] With the logo hidden in the menu, the phone's «The logo» fold is not found; with the shop off, Site's «Shop» fold is still found
- [ ] Escape closes the list and keeps the cursor in the field, so Tab then leaves it; a press anywhere, on the canvas too, closes the list; either way the field empties and goes back to «All»
- [ ] The search shows no focus ring, closed or open
- [ ] With a screen reader: walking the list with the arrow keys reads each row's name, and its group as it changes
- [ ] On a window of 1024 px the bar fits, the search narrower; opened, its box is as wide as on a wide window
- [ ] The keyboard shortcuts sheet has a group «In the search»
- [ ] On the deployed site: add 25 or more new pictures and publish; the publish goes through as one commit in the repository with every picture in it
- [ ] In Urd settings, «Folds», «Settings in a group» and the other choices of two to four words show each part as wide as the widest

### Test batch (0.7.43.1.3): the rail of destinations and the top bar

- [ ] The admin opens on a rail at the left: Pages, Add, Design, Content and Site, each an icon with its word, and «Help» and «Urd settings» at its foot
- [ ] Rest the mouse on Design: after a short wait its panel lies over the page with «Keep open»; move onto the panel and it stays; move off both and it closes. A tap on a touch screen opens nothing by itself
- [ ] With a panel over the page, Escape closes it, and so does a press on the page; «Keep open» pins it beside the page with «Close»
- [ ] A press on a destination pins its panel; a second press on it closes it; resting on another destination while one is pinned changes nothing
- [ ] Design shows the tabs Theme, Menu, Footer and Phone, the open one filled; the arrow keys, Home and End move between them, and Design reopens on the tab it was left on
- [ ] Add › Sections lists the section templates in their groups with pictures, and your own saved section templates under them; a press adds the section under the one at work, or at the page's foot
- [ ] Design › Phone holds the navigation bar, the logo, the burger menu, the space between blocks and «Back to top»'s «On phones» and «Size on phones»; the blocks' phone order stands beside the phone
- [ ] Help opens Keyboard shortcuts, The guide and «What's new in Urd», the two links opening this version's pages on GitHub in a new tab
- [ ] With a new Urd out, the yellow mark stands on «Urd settings», also on a site that had chosen the pill in the top bar
- [ ] The command palette's «Open …» commands open each panel on its destination's tab, and «Open Drafts» the Drafts window
- [ ] The top bar is 48 px: the page's name in bold, then Screen, Phone and Both as one framed control, then the zoom as a percentage; on the right undo, redo and the steps' list, the save state, Preview, your round mark and Publish
- [ ] Both shows the live phone beside the screen; Screen takes it away; a second press on Screen or Phone opens its sizes
- [ ] With sections that need a phone review, Phone shows their count; its sizes menu starts with a row that jumps to the first of them
- [ ] The zoom's menu: minus and plus, «Fit» with its percentage, 100 %, 75 % and 50 %, then Grid and Guides with On or Off; a size closes the menu
- [ ] The save state reads «Everything published» with nothing waiting, «Saved in this browser» after a change, «Saving…» and then «Saved to drafts» with the time after a save to drafts; below 1400 px it reads «Saved» or «Published»; a press opens Drafts beside it, and Escape gives the focus back to it
- [ ] A saved draft new to this browser puts the yellow mark beside the save state and on Drafts in the Publish menu
- [ ] Preview hides the bar and the rail; «Back to editing» brings them back
- [ ] Signed in on the deployed site: your round mark shows your name's first letter; its menu shows the whole name, «Signed in with GitHub» and «Log out» on the red, which logs out
- [ ] The Publish menu holds «Publish now», what waits, Drafts, the two latest publishes with when and by whom, «Every publish», which opens History with «Undo last publish», and «View the published site»
- [ ] Rest the pointer on a field in a panel until its tooltip shows, then move it straight onto the page: the tooltip closes
- [ ] Rest on Site so its panel lies over the page, press in a field, type, and move the pointer onto the page: the panel stays, now pinned with «Close»; from Design › Footer over the page, open the footer's designs and pick one: the Footer tab is still there when the picker closes
- [ ] Rest on Design while its Phone tab was the last one open: the canvas stays in the view it was in; a press on Design switches it to the phone
- [ ] With something the law asks for missing (for example no contact details for a shop), a yellow mark stands on Site and on its Legal tab
- [ ] Urd settings holds «Updates», with the yellow mark while a new Urd is out, in the window, the sheet and the panel; it opens the Updates panel
- [ ] «Update notice» under «This site» offers «The yellow mark» and «No mark»; with «No mark», a new Urd puts no mark on «Urd settings» for anyone who edits the site
- [ ] At a «Text size» of 175 % on a low window, the destinations scroll while «Help» and «Urd settings» stay at the rail's foot, and Help's menu shows whole
- [ ] With a plugin that brings section templates, Add › Sections lists them under Plugins

### Test batch (0.7.43.5.9): filled fields, even segments, the drawn tooltip and one set of icons

- [ ] The panels' text fields, the search fields, the dropdowns, the stepped number fields, the colour picker's numbers and the date picker's time stand filled with a thin line under them, in a dark and a light theme; a frame shows only while a field is focused
- [ ] A segmented choice in a panel (Alignment: Left, Centred, Right) gives each part the same width, none cut, at «Text size» 200 % too
- [ ] Rest the pointer half a second on a top-bar tool: a tooltip in the admin's own look names it and its shortcut; moving on to the next tool shows the next tooltip at once
- [ ] Move the pointer from a tool down onto its tooltip: it stays open; move away and it closes
- [ ] Tab through the top bar: each tool shows its tooltip as it is focused; click into a text field: no tooltip shows; type in a field reached by Tab: its tooltip closes
- [ ] With a menu or a dialog open and a tooltip showing, Escape closes the tooltip alone; a second Escape closes the menu
- [ ] Drag a block, a slider or a row: no tooltip appears while the button is held
- [ ] Nowhere in the admin or on the canvas's bars does the browser's own pale title box show, the image and video blocks and the side menu's grip on the canvas included
- [ ] At «Text size» 150 % the tooltips are larger with the rest of the admin, and over the canvas they keep the admin's size; at «Corners» Full a two-line tooltip keeps square-ish corners
- [ ] The bin's tooltip changes to «Press again to delete» on the first press while the pointer rests on it
- [ ] With a screen reader, the canvas bars' icon buttons (move, phone, bin, front, back, duplicate, the section's layout and save) and the colour picker's close, eyedropper and swatches read their names
- [ ] The icons in the top bar, the panels, the menus and on the canvas's bars look like one set: the same thin stroke and size; the rail's icons, the Blocks panel's tiles and the large canvas bar («Toolbar size» large) show them a size larger
- [ ] The text strip's bold, italic, underline and strike are drawn marks at the size of the others, in Norwegian too; the menu's logo and the calendar's field style show the same marks
- [ ] The help chip «?» on a block's bar and in the Legal panel, and the colour picker's «+» on the canvas, are drawn marks
- [ ] A saved colour's bin on its swatch stays small, and the canvas's pin and phone-words badges on a block keep their size

### Test batch (0.7.43.5.8): the focus ring, motion, scrollbars, sizes and shadows, and «The phone view»

- [ ] Tab through the top bar, a panel and Urd settings in a dark and a light theme: every focused control shows the ring, a dark band inside a white one, and rows in lists show it inside their edge
- [ ] Click into a text field: the ring stands round it; in a stepped number field, the colour picker's numbers and the command palette's search it stands round the whole field
- [ ] Select a block on the canvas and Tab to its bar: its tools show the same ring, inside the clusters in the «By area» look
- [ ] With the computer's high contrast (forced colours) on: the focus ring's outline stays, and the panels' filled fields and an open nav card show a border
- [ ] With reduced motion on in the computer: nothing slides, grows or turns; hover colours still fade; menus, folds and dialogs open and close at once
- [ ] Menus, pop-ups and folds open and close in about a quarter of a second; a dialog fades in and out
- [ ] The scrollbars are thin, and their thumb is clearly visible on the panels and on the Background in light and dark, Ember's light version included
- [ ] «Density» Compact makes the panels' fold heads, link rows and switch rows 32 px, Comfortable 40; on a phone or tablet 44 and 48
- [ ] The panels' and top bar's words read at 14 px and the panel titles at 16 px in the computer's own font; figures in a column line up; shortcut keys and web addresses stand in a fixed-width font
- [ ] On a touch screen an icon button answers a tap a little outside its drawing
- [ ] «Corners» None and Full change the canvas's bars and menus too: «Accent squares» stays near square, «Large and round» stays round, the capsules keep their round ends, and the bars' shadow matches the menus'
- [ ] Urd settings, «The phone view»: «Plain» shows the page with small corners and no frame, «Outline» the phone's frame, «Outline with island» adds the status bar, island and home bar with the page starting under the bar
- [ ] The three phone looks at a set phone size and with «Phone, no height»: in each, a selected block's bar and menu stand at the block

### Test batch (0.7.43.5.7): the admin's type

- [ ] The admin's text stands in the computer's own font (Segoe UI on Windows, San Francisco on a Mac, the desktop's font on Linux), in the panels, the windows and the canvas's bars alike
- [ ] Nothing in the top bar, the panels, the element menu, the windows or the canvas's bars and menus reads tiny; small labels read at 12 px with a little air between letters and words
- [ ] Group labels read in sentence case: the tab groups (This page, The site, System), the element menu's groups, the command palette's (Ctrl+K), Urd settings' side, and the add-block menu and the section presets on the canvas
- [ ] A help «?» (Legal, Terms of sale, the keeping of orders): the card reads at 16 px, about 55 characters a line, and a long card scrolls inside the window
- [ ] The phone view's order numbers read clearly in their circles
- [ ] Urd settings, the toolbar look «Small captions»: each tool's word shows whole; with «Toolbar size» Small the words still read at full size
- [ ] Theme, Colours: each colour's code stands under its swatch without running into the next, in light and dark
- [ ] The date picker's weekday names start with a capital in nb and en-GB
- [ ] Updates, the release notes: emphasised words stand in bold, never in italics

### Test batch (0.7.43.5.6): «Density» and «Corners»

- [ ] Urd settings, «Look and language», «Density»: Compact brings the rows of Urd settings closer, in the window and in the docked panel; Comfortable gives them back their room
- [ ] On a phone or tablet, Compact makes the rows of Urd settings a little closer than Comfortable, never smaller than a finger's target
- [ ] «Corners»: None, Small, Medium, Large and Full each round the top bar's buttons, the tabs, fields, dropdowns, the segment buttons, the panel's folds, the element menu, the confirm window and the command palette (Ctrl+K)
- [ ] At «Full»: a text field, a page's row in Pages, a list's row and the command palette's rows keep softly rounded corners, never an ellipse; the menus and windows round to 24 px
- [ ] The segment buttons have the controls' corners and edge at the default Medium
- [ ] Reload: Density and Corners stay as chosen; in nb and tr their words read in that language

### Test batch (0.7.43.5.5): «Text size», the admin's chrome from 100 to 200 %

- [ ] Urd settings, «Text size»: drag to 150 % and let go; the top bar, the tabs, the panel, Urd settings itself and the toasts grow, while the page on the canvas keeps its zoom
- [ ] At 150 % and 200 %: open a dropdown, the colour picker, a tab's menu, the right-click menu on the canvas and the text strip while typing; each opens at its button or its text, inside the window
- [ ] Select a block at 200 %: its bar and handles on the canvas grow with the size and stand on the block
- [ ] At 200 % in a narrow window: the top bar folds its clusters into menus and stays one row; the shape window, the picture editor and the design picker take their one-column layout
- [ ] Drag a row in a list and a block on the canvas at 200 %: the drag and the snapping land where the pointer is
- [ ] The welcome window at 200 % in a short window scrolls to its buttons
- [ ] Reload: the size is kept; back at 100 % everything stands as before

### Test batch (0.7.43.5.4): «Custom», the admin's own colour theme

- [ ] Urd settings, «Colour theme», «Custom»: five colour rows appear under it with the theme in use's colours, «Light and dark» hides, and the whole admin keeps the same colours
- [ ] Change each of the five colours: the admin follows at once, and the colour picker there shows no opacity and offers no colour sets
- [ ] The chips under the rows: each shows its figure, a mark and «Passes» or «Fails»; a text colour close to the panels makes «Text» fail, and a light Background with dark Panels makes «Status colours» fail
- [ ] Reload the admin, and switch the computer between light and dark: Custom keeps its colours
- [ ] Choose another theme and Custom again: Custom's own colours come back
- [ ] In nb and tr the rows and chips read in that language

### Test batch (0.7.43.5.3): every admin colour on the tokens, the light versions following the computer

- [ ] On a light computer with «Colour theme» on System, the admin opens in the theme's light version: the panels, fields, menus, windows and the canvas's bars read cleanly, with clear edges on fields and buttons
- [ ] Switch the computer between light and dark with the admin open: it follows at once
- [ ] In a light version the area round the page, the loading cover and the phone's frame stay dark, with light marks on them and the cover's runes in the accent
- [ ] A removal in a light version (a bin, «Delete», «Discard drafts», «Undo the publish», the confirm window's red button, a bin on the canvas): the clearer red with white words
- [ ] The status pills (a page's warning, the legal mark, the import's new, changed and refused) read clearly in light and dark
- [ ] With «Dark» chosen on a light computer, a site that follows the visitor's light or dark shows its light version in the canvas
- [ ] The colour picker's spectrum, knobs and checkers and the picture editor's crop and knobs look as before in light and dark

### Test batch (0.7.43.5.2): the admin's colour themes on one set of tokens

- [ ] Urd settings, «Colour theme»: each of the eight themes, Heather among them, colours the top bar, the panels and the canvas's bars in its dark version, and a theme chosen before the update opens as it was
- [ ] «Light and dark»: «Light» shows the theme's light version in the top bar and the welcome window, with the area round the page still dark; «Dark» keeps the dark one; «System» shows the dark versions for now
- [ ] «More contrast», «On»: the text turns pure white in dark and pure black in light, with quiet text and edges clearer; with the computer's own «more contrast» on, «Follow the computer» does the same
- [ ] «Selection colour»: a selected block is outlined in blue in every theme, and so are the marquee and the resize handle; «Theme accent» draws them in the theme's accent
- [ ] Reload the admin: the theme, «Light and dark», «More contrast» and «Selection colour» stay as chosen
- [ ] In nb and tr the new rows and their «?» read in that language

### Test batch (0.7.43.1.1): sign-in only for the logins on the site's list

- [ ] On a deployed site, sign in with a GitHub account on the site's list (`ALLOWED_LOGINS`): the admin opens signed in, with the login in the top bar and no warning beside it
- [ ] Sign in with a GitHub account that is not on the list: after GitHub's own page the admin comes back signed out, with «This GitHub account does not have access to this site. Ask someone who has access to add you.», and the address holds no `?signin=refused` after it
- [ ] Take a signed-in login off the list in Cloudflare and deploy: at the next reload of the admin that login is signed out with the same message
- [ ] «Log out» signs out as before, and a new sign-in with a listed login works after it
- [ ] In nb, tr and nn the message reads in that language
- [ ] On the local server the admin opens as before, without a sign-in

### Test batch (0.7.10.36): the line's mark at the size of its word

- [ ] A line with a word and a drawn icon as its mark, and another with a character: each mark at the word's size, no longer a quarter larger than it

### Test batch (0.7.9.6.1): the line's styles, its mark and an own colour

- [ ] A line shape, «Line style»: Solid, Dashed, Dotted and Double each draw on the page as they show in the menu; Double at thickness 1 draws two lines with a gap, and the fold reads «3 px»
- [ ] An arrow: its shaft takes the style and its head stays solid
- [ ] A line's mark: pick a drawn icon, then a character; each takes the other's place, the bin takes it away, and Ctrl+Z after a later change on the same block undoes only that change
- [ ] A line with a word and a mark: the mark stands before the word in the line's colour, and a screen reader reads the word only
- [ ] «Colour» on each of the five shapes: a theme colour, «Text on accent» and a colour of your own; the fold names each, and an own colour stays the same in dark mode
- [ ] A line made before (no style set) looks as it did
- [ ] In nb and tr the line styles and the mark's row read in that language

### Test batch (0.7.0.112): «Expand all groups» with folds one at a time, «Keep mine» on files that go together, and one amended file per ADR

- [ ] Urd settings, «The element menu», «Folds»: «One at a time». In Selection settings, «Expand all groups» opens every fold and its button turns; «Collapse all groups» closes them all; after that, opening a fold closes the one that was open, as before
- [ ] With «One at a time», «Expand all groups» on one block and then a click on another block: the other block's folds open one at a time
- [ ] At an update where a function imports a new file in `functions/_lib/`: «Keep mine» on that file ticks the function too, and the file's tooltip names it; unticking the function unticks the file, and the function's tooltip names the file before the press
- [ ] At an update that deletes a file in `functions/` that a function you keep imports: «Keep mine» on the function ticks the deleted file too, and the function's tooltip names it
- [ ] On GitHub, `docs/adr/amended/` holds one file per ADR, its newest section first; the «amended/» link in an ADR's status line opens that file, and a link to an amendment from CHANGELOG opens at its section

### Test batch (0.7.0.111): the guide lines, a drag's lines and their colours, and four admin fixes

- [ ] With Guides on: eleven lines on the desktop, the quarters, thirds and half dashed and the rest dotted, each with its share once at the top of the page; a section with its own content width shows its own shares at its top; on the phone, the quarters
- [ ] Where two sections of one width meet, the lines run on unbroken, with no longer dash at the seam
- [ ] Zoom in on a guide that falls on a grid line (the middle): the two are one line; a block's top handle, its centre line and the 50 % guide stand on one line when it is centred
- [ ] Drag a block until its middle lines up with another block's middle: one line through its middle, on to that block with a small notch on its edge, and none past the dragged block's own edges; both middles lined up: both lines and a dot
- [ ] Drag a block until an edge lines up with another block's edge: one line along that edge across both blocks
- [ ] With Guides on, drag a block to the page's middle: the 50 % guide turns the snap colour down the page with its tag, the other guides dim, and the dragged block stands over them; a block also snaps to 33 % and 67 %
- [ ] Drag a block to equal space above and below: each space shows a measure with its size, standing on a guide where one lies inside the block's width; with «Gaps drawn as» on «Boxes», square dashed boxes with L-shaped corners and the size in the middle
- [ ] Urd settings, «Editing»: «Gaps drawn as», «Guide colour» (six tiles), «Guide strength» under it and «Snap colour», in the desktop and the phone view; each choice shows on the canvas at once, Strong clearly stronger than Medium
- [ ] «Snap colour» on a site whose accent is pink: Auto's tooltip says Cyan, the canvas draws Cyan, and Magenta carries the two rings, its tooltip naming the site's colour; with «Guide colour» on Magenta, Auto moves off Magenta
- [ ] On a dark site the snap colour is the lighter shade and the tags' numbers read in dark ink
- [ ] In nb and tr the four settings, their choices and tooltips read in that language
- [ ] The panel's fold buttons: the double arrows are centred, «Expand all» is the size of the fold button, and the button that folds the panel away stands in the sidebar and rail layouts
- [ ] The image editor: «Cancel» beside «Done» closes it without changing the picture

### Test batch (0.7.10.33): reading windows in Updates, and a test update on the local server

- [ ] On the local server (`python3 dev-server.py`), Updates shows «Test update» with three cases made from the site's own files; «Update to …» asks its question and then says «A test update writes nothing», and no dot or pill outside the panel tells of the made-up version
- [ ] «Read the release notes» opens a window with the release's name, its date, the Note box and the folds; Escape, the cross, Close and a press outside close it, and the focus returns to the button
- [ ] «An update»: «Security headers» stands first under «Optional files» with its first change in words; «See what changes» opens the window with «What this update changes», «Kept from your file», the table of what the pages may load (the kept host marked «yours») and «Other rules»; «Show the file as written» shows the file, and «Show it in words» the words again
- [ ] «By hand»: the amber card shows what the new file brings, and «See what to change» opens the window with «Yours, which stays» and three numbered steps; «Copy» copies the line and says «Copied»
- [ ] «Headers only»: the card with «Update the security headers» stands under «This site runs the latest Urd version»
- [ ] In nb and tr the cards and windows read in that language, the rules' sentences included
- [ ] The file rows show their paths whole, broken after a slash, and «will be deleted» on one line; the Update button stands under «Engine files»; in the windows, Close and the Update button are the same size
- [ ] On a published site, at the next release: the same cards and windows with the real check, «Open _headers on GitHub» opens the file for editing in the site's repository, and the panel never shows «Test update»
- [ ] On a published site whose `_headers` holds a rule of its own and a word added to the HTTPS line: the steps by hand keep both, and ask for nothing the file already holds

### Test batch (0.7.0.110): the security headers in the update

- [ ] A site on 0.7.12 whose `_headers` is the 0.7.11 release's: Updates shows the dot, its tooltip reads «The security headers can be updated: open Updates», and the panel offers «Update the security headers» under «Security headers»; after «Update» in the question, the site's `_headers` holds the HSTS line and the dot is gone
- [ ] The same with a host added by hand to `connect-src`: «Kept from your file» lists it, and the file written holds both the HSTS line and the host
- [ ] The same with `X-Frame-Options` changed by hand: Updates shows no dot and offers nothing for the file
- [ ] With the offer open in Updates, change `_headers` by hand in the repo, then press «Update the security headers»: the panel says the repository changed and checks again, and the file stays as you left it
- [ ] In the next version update with an unedited `_headers`: «Security headers» stands first under «Optional files», the question before the update says the security headers are updated too, and «Keep mine» crosses it out and leaves the file as it was
- [ ] In the next version update with an edited `_headers`: «Security headers» shows its warning and the text to copy by hand, as before

### Test batch (0.7.0.97-0.7.9.5p): release 0.7.12

- [ ] A product block with «Title lines» at 2: on the published page a long title shows two lines ending in an ellipsis, and Tab to the title shows its focus ring whole
- [ ] A collection entry's text with a link in its third paragraph, «Text lines» at 2: Tab to the link, and the text shows whole while the link has the focus
- [ ] «Terms of sale» with a heading colour and a heading font set: a Heading 4 under a Heading 3 takes the same colour and font, with room above it
- [ ] In the image editor, turn a picture a quarter, choose «Free» and drag the frame's bottom edge up: the block gets shorter, not narrower, and the page shows the part cropped; mirrored with «Flip», a side dragged in shrinks the frame from that side
- [ ] In the image editor the picture's tooltip no longer offers a click beside the frame, and with a fixed shape a handle's tooltip says it crops at the frame's shape
- [ ] In the image editor, open the overlay's colour, move to a colour with the arrow keys and press Enter: the colour is picked and the editor stays open
- [ ] On the phone, two blocks under each other in the left cells of a two-column row: drag the lower one 12 px down over its place, and it stands 12 px lower on the published page
- [ ] On the phone, a flowing block right under a pinned one: dragged up over its place, it stops at the pinned block's edge
- [ ] A video block playing its own file with an overlay: «Strength» stops at 80 %, and the player's controls stay in sight
- [ ] With the admin theme on Well, Gold, Purple, Aurora or Ember: Publish under the pointer keeps its accent fill with a ring, the count on it reads clearly, and so do «Done» in the image editor and a chosen chip in the element menu
- [ ] On Well or Gold, the pin badge on a block pinned while scrolling reads clearly on the canvas
- [ ] After the update, a site on 0.7.11 opens and publishes as before, and its Updates panel offers 0.7.12 with the «Security headers» note showing the HSTS line

### Test batch (0.7.9.5): heading levels, text in columns and card lines

- [ ] In a text, the text bar's level list offers Paragraph and Heading 1 to Heading 6; a line set to Heading 5 is an `<h5>` on the published page, and with the caret in it the list shows «Heading 5»
- [ ] On the published page an H4 is a little larger than the body text, an H5 the same size, and an H6 the same size in small capitals; none is smaller than the body text
- [ ] A long heading breaks into lines of even length, and a paragraph does not end on a lone word (in Chromium or Safari); the menu's links still stay on one line
- [ ] A plain text set to 3 under «Columns» stands in three columns in a wide box, in fewer as the box is made narrower, and in one on a phone; «Space between columns» shows only with more than one column and changes the gap
- [ ] Columns set 2, then 1, then 3 draw three columns with the gap «Space between columns» shows
- [ ] A heading 5 or 6 at the top of a text stands at the box's top edge, without extra room above or below it
- [ ] The «Terms of sale» block's menu offers no «Columns»
- [ ] On a collection block and a product block, «Title lines» and «Text lines» under «Lines» in Style keep a card's title and text to that many lines, ending in an ellipsis; emptied, they show them whole
- [ ] On the canvas, a clamped product title or text shows whole while it is typed in, also with the text bar's size field in use, and is clamped again after; the product's quick view shows the whole title and text
- [ ] A collection entry's text of several paragraphs, clamped to 2 lines, shows two lines ending in an ellipsis in Chromium, Firefox and Safari
- [ ] A heading 5 in a product's description is the same size in the editor and on the published page

### Test batch (0.7.0.109): text on the accent in the admin

- [ ] With the admin theme set to Well or Gold in the top bar, the words on the accent read clearly: a chosen segment, the element menu's chosen chips, the «Done» button in the image editor, a badge and the mark picker's chosen tab; with Grey or Dusk they stay white
- [ ] In the text bar, the «A» on the highlight in the site's accent reads clearly on a dark and on a light site accent
- [ ] In the Theme panel, turning the accent's text colour off «auto» fills it with black or white, the one that reads better on the accent
- [ ] An admin dialog, such as the shortcut sheet, fades out and closes without a lingering empty moment

### Test batch (0.7.0.102): spoken statuses, the growing description and the basket's count

- [ ] With a screen reader on (NVDA, VoiceOver or Orca) in a browser that has `ariaNotify`, a status in the editor is spoken as it shows, such as «Undone» after an undo; an error is spoken ahead of what was queued
- [ ] In the Site panel, the description grows downwards line by line as it is typed and shrinks again as it is cut
- [ ] The count on the cart block's badge and on the menu's basket stands in the middle of its pill, also with the site's font set to Courier New
- [ ] A cart block on a page with an empty basket shows no badge; adding a product shows it with the count

### Test batch (0.7.0.101): the slideshow under reduced motion

- [ ] With reduced motion on in the system, a gallery in its slideshow view and a section with an «Image gallery» background change picture without the cross-fade, also when the slideshow is paged by hand; with it off they fade as before

### Test batch (0.7.0.100): HSTS

- [ ] After the push and the deploy, a page of the demo answers with `Strict-Transport-Security: max-age=31536000` (the browser's network panel, or `curl -I`)
- [ ] A site on the earlier `_headers` shows the «Security headers» note in Updates, the file it shows holding the new line

### Test batch (0.7.9.4): the image looks, the phone canvas, the crop and the menus

- [ ] An image block set to «Multiply» under Blend in its Appearance blends with the section's background on the published page; «Strength» under it fades the blend, and in the editor the block's bar and handles are never blended
- [ ] The Blend list opens with the chosen mode in its middle, stays open after a choice so the next can be tried, and closes at a press outside it or Escape; no option shows the Blend row's tooltip
- [ ] A video block playing its own file takes an overlay with a colour and a strength in its menu, shown on the published page; the image editor on a video's cover offers an overlay too
- [ ] In Urd settings each option of «Folds» and «Settings in a group» shows a tooltip of its own, and in a browser that never chose, «Settings in a group» stands on «Added as needed»
- [ ] In a section background's layer card, a colour picker stays open while the mouse drags in it, the colour changing live; Escape in the element menu closes an open list or colour picker first and the menu at the next
- [ ] The live phone beside the canvas shows «Scroll together» as pressed while it is on
- [ ] On the phone canvas, a flowing block let go in the empty room below the blocks is pinned there with the section as tall as before, the other pinned blocks stay where they stood, and a tall calendar pins as soon as its edge leaves the other blocks
- [ ] A block dragged freely on the phone shows the snap lines, which follow it without lagging behind; Ctrl or Cmd lets it move freely
- [ ] Dragging a pinned block on the phone shows a dashed frame behind it on the row it will land on, and the section keeps its height during the drag
- [ ] Two blocks selected on the phone with Shift and a click move together when one is dragged: flowing blocks land together in the order, pinned ones the same distance, and one undo puts all of them back
- [ ] A flowing block dragged a little down over its own place on the phone shows a striped band with the gap's size, and let go it keeps its place and its group with more room above it; dragged up the room shrinks to none, each drag one undo step, and the published page on a phone shows the same space
- [ ] In the image editor, an edge handle moves its own side and a corner both; on «Free» the image block takes the crop's shape with the picture staying where it is on the page, and Shift at a corner keeps the shape
- [ ] Cropping one edge leaves the other axis exactly where it was, during the drag, after it and after «Done»; a corner drag follows the mouse smoothly; a click beside the frame moves nothing, and a drag from beside it moves the frame by as much as the mouse
- [ ] In the phone view, cropping an image pinned on the phone shows no jump as the handle is let go, and after «Done» the block on the phone shows the same part of the picture as the dialog did
- [ ] Enter closes the image editor with «Done» right after it opens, after a crop, and after a look or Compare was clicked; in a number field Enter takes the number and the editor stays; Compare reached with Tab compares while Enter is held

### Test batch (0.7.37.5.2-0.7.0.96p): the push preparation's fixes

- [ ] Before the next release is tagged: sign in once through an OAuth App (a throwaway one with the local server, or a site still on one) and check the login, which now asks GitHub for `offline_access`, goes through and the editor opens signed in
- [ ] With reduced motion on in the system, a section with an «Image gallery» background in a moving style (Travel, Breathing, the cross-fade, the bounce) stands still from the first moment, turned on while the page is open too
- [ ] Opening the editor on a page with a product, collection or calendar block whose phone height was never measured, the canvas's cover lifts as soon as on any other page, and the block's phone height is filled in after
- [ ] An update from the Updates panel and an undo of the last publish from History go through when the sign-in is due to renew within a few minutes
- [ ] In Urd settings, the tooltip of «Grid cell size» says a section sets its own grid in its menu, and the section menu's own grid slider has its plain tooltip

### Test batch (0.7.0.96): the phone order column, the grid in Urd settings, and the settings list by click

- [ ] With «Phone panel» on «Order on the right», switching to the phone view with another panel open (Pages, Site) shows «Blocks in their order» at the stage's right; back on the desktop it goes, and stands again while the Phone panel is open
- [ ] The panel strip has no Grid tab; in Urd settings, «This site» shows «This site» and then «Grid», marked Shared, with «Grid cell size» as a slider in the accent and «Snap to grid»; «Editing» shows «Grid drawn as» with pictures of Lines, Dots and In a drag
- [ ] Dragging «Grid cell size» and switching «Snap to grid» off change the grid on the canvas at once, and both are kept after a publish and a reload
- [ ] A search for «grid» in Urd settings finds all three grid settings
- [ ] In the Urd settings list, a section opens at a click and folds only at a second click on it; resting the mouse on a section or on the list's scrollbar opens or closes nothing, two sections can stand open together, and scrolling the settings folds nothing
- [ ] With the sidebar of words and «Folds in the sidebar» on hover, resting the mouse on a word near the sidebar's scrollbar opens its folds once, without flickering

### Test batch (0.7.39.3): the cover's drawing at once

- [ ] On urdweb, opening the editor and switching pages shows the cover's drawing together with its dotted ground, with part of it already drawn, never the ground alone first
- [ ] With the Runestone look, the sparks rise from the moment the drawing shows

### Test batch (0.7.39.2): the canvas's loading cover

- [ ] Opening the editor, the canvas shows its dotted ground with the rune circle drawing itself as the page loads, and the page appears whole as the cover fades; no block comes in after the rest
- [ ] With the live phone on, it shows the same cover until its page appears whole
- [ ] Switching pages from the page switcher, from a link on the canvas and in the phone view covers the canvas until the new page appears whole; switching away and straight back does the same
- [ ] In Urd settings, «Canvas loading» under Look and language shows a picture of Rune circle, Runes carved, Tiles and Runestone; each chosen shows on the next page opened, and the choice is kept after a reload
- [ ] In the phone view, the cover keeps the phone's rounded corners, and its dots run on from the ground around the phone
- [ ] With reduced motion on in the system, the drawing stands whole and still, and the cover comes and goes without fading
- [ ] On urdweb, signed in, the canvas stands sooner after the editor opens than the 2.3 s measured after 0.7.37.4.3

### Test batch (0.7.39.1): the canvas draws the open page first

- [ ] Opening the editor on each template page shows the page on the canvas as before, menu, footer and every block in its own design, and the live phone shows it too
- [ ] Right after the editor opens, a block of a kind the page does not hold (a map, a form, a gallery) added from «+ New block» stands at once in its own design, fitted to its content, never as a grey box with its type's name
- [ ] Right after the editor opens, a block's design picker shows a preview of every design
- [ ] Right after the editor opens on a page without pinned blocks, turning on «Pin on scroll» for a block pins it as the canvas scrolls
- [ ] Switching pages, switching to the phone view, and changing the site's colours or turning the footer on, right after the editor opens, each draw as before
- [ ] With a language pack for another language enabled (Swedish on a Norwegian site), the canvas does not flicker or jump as the editor opens
- [ ] In DevTools' network list for the canvas frame, the block modules of types the open page does not hold are fetched after the frame's urd-ready, not before the canvas shows

### Test batch (0.7.38.3): a hidden menu loads no basket

- [ ] With a page unticked under the Nav panel's «Show nav on pages» and «On the pages without it» set to «Hidden», that page shows no menu, and DevTools' network list shows no shop.js, nav-cart.css or nav-launcher.js; set to «Pull tab», the tab opens the menu with its basket as before

### Test batch (0.7.38.2.4): the menu's launcher with the site that shows it

- [ ] A site with the launcher on shows its button and its shortcuts as before, in each of its views, on the bar, a floating bar and a side menu: the grid opens and closes, a shortcut followed closes it, and Escape closes it
- [ ] On a phone, the launcher's shortcuts stand at the foot of the menu, the rest behind «Show more»
- [ ] In the editor, switching on «Link launcher» in the Nav panel shows it on the canvas at once
- [ ] On a site with the launcher off, DevTools' network list shows no nav-launcher.js or nav-launcher.css

### Test batch (0.7.38.2.3): the gallery's ribbon with its view

- [ ] A gallery in each view (Grid, Carousel, «Slideshow (advances automatically)», Ribbon, Mosaic, Polaroid) looks and works as before on the desktop and on a phone: the ribbon rolls and pauses, the slideshow advances and its pause button works, the mosaic and the polaroids keep their layout, and a picture opens in the lightbox
- [ ] A gallery whose «Phone design» is Ribbon rolls on a phone
- [ ] In the editor, switching a gallery to Ribbon shows the band at once
- [ ] A section with an «Image gallery» background looks and moves as before in each of its styles
- [ ] On a page with a gallery whose view and «Phone design» are both other than Ribbon, DevTools' network list shows no gallery-ribbon.js, ribbon.js, ribbon.css or gallery-layout.js

### Test batch (0.7.38.2.2): the contact block's map with its design

- [ ] A contact block in each design looks as before on the desktop and on a phone, its legal line included; in «With a map» the map stands behind its cover and loads on a press
- [ ] A contact block whose «Phone design» is «With a map» shows the map on a phone
- [ ] In the editor, switching a contact block to «With a map» shows the map's cover at once, and a site without a point says where to set one
- [ ] The checkout's seller line shows the legal name and organisation number as before
- [ ] On a page with a contact block in another design than «With a map», DevTools' network list shows no contact-map.js, osm.js or map.css

### Test batch (0.7.38.2.1): the document designs with their design

- [ ] The privacy page and the terms of sale in each of its designs (Long read, Contents at the side, At a glance, Questions, Numbered clauses) look and work as before on the desktop and on a phone: the contents, the folding questions, the numbered clauses and a withdrawal form's print button
- [ ] With reduced motion asked for in the system, opening a question on a privacy page or terms of sale drawn as Questions shows its answer at once, without the slide
- [ ] In the editor, adding the terms of sale and switching its design in the design picker show the design at once; typing in terms drawn with contents keeps the contents in step with the headings
- [ ] On om-oss, DevTools' network list shows no doc-look.js, doc-look.css or text.css; on personvern it shows doc-look.css

### Test batch (0.7.38.1): the boot's features by what a page holds

- [ ] Every page of the site looks and works as before on the desktop and on a phone: the menu with its basket count, the footer, the back-to-top button, the pinned blocks on om-oss and shop, and the animations and the wave divider on kaker
- [ ] With an empty basket the menu's basket shows no count, and adding a product shows it
- [ ] A site with contact details shows its contact column and legal line in the footer as before
- [ ] In the Site panel, giving the back-to-top button a shape of its own shows that shape on the published page and in the editor
- [ ] The footer's newsletter form, where a site has one, shows its confirmation and refuses an address that is not one
- [ ] In the editor, adding an animation, a divider, a pinned block or a footer form shows it on the canvas at once
- [ ] The draft view (?draft=1) shows the drafted collections' entries
- [ ] On the front page, DevTools' network list shows footer.css, totop.css and nav-cart.css, and no sticky.js, divider-model.js, animations/core.js, shape-model.js, contact-model.js or collections.js

### Test batch (0.7.37.6): unused code, words and CSS removed

- [ ] Every panel of the editor shows its words as before in nb, English and Turkish, the Nav panel's rows and the phone's menu settings included, with no raw key showing
- [ ] A site with the Swedish language pack shows its editor and its pages in Swedish as before
- [ ] Turning a plugin on and off in the Plugins panel loads and unloads it in the preview as before

### Test batch (0.7.37.3.16): each block's CSS with its code

- [ ] Every page of the site looks as before on the desktop and on a phone, the blocks' designs, the gallery, the contact block and the shop included
- [ ] On a page without a shop block, the menu's basket opens its drawer as before
- [ ] A section with a slideshow background shows its pictures as before
- [ ] A calendar with small or large finding tools (Style) shows them at that size in every design, and a cancelled past event stands dimmed under «Earlier»
- [ ] In the editor, every block looks as before on the canvas, an empty gallery shows its note, a space block shows its height, and a side menu's edge can be dragged
- [ ] On om-oss, DevTools' network list shows base.css, the sheets of its blocks (text.css, button.css, image.css) and the menu's basket's (cart.css), and no other block sheet

### Test batch (0.7.37.3.15): the editor's own rules out of base.css

- [ ] In the editor, the canvas's colour picker (the text bar's colour) looks and works as before, its saved colours and the eyedropper included
- [ ] Selecting several blocks shows the set's bar as before, on the desktop and in the phone view
- [ ] The section seams, the first seam under a floating menu, the cursor while a section's edge is dragged, and the canvas without a scrollbar are as before
- [ ] A visitor's page looks as before

### Test batch (0.7.37.3.14): the shop pages on a phone, and the calendar loaded by what it draws

- [ ] On the deployed site on a phone, /shop/ and /shop-fp/ stand still while their products come in: the questions and the footer below do not jump
- [ ] In the editor, a page whose product, collection, calendar or privacy block has no phone height stored (`mobileHeight` missing in its page file) waits to be published a moment after it opens; published, it stands still on a phone
- [ ] Every calendar design looks and works as before on the front page and in the editor's design picker, on the desktop and on a phone: the views, the switcher's week and month, the phone designs and the event card
- [ ] An event's card opens at the first press, also right after the page has opened
- [ ] In the editor, a calendar's words are written in place, its help chip shows, the example-events button switches them, and «+ New block» lists the calendar's views and designs
- [ ] On the front page, DevTools' network list shows calendar.css, calendar-next.css and calendar-time.css, and no other calendar sheet and no calendar-edit.js

### Test batch (0.7.37.3.13): the notes beside the code corrected

- [ ] Every page of the site opens and draws as before, on the desktop and on a phone, the menu, the basket, the pinned blocks and the footer included
- [ ] The editor's preview and a page from an older Urd open as before

### Test batch (0.7.0.95): the menu, the page and its background together

- [ ] On the deployed site, on a phone (or a desktop browser's slowed phone), the menu, the first section's content and its background appear in the same moment on the front page, kontakt and om-oss
- [ ] A page whose first section has a picture as its background shows it with the page, not after; a page change through the menu does the same
- [ ] The editor's preview draws the menu and the page as before

### Test batch (0.7.37.3.12): the shop, the footer, the contact details and SEO with short comments

- [ ] The basket keeps its products across pages and the checkout sends the order as before; «Back to top» appears and works as before
- [ ] The footer shows its designs, contact details, legal lines, links and call to action as before; the contact block and the collection views draw as before
- [ ] A page's title, description and share picture in the page source are as before

### Test batch (0.7.37.3.11): the push, the migrations, the theme, the animations and the pinning with short comments

- [ ] Blocks whose content grows push the blocks below as before, on the desktop and on a phone; a page from an older Urd opens as before
- [ ] The theme's colours, light and dark mode and a section's own colours show as before; the animations play as they did, entrances and pointer effects included
- [ ] Blocks pinned on scroll and docked to the screen behave as before; shapes, section dividers, the privacy page and the terms of sale draw as before

### Test batch (0.7.37.3.10): the boot, the languages and the plugins with short comments

- [ ] Every page opens as before, and moving between pages (a link held over, then pressed) is as quick as before
- [ ] A jump to a spot on a page (a link to `#name`) lands below the menu, and a reload keeps the place
- [ ] The site in another language (English, Swedish from its plugin) shows its words and dates; the editor in another language shows its own
- [ ] A saved draft looked at (the draft view) and the editor's preview show the drafts, and the published page counts visits as before

### Test batch (0.7.37.3.9): the menu's code with short comments

- [ ] The menu works as before on the desktop and on a phone: its designs, submenus (opening on hover and on a press), the phone's menu and sheet, the tuck tab, the light and dark toggle, the basket, the link launcher, the announcement strip and the side column

### Test batch (0.7.37.3.8): render.js with short comments

- [ ] The pages draw as before on the desktop and on a phone: sections, backgrounds, blocks pushed by content that grows, blocks pinned on scroll and on the phone
- [ ] In the editor, dragging and resizing blocks, the phone view and its layouts behave as before

### Test batch (0.7.37.3.7): base.css with labels

- [ ] Every page of the site looks as before, on the desktop and on a phone, the menu, the footer and «Back to top» included
- [ ] The editor looks and works as before, its canvas, panels and menus included

### Test batch (0.7.37.3.6): the privacy model off the boot, the gallery code off the pictures

- [ ] The front page's calendars, map and pictures show as before, and the calendars still fill from their feeds
- [ ] The privacy page lists what the browser keeps with its minutes (pages fetched ahead 5 minutes, calendar feeds 10 minutes), as before
- [ ] Hover a link to another page, then press it: the page opens at once, as before
- [ ] In the editor, the Legal panel shows what the site keeps and how long, as before
- [ ] Pictures, picture backgrounds, slideshows, galleries and ribbons look as before, a picture's tone (Mono, Sepia and the rest) included, and an empty image or slideshow background shows its example picture in the editor

### Test batch (0.7.37.5.3): renewed logins through either app, and the corrected guide

- [ ] On urdweb, log out and log in: the login goes through, and the editor still publishes more than eight hours later without logging in again
- [ ] After the next release, on urd-web (still on its OAuth App), log out and log in: publishing works, and still does more than eight hours later without logging in again
- [ ] The setup guide (en-GB and nb) names every button and field as GitHub and Cloudflare show them
- [ ] In urdweb's GitHub App (General), untick «Expire user authorization tokens» and save, log out and log in, then open `https://urdweb.pages.dev/api/github/me`: the answer holds `renewIn` where GitHub honours `offline_access` beside `public_repo` for a GitHub App, and lacks it where it does not (tick the box again afterwards)

### Test batch (0.7.37.5.2): the GitHub App and the renewed login

- [ ] On urdweb, follow the setup guide's step 3 (en-GB): create the GitHub App, install it on the site's repo alone, put its Client ID and secret in Cloudflare (step 4), deploy again, log out and log in: your username stands in the top bar without a warning sign
- [ ] With the GitHub App: publish a change, save a draft in the Drafts window, open History and open Updates; each works, and Updates reads urd-template (no «could not read the template repository»)
- [ ] Log in, leave the editor for more than eight hours (open or closed), then publish: it goes through without logging in again
- [ ] Open the editor in two tabs and leave both past the renewal (about 7 h 45 min after logging in): both still publish without logging in again
- [ ] Log out: the top bar shows «Log in with GitHub», and a reload keeps it so
- [ ] A site still on its OAuth App logs in, publishes and logs out as before
- [ ] The setup guide (en-GB and nb) can be followed from the start to a working «Publish» without guessing a button or a field

### Test batch (0.7.0.93-0.7.37.5.1p): the push preparation's fix

- [ ] In the phone view, drag a block in a section that holds a calendar, then change one of the calendar's settings: the calendar keeps its drawing until the new one is in, with no loading state between

### Test batch (0.7.37.5.1): the release key, CodeQL and the plugins' trust

- [ ] After the push, the repository's Security tab lists a CodeQL analysis of the workflows (actions) beside the JavaScript one, and the CodeQL run stands green
- [ ] At the next release, the Release run waits at «Waiting for review» until it is approved under Review deployments, then syncs to `urd-template` and tags it as before
- [ ] The plugin README's «A plugin is trusted code» and the user guide's Plugins passage (en-GB, nb, nn, tr) read clearly to someone who has never written a plugin

### Test batch (0.7.37.4.5): one drawing per undo, and the hidden phone preview

- [ ] Change a block's settings, then undo and redo several times: the canvas follows each step without flashing twice, and the page stays where it was scrolled
- [ ] Change the theme or the menu, undo it, redo it: the canvas follows, the page and the menu included
- [ ] Rename the open page in the Pages panel: the menu and the canvas show the new name; undo brings the old one back
- [ ] Look at a saved draft from the Drafts window and end the look: the canvas shows this browser's draft again
- [ ] Discard drafts on a page with changes: the canvas shows the published page
- [ ] Edit a calendar or a collection block, then leave the editor alone for a minute and edit it again: its height on the phone is still measured (the block keeps its place on the phone after a reload)

### Test batch (0.7.37.3.5): calendars with the page

- [ ] Open the front page of the deployed site in a new tab: the calendars stand in their own design with the rest of the page from its first moment, with «Loading the events» (Norwegian «Henter arrangementene») on them until their events are in, and never come in after the page
- [ ] The front page shows its first content about as soon as before, and a page without a calendar as soon as before
- [ ] A page with two calendars of one feed: both fill with their events, and the browser's network list shows one request for that feed
- [ ] The editor's canvas and the design picker draw the calendars as before
- [ ] The privacy page still names the calendar's feed kept for some minutes

### Test batch (0.7.37.4.4): windows and panels loaded as they are first opened

- [ ] Open the editor on the deployed site, then open Nav, Site, Legal, Theme, Footer, Collections, Plugins, History, Updates and the settings panel in turn: each is drawn at once, with its folds as they were left
- [ ] Open the Drafts window, the Urd settings, the shortcut sheet («?»), the link editor, a design picker, the picture editor, a page's settings, the redirects and a CSV import: each opens and closes with its animation, as before
- [ ] Reload with the Updates panel open, scrolled down: it opens again with the editor, where it was
- [ ] The live phone slides in and out as it is turned on and off, the first time too, and the collections table shows as before
- [ ] Fold Drafts to its pill and reload: the pill stands as the editor opens
- [ ] Right after the editor opens, open the Footer's tab menu and press «Presets»: the Footer panel opens with the design picker; open the Nav panel at «Mobile» from its tab menu: it opens at that fold, lit
- [ ] After an Urd update, in a tab opened before it: a window not yet opened there either opens, or the status line asks for a reload, and its button reloads the editor
- [ ] The admin looks as before in the Drafts window, the Updates panel and the Urd settings: the buttons, the folds and the bin on dark red

### Test batch (0.7.37.4.3): the editor's opening

- [ ] Open the editor on the deployed site: the canvas with its editing bars comes sooner than before, and the top bar, the panels and the canvas's bars speak the admin language chosen in the Urd settings (try English, Norsk bokmål and Türkçe)
- [ ] Choose Svenska (the Swedish language pack) as the admin language: the admin and the canvas show its words
- [ ] Save a draft to the drafts branch, publish that part from another browser, then open the editor here: the part saved is gone from this browser too
- [ ] Save a draft in another browser, then open the editor here: the status line tells of the new saved draft
- [ ] Publish, and Discard drafts, right after the editor opens: the saved copies on the drafts branch go with them as before
- [ ] Press Publish twice quickly: one publish goes, and the status line says it has begun at the first press
- [ ] The Legal panel's dot and its notes stand as before a moment after the editor opens (a map or a video on another page than the one open)
- [ ] The colour picker on the canvas (a text's colour): the theme colours' names under the pointer are words, not keys
- [ ] Open the Collections panel and «My templates» right after the editor opens: every collection and template is there

### Test batch (0.7.37.4.2): copies, the theme's colours and the editor's opening

- [ ] Open the editor on a page with a background picture, with and without unpublished changes: the background shows once, with no flicker
- [ ] Drag a colour in the Theme panel: the page follows smoothly; light and dark mode and the menu's light and dark toggle still work after it
- [ ] Change the theme's font and the long-words setting: the page is drawn with them, the menu fitting its new width
- [ ] A section with a slideshow of several new pictures: selecting it and dragging its sliders feels quick
- [ ] The picture editor on a new picture: dragging the crop and the sliders is smooth, Cancel puts the picture back, and undo inside the dialog steps back one drag at a time
- [ ] Enable a plugin with blocks in the Plugins panel: its blocks draw on the canvas
- [ ] Switch between the desktop and the phone view right after the editor opens: each is drawn

### Test batch (0.7.37.4.1): the undo history and the drafts' writes

- [ ] A page with two or three new pictures not yet published: typing in a text feels as quick as on a page without them, and the text is all there after a reload made right after typing
- [ ] Undo and redo across several kinds of changes (a text, a picture, a section's colour, a collection entry): each comes back as it was, the pictures included
- [ ] Make a few changes, reload the editor: the undo button still undoes them one by one
- [ ] Delete a collection or a template, reload: it stays deleted; undo the deletion before reloading: it comes back
- [ ] Switch pages right after a change, and back: the change is there
- [ ] Publish right after a change: the change is published
- [ ] The page switcher's dot marks a page with a change as soon as it is made, and leaves it once the change is undone
- [ ] History panel: a revert of the site leaves no draft behind after its reload

### Test batch (0.7.0.94): the event card and the year wheel

- [ ] A page with a calendar, scrolled down to it: open an event; the page stays where it is, and the card stands over the calendar with nothing shaded
- [ ] The same on a phone, and in a second calendar design
- [ ] The year wheel: press a month; no box is drawn round it; Tab to a month: it is drawn thicker
- [ ] A year wheel month with more than five events: five show with «Show all N (M more)»; pressed, the whole month scrolls in a list as tall as the wheel, the button reads «Show fewer» and closes it; another month starts at five
- [ ] The editor: «Show fewer» on the year wheel can be rewritten like the calendar's other words

### Test batch (0.7.37.3.4): code by what a page holds, and the calendar's loading

- [ ] Every page of the published site draws as before, on the desktop and on a phone; DevTools' network list on a page without a calendar, map or form shows no `blocks/calendar.js`, `blocks/map.js` or `blocks/form.js`
- [ ] The editor: every block in «+ New block» and every section template can be added, and the Blocks panel lists them all
- [ ] A site with a plugin that has blocks (if one is installed): its blocks draw on the published page and in the editor
- [ ] The basket in the menu: pressed on any page it opens the drawer with the basket's lines; adding a product updates the count and the drawer
- [ ] A page with a video block, and the privacy page: the video's cover shows, and the privacy page names the video service
- [ ] The published front page: the calendar shows in its own design with «Loading the events» (in Norwegian «Henter arrangementene»), and the events fill it; no grey bars on an ordinary load
- [ ] The front page reloaded: the events show at once, without the loading note
- [ ] The editor: the calendar stays drawn as the editor opens and while other blocks in its section are edited; a new design for it shows that design
- [ ] The front page with the window resized across the phone width: the calendar never blanks

### Test batch (0.7.37.3.3): the stylesheet in three

- [ ] Every page of the published site looks as before, on the desktop and on a phone, in light and dark mode
- [ ] A page with a calendar: the calendar's loading bars show, then the calendar in its design; its event card, the week and month views and the view switcher look as before
- [ ] A page without a calendar: DevTools' network list shows no `calendar.css`, and no `preview.css`
- [ ] The editor: the section and block bars, the menus, the right-click menu, the grid, the guides, the handles and the phone view look as before
- [ ] The editor: a cards collection's entry without a picture shows «Add images» as the picture's full slot at the card's top, and a list collection's as a thumbnail
- [ ] Print a page with a calendar: the events print as a plain list

### Test batch (0.7.37.3.2): the push pass in phases, the calendar's early feed, and pictures by their place

- [ ] On the desktop, pages with texts beside pictures and buttons: every block stands where it did, a text that grows pushes the blocks under it, and resizing the window keeps them in place
- [ ] A text with «Shrink to fit» or «Both» in a narrow window: it shrinks as before
- [ ] A page with a calendar: the events show sooner than before; the week and month views and the view switcher start the week on the language's first day
- [ ] A long page with a background picture in a section far down: the picture is there by the time the section is reached, and DevTools' network list shows it fetched only as you scroll toward it
- [ ] The first section's picture (its first image block, or an image or slideshow background) loads first, with priority High in DevTools' network list; other pictures are not High
- [ ] Print a long page with background pictures far down (with «Background graphics» on in the print dialog): every section's picture is on paper
- [ ] Resize the window across the phone width on a page with a background picture far down: the picture stays, with no blank frame
- [ ] «Back to top» set to show always is there at once; set to show after scrolling, it comes after scrolling
- [ ] A link to a spot on another page (with `#`) still lands on the spot

### Test batch (0.7.37.3.1): the boot without waiting, and a footer that stays put

- [ ] On a phone (or a narrow window), open /personvern/ on the published site: the footer is not seen at the top while the page loads, and comes in under the text
- [ ] The front page, /shop/ and /kontakt/ on a phone: nothing jumps while the page loads; the light or dark mode chosen in the menu is there from the first paint, with no flash
- [ ] A site in Swedish (the language pack): the visitor's page is in Swedish from the first paint
- [ ] A page with a block from a plugin (if a plugin with blocks is installed): the block is drawn
- [ ] The editor's preview: the footer stands under the page at once, and selecting it works as before
- [ ] A footer with a video or slideshow background: on the published page it plays once you scroll to it, also on a page with a collection or the privacy page
- [ ] DevTools' network list on the published front page: no `urd.json`, `plugins/lang-sv/plugin.json` after the page is drawn, and `site.json` asked for right after the HTML

### Test batch (0.7.37.2.2): the payment rules and feeds that can run nothing

- [ ] A checkout page offering Vipps, a card and PayPal on test keys: each button takes a test payment as before, and the receipt names the buyer with the total charged
- [ ] Change a product's price and publish, while a basket from before holds it: «Pay» says a price changed, the basket and the total show the new price, and the next «Pay» goes through
- [ ] A product in the basket, then «Require a size» switched on for it and published: «Pay» takes the line out of the basket and asks to add it again with a size
- [ ] A Stripe checkout block set to take the payment «At the order»: the test payment is taken at once in the Stripe dashboard, not held
- [ ] Add a pay button in the editor without publishing and use «Test the payment»: the draft view says to publish the checkout page first; after publishing, the test goes through
- [ ] After a paid Vipps test, open `/api/pay/vipps/session?reference=<the reference from the return address>` in the address bar: it says paid and its state, with no name, email or phone
- [ ] Publish a collection with an RSS feed: `/content/samlinger/<id>.xml` and `/sitemap.xml` are written as before

### Test batch (0.7.37.2.1): one allowlist for rich text, the SVG check and CSV exports without formulas

- [ ] Texts, FAQ answers, collection and product entries and the calendar's own words on the example site look as before: headings, bold, lists, links, colours, sizes, indents and alignment
- [ ] Copy a few paragraphs with a heading, a list, a link and some bold from another web page and paste into a text: the formatting stays, nothing else comes with it, and Ctrl+Z takes the paste back
- [ ] Paste from Word or Google Docs: headings, lists, bold, italic, links and alignment stay, and the words take the site's own font, size and colour; no stray boxes or hidden text
- [ ] Ctrl+Shift+V into a text pastes the words alone; then a paste from the right-click menu keeps the formatting again
- [ ] Drag a selected piece of another page into a text: it lands cleaned, as a paste does
- [ ] In Firefox, centre and right-align paragraphs with the text bar and publish: they stand so on the published page and after a reload of the admin
- [ ] Paste into an FAQ question, a table cell and a quote: words land as before
- [ ] Upload a logo SVG from a drawing program (Inkscape, Illustrator, Figma, and an older Illustrator file with a DOCTYPE): it is taken as before; an SVG with a script in it is refused with its own message, also among several pictures dropped on a gallery
- [ ] Export a collection to CSV and open it in a spreadsheet: a title starting with = shows as text; import the file again and the entries are unchanged
- [ ] Import a CSV whose picture cell holds a scripted SVG: the row is refused, naming the column

### Test batch (0.7.37.1): the audit's small security fixes

- [ ] On the live site: publish a change, undo it from History, run an update check; each works as before
- [ ] Publish a change, then update Urd, then «Undo the last publish»: the change is gone and the update's files stay (the engine version in the Updates panel is still the new one)
- [ ] «Log out» (the door beside your name): the top bar shows «Log in with GitHub» again, and the message says you are logged out; logging in again publishes as before
- [ ] `python3 dev-server.py`: the site opens at http://localhost:8000 and http://127.0.0.1:8000; http://localhost:8000/.dev.vars gives 404; a phone on the same Wi-Fi reaches the site only with `python3 dev-server.py --lan`
- [ ] A page with pictures from a photo service and a page with a calendar feed: both show on the published site; a picture's `/api/photo?...` address opened in the address bar is refused
- [ ] The map block's address lookup finds a place while logged in
- [ ] A Stripe checkout in test mode: the amount on Stripe's page is the cart's
- [ ] A text pasted with a form or a link to a stylesheet in it, and a CSV title with a form: drawn without them, the formatting kept
- [ ] Q1 (from the audit): an old deployment's own address (Cloudflare Pages, Deployments, an older deployment's `*.pages.dev` address): does its checkout still take a payment, at the old prices?

### Test batch (0.7.0.93): a release's notes as Markdown, and the release named and linked

- [ ] On a site updated past 0.7.11, a later release's notes in the Updates panel («About vX.Y.Z»): headings, bold, lists and the folds drawn as the panel's own folds, no tags or stars standing as text
- [ ] A link in the notes opens its page in a new tab
- [ ] Under «Installed», the release's name with its version, a link to its page on GitHub: with an update waiting, and on the latest version
- [ ] The next release published on GitHub: the template repo's release takes its name

### Test batch (0.7.0.88-0.7.9.3p): release 0.7.11

- [ ] A side menu (Nav, «Side left») and a section with a text at about a fifth of the width: narrow the window; the section shows its phone layout once the text would stand under 140 px, not hundreds of px later
- [ ] A section showing its phone layout on the desktop draws the phone's own words and a block shown on phones only, and leaves out a block hidden on phones, as a phone does
- [ ] In the phone view, right-click a block marked «Only on phones» and choose «Hide on phones»: the block now stands on the desktop and not on phones
- [ ] A text with its own words on the phone that link to a spot in its section: duplicate the section, and the copy's phone link lands in the copy
- [ ] Set «On phones too» on a pinned block in the desktop view and publish: the section is listed for a look on the phone
- [ ] The live phone: scroll it away from the selected block, then turn «Scroll together» off, drag the column's edge or press S, M or L: it stays where you scrolled it
- [ ] Add a calendar and at once another block; undo the second: the calendar keeps its fitted box
- [ ] «Back to top» with the «Words only» design: hover, touch and the line stand directly under the words
- [ ] The full-screen phone menu kept open while it is set: open a submenu, change a setting, and the menu stays open with that submenu open
- [ ] After the update, a site on 0.7.10 opens and publishes as before, and the Updates panel of a site on 0.7.10 offers 0.7.11

### Test batch (0.7.9.3): the set maker's ten ways, and a colour picker that keeps its tab, the words' selection and their colour

- [ ] The Palette tab's «+ New set»: the maker stands in the tab, ten tiles in two rows with a drawing and a short word each, the way chosen named beside the way back; the pointer over a tile names the way and what it does
- [ ] Shades (light to dark, lighter, darker, greyer; 5, 7, 9 or 12), Colours that match (the six kinds), Between two colours and Readable on a colour (AA, large text, AAA, each cell an «Aa» on the colour): the preview follows each choice, and «Make the set» makes that set and opens it under the row
- [ ] The swatch beside a way's code opens a colour picker of its own beside the maker's card, without «+ New set»; a pick from its Theme, Custom or Palette tab sets the colour, and a press elsewhere in the maker closes it alone
- [ ] From a picture: choose one from the computer through the file dialog; the picker stays open, the main colours come in the preview, and the set takes the picture's name (the browser's network list shows no upload)
- [ ] From the site's pictures: two sets made from two pictures take each picture's name
- [ ] From codes or a link: a palette site's link and a text with codes in it keep only the codes; Ready-made: the seven sets, each colour named in its tooltip in nb, en-GB and tr; The site's colours; Shuffle: the locked colours stay at a new shuffle
- [ ] Select words in a text, make a set and pick a colour from it at once: the words take it, still selected
- [ ] Rename a set by its pencil and press Enter: the name stays and the field is put away
- [ ] The colour picker opens on the tab used last, in every picker, also after a reload
- [ ] Colour some words, reload the admin, select them again: the text bar's swatch and picker stand on their colour, a theme colour on its tile
- [ ] Colour selected words from the text bar: the colour shows while they are still selected
- [ ] Reload the admin with a colour not yet published: the canvas shows it at once, never first the published colour; no «draft view» mark in the canvas
- [ ] The tiles' short words fit in nb and tr
- [ ] In Firefox: the maker, the place of a way's own picker, and the colour of selected words (checked in Brave only)

### Test batch (0.7.9.2): the site's colour sets and the colours the pages use

- [ ] The colour picker's Palette tab: under the grid a row of chips, «On this site» first; open it: the colours your pages use, the most used first, a press setting one
- [ ] Give a block a colour of its own, then open a colour picker anywhere: «On this site» holds the new colour with no press of its own
- [ ] «+ New set» makes a set holding the colour in use, its name field open; type a name, add colours with «+», take one out by its bin, and delete the set by the bin in its head
- [ ] Each change of a set is undone in one step, the name typed in one step for the typing
- [ ] The set stands in every colour picker: the Theme panel, a block's colours, the text bar's colours, the Site panel's
- [ ] Save the site (or publish), open the admin on another device or browser: the sets are there
- [ ] A colour picked from a set and the set changed or deleted afterwards: what was coloured keeps its colour
- [ ] In Firefox: the sets row, the live set and a new set (checked in Brave only)

### Test batch (0.7.9.1): the colour picker's palette in six strengths

- [ ] The colour picker's Palette tab: the grey and twelve hues across, eight steps from light to dark, each row even in lightness
- [ ] Vivid, Soft, Muted, Deep, Pastel and Neon redraw the grid in place; the strength last used stands at the next opening, also after a reload
- [ ] A colour from the grid is set at a press and shows on the published page; the pointer over a cell names it (in Vivid «Blue 4: #4499ff»); the Tab key stops once in the grid, and the arrows, Home and End move in it
- [ ] Open the picker again on a colour taken from the grid: it opens on Palette, in the strength it came from, the cell outlined
- [ ] In Firefox: the grid's colours and the strengths (checked in Brave only)

### Test batch (0.7.0.92): the block bar's tools, extras in a column, «Selection settings», a mark over the Back to top picture, and the colour picker's tabs

- [ ] The block's bar on the canvas: a tool under the pointer is lit, and so is one reached with Tab, in each «Toolbar look» (the white capsule too); the bin keeps its red, and a greyed tool stays unlit
- [ ] The bar's icons stand in the middle of their buttons at each «Toolbar size», in the desktop view and the phone view, at the canvas zoom you use
- [ ] A text's menu: the extras at the foot of Style and Placement («+ Text box», «+ Pin while scrolling» …) stand one under another; a press on one opens its settings in its place, the focus in them, and its bin puts the name back
- [ ] The panel tab beside Pages and Blocks reads «Selection settings» (nb «Utvalgets innstillinger», tr «Seçim ayarları»)
- [ ] Site panel, «Back to top» button: with a picture that fills the whole button, «Over the picture» on «Arrow or icon» shows the arrow over it; pick a drawn icon or a character, size it, colour it, and the bin takes it back to the arrow; «Nothing» shows the picture alone, and the published page draws the same
- [ ] The colour picker, from any colour setting and from the text bar's colours: three tabs; Theme shows the theme's colours by name, the one in use outlined, and a pick follows the theme; Custom has the field, the hue, the opacity, the eyedropper and Hex, RGB or HSL, the format kept after a reload; Palette's fifty colours are picked at a press
- [ ] The picker opens on the tab its colour comes from: a theme colour on Theme, a palette colour on Palette with its cell outlined, any other on Custom; the arrow keys move between the tabs, and Saved and Recent stand under every tab
- [ ] In Firefox: the bar's tools lit under the pointer, and the colour picker's tabs and HSL numbers (checked in Brave only)

### Test batch (0.7.36.3): several blocks selected, grouped, aligned and layered on the phone

- [ ] In the phone view, Shift+click two or three blocks, and draw a frame round blocks from a section's empty ground: each selects several, and the set bar shows how many
- [ ] «Group» or Ctrl+G: the selected blocks become one stack in their reading order where the first one stood; one undo puts them back
- [ ] With «Left first», select a block from a column the rule reads together and one beside it, and press «Group»: the stack holds the selected blocks alone, and the rest of the column stays
- [ ] «Ungroup» or Ctrl+Shift+G takes apart the stack the set or the selected block stands in; Ctrl+G on one block does nothing
- [ ] Left, middle and right of the row move each selected block narrower than the phone to that side, keeping its width; «Alignment» in Placement puts a block of an odd width in the middle too, and offers a block seven columns wide (dragged to that width) left and right only
- [ ] Two pinned blocks over each other on the phone: «To the front», «To the back» and Ctrl+Shift+↑/↓ change which stands on top on the phone, and the desktop's order stays; the buttons are greyed where nothing would change
- [ ] The element menu's head in the phone view: To the front and back move a pinned block on the phone, and are greyed for a block that flows
- [ ] Right-click a block of a set in the phone view: the set stays selected, and «Group on phones» groups it
- [ ] With «Bars in the phone view» set beside the phone, the set bar stands beside the phone and its buttons act on the set; on the canvas it is gone
- [ ] The shortcut sheet's phone group lists Ctrl+G, Ctrl+Shift+G and Ctrl+Shift+↑/↓
- [ ] In Firefox: Shift+click, the frame drawn round blocks and «Group» on the phone (checked in Brave only)

### Test batch (0.7.36.1): the live phone beside the desktop canvas

- [ ] «Live phone» in the top bar (the phone with waves beside Grid and Guides) shows the page as a phone draws it beside the desktop canvas; off, the canvas takes its full width again, and the choice is kept over a reload
- [ ] A change on the canvas or in a panel (words typed, a colour, a block moved) shows in the live phone within a second
- [ ] A press on a block in the live phone opens the phone view with that block selected; a link or a picture in it opens nothing
- [ ] The pointer over a block in it rings the block, the block selected on the canvas is ringed and brought into its view, and the wheel scrolls it as smoothly as the canvas
- [ ] The column: the phone stands whole in its frame on the dotted ground, the phone's size shows whole and changes the phone, «Edit phone» opens the phone view, and the column's edge is dragged wider or narrower
- [ ] The float button lifts the phone out over the canvas without loading it again; S, M and L change its size, it stays where its bar drags it, also after a reload, and the dock button puts it back in the column
- [ ] «Scroll together with the canvas»: scrolling the canvas scrolls the phone and scrolling the phone scrolls the canvas, smoothly, the same section reaching the top of both; off, each scrolls alone
- [ ] The live phone is gone in the phone view, in Clean view and while a saved draft is looked at
- [ ] Clean view shows no pin mark and no own-words mark on blocks, on the canvas and in the live phone
- [ ] In Firefox: the live phone follows, scrolls together and opens a block at a press (checked in Brave only)

### Test batch (0.7.36.2): the phone's own «Size» for a block

- [ ] A text's menu, Placement: «Size on the phone» stands under «Size», «As on the desktop» or «Its own», in the desktop view and the phone view; an image, a video, a shape, an icon and a map have neither row
- [ ] «Its own» starts at the desktop's size; its slider makes the block larger or smaller on the phone only, and the desktop keeps its size
- [ ] Publish: on a phone the block stands at its own size, on a wider screen at the desktop's
- [ ] With a size of the phone's own, change «Size» in the desktop view: the phone keeps its size, and the top bar asks for a phone review, the card beside the phone naming the block
- [ ] «As on the desktop» gives the phone the desktop's size again, and the review goes where nothing else in the section stands apart on the phone
- [ ] Copy style from a block with a phone size and paste it on another: both sizes come along
- [ ] A button given a size of the phone's own stands on the phone in a box at that size, its words inside it
- [ ] With a size of the phone's own and «Size» at 100 %, the smallest and largest text size stand under «Size» and stop the phone's size

### Test batch (0.7.13.17): the phone menu kept open while it is set, and its own look

- [ ] In the phone view, open the full-screen menu and a submenu, then change settings in the Nav panel's Phone fold (the text alignment, the burger's word typed letter by letter, the menu's opacity): the menu and the submenu stay open, the entrance does not play again, and every typed letter lands in the field
- [ ] The same with «Panel below the bar»: the open panel and its submenu stay open through a change
- [ ] Close the full-screen menu by its cross after a change: the links go back to the bar, and the keyboard focus to the burger
- [ ] Switch the preview to «Screen» with the phone menu open: it closes
- [ ] Switch «Phone menu» between the two kinds with the menu open: the other kind stands open
- [ ] «Text alignment» Left, Centred and Right: the items, their descriptions and the submenu arrows follow, in both phone menus, in the editor and on the published page
- [ ] «Submenu arrow» off: no arrow in the phone menu; a closed submenu opens when its item is pressed, and with «Always open» the item reads as a heading that does not fold
- [ ] With «Full screen», «Tools in the bar» off: the phone's bar shows the logo and the burger alone, and the theme button, the cart and the site's links stand at the bottom of the open menu; the menu's own «Theme button» and «Cart» switches are hidden
- [ ] The phone's «Menu placement»: «Left» puts the burger and its buttons right after the logo, «Centred» in the middle of the room beside it, «Right» and «Same» at the edge; the row is gone with «Tool buttons» on the left, and «Centred» is not offered with the logo in the middle
- [ ] The side column with centred or right-aligned text: the items' descriptions follow the text
- [ ] The «Back to top» fold's «Icon» cell: the standard arrow stands in the middle, as large as a chosen icon
- [ ] In Firefox: the full-screen menu stays open, and the typed letters land in the panel's field (checked in Brave only)

### Test batch (0.7.0.91): Svelte 5.58.0 and Vite 8.3.8

- [ ] The admin loads, and the element menu, the panels, the dialogs, undo and the canvas work as before

### Test batch (0.7.13.14.2): the «Back to top» button's own mark, the tidier fold and the shape window

- [ ] In the «Back to top» button fold, «Icon» opens the icon picker with «Upload image …» first: pick a character, a drawn icon, and upload a picture, which opens in the image editor; each stands on the button in place of the arrow, and the bin on the icon's corner takes it back to the arrow
- [ ] Upload a picture from the icon block's picker too: the image editor opens and the block shows it
- [ ] The colours row names «Arrow» for the arrow and «Icon» for ★ or a drawn icon, and that colour paints it; for an emoji or a picture the icon's colour is not offered
- [ ] The slider beside «Icon» makes the arrow or the mark smaller and larger from 50 to 200 %; on «Circle», «Rounded square» and «Ring» a large mark stays inside the button with a rim of the button round it
- [ ] With a picture on a shaped design, «Picture fills» shows: «Whole» covers the button edge to edge with no background colour at its edge, and hides the size slider and the background colour
- [ ] The fold stands under «Look», «Size», «Placement» and «Showing»; the colours stand side by side, a bin only on a colour that is set, clearing that colour alone; «Size on phones» and «Shows after» stand beside their labels, the label breaking onto two lines on a narrow panel
- [ ] «Design» opens the design picker with the five buttons drawn alone on the dark tiles
- [ ] On a shaped design, the «Shape» row shows the shape's picture and name; it opens the shape window with 31 shapes beside «Custom»; picking one changes the button on the canvas, and the row takes its name
- [ ] Under «Custom», each slider shows only where it changes something (Corners on a polygon, Amount with waves, Direction with a point); on 3 sides «Depth» stops earlier than on a round shape; Stretch, Bulge and Swirl fill from their middle; any change names the shape «Custom»
- [ ] Drag the arrow in the window's preview, or focus it and use the arrow keys: the icon moves on the button; «Centre the icon» puts it back; picking another shape centres it
- [ ] «Shape manually» opens «Draw» with the shape as points: drag a point, or move it with the arrow keys; with «Mirror» on its partner follows; set a point's corner size and style, or all points alike with «All points alike»; «Start from» and «Shuffle» give new points; the row reads «Your own drawing»
- [ ] «Remove the drawing» goes back to the shape the drawing came from
- [ ] Undo takes back a whole slider's run, a point's drag and the icon's drag in one step each; «Done», Escape and a press beside the window close it
- [ ] Publish: the published page draws the shape, the icon where it was put, and a picture cut to the shape
- [ ] A site set with «Waves» before this round shows the same button until the shape window changes it
- [ ] On «Ring» with a shape, the ring's line is drawn whole round the shape

### Test batch (0.7.13.14.1): the «Back to top» button as an element of the site

- [ ] A site that has set nothing shows the round button in the window's bottom right corner after a little scrolling, as before, in the editor and on the published page
- [ ] The Site panel has a «Back to top» button fold after «Content width», its closed value the design; turned off, the button is gone from every page and the fold's other rows are hidden
- [ ] «Design» opens the design picker with five designs, each with its picture, its description and a live preview of the page with the button in its corner; picking one changes the button
- [ ] On «Circle», «Rounded square» and «Ring», drag «Waves»: the edge becomes waves that grow deeper and pointier, and «Amount» appears and sets how many; one crest points straight up
- [ ] On «Pill with words» and «Words only», type your own words: the button shows them; empty, it shows the site language's own
- [ ] «By the content» on a wide window puts the button at the content's edge; «Left» moves it to the left; on a narrow window it stands in the corner
- [ ] The four sizes grow from «Standard» to «Giga»; «Size on phones» gives the phone view a size of its own
- [ ] Each design shows only the colours it draws: background, ring and arrow on «Ring», background, arrow and words on the pill, arrow, words, line and the effect's colour on «Words only»
- [ ] On «Words only», each «On hover» style answers the mouse as the menu's links do, «When touched» answers a press in the phone view, and «Line under the words» draws none, solid, dashed, dotted or double, with its thickness and colour, straight under the words whatever the hover does
- [ ] «Shows after»: «Always» shows the button at the page's top, «A full screen of scrolling» after a screen's height; «On phones» on «Hide» hides it in the phone view only
- [ ] Undo takes back a whole slider's run or typing session in one step, and «Reset this group» takes the button back to the standard

### Test batch (0.7.3.30): the phone editor's look, the bars in both places, and the dragged width kept over a reload

- [ ] In the phone view the phone stands on a dotted ground in a frame with round corners all round, a thin bezel and room above it; zoom out and in: the frame keeps its look, and no light line shows at its edges
- [ ] The desktop view has the same dotted ground wherever the canvas is narrower than the stage
- [ ] The width handle is a pill with a grip of dots centred in it; under the mouse and while dragged its border and dots turn to the accent, and no bar shows along the stage
- [ ] With «Bars in the phone view» on «Beside the phone», the section's bar and the selected block's bar beside the phone each open with a line naming what they act on («Categories», «Text: Clothing»), a long name cut short with an ellipsis
- [ ] With «Both», the page keeps its own bar on the selected block while the named bars stand beside the phone; on a window too narrow for them beside it, only the page's own bar shows, and widening the window brings the named bars back
- [ ] Tab to the width handle: its pill takes a focus ring
- [ ] The order numbers, the pin and the words mark on the blocks are small and stand half over the block's top edge by its corners, off its words; select a block with its own words on the phone and drag its top left corner handle: it resizes the block
- [ ] A phone review card beside the phone names its section above its text
- [ ] Drag the canvas's width handle to a width of your own and reload: the canvas comes back at that width; choose a device and reload: the device's size stands; a new tab starts at the device's size

### Test batch (0.7.3.29): a section shows its phone layout where its text would be too narrow

- [ ] On the published Shop FP page, narrow the browser window from 1440 to 700 px: «Categories» shows its phone layout below about 760 to 775 px (the scrollbar's width counts) and its desktop layout above, while the other sections and the navigation bar keep the desktop's down to 640 px
- [ ] Widen and narrow the window across that width a few times: «Categories» switches each time without a reload
- [ ] Turn off «Force readable text on the desktop» for «Categories»: the section keeps its desktop layout at 700 px; its tooltip says what the setting does on a narrower window
- [ ] Shop FP's «Shop» section, with its small basket, keeps its desktop layout down to 640 px
- [ ] In the editor, set the Screen to an own width of 720 px: «Categories» shows its phone layout, its bar stands without the mouse over it and says «Phone layout at this width», and its «?» names the width (757 px where the canvas has no scrollbar)
- [ ] A press on a block of that section selects nothing and its text cannot be written in; the gear opens the section's settings, and ⋮ its menu with «New block here», «Paste» and «Fit height» greyed
- [ ] Select a text in «Categories» at a wide Screen, then narrow the Screen under the width: the selection and its menu end
- [ ] «Edit on the phone» opens the phone view at the section, marked as the one at work
- [ ] Drag the seam above or below the switched section: only the neighbouring section changes; with the grid or the guide lines on, the switched section has none

### Test batch (0.7.3.28): your own phone layout saved for the site, and the folds kept over a reload

- [ ] In the phone view, open a section's «Phone layout» (Phone panel or section menu): «New layout» stands last among the cards, a dashed card with a plus
- [ ] Press «New layout»: a composer opens under the cards with the section's blocks drawn in it, two rows («Across», «Two halves»), «Add a row», a name field and «Use» and «Save and use» side by side as even halves
- [ ] Pick another shape for a row, add a row and remove one with its bin: the drawing follows at once, the rows repeating until every block has a place; with one row left, its bin is greyed
- [ ] Press «Use»: the section's blocks stand in the drawn cells in their phone order, one undo takes it back, and no new card joins the presets
- [ ] Draw a layout, name it and press «Save and use»: the section takes it, and a card with its name stands after Urd's presets in this and every other section's «Phone layout», on the phone view's layout strip too
- [ ] Press the saved card on another section: its blocks fill the same rows in its phone order
- [ ] After «Save and use», undo once: the section's cells go back and the saved card stays; undo again: the card goes
- [ ] On a section of one block, «New layout» and the saved cards are greyed; with the composer open, pick such a section: «Use» and «Save and use» grey
- [ ] Press the bin on the saved card (a screen reader names it with the layout's name): it is gone from every section's cards, and the sections that used it keep their layout
- [ ] Open a few folds in the Phone panel, a group in the element menu and fold a section's heading in the order column, then reload: the same folds stand open and the heading stays folded; a new tab starts with them as at first
- [ ] With «Folds» on «All open» in Urd settings, close a fold and reload: it stays closed; choose «All open» again: every fold opens

### Test batch (0.7.3.27): «Same height» and «Same width» on the phone, presets that make blocks the same height, and the phone's seam

- [ ] In the phone view, open a section's «Phone layout» (Phone panel or section menu): each preset is a small phone screen as wide as its card, the names stand level, and «Same height» and «Same width» stand under them as tiles with a drawing
- [ ] Press «Two to a line» in the phone view: the blocks it puts side by side stand as tall as each other on every line, and one undo takes the preset and the heights back together
- [ ] On a section with blocks side by side of different heights, press «Same height»: every line's blocks end level; in a stack only the last block grows; a text whose words need more still grows
- [ ] Press «Same width» on a section whose lines hold blocks of different widths: two blocks get half each, three get 3, 3 and 2 columns, four a quarter each; a line not starting at the edge keeps its span
- [ ] The same two cards stand after the presets on the phone view's section bar strip, and act the same
- [ ] In the desktop view «Same height» is greyed with its reason in the tooltip, and «Same width» still acts
- [ ] Drag a phone seam's pill down past 240 px of room: it goes on, and the room's slider in «Space and text» reaches as far
- [ ] Drag the pill down, then back up past where it began: the line follows the pointer the whole way, and the section below's blocks stand still while it moves up
- [ ] Rest on the seam: a tab stands above the line and one below; drag the upper tab up and the lower tab down: each takes room away in its own section, stopping at its blocks, and never grows it
- [ ] The page's first seam has its pill and the tab below, and its last the tab above and its pill

### Test batch (0.7.3.26.2): a Space block, and the order column's headings that fold and light their section

- [ ] In the phone view, select a block and add «Space» from the Blocks panel's decoration group: a hatched box with «48 px» stands after it on the phone, and the desktop view does not show it
- [ ] Drag the Space block's lower handle in the phone view: its height and its number follow, and the blocks under it move down
- [ ] Open the Space block's settings: placement, «Only on phone», «Hide on phone», pinning and the link name stand there, and neither «On narrower screens» nor «Motion» does
- [ ] Add a Space block in the desktop view: it is a hatched box there, and the blocks keep their places around it
- [ ] Clean view, and a published page on a phone: the Space block shows nothing, only its room
- [ ] In the order's column, press a section's heading: it folds or opens, and the section at work and the page's scroll stay as they were
- [ ] Move the mouse over a heading: its section on the canvas gets a frame and a tint in the admin's accent, gone when the mouse leaves; the heading is lit evenly from edge to edge
- [ ] The heading's gear still opens the section's settings

### Test batch (0.7.3.26.1): room above and below a section's blocks on the phone, the wheel over the stage, and the width handle beside the phone

- [ ] In the phone view, move the mouse over a section: the line between it and the next carries a pill, and a tab under it while the pointer is on the grip; the page's first and last lines carry one grip each
- [ ] Drag the pill down and up: the room below the section above follows in steps of 4 px with its number beside the grip, Shift giving 1 px; release, and one undo puts it back
- [ ] Drag the tab: the room above the section below's first block follows the same way; Escape during a drag puts it back
- [ ] Focus a grip with Tab and press the arrow keys: the room moves a step at a time, and the grip keeps the focus
- [ ] The section's phone settings («Space and text» in the Phone panel, and the section menu) show «Room above the blocks» and «Room below the blocks» with the same values, each with its way back to 24 px; the fold's value names the room once it is the section's own
- [ ] The desktop view keeps the section's height, and has no such grips; publish and open the page on a phone: the room stands as set
- [ ] Turn the mouse wheel over the dark area beside the phone, and beside the desktop canvas: the page scrolls as over the canvas; with a zoom past the surface the wheel pans the stage as before
- [ ] In the phone view the width handle stands just right of the phone, clear of the page, and drags its width; the phone keeps its rounded corners; in the desktop view the handle stands on the canvas's edge where the canvas fills the stage

### Test batch (0.7.3.25): the navigation bar's sizes beside the phone, and the logo and a link's touch on the phone

- [ ] In the phone view, move the mouse over the navigation bar, or press it: a bar «Nav» stands beside the phone with the thickness, the logo's size and the text size, each with − and +; the mouse over a section takes it away
- [ ] Step each size: the navigation bar on the phone follows at once, the desktop view keeps its sizes, and each step is one undo; a step past its bound is greyed
- [ ] The gear on «Nav» opens «Navigation bar» in the Phone panel, or the Nav panel's Phone fold while another panel is open
- [ ] Right-click the navigation bar in the phone view: «Settings» opens its phone settings
- [ ] The Phone panel shows «Phone settings» with «Navigation bar», «The logo», «Burger menu» and «Space between blocks», each saying its value while closed and resetting only its own settings
- [ ] Under «The logo», choose «In the middle»: the logo stands in the middle of the phone's bar, the burger at its edge; «Hidden» takes it out of the bar; the desktop keeps it where it was
- [ ] With a logo of a picture and a name, «Shows» picks the picture or the name alone on the phone; the name's size on the phone changes only the phone's
- [ ] Under «Burger menu», choose each of «Tint», «Underline» and «Shrink», and tap a link of the phone's menu on a phone: it answers as chosen, the tint reaching well past the link's words; «Nothing» gives no answer
- [ ] The same on an iPhone in Safari: a tap draws the answer chosen (the answer reads the link's pressed state, which some touch browsers give only while a page listens for touches)
- [ ] Step a size on «Nav» five times and undo once: one step goes back
- [ ] The Nav panel's Phone fold holds the same settings, with the full-screen menu's settings under their own heading
- [ ] Publish and open the page on a phone: the sizes, the logo's place and the touch answer stand as set

### Test batch (0.7.3.24): the Phone panel's folds, and the page's block order in a column beside the phone

- [ ] Open the Phone panel: under the section and its gear stand «The whole site» with «The menu» and «Space between blocks», and «This section» with «Space and text», «Phone layout» and «Order on the phone», each fold but «Phone layout» saying its value while closed
- [ ] Change the menu on the phone in «The menu» and the space in «Space between blocks»: the Nav panel's «Phone» fold and the Site panel's width fold show the same values, and a change made there shows in the Phone panel
- [ ] With a picture as the logo, and with the launcher shown, «The menu» also holds the logo's height on the phone and the launcher's settings for the phone
- [ ] With nothing chosen in Urd settings, a column «Blocks in their order» stands at the right of the preview while the Phone panel is open, in the phone view and the desktop view, and goes when another panel opens
- [ ] Press » in the column: it slides to a slim tab at the edge; press the tab: it opens again; reload: it stands as it was left
- [ ] The column lists every section of the page under a heading, all open at first; the arrow on a heading folds its section and shows its count of blocks, and the button at the column's top folds or opens them all
- [ ] Press a heading: it becomes the section at work, the page scrolls to it, and the panel's section and its folds follow; its gear opens the section's settings, and the other headings show their gear under the pointer
- [ ] Select a block on the page in a folded section far down the list: its section opens, its row is marked (filled in «Table» and «Flat», ringed in «Boxes») and comes into view once the section stands open; scroll the page: the column stays where it is
- [ ] Scroll a long column: the heading of the section in sight stays at its top; a long section name ends in … on one line, its tooltip saying it whole
- [ ] A section that needs a phone review carries the phone mark on its heading, also while folded, and loses it when the review is done
- [ ] Drag a row within its section, and move it with Alt and the arrow keys: it moves as before, in any section; a row released over another section's rows lands where its mark last stood in its own section, never in the other
- [ ] Pin a block and hide another on phones: they stand after their section's order with no headings, the hidden one dimmed, each with its way back
- [ ] In Urd settings under «Where things open», «Column look» draws the column as «Table» (bands from edge to edge, the rows as lines), «Flat» or «Boxes», and the row goes while «Phone panel» is on another choice
- [ ] Choose «Order first»: the column goes, and the blocks of the section at work stand first in the panel under the section; choose «Order in a fold»: they stand in a fold under the section's settings, open at first
- [ ] With the column open and «Bars in the phone view» on «Beside the phone», open a block's settings: the menu and the bars' menus stand clear of the column
- [ ] With the column open in the desktop view on a window about 1100 px wide, open a section's settings: the menu stands in one column, clear of the order's column
- [ ] With a picture as the logo and the launcher shown, change the logo's height on the phone and «Shortcuts shown» in the Phone panel's «The menu»: the launcher's rows show their reset, and the fold's reset takes all of them back
- [ ] Select a section in the phone view, reload the admin and open the Phone panel: «Order on the phone» and the other folds show that section's own values at once

### Test batch (0.7.3.19.3): the element menu beside the phone, and where the phone view's bars stand

- [ ] In the phone view with a panel open on a wide window, open a block's settings from its bar, and a section's from its gear: the menu stands beside the phone in one column, level with the block or the section, covering none of the page
- [ ] Open the same settings from the right-click menu and from the Phone panel's gear: the menu stands beside the phone the same way
- [ ] On a narrow window, where the phone leaves too little room beside it, open a block's settings: the menu stands where it covers the least of the phone
- [ ] The desktop view opens a block's settings beside the block as before, wide where it fits
- [ ] With nothing chosen in Urd settings, «Bars in the phone view» stands at «On the phone»: in the phone view the block's and the section's bars stand on the page, on hover and on the selected block, with ⠿, and their ⋮ and right-click menus open on the page
- [ ] Choose «Beside the phone»: the bars and their menus stand beside the phone at once, and the presets row reads as changed with its way back; choose «On the phone» again: they are back on the page
- [ ] In both choices the text bar stands beside the phone when a text is written
- [ ] With «Beside the phone» chosen, the 0.7.3.23 and 0.7.3.19.2 batches below hold as written

### Test batch (0.7.3.23): a section's settings in one press in the phone view

- [ ] In the phone view, move the mouse over a section: its bar stands beside the phone, marked «Section» (with its #link name where it has one), level with the section's top, and nothing of it stands on the page over the first block
- [ ] Move the mouse from the page to that bar: it stays; press its gear: the section's settings open, and a second press closes them
- [ ] Move the mouse over another section: the bar moves to it; scroll so a section begins above the phone's top: its bar stands at the top of the phone's part in sight
- [ ] Press the section bar's ⋮, then move the mouse over another section: the bar and its menu stay with the first section; «New block here» there adds the block first in that section
- [ ] Rest the mouse on the section bar's ⋮, then on the block bar's ⋮: each menu opens in turn by the rest, and closes as the mouse leaves
- [ ] Press «New block» and «Phone layout» on the section's bar: each opens on the page, a second press closes it, and a press on the stage or a panel closes it too
- [ ] Select a section's first block, and write in a text: the block's bar stands under the section's bar and the text bar under both, none covering another; with a narrow window, where there is no room beside the phone, they stand above or below without covering each other
- [ ] With a section flagged for the phone review, its card stands clear of the section's bar and the block's bar
- [ ] In the Phone panel, press the gear beside the section: its settings open, and a second press closes them; on a page with one section the gear stands beside its name
- [ ] Double-click the dark stage beside the phone: nothing turns blue; double-click words on the page: they are still selected there
- [ ] The desktop view keeps the section's bar on the section, shown under the pointer, as before

### Test batch (0.7.3.19.2): the phone view's block bar and menus beside the phone

- [ ] In the phone view, select a block: its bar stands beside the phone, level with the block, and none stands on the page; scroll the page: the bar follows the block
- [ ] Press each tool on that bar (the pin, the arrows, ↺, the design, a calendar's examples, Settings, the bin): each does what it did on the block's own bar
- [ ] Press ⋮ on the bar: the menu opens under it, reaching away from the phone, with the focus on its first row; the arrow keys walk it, Escape closes it, and a row does what it did before
- [ ] Rest the mouse on ⋮ without pressing: the menu opens without the focus, and closes a moment after the mouse leaves ⋮ and the menu
- [ ] Right-click a block or a section's empty surface in the phone view: the menu opens at the pointer and is never cut off at the phone's edge; «Delete» asks for a second press where it did before
- [ ] Drag a block by itself and resize it by its handles in the phone view: both work as before
- [ ] Click into a text in the phone view: the text bar stands under the block's bar beside the phone
- [ ] Hover over an unselected block in the phone view: no bar appears until it is selected
- [ ] The desktop view keeps its bar on the block, and the Clean view hides the bar beside the phone too
- [ ] Press Settings on the bar beside the phone twice: the block's menu opens, then closes
- [ ] Select a block and scroll the phone's page until the block is out of sight: the bar beside the phone goes, and comes back as the block is scrolled back
- [ ] On a block with «?» on its bar in the phone view, press it: the help card opens by the block
- [ ] Open a block's menu with Shift+F10 in the phone view and press Escape: the menu closes, and the arrow keys still move the block
- [ ] With a narrow window or a panel open, so there is no room beside the phone, click into a text: the block's bar and the text bar stand above or below the block without covering each other or the words

### Test batch (0.7.3.16.2): the phone's words for four more blocks, blocks added in the phone view, calendar examples and the view after a reload

- [ ] In the phone view, write in a quote's words, its name and its role, a statistic's label, an audio player's title and a countdown's end words: each block gets the «Edited for the phone» mark, and the desktop view shows the old words
- [ ] Switch between the desktop and phone views after writing them: the phone keeps its own words
- [ ] On the desktop, type in a quote's words and then in its name, then switch to the phone view: both changes stand there; type in its words and its role in the phone view: the desktop keeps its own words, and the phone keeps both of its own
- [ ] In the phone view, try to write in a statistic's number: it cannot be written there
- [ ] In the phone view, empty an audio player's title: an empty line stays to type a new title in, also after switching views
- [ ] In the Phone panel, press the mark on one of these blocks' rows: its words are the desktop's again
- [ ] In the phone view, double-click the empty space between two blocks and pick a block: it lands there, across the row; double-click the empty half beside a half-width block: the new block fills that half
- [ ] Press «New block» on a section's bar in the phone view: the menu fits the phone, one block to a line, and the block lands first in the section
- [ ] Right-click an empty spot in the phone view: «New block here» and «Paste» are no longer greyed; copy a block, paste it there, and it lands at that spot
- [ ] «Duplicate» a half-width block in the phone view, from the canvas's right-click menu and from the element menu: the copy stands half-width on the line below
- [ ] Double-click the narrow room (a quarter or less) beside a wide picture in the phone view and add a text: it lands on its own line below, not squeezed beside the picture
- [ ] Add a block from the Blocks panel in the phone view: it lands in the middle of the view
- [ ] After each add, switch to the desktop view: the new blocks are not there, the section's bar says «… on phones only», and the other blocks stand where they stood
- [ ] Add a block in the phone view and press Ctrl+Z once: it is gone
- [ ] On the front page, select the calendar (its feed cannot be fetched locally): it shows the example events, the «Examples» button on its bar is pressed, and its tooltip says why the feed failed; a press shows the empty calendar
- [ ] Open the Phone panel from the screen view: the phone view opens; switch back to the screen view and reload: the screen view comes back with the Phone panel open
- [ ] Close the Phone panel and open it again: the phone view opens

### Test batch (0.7.0.90): new blocks fitted, a bin on every block bar, writing at the first click

- [ ] Select a block on the desktop with each «Toolbar» form in Urd settings (Every group, Small panels, Short, Every tool): the bin stands on dark red before ⋮, and a press deletes the block; Ctrl+Z brings it back
- [ ] In the phone view, select a block: its bar has the bin too, and it deletes; the Delete key still does not delete there
- [ ] Add a text, a button, a statistic, a quote, share buttons and a countdown from «+ New block»: each appears with its box around what it draws, a text no narrower than about 140 px, and never shows a large box first
- [ ] Add each calendar (list, cards, month, «Coming up», agenda): each appears at its own width, about as fast as a text, and does not change size after it appears
- [ ] Add a list calendar and a month calendar: each appears directly in the layout it keeps at its width, with no switch of layout after it appears
- [ ] Add a picture, a video, a map, a gallery, a text box and a shape: they keep their starting size
- [ ] Add a block from the Blocks panel and with Ctrl+K: it is fitted the same way; duplicate or paste a block you have resized: the copy keeps its size
- [ ] Add a block and press Ctrl+Z once: the block is gone in that one step
- [ ] Select a text: the bar starts with its tools, without «Edit text»; with «Small panels», a text's bar starts with «Settings»
- [ ] Click into a text on the desktop: the text bar stands in two even rows; in the phone view it stands beside the phone, in more rows where the room is narrow
- [ ] Click once on the words of a text block that is not selected: the caret stands where you clicked and typing goes in there; press on the words and move: the block is dragged instead

### Test batch (0.7.3.22.2): the pin mark on pinned blocks only

- [ ] In the phone view, a section with blocks side by side (Om oss's first section): none of them carries a yellow pin, and each placed in columns still has ↺ on its bar
- [ ] Pin a block with the pin right after ⠿: a yellow pin appears in its corner; unpin it with the crossed pin and the yellow pin goes
- [ ] Pin a text with words of its own on the phone: the lines mark stands beside the pin; unpin it and the lines mark stands in the corner alone

### Test batch (0.7.3.22): the phone review, the phone check before publishing, and pinning

Locally, publishing is reached with Ctrl+K, Publish (the «Publish now» button needs a sign-in); there press «Cancel» or «Look on the phone», never «Publish anyway».

- [ ] In a section whose blocks stand side by side in the phone view, change a block's setting, move or resize a block on the desktop, and drag the section's seam grip: no yellow mark and no «needs a phone review» badge
- [ ] Change a block's setting in the phone view: no yellow mark
- [ ] Pin a block in the phone view, then move, add or delete another block in its section on the desktop: the badge appears, it opens the phone view at the section, and the card beside the phone names the pinned block; «Reviewed» clears it
- [ ] The same move or a delete made in the phone view raises no card
- [ ] Give a text words of its own in the phone view, then change its words on the desktop: the card says the words of «…» changed on the desktop and the phone keeps its own; a font or size for the whole text from the desktop's text bar raises no card
- [ ] With a section flagged, switch between the desktop and phone views a few times: the yellow mark and the card stay
- [ ] Move a block past another, resize a picture, add or remove a block on the desktop without opening the phone view, then publish: «Before you publish» shows «Not looked at on the phone» naming the page with a count, and «Look on the phone»
- [ ] Press «Look on the phone»: the dialog closes, the phone view opens at that section, and the status line does not say the publish was cancelled; publish again and the phone line is gone
- [ ] Change a block on page A, open page B and publish: «Look on the phone» opens page A in the phone view at the changed section
- [ ] Change only words or settings on the desktop, drag a seam grip, or undo a move: publishing lists no phone line
- [ ] Reload the editor after a layout change on the desktop: publishing still lists it
- [ ] Type on the desktop until a text grows and pushes the blocks below it down: publishing lists no phone line
- [ ] In the desktop view, hide a block on phones from its right click, or change the section's «Order on the phone»: publishing lists the section
- [ ] In a section with a pinned block, change a neighbour's width or height in its Placement on the desktop: the card appears; «Front» or «Back» on the desktop raises none
- [ ] Delete the pinned block of a flagged section, or drag it to another section: the card and the badge go
- [ ] Discard the drafts after looking at a changed section in the phone view, then change a word and publish: no phone line
- [ ] A section flagged before this version keeps its old words on the card, and «Reviewed» clears it
- [ ] Hover the pin on a block's bar in the phone view: the tooltip says the block keeps this spot while the others flow around it; the pin stands right after ⠿ on every block, before the up and down arrows
- [ ] Pin a block: the crossed pin takes the pin's place on its bar, and pressing it puts the block back in the phone's order, with its width in the columns kept where it stood in columns
- [ ] Right-click a block in the phone view: «Pin here on phones» pins it, and on a pinned block «Unpin on phones» unpins it; in the desktop view «Pin here on phones» is greyed and «Unpin on phones» works
- [ ] In the Phone panel, right-click a block's row in the phone view: «Pin where it stands» pins it; a row under «Pinned to rows» has the crossed pin, and its right click offers «Unpin»
- [ ] Open a pinned block's menu: «Place on the phone» says its row, with the crossed pin that unpins it
- [ ] Undo after unpinning: the block is pinned again where it was, the step named as a change to the phone view
- [ ] Switch the admin to Norsk and Türkçe: the card, the dialog's phone section and its button, the badge's tooltip, the pin's and the crossed pin's tooltips and the menu items read in that language

### Test batch (0.7.3.21): dropping in the phone view, row by row, and «Ungroup»

- [ ] In the phone view, drop a block on the left or right third of a block with free room beside it on its line: the two share the line, half each, the dragged block on the side you dropped it
- [ ] Drop a picture on the side of a half that shares its line with another half: the two share that half as quarters, and nothing else on the line moves; a text does the same with the phone's «Force readable text» off
- [ ] Drop a block on the top or bottom of a block across the whole row: the two move as one stack, an amber dashed frame showing the stack while you hover
- [ ] Drop a block in the gap between two blocks: it stands on a line of its own at its own width, where you let go, its edge on the quarters (on any column with Alt)
- [ ] Drag a half into the empty half beside another block: it stands there at its width; drag a half sideways along its own line: it moves there
- [ ] Hover just above or just below the dashed landing box: the result shown stays the same
- [ ] Select a block and press Alt with an arrow: Up and Down walk before and after the blocks across the row and above and below the blocks in cells, Left and Right beside the block there; Enter lands it as the drag would
- [ ] After a reload, and on a 390 px published page, each drop stands as the phone view showed it
- [ ] With the phone's «Force readable text» on, drag a text onto the side of a half: the text you drag greys, the section shows no result, and the notice line at the foot of the editor says why; letting go moves nothing and the notice goes
- [ ] A section flagged for the phone review shows its card beside the phone, level with the section, not on the page; it follows the section as you scroll, and «Reviewed» takes it away
- [ ] Give a picture a height of its own on the phone with its bottom edge: the picture fills the taller box
- [ ] Om oss, first section, «Left first»: in the Phone panel, drag a block of a group out, right under the group: it stands on its own there, also after a reload; drag it back onto the group and it joins again
- [ ] The same drag out of a group with «Follow the desktop» off
- [ ] Take the middle block out of a group of three with «Take out of the group»: the two left stay a group without the «Stack» mark; drag the block back onto the group and the three stand as before
- [ ] In the phone view, drag a block of a group on the canvas into a gap away from its group: in the Phone panel it stands on its own
- [ ] Hjem, first section: the Phone panel shows the two texts as a group and the button on its own; duplicate the section, and the copy shows the same
- [ ] Right-click a row inside a group in the Phone panel: a menu with «Take out of the group» and «Ungroup» opens at the pointer; on a row in no group both are greyed; Escape closes it, and each action is one undo step
- [ ] Right-click a block of a group on the canvas: the block's menu has «Take out of its group on phones» and «Ungroup on phones», acting as the panel's do, in the phone view and the desktop view; greyed for a block in no group
- [ ] The Phone panel and a section's «Size and grid» show «Follow the desktop», on; turned off, the order stays as it stands and a move on the desktop no longer reorders the phone; turned on again, the phone follows the desktop. A section that had «Custom order» on shows it off

### Test batch (0.7.3.20): «Force readable text» on the phone and the desktop, and long words

- [ ] A section's «Size and grid» shows «Force readable text on the desktop» and «Force readable text on the phone», both on, in both views; the Phone panel shows the phone's; each switch is one undo step and has a reset when off
- [ ] In the phone view with the phone's setting on, drag a text's width edge towards a quarter: it stops at ½, and while you push past, the text greys with a small round «T» mark; let go and the mark goes
- [ ] Drag a text into an empty quarter beside a block, or with Alt and the arrows onto a place that would make it a quarter: the block aimed at greys with the mark, the section shows no result, and letting go or pressing Enter moves nothing
- [ ] Turn the phone's setting off: the same edge takes the text to ¼, and the text stands a quarter wide in the phone view and on a 390 px published page
- [ ] With the desktop's setting on, a text across a wide box wraps at about 75 characters on the published page at 1200 px; a centred text's lines stand centred, a right-aligned text's to the right; a text box's card keeps its full frame
- [ ] On the desktop, drag a text's width edge far in: it stops at 140 px, greyed with the mark while pushed past; turn the desktop's setting off and its lines run the whole box
- [ ] Om oss's big story keeps its full-width lines (its section has the desktop's setting off), and the questions' texts wrap at the measure
- [ ] Theme panel, Typography: «Long words» shows Keep whole as the standard; in a narrow box a long word stands whole past its edge, in the editor as on the published page
- [ ] Set «Long words» to Hyphenate: a long word is split with a hyphen at Norwegian syllables, in the editor and on the published page; a text block's own «Long words» in its Style overrides the theme's, and «As the theme» follows it again
- [ ] Om oss's questions heading has its own Hyphenate in its Style

### Test batch (0.7.3.18): resize handles in the phone view, the width from either side and a height for phones

- [ ] In the phone view, hover a block: it has handles on all four edges and all four corners, a text as well as a picture
- [ ] Drag the right edge of a block across the row to the middle: it stands as the left half; drag its left edge to the middle instead: it stands as the right half
- [ ] A half alone in the right half: drag its left edge to the second quarter line, and it takes ¾ on the right
- [ ] A text's edge or corner stops at ½ on the phone, its tag saying ½; a picture's goes to ¼, and to any eighth with Alt
- [ ] A block in a stack sizes the whole stack's width
- [ ] Drag a picture's bottom edge down: it stands taller on the phone with a tag in px, the blocks below move down, and it stays so after a reload and on a 390 px published page; the desktop page is the same before and after
- [ ] A picture in cells given a height of its own fills its box around its focus point instead of keeping its shape; so does a picture or a film with a shape (16:9 and the like), with no space under it, and its edge goes down to ¼
- [ ] Drag a text's bottom edge down: it gets room under its words; drag it up past its last line: it stops at its words, a magenta bar says «The height follows the content», and it follows its words again
- [ ] Pull a text beside a picture down near the picture's bottom: it snaps there with a «Same height» tag
- [ ] A corner dragged in and down sets the width and the height at once; dragged sideways with a little wobble, it sets the width only
- [ ] While dragging, the section shows the result, Esc puts everything back, and a release is one undo step
- [ ] A block pinned to rows has the same edges: the left edge moves its left side, the top edge its top, and a text pinned to rows never goes under its words
- [ ] Placement shows «Height on the phone» under «Width on the phone» in both views: Auto, or «Its own» with a height in px; the reset and ↺ on the block take it away
- [ ] Om oss's second small story has a phone height of its own (96 px) and shows it in Placement

### Test batch (0.7.3.16.1): words of its own on the phone, the text bar beside the canvas, and dragging on the phone with a preview and the keys

- [ ] In the phone view, click in a text on Om oss and change a word: the desktop view keeps the old word, the phone view shows the new one, and a phone-wide published page reads the new one
- [ ] That text shows the mark «Edited for the phone» in the phone view, with a short tooltip; «Words on the phone» in its Placement says it has its own, in both views, and its row in the Phone panel has a round mark
- [ ] Each way back (the round mark's ↺ in the Phone panel, on hover or focus, and «Words on the phone» in Placement) gives the block the desktop's words in one undo step; typing the phone's words back to the desktop's removes the mark
- [ ] Changing the desktop words of a block with words of its own flags its section yellow for the phone review
- [ ] A text's style changes its desktop words and its phone words alike
- [ ] The Phone panel's rows show round marks for «Placed» and for words of its own, never chips, and every name shows in full
- [ ] In the phone view a click in a text opens the text bar beside the phone, level with the text, covering none of the page, and it follows when the canvas scrolls
- [ ] Every tool on the bar works on the selected words, each one undo step: level, font, size, bold, italic, underline, strikethrough, superscript, subscript, colour, highlight, alignment, lists, indent, quote, glyphs, link and clear formatting; its dropdowns show their values in full
- [ ] Ctrl+B, I, U and K work while typing
- [ ] In the desktop view the bar stands above the block and may reach past the canvas's edges; a press elsewhere closes it
- [ ] On a selected text in the phone view, press and move drags the block; press, hold still a moment, then move selects words
- [ ] Dragging over a block: its outer thirds put the dragged block beside it, its middle third above or below it; the other blocks glide to where they will stand, a dashed box shows where it lands, and it lands exactly as shown
- [ ] Dropped beside a half that shares its line, the block joins that half as a stack, first on the left and last on the right; dropped in the empty room beside a half, it takes the free columns there
- [ ] Dragging a block past its neighbour's far side on a line makes the two change sides
- [ ] On Om oss's questions with «Når er dere åpne?» in the left half and «Hvordan kontakter jeg dere?» over «Hvordan blir jeg medlem?» in the right half, «Custom order» on: drops on the top, bottom and sides of each land as shown, with no flicker between two results
- [ ] Alt with an arrow lifts the selected flowing block in a dashed magenta outline; Up and Down walk it through its places, Left and Right put it beside the block there, and the others make room; Enter lands it in one undo step, and Esc or a press elsewhere puts everything back
- [ ] The corner handle of a text stops at half on the phone, its tag saying ½; a picture's goes down to ¼
- [ ] A text set to ¼ with «Width on the phone» stands across the row in the phone view and on the published page, also after an undo and a redraw
- [ ] Click into the text bar's size field: it keeps the size it shows and the bar stays open; type a size and press Enter, and the selected words take it
- [ ] The text bar and its colour, spacing and glyph rows slide open and closed; with reduced motion they open and close at once
- [ ] In the desktop view, a font or size for a whole text (the block's menu) reaches the same text's phone words too, in one undo step, and the section is not flagged for review by it
- [ ] Give a block's phone words back in a section flagged for the phone review where nothing else is set for the phone: the flag goes
- [ ] A terms of sale block cannot be typed in in the phone view, and typing in it on the desktop works as before
- [ ] The shortcut sheet («?») lists Alt with the arrows, Enter and Esc under the phone; the phone bar's order arrows say nothing of Alt
- [ ] Drag a block in the phone view, show it at another place, then take it back over its own place and let go: nothing moves

### Test batch (0.7.3.15): dragging on the phone canvas, deselecting beside it, and moving past a placed block

- [ ] In the phone view, drag a flowing block by its surface between two others: a magenta line shows where it lands, it reads there on the phone, and Ctrl+Z puts it back in one step
- [ ] Drag a block onto the left or right third of another: the landing half is lit, and the two stand side by side in halves of that block's width
- [ ] Drag a block onto the middle of another: a dashed outline marks it, and the two become a stack («Stack» in the Phone panel)
- [ ] While dragging, the phone's eight columns show faintly and the block's own place a dashed frame; Esc lets go and nothing moves, and so does a short drag let go over its own place
- [ ] Drop a block above or below one of two blocks standing side by side: it lands before or after both, never between them, where the line showed it
- [ ] The corner handle of a flowing block drags its width in quarters with a tag (¼, ½, ¾, Full) and in eighths with Alt; a block in a stack sizes its whole stack, and the width holds after a reload
- [ ] The pin on a flowing block's phone bar pins it where it stands, nothing else moving, a block in a half keeping its half with its neighbour beside it; it then drags on its rows, and ↺ takes it back into the flow
- [ ] A pinned block dragged just under another lands below it, and over the upper half of one above it lands above it, as the line shows while it goes
- [ ] A press on the dark room beside the phone, or around a narrowed desktop canvas, deselects the block or section and the Settings panel shows its empty state; with the Phone panel open the panel keeps its section
- [ ] On Om oss, with «Hvordan kontakter jeg dere?» placed after «Flere spørsmål?», drag «Flere spørsmål?» under it, or press its down arrow: it moves there, and «Hvordan kontakter» loses «Placed»
- [ ] After these moves, publish: the page at phone width reads as the canvas did

### Test batch (0.7.3.14.2): phone layout presets, and the list lit from the canvas

- [ ] The published Kaker page at 390 px: the cards stand two to a line, each card's title over its text
- [ ] In the phone view, «Phone layout» on a section's bar opens a strip of cards at the section's top, over its content, each drawn with the section's own blocks; the ones that fit come first, the others stand greyed
- [ ] The same cards stand under «Order on the phone» in the Phone tab and in a section's menu, in both views
- [ ] On the About page's first section: «Pairs» puts each small story's picture beside its text; «Alternate sides» puts the second story's picture on the left; «Two to a line», «One wide then two» and «One column» fill the cells as their pictures show
- [ ] «Big and two» is offered where the section's first block is a picture, and puts the next two blocks under each other beside it
- [ ] Each preset is one step in History, and an undo takes it back whole; a block can be changed afterwards with «Width on the phone»
- [ ] A preset with «Custom order» on keeps the custom order, «Alternate sides» writing its own order into it
- [ ] The names on every card show in full, over two lines where they need them, on the canvas strips (the desktop's «Change layout» too) and in the panel
- [ ] With the mouse on a block in the canvas, its row in the Phone tab's list is lit, and its stack's row; the light goes as the mouse leaves the blocks
- [ ] The desktop's «Change layout» opens, applies and closes as before

### Test batch (0.7.3.14.1): the phone in cells, and «Width on the phone»

- [ ] The published About page at 390 px: each small story stands with its picture on the left half and its text on the right, their outer edges in line with the big story above them
- [ ] The same page and the home page are otherwise unchanged on the phone: a block without a width of its own stands across the row as before
- [ ] A block's Placement, in both views: «Width on the phone» offers Full, ¾, ½ and ¼, and «Alignment» Left, Centre and Right stands under it while the block is narrower than the row
- [ ] Two blocks one after another, ½ Left then ½ Right, stand side by side in the phone view and on the published page; a block after them at Full stands below both
- [ ] Three blocks one after another at ½ Left, then a picture at ½ Right: the three stand under each other in the left half, and the picture beside them from the top of the first
- [ ] A picture at ½ keeps its shape, its height following its width
- [ ] A text at ¼ stands across the whole row, as it is too narrow to read; at ½ it stays half on a 390 px phone
- [ ] A block in a stack: setting its width sets the whole stack, and the stack stays together in its cell
- [ ] The Phone tab marks a block's width on its row (¼, ½, ¾)
- [ ] ↺ on a block's bar in the phone view takes it back to the full row, and an undo brings its width back

### Test batch (0.7.3.13): the Phone tab, its order list with stacks and a custom order, and the menus in the phone view

- [ ] «Phone» stands after Grid in the page's panels, in every panel layout; opening it shows the phone view and the section at work, else the topmost one mostly in view
- [ ] The tab's «Section» lists the open page's sections and brings the one picked into view; loading another page with the tab open shows that page's first section, never «no sections»
- [ ] «Space between blocks on the phone», «Order on the phone» and «Custom order» stand in the tab for every section, also one whose blocks stand in one column, and the same in a section's menu under «Size and grid»
- [ ] The list shows the section's blocks in their phone order with the numbers the canvas shows; a row under the pointer lights its block on the canvas (a stack all its blocks), and a press or Enter selects it there and brings it into view while the focus stays in the list
- [ ] A row dragged between two others moves its block on the phone at once and wears «Placed»; «Placed» gives it back to the section's order
- [ ] A row dropped on a block alone makes a stack of the two; a stack dragged by its head moves whole; inside a stack, a block dropped below the next one swaps with it, also when it is held by its grip
- [ ] A stack's block dropped in the room left of the stack's rows, or below the last row, leaves the stack; «Stack» on a stack's head takes it apart
- [ ] With «Left first», blocks that read as one column beside another show as a stack; dragging it makes it a stack of your own
- [ ] Alt with the up or down arrow moves the row the focus is in, a stack's first or last block stepping out of its stack, and each move is one step in History
- [ ] «Custom order» on: the order stays as listed when a block is moved on the desktop, and a new block joins where the section's order puts it; off: the order follows the section's rule again
- [ ] The published About page at phone width: each story reads whole, its picture, text and button together, and the FAQ's «Til toppen» comes last in the reading order
- [ ] Under the list, blocks pinned to rows each have ↺ back into the order, and blocks hidden on phones each have the eye that shows them again
- [ ] In the phone view the arrows on a block's bar and Alt with the arrow keys move a stack's block within its stack, move a block past a whole stack, and keep a custom order
- [ ] Duplicating a section or a page, or inserting a saved section, keeps its stacks and custom order on the copy
- [ ] In the phone view a right click on a block, on a section's empty surface and on the site's menu opens the same menu as on the desktop, Shift+F10 too; layer order, «New block here», pasting blocks, «New section below» and «Fit the height to the content» are greyed, and no keys are shown beside the items
- [ ] The phone view's bars have ⋮ for the block's and the section's menu, by touch too

### Test batch (0.7.3.12): the phone order's section rule and a block's place

- [ ] The published home page at phone width: the first section reads its heading, text and button before the calendar beside them («Left first»)
- [ ] A section's menu, «Size and grid», in both views: «Order on the phone» shows «Top first», «Left first» and «Right first», each drawn as the section's own blocks in its order; a press changes the phone at once, and «Top first» takes the section back to the order by the desktop's top
- [ ] A section of three cards built from separate blocks (an icon over a text each): «Left first» keeps each card whole on the phone, and «Right first» reads the cards from the right
- [ ] In the phone view, the section under the pointer shows each block's place as a number in its top right corner, hidden in Clean view; a block with a place of its own shows an amber number
- [ ] A block's Placement, in both views: «Order on the phone» offers «Follows the section», «Before» and «After»; «Before» or «After» starts next to the block beside it, so nothing moves, and picking another block in the list moves it there on the phone; the reset takes it back to the section's order
- [ ] The published contact page at phone width: the button stands after the line «Trykk på telefonnummeret for å ringe oss.»
- [ ] The arrows on a flowing block's bar in the phone view, and Alt with the up or down arrow, move it one place each time, and a burst of keys is one step in History
- [ ] A block placed after another stays after it when the section's rule changes, and when a block is added to the section

### Test batch (0.7.3.10): pinning on the phone

- [ ] The published About page at phone width: the intro text and its button stay together below the menu while their section scrolls past, and let go at its bottom; at rest they stand where they did, and the blocks around them keep their places
- [ ] The same page on the desktop is unchanged, and so is a page with no pinning on phones
- [ ] A block's pinning card, in both views: «On phones too» stands under «Pinning» while it reads «While scrolling», and not with «To the screen»; switching it off makes the block scroll with the page on the phone, and one undo takes it back
- [ ] A pinned group: switching «On phones too» on any block of the group switches the whole group
- [ ] «Release» offers «Bottom of own section» and «Bottom of section 2»; with «Bottom of section 2» the block stays pinned on the phone through the next section and lets go at its bottom, as on the desktop; the 0.7.3.8 item about «While scrolling, on the desktop» no longer holds
- [ ] While pinned on the phone the block stands above the sections it passes and below the menu, and it can be selected, edited and given a new place by a drag in the phone view, after which it pins from there
- [ ] A block docked «To the screen» docks on the phone as before

### Test batch (0.7.3.9): «Shrink» keeps its lines on the phone

- [ ] The published home page at 390 px: the text «Urd is still under construction…» breaks its lines where it does at a desktop width, drawn smaller
- [ ] The same at 320 px or narrower: the lines stay until the text reaches its smallest scale (60 % by default), and only then wrap
- [ ] Turn the phone, or drag the editor's phone wider: the text grows or shrinks with the width and keeps its lines
- [ ] The editor's phone view draws the text as the published page does at that width
- [ ] Set the block's «On narrower screens» to «Both», then «Wrap»: on the phone it wraps in both
- [ ] The About page's picture set to «Shrink» follows the phone's width as before
- [ ] A calendar set to «Shrink» shows its «Design on a phone» on a phone, not its desktop design drawn smaller
- [ ] A collection or product block set to «Shrink» stands at its reserved height on a phone while it loads, with no jump as its entries arrive
- [ ] On the desktop a narrower window shrinks the text as before, and the page at full width is unchanged
- [ ] The tooltip of «On narrower screens» in nb, en-GB and tr ends with what happens on a phone

### Test batch (0.7.3.8): only on phones, no animation on phones, every setting in both views, the play button, calendars without notes, and a reload that keeps your place

- [ ] Contact page: the line «Trykk på telefonnummeret for å ringe oss.» is absent on the desktop canvas and on the published page at a desktop width, and stands in the phone view and on the published page at phone width
- [ ] On the desktop canvas the Contact section's bar says «1 on phones only»; its list names the block, and the eye on it shows the block on the desktop too, one undo taking it back
- [ ] A block's menu, Placement: «Only on phones» can be added in the desktop view and in the phone view; switching it on switches «Hide on phones» off, and the other way round
- [ ] A section with a phone-only block on the desktop: the blocks below it keep their places, and «Fit height» measures the section without it
- [ ] Shop page, the product block: its cards come in with their animation at a desktop width and stand still from the start at phone width; «Animation in on phones» stands under the delay in both views, and switching it back on brings the animation to the phone
- [ ] «Play the animation» under a block's «Animation in» and under a section's plays the entrance once on the canvas; in the phone view the block's button is greyed while «Animation in on phones» is off
- [ ] Duration and Delay under «Animation in», and every number field with arrows in the panels: the number stands in the middle of the field with one border, and both arrows show whole
- [ ] Hover each section on the canvas, in the desktop view and the phone view: no section grows, and in the phone view the section's bar stands at its top right
- [ ] Phone view, a block's menu: Placement shows «Place on the desktop» with its numbers and «Place on the phone» with its line, as the desktop view does, and the menu's head has the layer buttons
- [ ] Desktop view, a section's menu, «Size and grid»: «Space between blocks on the phone» stands there too, and the phone view shows «Content width on large screens»; the 0.7.3.7 item that says the desktop shows no such row no longer holds
- [ ] Phone view, a block's «Pin while scrolling»: the card can be added, and its mode «While scrolling, on the desktop» says where it pins
- [ ] Phone view, a text block: «Font for the whole text» and «Size for the whole text» change the whole text, the phone shows it at once, the desktop view has it too, and one undo takes it back
- [ ] No calendar shows a line of text under it in the editor, in either view
- [ ] A calendar's bar, in every toolbar form and in the phone view: the button with a calendar on it shows the example events and is drawn pressed, a second press hides them; on the local server its tooltip says why the feed could not be fetched
- [ ] A new calendar with no sources shows the example events at once; the button hides them and the calendar shows its empty state, as a visitor sees it; the published page never shows examples
- [ ] Switch to another page from the top bar: the address reads `?page=` with that page; reload the tab and the same page opens
- [ ] In the phone view, select a block with the Settings panel open, scroll the canvas and the panel, and reload: the phone view, the selected block, the Settings panel on it and both scrolls come back; a section selected comes back the same way
- [ ] Open the admin in a new tab: it starts on the page its address names, in the desktop view, with nothing selected and every panel at its top; the 0.7.0.x item that says every window opens at its top after a reload no longer holds

### Test batch (0.7.3.7): space between blocks on the phone

- [ ] Site panel, «Content width»: «Space between blocks on the phone» stands at 16 px; set it to 40 and the flowing blocks of every section without its own stand 40 px apart in the phone view and on the published page at phone width, and the closed fold names the phone's gap
- [ ] Phone view, a section's menu, «Size and grid»: the same row stands first and shows the site's value; set the section's own and only that section changes, the fold's line shows it, and the reset arrow takes it back to the site's
- [ ] In the desktop view the section's «Size and grid» shows no such row, and the desktop page is unchanged
- [ ] The About page's second section stands 32 px apart on the phone, its own, while the first follows the site
- [ ] A block placed by hand on the phone under a picture keeps its distance from it when the site's space goes from 16 to 40, and no flowing block jumps past it

### Test batch (0.7.3.6): keys in the phone view

- [ ] In the phone view, select a block that flows (no pin mark): Alt with the down arrow moves it one step later in the reading order, Alt with the up arrow back; a burst of presses is one step in History, and one Ctrl+Z takes it all back
- [ ] Drag a block in the phone view so it is placed by hand, select it: the arrows move it a row up or down and a little sideways, never past the left or right edge, and the move is kept after a reload
- [ ] The order buttons on a flowing block's bar name the keys in their tooltips, and the keyboard shortcut sheet (?) lists both in nb, en-GB and tr
- [ ] On the desktop the arrows still move a block by the grid step, and Alt with an arrow does what it did before

### Test batch (0.7.0.89): the Urd settings window's order, names, pictures and tooltips

- [ ] Urd settings: the list on the left reads Admin layout (Presets, The element menu, The panels, Where things open, The canvas), Local settings (Look and language, Editing, On a fresh load) and This site
- [ ] The element menu: Where the menu opens, Top of the menu, Folds, Settings in a group, Adding extras with The add list under it, and Choosing a design, each changing what its name says in the element menu
- [ ] Where the menu opens: the three «Beside the block» pictures draw the block beside the menu, and stand before the two docked forms
- [ ] The canvas: Toolbar's looks stand by kind, then Toolbar size, Design button on the bar, Settings gear on the bar and Phone button on the bar; «Design button on the bar» still sets what the bar's design button opens
- [ ] Where things open: Link editor, Page settings, Collections editor, CSV import preview and Settings window; Page settings and CSV import preview both offer Dialog, In the panel and Table over the page, and Settings window Dialog, In the panel and Sheet
- [ ] Change «Settings in a group»: the Presets row's «Changed:» line names it so, in the window's order with the other changed parts, and «Back to Floating menu» sets it back
- [ ] Rest on a setting's name: its tooltip says in one line what it is for, and each option's tile keeps its own tooltip
- [ ] Open a section's entry in the list on the left: the setting at the top of the view is marked; scroll with the wheel and the mark moves, and into the next section the open entry follows; press a setting in the list, also the first of a section, and it is marked through the scroll to it and while its row is in view
- [ ] Fold the open entry and scroll: no entry opens by itself
- [ ] In bokmål and Turkish the same names stand («Valg av design», «Øverst i menyen», «Tasarım seçimi», …), and the user guide in each names them so

### Test batch (0.7.0.88): the design buttons and a block's own «None» on pointer

- [ ] In a section whose Motion has «Every element on pointer», select a block: its «On pointer» offers «As the section: Lift on pointer», «None» and «Lift on pointer»; with «None» the block stays still under the pointer on the published page while the others lift, and its motion card stays with the reset back to the section's
- [ ] The Shop page's «Shop» section: the heading stays still under the pointer and the cart lifts
- [ ] The calendar's Style: Design, Design on a phone and Pop-up stand as three buttons of one size, two to a line, each with its picture, and a press opens its picker
- [ ] Give the calendar a design other than Plain: a round reset stands on the Design button's top-right corner, a little out over the edge and clear of the button beside it, and a press puts Plain back
- [ ] A gallery or a privacy block has Design and its phone design side by side; a button block has Design alone in the left half
- [ ] With «Design button on the bar» on «Small window», the bar's design button shows the design pictures alone, the reset in the window's head; press the bar's Style tool next, and the Style window shows all three design buttons
- [ ] «Shortcuts» on «Pinned settings» and on «Tiles»: a pinned Design with its own design shows its pin left of the corner reset, and in Tiles the reset's ring matches the tile
- [ ] Urd settings «Designs» on «Small menu»: the design pictures stand in place and still take the whole line in Style
- [ ] The Footer panel's Presets reads as a button, and opens the design picker

### Test batch (0.7.0.87): the seam grip, the footer's presets and the section toolbar

- [ ] Point at a seam between two sections and rest on its pill: a tab comes forward above and below it; drag the pill down and the section above grows, drag it up and the section below grows at its top, its content standing still; the height stands on the grip as you drag
- [ ] Drag the tab above upwards past the section's last element: it stops there, with a dashed line and «stops at the content»; hold Alt and it goes past, reading «over the next section»; drag the tab below downwards: the section below shrinks at its top and stops where its topmost element meets its edge
- [ ] Press Escape during a drag: the seam goes back where it began and nothing is saved; Ctrl or Cmd drags off the grid's steps
- [ ] On a page with a button docked to the screen (the About page's «Til toppen»), the tab above the last section stops at the section's own content, not at the bottom of the window
- [ ] The first seam, under the overlaid menu: the pill and the line stand where the content starts, just under the menu, and the pointer reaches the pill without the grip hiding
- [ ] Add a block to a section, then grow that section at its top from the seam above it: the new block moves with the others, and after a reload the layout stands as it was drawn
- [ ] The section toolbar ends with «New block» and «New section» after a thin line: New block opens the block menu under it and a second press closes it; New section opens the gallery on the seam below, and the chosen section lands below this one; an empty page still shows «New section» in its middle
- [ ] The toolbar's drawings stand in the middle of their buttons, every button the same height
- [ ] Footer panel: one «Presets» fold opens the design picker with ten presets, each drawn with your own footer; pick «Newsletter»: your brand and columns stay and a sign-up field is added; pick «Minimal»: the parts it leaves out go, and one undo brings them back
- [ ] Footer: switch the contact details off in «Links and contact», then pick «Contact»: the address, phone and email show again
- [ ] A section's Motion: «Every element on pointer» lifts each element as the pointer comes over it, while «The section on pointer» lifts the section with its background; with Stagger as the entrance the elements still come in one by one
- [ ] Publish a new page, then change it before the deploy is done: it stands in «Not published yet» with its tick; untick it and publish something else, and it is not sent; Discard drafts puts it back as it went out
- [ ] In an element menu, add a setting from a fold's «Add a setting» and an extra from an area's add list: each stands at the foot, and Tab from it goes on to what stands under it on screen
- [ ] The Nav panel's scroll setting offers «Always show» where it said «As usual»

### Test batch (0.7.35.6): the drafts in the guides

- [ ] In Cloudflare, set the preview branches as the setup guide's «Saved drafts» says; after a save from Drafts, no deployment of `urd-drafts` stands in the project's Deployments
- [ ] Read the user guide's «Drafts and publishing» (English or bokmål) beside the admin: every name it quotes stands in the admin as written, and each act does what it says

### Test batch (0.7.35.5): choose what to publish

- [ ] Change two pages; in the Publish menu untick one: the button's count drops by one, the row reads «for later», «Publish now» says «1 kept for later»; after publishing, the live site has the ticked page's change only, and the unticked page still waits with its draft and its steps
- [ ] The same ticks stand in History's «Not published yet» and in the Drafts window, and a tick set in one shows in the others
- [ ] Add a new page, untick it and publish the site settings: the live site's menu, sitemap and the page's address leave it out; the editor still shows the page; tick it and publish: the page is live and shown
- [ ] Add a new page and untick Site settings: the Site settings row stands ticked and fixed, reading «Goes out with <the page>», and the publish sends both
- [ ] Change the redirects and untick Site settings, or the other way round: the two go together, the row fixed with its reason
- [ ] With saving available, keep a page back and publish the rest: the kept page stands under Saved on another device after a reload, and Drafts' count on this device is unchanged
- [ ] Run the media tidy with a part unticked: every row stands ticked and fixed, reading «Goes out with the tidied media files», and the tidy's publish sends everything
- [ ] «Publish ticked» at the foot of the Drafts window's This browser tab publishes what is ticked there; Ctrl+K «Publish» does the same
- [ ] After a publish of the ticked parts, the kept parts stay unticked; after a publish of everything, a part edited again stands ticked
- [ ] Keep a new page back while the site settings go out, then Discard drafts: the page stands hidden in the Pages panel with no content; a publish of everything leaves it hidden with no file, and deleting it takes its entry away

### Test batch (0.7.0.86): a round of bugs

- [ ] A calendar in the year wheel design: no «Choose a month to see» line beside the wheel
- [ ] Name a new page «Collections», «Site», «Maler» or «Template-hero»: refused as a reserved name; duplicate a page called «Collection»: the copy is «page-collection-2»; changing an existing page's address to «collections» is still allowed
- [ ] The media tidy while the collections cannot be read (a broken collections index), or before they have been read: it says it waits, and no file moves
- [ ] Run the media tidy, then Ctrl+Z: nothing from before the tidy comes back, and the undo button stands greyed
- [ ] Add two extras from an area's «+» list (a calendar's View switcher, then Time and week): both stand at the foot of the area, in the order added, with the «+» list under them
- [ ] In a section with «Add a setting», add two settings: they stand at the foot of the section, in the order added
- [ ] A calendar with its buttons off: no Buttons section; «Buttons» in the Content «+» list adds a card with its three switches, and the card's way back turns them off
- [ ] A calendar design that draws an announcement: «Announcement» in the «+» list turns it on, its switch first in the card with its settings under it; the way back hides it and keeps its words; the search finds it and can switch it on
- [ ] An uploaded film: «Playback» in the «+» list adds loop, mute and autoplay; a YouTube film keeps its Playback section with «Ask first»
- [ ] Drag the canvas's right edge narrower and wider: the edge stays under the pointer
- [ ] A calendar whose feed cannot be fetched (on the local server): its design picker's preview shows the sample events in each design, the phone designs and the cards

### Test batch (0.7.35.4.2): Look, what changed, Keep both and New tab

- [ ] Save a page on device A with an edited text; on device B open Drafts, Saved, and press its row: what changed lists the text change by the block's words, and a press on the line draws A's version in the canvas at that place
- [ ] «Look»: A's version in the canvas framed in amber, the banner at the top left names the page, A's browser, who saved it and when; the canvas's handles are gone, the panel column does not take presses, and undo and redo are greyed
- [ ] While looking, Ctrl+Z, Ctrl+D and Delete change nothing; «Back to mine» (or Escape) brings B's own version back with its handles, unchanged
- [ ] «Look on the phone» opens the look at phone width; the banner's Screen and Phone switch between them
- [ ] Change the same page on B too: the row says «… was changed here too»; «Look at both» adds Saved and Mine to the banner and switches between the two; «Keep both» adds A's version as a page of its own, «Hjem (A's name)», and one undo takes it away again
- [ ] «Use …'s» asks before taking A's version in place of B's own; «Open here» in the banner ends the look and opens it
- [ ] «New tab» opens A's version as a visitor sees it in a tab of its own; a reload of that tab still shows it
- [ ] Look at the saved site settings (a theme or menu change saved on A): the canvas shows them on B's page, and «Back to mine» brings B's back
- [ ] The Drafts tab's count stands close to its word and level with its capitals, in the strip, the panel's tabs and the sidebar
- [ ] The Collections panel's back, previous and next arrows read as centred in their buttons, and the CSV import's back arrow too
- [ ] While looking: Ctrl+K opens no palette, Clean view and Discard drafts are greyed, and the steps list does not open; on another page than the open one, «Look at both» shows that page's own version as Mine

### Test batch (0.7.35.4.1): Drafts in the System section

- [ ] Every layout (the strip, the icon rail, the sidebar, the panel's tabs, the page's tabs in the Site menu): Drafts stands first in System, before History, with no tooltip; Save is gone from the top bar and Publish stays
- [ ] A mouse resting on Drafts opens the window under the tab (beside it on the rail and in the sidebar); moving into the window keeps it, leaving both closes it a moment later; a press on the tab keeps it open
- [ ] Unpinned, a press outside the window or Escape closes it; pinned, it stays while editing and comes back after a reload in the same place
- [ ] Drag the window by its head: «Move back to the drafts tab» appears, and a press brings it back by the tab and goes away; a reload keeps the place it stood in
- [ ] The fold icon in the head folds it to a pill in the canvas's corner with the counts and the dot; a press on the pill opens it where it stood
- [ ] The «⋯» opens on a rest, with no tooltip: «This browser» with a name field and «Autosave every 5 minutes»; type a name and press Enter, and Escape in the field puts the old name back
- [ ] On the deployed site, change a page: the Drafts tab carries an amber 1, and This browser lists the page, ticked
- [ ] «Save ticked…» opens a note field; write a note and press Enter: the tab says «saved» for a moment and the count goes
- [ ] On the other device: the tab carries the dot, the status line's «Show» opens the Saved tab, and the row shows the first device's name, who saved it, when, and the note in italics; a press on the row opens «Open here» and the bin
- [ ] Untick a page and save: only the ticked parts are saved, and the unticked one says «for later»
- [ ] Ctrl+S in the admin and on the canvas saves what is ticked without opening anything; with nothing to save, the status line says so
- [ ] Turn on Autosave and leave a change for five minutes: it is saved without a word, the tab saying «saved» for a moment
- [ ] On the canvas, a mouse resting on a block's or a section's ⋮ opens its menu without a tooltip and without taking the focus; leaving it closes the menu, a press keeps it open with the focus on its first item, and a second press closes it
- [ ] Publish's count stands centred in a round badge
- [ ] With a block selected, a mouse resting on another block's or the section's ⋮ opens its menu and keeps the block selected; Escape closes that menu, and a press on the ⋮ selects as before
- [ ] In «The page's tabs», the Drafts row of the Site menu opens the window on a press only; resting on it while moving down the menu leaves the menu open
- [ ] Keyboard: Enter on the Drafts tab puts the focus on the window's open tab, the arrow keys move between the tabs, and Escape closes the window and gives the focus back to the Drafts tab
- [ ] With the Publish menu open over the Drafts window, one Escape closes the Publish menu alone
- [ ] Ctrl+S while writing a note saves with the note
- [ ] Untick every part and press Ctrl+S: the status line says every change is kept for later

### Test batch (0.7.35.3.1): the Saved menu

- [ ] Save a page on device A, then open the admin on device B: B shows the published page, Save carries an amber dot, and the status line says «1 draft saved on another device» with «Show»
- [ ] «Show» (or a mouse resting on Save, ArrowDown on it, or Ctrl+S) opens the menu: «Save the drafts», «Publish now», then the page with its picture, «New», «Saved by …, …», «Open here» and a bin; after the menu closes the dot is gone
- [ ] «Open here» brings A's version in; Ctrl+Z takes it out again
- [ ] With B's own changes to the same page, «Open here» asks «Replace this browser's version?» first, and Cancel keeps B's
- [ ] The bin asks for a second press («Press again to take the saved copy away»), then the row is gone, B's own draft untouched
- [ ] A new page saved on A, opened on B: it opens together with A's saved site settings and stands in B's page list
- [ ] With B open, save something new on A, switch away from B's tab for over a minute and back: the line and the dot tell of it
- [ ] Publish on B with a saved draft from A not opened: A's draft is not published
- [ ] Save a new page «Kaker» on A (the site settings and the page are both saved); on B open the site settings row alone: Kaker comes with it, with its content, never blank
- [ ] On a touch screen with changes waiting, a tap on Save opens the menu; a mouse press or Enter saves
- [ ] Hover Save and look at the menu for a moment, then press it to save: the menu does not open again after the save, and the dot stays where a saved draft is still new

### Test batch (0.7.35.2.2): the load with a panel open

- [ ] Signed in on the deployed site, with the Site panel (or any panel) open when the admin was last closed: the admin opens with the panel, never stuck at «Loading», with and without a draft saved on another device (taken in where there is one)
- [ ] Ctrl+K pressed while the admin still loads: nothing breaks, and the palette opens

### Test batch (0.7.35.2): Save beside Publish

- [ ] On the local server: Save stands before Publish, greyed, with the tooltip «Saving needs the published site and a sign-in with publishing access»; Ctrl+S in the admin and on the canvas opens the menu under Save («Save the drafts», «Publish now»), and Escape closes it
- [ ] On the deployed site, signed in: a change shows Save with an amber 1 and the Publish menu's row under «In this browser · 1»; Save keeps it («1 change saved»), the row moves to «Saved · 1», Save greys, and the live site and History are unchanged
- [ ] On a second browser or device, signed in: after a reload the saved change is there under «Saved», with nothing to save
- [ ] Change the same page on both, save on the first, reload the second: the second keeps its own version, its row says «Saved on another device by …», and «Use the saved one» brings the saved version in; Ctrl+Z takes it back
- [ ] Save on the second over a part saved on the first since: a question names the part, who saved it and when, before anything is written
- [ ] Publish: the saved copies of what went are gone from the branch, and a reload on the other device shows nothing waiting
- [ ] Discard drafts with something saved: the question says the saved drafts go too; after it the branch's index is empty
- [ ] Undo the last publish (History) with something saved: the question says the saved drafts go too, and after the reload nothing saved comes back
- [ ] Save a change on one device, then undo it back to live there and reload: it does not come back; Save offers to take the saved copy away

### Test batch (0.7.35.1): the saved drafts' branch

- [ ] On the deployed site, signed in, in the browser's console: `await (await fetch('/api/github/drafts')).json()` gives `{ head: null, index: { version: 1, parts: {} } }` before anything is saved
- [ ] A test save from the console (a part `page-test-save` with the key `urd-draft-test-save`) makes the branch `urd-drafts` on GitHub with `index.json` and `parts/page-test-save.json`; its commit message begins with `[CF-Pages-Skip]`; Cloudflare lists no deployment for it; the live site and History are unchanged
- [ ] The same save again with the old head as `expect` answers 409 «The saved drafts changed on another device»; a removal of everything (`all: true` with the new head) leaves the branch with an empty index

### Test batch (0.7.0.85): the media tidy in two presses, and the Media group only when needed

- [ ] On a site with files at the root of `media/` and a change waiting to be published: Updates › Media › «Tidy the media folder» is pressable; the first press says in the status line that a change waits and turns the button into «Publish 1 change and tidy»; moving the mouse off takes it back and clears the line; a second press publishes the change, then moves the files in a publish of its own; signed out, the Updates panel opens without an error about the media files
- [ ] The same with nothing waiting: one press tidies, as before
- [ ] On a site with nothing at the root of `media/` (or once the tidy is done), the Updates panel has no Media group

### Test batch (0.7.0.78-0.7.33.13p): release 0.7.9

- [ ] A terms of sale block (the terms page template): its bar has «Edit text», which puts the caret at the end of its text, with «Toolbar» on «Full bar» and on «Essentials»
- [ ] On a canvas narrower than the design, a picture with a width floor drawn wider than its frame, reaching in under a text or an FAQ beside it: typing the text taller moves the picture down with it; with an FAQ answer opened, a drag of the FAQ leaves the picture where the push drew it, never back under the FAQ
- [ ] After the update, a site on 0.7.9 opens and publishes as before, and the Updates panel of a site on 0.7.8 offers 0.7.9

### Test batch (0.7.33.13): the walk through every design again

- [ ] A capability added near the menu's foot (a calendar's «Text fields» with «Minimal», in the floating menu): the whole card comes into view as it opens, and a scroll of your own during it stops the following
- [ ] Just after adding a capability, type in another field of the menu at once: the focus stays where you typed
- [ ] The narrow menu with the areas under each other: a card added, or a fold opened, near an area's sticky heading comes to rest below the heading, not under it
- [ ] Small panels, then One column, chosen in Urd settings, each followed by a reload: the design row still reads the design unchanged, and the menu opens on its search field (Small panels) or its chips (One column)

### Test batch (0.7.33.12.6): the other families' capabilities, the new defaults, and tooltips that repeat a name

- [ ] A button's «Colours», a ribbon's «Stripes» and a calendar's «Text fields» are not in the menu until added; each adds as a card under Style, its bin takes every setting back to the standard in one undo step, and one in use stands as a card after a reload; the bar's «Colours», «Stripes» and «Text fields» tools open them whether added or not
- [ ] With nothing stored (a fresh browser, or the floating admin design chosen again): «Extra settings style» is «Minimal» and the element menu opens on the search field alone, with no Pinned rows
- [ ] Urd settings › the element menu's shortcuts: the option reads «Search field», in nb «Søkefelt»
- [ ] Urd settings › «Extra settings style»: no tooltip on the empty room between and beside the pictures; on the picture or the name of a tile, no tooltip either, since it would only repeat the name; the row's own name still shows its description
- [ ] A button with a tooltip that says more than its words (an icon button, a row's name) still shows it; a name cut off by an ellipsis (a long path in the Updates panel) shows its full text as a tooltip
- [ ] An admin that had Side panel, Small panels or One column chosen before this update: the design row in Urd settings still reads the design unchanged, Side panel keeps the «+» in the menu's head and its Pinned rows, and the other two keep the «+» in the head

### Test batch (0.7.33.12.5): Minimal, Icons in the headings, and tooltips on what they name

- [ ] «Extra settings style» › «Minimal»: a text block's menu names «+ Motion» under Style and «+ Pin while scrolling», «+ Link name», «+ Shows at once» under Placement as a quiet line; a press adds the card open; the card's name folds it to one line with its value («Fade in», «#name», else «On» or «Standard») and opens it again, kept as you go between blocks; in the search's results and a bar tool's small panel the card never folds
- [ ] «Icons in the headings»: each capability's drawing beside its area's name in a box of the admin's accent, dashed until used; a press on a dashed one adds the card and lights it; a press on a lit one brings its card into view; an area with only its icons still stands, and its tab and heading stay in the tabbed menu; the tooltip names each
- [ ] «Add button in each area» is the option's name, in nb «Legg til-knapp i hvert område»
- [ ] Tooltips: on a switch row, a number row, a label with its field and a fold's heading, the tooltip shows on the name's words, the field or the switch, and not on the empty room between them; a button, a link, a chip and a button-like label keep their tooltip over all of themselves; a menu that opens on hover still shows no tooltip

### Test batch (0.7.33.12.4): Extra settings style, and folds that open into view

- [ ] Urd settings › The element menu › «Extra settings style»: three pictures; «From the menu's head» keeps the «+» in the menu's head, and «The add list» stands under it only for the head and «Add button in each area»
- [ ] «Chips in each area»: a text block's menu shows «Motion» under Style and «Pin while scrolling», «Link name» and «Shows at once» under Placement as dashed chips under «Add to the block»; a press adds the card and takes the chip away; the head has no «+»; a calendar and an image show their own; the docked Settings panel the same
- [ ] «Add button in each area»: one dashed «+ Add to …» at each area's foot that opens, on hover or a press, the list of that area's capabilities only, as wide as the area; near the window's foot the list opens upward and stays inside the window
- [ ] Neither the chips nor the button stand in a small panel from a bar tool, in the search's results or in a section's menu; an area holding only its chips or its button still shows, and its tab stays in the tabbed menu
- [ ] A fold opened by its heading near the foot of the floating menu, the docked menu or a side panel: the window scrolls along as it opens until the whole fold is in view, or its heading reaches the top; a scroll of your own during it stops it; «All open», «Expand all» and a bar tool open folds without moving the window
- [ ] «Extra settings: Added from a menu»: «+ Add a setting» near the window's foot opens its list, by a press or a resting mouse, and the window follows it into view

### Test batch (0.7.0.84): the button's colours, windows that keep their place, a colour's bin, and the bars' drawings

- [ ] A button's «Colours» under Style, and the «Colours» tool on its bar: each of the fill, the text colour, the outline and the fill under the pointer changes the button on the canvas and the published page, Filled and Outline alike; with none set the button looks as before; an own fill under the pointer replaces Filled's lightening
- [ ] «Til toppen» on the om-oss page: the words and the outline in the text colour, the surface colour under the pointer
- [ ] Scrolled and left, then opened again, each stands where it was until a reload: a side panel (another panel opens at its top), a block's element menu, floating and docked (another block's at its top), a section's menu, the design picker for a kind of design (the calendar's own picker too), the Collections table for a collection, and a page's settings in the window, the table's drawer and the step in the Pages panel (another page's at its top); after a reload all open at their top
- [ ] A colour row holding its own value: a small dark red bin on the swatch's top right corner, no reset beside it, and the bin takes the colour back to the standard; a colour that may be empty (a text box's colour, a document's accent, a calendar's colour) is emptied by the same corner bin
- [ ] The bars, with «Toolbar» on «Full bar» in Urd settings: the calendar's «When it is empty», announcement, «Text fields», «View and count» and «Settings for the design» each have their own drawing, as do the form's «Sending» and «Button and receipt», the product cards' «Catalogue» and «Grid», the ribbon's «Rolling», «Stripes» and the shared «Motion», the table's «Rows and columns» and «Lines», and the video's «Video» and «Playback»

### Test batch (0.7.0.83): the logo switch, the calendar's example events, the push by column, and every removal a bin

- [ ] Every pop-up menu (the top bar's, a panel tab's, Collections with its entries and their actions, a collection's ⋮ menu with its submenus): the row under the pointer lights at once, and the row whose submenu still stands goes dark as the pointer moves to another row
- [ ] The footer's Brand with an image: a square thumbnail beside «Change logo», as tall as the button and the file's row; the Nav panel's Logo the same, its file name and pencil on one row
- [ ] A calendar with the Full bar in a canvas about 700 px wide: the «?» is the bar's last tool, never under another tool, in every bar look and size, and it stands on a selected block's bar too
- [ ] Nav › Logo › «Show the logo» off: no logo in the bar or in the full-screen phone menu, the items where they stood in each layout, the burger at its edge on the phone, «Logo at the top of the menu» and «Shrink the logo too» gone, and the Logo fold the switch alone; on again brings it all back
- [ ] On the local server, a calendar with a source: the note says the calendar is fetched on the published site and offers «Show example events»; shown, they stay while colours and designs change; «Hide example events» empties it again; the published page shows no note
- [ ] A section with a calendar in one column and a heading and a text in the other: as the calendar grows (example events, a longer list), the text keeps its place, and a block under the calendar moves down
- [ ] Every removal is a bin on dark red: the footer logo, the site icon, a page's sharing image, a link's own icon, the contact's map point, a product's size chip, a saved colour in both colour pickers, a colour's «Remove the colour» beside its swatch, a capability card's head, «Remove link», the quote's portrait, the video's cover, the icon block's drawn and own icon, the image editor's «Remove», the table's «Remove row» and «Remove column», and the audio; the canvas's right-click «Delete» and «Delete section» and a collection menu's «Delete ticked» and «Delete collection» as a bin and words on a dark red row (this replaces the crosses kept in the last item of 0.7.0.81)

### Test batch (0.7.33.12.3): the image's and the calendar's own capabilities, Clean view, and the top bar

- [ ] A picture with no link and no lightbox shows no «Link and click»; the «+» offers it, and a link or the lightbox keeps the card after a reload; the bar's «Link and click» tool opens it on any picture
- [ ] A new calendar shows none of «View switcher», «Time and week», «Filter and search», «Sign-up buttons» and «Colours»; the «+» offers each («View switcher» only in the views «List», «Cards», «Agenda» and «Next»), and each one's × takes it back to the standard
- [ ] A calendar: «Sign-up buttons» is a card of one line with its On/Off chip; the bar's «Colours» tool opens the colours with the stripe, used or not
- [ ] A calendar's «Buttons» (formerly «Buttons and filter») and «View and count» show their reset only for what they still hold
- [ ] A button right under a text: its toolbar can be reached and pressed over the text
- [ ] Words chosen in a text, then «Link»: a page of the site and a web address both land on the words, and stay after a reload
- [ ] The footer's design picker: the preview is the footer alone, as tall as it is and its full width, for every design
- [ ] The Clean view: a text's link, a button and a linked picture are followed (another site in a new tab), a link to a PDF of the site opens in a new tab and a download saves, the basket opens its drawer at a press, the hand pointer shows on a link and no move cursor on a block, a press on a text shows no frame and no caret, and the texts, a calendar's words too, can be written in again after «Edit»
- [ ] The undo arrow opens the steps as the mouse rests on it and closes as it leaves; a press keeps the list open
- [ ] The top bar: the page's name, undo, the screen, zoom and grid groups, Clean view and Publish stand one height, with and without a count; the zoom, fit, grid and guide icons stand in the middle of their buttons
- [ ] The Publish count stands in the middle of its badge, and the Publish menu with a long list ends inside the window, the list scrolling and «Publish now» and the last publish in sight

### Test batch (0.7.0.82): vite 8.3.6

- [ ] The admin loads, and the element menu, the panels and the canvas work as before

### Test batch (0.7.0.81): every deletion button is now a bin on dark red

- [ ] The admin: the bin on dark red, lighter under the pointer with no white ring, on a list row (a calendar's sources, an FAQ's questions), a Nav item's card, a collection entry (in the panel, in the table and for the ticked entries), a product's colour, a plugin, a redirect rule, a gradient stop, a page template and «Delete page»
- [ ] A section's menu: its delete is the bin on dark red, bright red after the first press, and deletes at the second
- [ ] The canvas, with the «Quick» toolbar in every look: the block's delete is the bin on dark red; the section bar's delete is too, bright red after its first press; so are the delete on the bar of several selected blocks and a section template's delete in «+ New section»
- [ ] An × that clears a field (the footer logo, the site icon), closes something or takes a size away from an entry stays a cross

### Test batch (0.7.33.12.2): the «+» on hover, and delete as a bin

- [ ] The «+» in the menu's head: resting the mouse on it opens its list, moving down into the list keeps it open, and moving away closes it; a press or a tap opens it too, and it shows no tooltip
- [ ] Delete in the menu's head is a red bin, centred in its button, and takes the block away at one press

### Test batch (0.7.33.12.1): capabilities as cards, and the small tool windows redrawn

- [ ] A text block with nothing set: no card for Motion, the text box, «Pin while scrolling», «Hide on phones», the name for links or «Shows at once»; the «+» in the menu's head lists them by area, each with a line on what it does
- [ ] Add Motion from the «+»: its card stands in Style, glows once and takes the focus; its × takes the motion away in one undo step, and the «+» offers it again
- [ ] «Hide on phones» and «Shows at once» are cards of one line with an On/Off chip
- [ ] A block with an entrance keeps its Motion card after a reload
- [ ] A block whose name a link leads to: the × on the name for links is dimmed, with its tooltip
- [ ] Urd settings «The add list»: «Tiles» shows the «+»'s list in two columns
- [ ] The menu's head: copy, up, down and delete beside the «+», all the same size; delete takes the block away at one press, in dark red; no close button, and a press outside or Escape closes the menu
- [ ] The bar's Motion tool on a block without motion opens Motion, and a change there leaves the block with its Motion card
- [ ] With the block's full menu open, a tool on its bar opens its group inside the menu, open and in view, instead of closing the menu
- [ ] The width button in the head keeps the menu beside its block
- [ ] With «Folds: One at a time», every tool's small window shows its group
- [ ] A small window: no grip; holding the head and dragging moves it; the tool's drawing and name stand at the left; the group's reset stands in the head while the group holds a value of its own; the expand button opens the full menu with the same group open
- [ ] A small window shows every setting of its group, also with «Extra settings: Added from a menu», and is as wide as it needs («View and count» keeps «Tell search engines about the events» on one line)
- [ ] A calendar's «Design» small window: the reset stands in the head, clear of the pictures
- [ ] A small window under Style («Colours», «Text fields») on a calendar with a design of its own shows only its own group
- [ ] A switch that holds a value of its own shows no reset arrow; other rows still show theirs
- [ ] A calendar with a design that has an announcement: «Show the calendar's announcement» stands alone until it is on, then becomes the group with its settings; the same for the footer's «Show footer» and «Show call to action», and the nav's «Show announcement»
- [ ] «Extra settings: Added from a menu» in the full menu: «+ Add a setting» stands under the group's rows beside «Reset this group», a soft tint of the admin's accent; resting the mouse on it opens its list in place, moving away closes it, and a press opens it with the focus on the first row
- [ ] The rows of that list light up at once as the mouse moves over them
- [ ] A setting added from the list and changed, then taken away from the same list: it goes back to its standard and hides again, and one undo brings it back
- [ ] No «?» on the Placement heading
- [ ] A calendar: «Show calendar filter» on one line, its explanation in the tooltip; «Field» over the picker in «Text fields»; «Icon when empty» opens its picker from its button only; a site calendar's dot and name stand on one line with the grip and the ×; the colour sections stand apart under lines
- [ ] The gear pressed again closes the full menu, and a tool pressed again closes its small window
- [ ] The docked Settings panel: the «+» list stands whole beside the panel, and a small window's expand button opens the panel at the same group
- [ ] A calendar's «Week design» and «Month design» under «Show view switcher», and «Edge stripe on the boxes»' colour, each show their own reset arrow; so do «Pin while scrolling»'s «Pinning», «Distance from the top», «Position in the window» and «Release»
- [ ] A shape: adding «Hide on phones» or «Shows at once» from the «+» keeps it hidden on phones and shown at once, and its card stands with the chip On
- [ ] «Add a setting»: a switch taken away, then the undo: the switch is back on and shown again

### Test batch (0.7.33.10.4): the map's and the plugin blocks' fields as setting rows

- [ ] A map: «Zoom (1 to 19)» shows its arrow when it is not 15, which takes it back to 15, in Pinned too
- [ ] A plugin block with fields: a number, a switch or a choice shows its arrow when it differs from the plugin's default, and the arrow takes it back
- [ ] A calendar's «Text fields»: the field picker shows its tooltip
- [ ] A calendar's «Text fields»: «Italic», «Underline» or a «Text colour» shows the row's arrow, which takes all three back to the design's

### Test batch (0.7.33.10.3): the content blocks as setting rows, and the small window beside its block

- [ ] A video: «Shape» shows its arrow when set, which takes it back to «Fill the frame»
- [ ] A video from a link: «Choose a cover image» and «Start playing when pressed» stand in the «Ask before loading» row; from a file, «Start by itself» stands under «Muted», and the arrow on «Muted» turns both off
- [ ] A links block: the site's links stand in «The site's links», and its arrow shows them all again
- [ ] A contact block: turning a part on or off shows its arrow, which takes it back to what a new contact block shows
- [ ] A new shape or icon shows no arrow on «Hide on phones» or «Decor: skipped by the entrance wave»; turning either off shows it
- [ ] Pinned: «Loop playback», a shape's «Colour» and «Thickness», an icon's «Size px» and «Colour», the ribbon's «Motion» and «Speed (px/s)», «Lines», «Show seconds», «Columns» and a collection's «Max count» show the same arrow as their rows
- [ ] A block near the window's bottom or side: the bar's small windows (a tool's group, the design button's) open beside it, and one that grows (an entrance chosen in Motion) rises only as far as it must

### Test batch (0.7.33.10.2): the five test blocks as setting rows, and the way back on the setting's line

- [ ] A text block: set «Font for the whole text» or «Size for the whole text», and each row shows its reset arrow («Back to the theme's»), which takes the text back to the theme's; an undo after typing and a font takes back the font only
- [ ] A calendar: change «Show view switcher», «Size of the tools», «Clock», «First day of the week», a switch in «Buttons and filter», «Icon when empty», «Design», «Design on a phone», «Pop-up», a design option, «Edge stripe on the boxes» or a text field's font, size or weight, and each row shows its arrow, which takes it back to what a new calendar starts with
- [ ] A new calendar from Blocks as cards, a month or an agenda shows no arrow on «View»
- [ ] A calendar: the week and month designs stand under «Show view switcher», «Fold the rest under «Show all»» under «Max count» (in Pinned too), «The announcement as» under the announcement and the stripe's colour under «Edge stripe on the boxes»
- [ ] A checkout: ««Pay with Vipps» button», «Card payment» and ««Pay with PayPal» button» each show their arrow when on; «Take the money» stands under «Card payment» when it is Stripe, and the card payment's arrow takes both back
- [ ] Pinned: the calendar's «Design», «Design on a phone», «Pop-up», «Max count» and «Show subscribe button», «Text box (card with background)», the image's «Fit» and «Rounding», the form's «Send mode» and the checkout's buttons show the same arrow as their rows
- [ ] A setting whose name stands over its control («Alignment», «Font for the whole text», «Size of the tools») has its arrow at the end of the name's line, before the pin, and the control keeps the full width
- [ ] A switch with its arrow («Show search field», «Show view switcher») has the arrow just left of the toggle, and the toggles of a group stay lined up at the right edge
- [ ] A one-line row with its arrow («Clock», «Max count») has the arrow at the end of its line, and «Fold the rest under «Show all»» under «Max count» keeps its toggle in line with the others
- [ ] With «Extra settings: Added from a menu», a calendar's «View and count» and «Buttons and filter» open on their first setting and those with a value of their own, the rest behind the ⋮

### Test batch (0.7.33.10.1): the box style, the motion and Placement as setting rows

- [ ] A FAQ's Card style and a text box: change the colour, the shadow, the border or the glass, and each row shows its reset arrow, which takes it back to the theme's; the shadow's colour stands under the shadow and goes with it
- [ ] Motion: an entrance shows its duration and delay under it, and its arrow takes the block back to no entrance; an effect on pointer has its own arrow
- [ ] Placement: an own height (with its alignment), a size other than 100 % (with the text bounds), Shrink or Both on narrower screens (with the smallest scale), Hide on phones, Pin while scrolling (with its options) and Decor each show their reset arrow, which takes the block back to the standard in one undo step
- [ ] Pinned: the fit, the size and Hide on phones show the same arrow there as in Placement
- [ ] With «Extra settings: Added from a menu», the Card style group opens on its first setting with the rest behind the ⋮, and a setting with a value of its own stands

### Test batch (0.7.33.9): the walk through every admin design

- [ ] In a window about 1024 px wide with a panel open (Floating menu), the gear on a block near the canvas's right edge opens the element menu in one column beside the block, not over it; the head button «Wide view» makes it wide where it stands
- [ ] In a wide window the menu stays wide where it has room beside the block, and opens in one column only where the wide one would cover a good part of the block
- [ ] A block near the canvas's right edge (the calendar with the Full bar, at 1024 px with a panel open): its bar ends inside the canvas with every tool in reach; a block at the left edge keeps its bar flush with its left side
- [ ] Side panel with Designs on Small menu: the calendar's pinned design shows one line of pictures that scrolls, the design in use in view, and Content, Style and Placement right under Pinned
- [ ] Each preset in each panel layout, wide and narrow: the panels, a block's bar and menu, a tool's small panel, the design button and the settings window open where they should

### Test batch (0.7.33.8): how a look is chosen, and the design button's small window

- [ ] Urd settings, Presets, under the element menu: «Designs» with two pictures, Full window and Small menu, and «Design button on the bar» directly under it with Full window and Small window, Small window chosen in a fresh browser
- [ ] Designs, Full window: a block with designs (a button, a ribbon, a quote, a FAQ), the calendar and the Footer panel show the design as a row with its picture that opens the design picker
- [ ] Designs, Small menu: the same places show the designs' pictures under «Design», the one in use ringed; a press chooses one at once, and Undo takes it back; the last tile, «Full window», opens the design picker
- [ ] With Small menu the calendar shows eight designs around its own and «All designs», which opens the picker; after a press on one of the eight, the eight stay where they stand; beside the pin the pictures take the menu's width, three to a line
- [ ] The Footer panel's Design fold: the three designs' pictures with Small menu, the row with Full window; «Design» in the Footer tab's menu opens the picker with Full window and unfolds the pictures with Small menu
- [ ] A pinned design stands as the pictures with Small menu, and as a row while «Shortcuts» shows the tiles
- [ ] Design button on the bar, Small window: a small Design panel beside the block, about three lines of pictures high, scrolling through every design and opening at the one in use, with «Full window» last, with Designs on either choice; press the design button on another calendar while it stands open, and it shows that calendar's design; Full window opens the design picker; in the phone view the button opens the phone design picker
- [ ] The presets: Small panels and Side panel choose Small menu, Floating menu and One column Full window; every preset but One column the small window for the design button
- [ ] In the docked menu the pictures stand two to a line with their names at the left, as in the floating menu

### Test batch (0.7.33.7): the canvas toolbar's forms, looks and sizes, and the settings list

- [ ] In a fresh browser (no Urd settings stored): the panels stand in the strip under the top bar, and a selected block shows the Full bar in glass with its main button in Urd's accent
- [ ] Full bar: every group of the block's menu is a tool, each opening that group alone in a small panel beside the block, titled by the tool; try text, image, calendar (a design with an announcement and one without), form, checkout, ribbon, shape (a line and another shape) and a plugin's block; no tool opens an empty panel
- [ ] Full bar on a section: theme, background, edges, motion, size and link name as tools, each opening its group alone
- [ ] Quick has every action, as the full bar had; Essentials has the word for the main act (Edit image, Edit text or Settings) with design, motion and placement as tools; Minimal is the short bar with its menu
- [ ] «Toolbar look»: thirteen looks, each on a block (a section's bar keeps its own drawing); the looks by area are offered only with Full bar and Essentials
- [ ] «Toolbar size»: Small, Regular, Medium and Large, the bar sharp at each size
- [ ] «Settings gear on the bar» and «Phone button on the bar»: Show and Hide put the gear and the phone button on and off the bar; the gear row is offered only with Full bar and Essentials, the phone row with every form but Quick
- [ ] Change a toolbar setting with a block selected: the bar is drawn anew at once
- [ ] In the phone view each form draws a bar that fits
- [ ] The pointer is a pointing hand over the bar's buttons and an open hand only on the move grip
- [ ] The toolbar pictures in Urd settings draw the tools, stand in line at the top, and show the open menu just right of ⋮
- [ ] Segments (Folds, Extra settings, Toolbar size, the Show and Hide rows) stand beside their names at their own width, never clipped
- [ ] The settings list: resting the mouse on a section folds out its settings, a click holds it open while a rest opens another beside it, and a click on the held one folds it back
- [ ] A setting in the list brings its row to the middle of the window and lights it for about two seconds
- [ ] Scroll the settings, close and reopen them, and reload the page: they open where they were, the held section still open; after a search they open at the top; the panel form and the sheet's two columns each keep their own place; a new tab opens at the top

### Test batch (0.7.33.6): the element menu's forms, folds, extra settings and shortcuts

- [ ] Urd settings, Presets, «Element menu»: five pictures; «Beside the block, with tabs» opens the floating menu with Pinned over Content, Style and Placement as tabs, a tab whose area holds nothing for the block left out (a text block has no Content tab), and 1, 2 and 3 choose the tabs
- [ ] «Docked, one column» and «Docked, with tabs»: the gear on a block, and on a section, opens the Settings panel in the panel column, no floating menu; with tabs a card names the block over the search
- [ ] The floating menu's head button switches between wide and the chosen form for the session, named «Areas as tabs» when the form has tabs
- [ ] «Folds: One at a time»: opening a fold in an area closes the other open fold in that area; folds in the panels (Theme, Nav, Blocks, History) behave as before
- [ ] «Folds: All open»: every fold of the menu stands open on the next block; choose another mode and «All open» again, and they open again
- [ ] «Extra settings: Added from a menu» on the ribbon block: a fold shows its first setting and the ones you changed, a ⋮ at its top lists the rest; the list takes the arrow keys, Escape closes it, and an added setting stays for the next block; panels and the menu's search show everything as before
- [ ] «Shortcuts»: Pinned rows; the same as tiles two to a row; the search field alone over the menu (no Pinned, every setting in its area, no pins); chips over the areas that jump to each and mark the one in view; with a form with tabs the chips are not offered
- [ ] The text block's Style starts with Alignment, Font and Size open, then Text box and Motion; no Typography fold
- [ ] Motion stands at the foot of Style for every block and for a section, not in Placement; its entrance, duration, delay and hover work as before
- [ ] No «Default: …» or «From the theme: …» line under any setting in the menus; the reset arrow still shows beside a changed setting
- [ ] The presets Small panels (tabs, one fold at a time, the search first) and One column (docked, all open, chips) show these forms when chosen

### Test batch (0.7.33.5): the Urd settings window with Presets, three groups and no folds

- [ ] The settings dialog's list stands in three groups (Presets, Local settings, This site) with the sections under each; a press jumps to the section, and the mark follows the scroll
- [ ] Every section stands open in one scroll, with no fold, in the dialog, the panel and the sheet; in the panel each section's heading stays at the top while its section scrolls
- [ ] Presets first: four picture tiles (Floating menu, Small panels, Side panel, One column), each with its description as tooltip; the line over them names the one in use
- [ ] A press on a tile changes the whole admin at once (the panels' form, the tab menus, where the settings and page settings open, the new block menu, the layout picker and the rest); Undo beside the line puts everything back, and disappears once a part is changed by hand
- [ ] Change one part by hand (for example the link editor): the line reads «Floating menu, changed» with «Changed: Link editor» and «Back to Floating menu»; the part's row shows «Floating menu: Dialog» with an arrow that takes the part back
- [ ] The segments (After a pick, Look choices, Spell check, Menus under the tabs) look like the row kit's segments elsewhere and fill their column
- [ ] The Element menu row reads «Beside the block, two columns» and «Beside the block, one column», its first picture with two columns
- [ ] In Norwegian the group is «Forhåndsvalg» and in Turkish «Hazır ayarlar»; the search finds a preset by its name in any language
- [ ] With «Look choices» set to words, the presets are a dropdown with each description under its name

### Test batch (0.7.33.3): folds that grow with what they show, and no marks on what was changed

- [ ] With a panel closed, pick a fold from its tab's menu (Nav, Footer, Theme, Legal, Site): the panel opens and the fold grows open, not standing open at once
- [ ] Open and close folds with many rows in the panels and in the element menu: the folds under them move down and up together with the content, with no empty band opening ahead of it
- [ ] Open and close cards in a list (the Nav items, the tools, the link launcher's shortcuts, the footer's columns, the background layers): the card under them moves with the card's content
- [ ] An open fold or card shows a focus ring at its edges whole
- [ ] With reduced motion on in the system, folds and cards open and close at once
- [ ] The top bar has no «Device» or «Zoom» caption; the clusters still stand apart, and folding at narrow widths works as before
- [ ] No amber dot on a fold's heading or beside a setting anywhere when a value differs from the default; the circular reset beside a changed setting and «Reset this group» are still there; Legal's dots and the update dot still show
- [ ] The narrow element menu's area headings say how many groups they hold, without «changed»

### Test batch (0.7.33.2): two names in the admin

- [ ] Nav panel, an item's card: the Text / Button choice is labelled «Shown as» (nb «Vises som»)
- [ ] The top bar: the grid and guides buttons stand without a caption over them at full width; folded into one button at a narrow width, the button's tooltip still reads «Show»

### Test batch (0.7.30.11): Publish with its menu, and «Not published yet» in History

- [ ] The top bar has no «Unpublished» pill, no «Discard drafts» and no «View site»; Publish stands alone at the right with a count inside it while something is unpublished, and without the count when nothing is
- [ ] Publish's menu opens on a press and when the mouse rests on it, under its right edge, and closes a moment after the mouse leaves; no tooltip on the button
- [ ] In the menu: «Publish now» is greyed with nothing to publish or without publishing access and otherwise publishes; «View the published site» opens the live page in a new tab; «Discard drafts» asks first, and afterwards the count and the rows are gone, with the message's action bringing the drafts back
- [ ] «Not published yet · n» lists each page with changes by name, Site settings, each collection, the templates, the plugins and the redirects; a press on a row's name goes there (a page opens on the canvas, a collection in its panel, Site settings opens the Site panel, the redirects open their dialog) and the menu closes
- [ ] A row's chevron opens the steps made on that part since the last publish («Changed the pages · just now»), newest first; a page renamed from the Pages panel shows under Site settings (the pages list) and its own row says «No steps kept for this»; a page's search title changed in its settings shows under that page
- [ ] After a publish the rows show no steps made before it, also after a reload
- [ ] The menu's foot names the last publish («Last published 2 hr ago by …») once the history is loaded, else «Open History»; a press opens History
- [ ] History: «Not published yet» at the top holds the same rows with the same chevrons, a full-width red «Discard drafts» under them, and «Published» over the list of publishes; with nothing unpublished the fold and the heading are gone
- [ ] The undo list's foot «Discard drafts» and History's and the menu's all ask the same question and leave the same message
- [ ] The top bar still folds in steps without wrapping at 1300, 1150, 1000 and 900 px wide; Publish keeps its word and count

### Test batch (0.7.30.10): the other panels and the dialogs on the row kit, and search in every language

- [ ] Blocks: the search field narrows the palette, an empty search shows the dashed «No matches» box, the groups stand under small headings, and My templates and Plugins are folds with their counts
- [ ] Pages: each row's hide, open and settings buttons are squares the height of the fields; a hidden page's eye stands in amber
- [ ] Plugins: a plugin is a card with its name, version and cross, an «Active» switch, and its warnings in red or amber; the language pack's languages as a muted line; with no plugins, «No plugins yet» with the explanation in its tooltip
- [ ] History and Updates: loading and «up to date» in the dashed box, a failed check in red with «Try again»; Updates' «About this version», `_headers` (a warning mark while closed) and the engine files are folds
- [ ] Collections: the back, step, copy, delete (red) and menu buttons are squares of one size; the menu button opens on hover without a tooltip; a product's «must choose» switches and its quantity switch work as before, and a colour's picture pick is the same square as its cross
- [ ] The import's two choices are segments with a tooltip on each option
- [ ] Page settings: the switches work in the panel step, the dialog and the table; in the dialog each switch stands on its tile
- [ ] In «tabs at the top of the panel», the This page / The site / System segment switches the groups, and the update and Legal dots still show on it
- [ ] Link editor: «New tab», «Download» and the rel words are switch rows; «New tab» is greyed for an email or a phone link
- [ ] Redirects: a rule's kind and the new rule's kind are segments with a tooltip on each; the remove, add and close buttons are squares; the close button has the focus as the dialog opens
- [ ] An anchor name with an error shows the red line under the field
- [ ] With the admin in English and the site in Norwegian: «kundvagn» (Swedish), «handlekurv» (Norwegian) and «sepet» (Turkish) find Basket in Blocks and in the canvas's «+ New block»; «innstillinger» finds the settings commands in Ctrl+K; «fargetema» finds Colour theme in the Urd settings; with the admin in Norwegian, English words find the same
- [ ] Page names, entries and files are found as written, never through another language

### Test batch (0.7.30.9): the Nav panel on the row kit, and the menu's right-click menu

- [ ] The Nav tab's menu lists the eight folds, and every fold says its value while closed (the number of items, the logo, the layout, the colours, the phone, scrolling, the tools, the announcement)
- [ ] A Nav setting changed from its default shows the amber dot on its fold and beside it, and both resets put it back, also where a fold's settings stand in both the menu and its style (Layout and size, Colours and frame)
- [ ] The menu items: a row is pressed, held and dragged as in every list, with the card under the pointer, the dimmed row, the slot (or the line with «Moving rows») and the flash; onto the middle of a row it goes under it, down to the third submenu level; Alt and the arrows move it, and an open card stays open on its item
- [ ] The line after a row with a submenu stands below the whole submenu, and the line for «under» one step in
- [ ] The cross in an open item's card, a shortcut's, a footer column's, a calendar's and a background layer's is the red cross of the Collections panel
- [ ] Tools: the tools are cards in the menu's order, saying On or Off; a card dragged, or moved with Alt and the arrows, moves the tool in the menu, and back in the default order nothing is stored
- [ ] The link launcher's shortcuts are cards with their mark and name, a warning on one whose link leads nowhere; «+ New shortcut» opens the new card; a card drags by its head
- [ ] A right click on the site's menu in the page opens its menu with Settings and the eight folds; «Settings» on the logo, an item, the burger, the announcement, the link launcher, the cart, the theme button and the links opens that part's fold (a tool's own card under Tools), also with the panel folded away
- [ ] An announcement strip placed above the page or the content opens the same menu on a right click
- [ ] Resting on the next tab while a tab's menu is open closes the first at once
- [ ] The colour picker from a row low in a panel stays in the window, moved up rather than turned above its row
- [ ] A long fold title in a narrow panel wraps rather than running past the edge

### Test batch (0.7.30.8): the Site, Theme, Legal and Footer panels on the row kit

- [ ] Each of the four tabs' menus lists the panel's folds (Site in four groups), and a row opens the panel at that fold, the others closing
- [ ] Every fold says its value while closed (Site: the name, the language, «1440 px · 6 vw», the number of calendars and links, «Shown · NOK»; Theme: the suggestion, the modes, the fonts, the corners; Legal: its chips at full strength; Footer: «8 / 8», the design, the alignment, the brand, the columns, «2 / 3», the call to action, the copyright)
- [ ] A setting changed from its default shows the amber dot on its fold and beside it, and both resets put it back (the title form, the time zone, the map service, the content width and margin, the shop's blocks and currency; the footer's pages, alignment, brand form and logo height, the column alignment, the links and contact switches); a reset of a wrong time zone or currency takes its red line away
- [ ] Site: the calendars are cards; «+ New calendar» opens a new card with the caret in its name; a card drags by its head and removes with its cross; a calendar block's «Save to the site» still opens the Calendars fold
- [ ] Site: the buttons elsewhere that lead to the site's links (the share block, the footer, the nav) open the Links fold; the shop's «Shop currency» link brings the currency field into view
- [ ] Updates: the Media fold stands at the panel's foot and counts the files at the root of media/ as it opens (on the published admin)
- [ ] Theme: light and dark is a switch; «Dark colours» Auto or Custom and «Shown first» Light or Dark as segments; the automatic text on the accent as a switch
- [ ] Legal: an organisation number's check shows red when it is wrong and amber when it only may be; the contact points move by drag and Alt and the arrows, and their crosses read «Remove the contact point»
- [ ] Footer: «Show on pages» turns the footer on and off and lists the pages; the columns are cards that open one at a time, each with its own links; an open column stays open as it is dragged; «Links and contact» and «Bottom row» hold what Social, Contact details, Link row and Baseline held
- [ ] A new footer (Show footer on a site without one) shows its alignment as Centred with no amber dot; with columns it reads Left

### Test batch (0.7.30.7): the canvas's popups in the admin's theme

- [ ] In each admin theme (Purple, Well, Gold, Grey, Aurora, Dusk, Ember): the text toolbar, the bar over several selected blocks, the colour picker from the text toolbar and the toolbar's dropdowns (paragraph style, font) take the theme's surface and text colour, never the old dark grey
- [ ] The text toolbar's active buttons (bold, the alignment, a list) are ringed in the theme's accent and easy to see, in Grey, Aurora and Dusk too; the chosen item in a dropdown likewise
- [ ] The colour picker's spectrum, hue and transparency sliders, and the red delete on a swatch, look as before
- [ ] The right-click menu and the list of hidden blocks: their dividers and buttons follow the theme
- [ ] Switching the admin theme while the text toolbar is open recolours it at once

### Test batch (0.7.30.6): the canvas bars, the section's settings, one drag for every list, and a menu four levels deep

- [ ] «Settings» is the one name on a block's gear, in the right-click menu and on the panel; every phone setting says «phone»
- [ ] The section bar's gear opens the section's settings in the floating menu beside the section (Style: theme, background, edges; Placement: size and grid, link name, motion, actions); the Settings panel shows the same for a selected section; deleting the section closes the menu
- [ ] Z-order: the buttons and the menu's actions move a block to the front or the back as their names say; delete on the section's bar and in the menu is red after the first press and acts at the second; moving the mouse off disarms it, a lifted finger on a touchscreen does not
- [ ] Dragging any list row (a background layer, a link, a FAQ question, a form field, a collection entry in the list and the table): press and hold anywhere on the row outside its fields, a one-line card with the row's picture or icon, name and detail follows the pointer with no box behind it, the row dims in place, and a dashed one-line slot grows where it lands and shrinks away as the place moves
- [ ] A press in a text field in a row still types and selects text; a drag never starts from it
- [ ] Releasing beside the list lands the row where the slot stood; over the page preview or with Escape nothing moves; on landing the rows glide to their places and the landed row flashes once
- [ ] Alt and the arrow keys move the focused row the same way, with the flash; a screen reader hears «… moved to 2 of 4»
- [ ] Urd settings › Editing › «Moving rows»: Line draws a line with a ring at its start between the rows instead of the slot; the choice survives a reload; Slot is the default and stores nothing
- [ ] With reduced motion on, the slot, the line, the dimming and the glide appear at once; the flash stays
- [ ] The background layers are cards: closed, one line with the layer's colour, gradient, picture or icon, its kind and its strength; a press on the head opens the kind dropdown, the settings and the cross; the head drags; removing a layer folds that card shut
- [ ] The Nav panel: the top third of an item places the dragged item before it, the middle third under it (the item tinted), the bottom third after it; holding still anywhere never flips the mark; near an item's bottom edge the mark neither flashes nor regrows; the mark grows and shrinks, the items glide on landing and the moved item flashes
- [ ] The Nav panel: an item can go under a sub-item and under a sub-sub-item (four levels in all), no further; an item with a submenu dropped too deep lands beside the item instead, as the mark shows before the drop; the preview and the published site draw the fourth level in the submenu, the phone menu, the columns and the flyout
- [ ] The grip column of a sub-item still leads the dragged item back out one level

### Test batch (0.7.30.4): every block's menu on the row kit

- [ ] Wide: groups open and close smoothly in several blocks, what stands below moves with them, and nothing jumps between the columns
- [ ] Wide: neither column stands nearly empty (a text block: Pinned and Style left, Placement right; a calendar: Pinned, Content and Style left, Placement right); another block, or another width, splits them anew
- [ ] 1, 2 and 3 still go to Content, Style and Placement, and the search still finds a setting, wide and narrow
- [ ] A pinned setting looks the same in Pinned as in its area: Alignment and «On narrower screens» are segments, «Hide on mobile» a switch, «Goes to» the link field, Size and Speed sliders, Vipps and PayPal with their full names
- [ ] Pinning and unpinning moves a setting between Pinned and its area, never shown twice; what belongs to a pinned choice goes with it (Smallest scale, the text box's style, the ribbon's direction and speed)
- [ ] No group opens on a single setting; a setting standing alone still shows its amber dot and its reset when changed
- [ ] The lists (ribbon words, FAQ questions, timeline events, gallery pictures, a links block's own links and the site's links in the Site panel, calendar sources, form fields, payment instructions): drag by the grip lands where the line showed, Alt and the arrows move the row with the focus, the cross removes, the button at the foot adds, and Undo puts each back
- [ ] A text block's menu has no Content, and Style › Typography holds the alignment, and on the desktop the font and the size; the terms of sale have their font and size in Style › Typography
- [ ] The gallery's lightbox and the quote's portrait in Content; the video's «Ask before loading» and cover under Playback; the contact's «Ask before loading» (map design) in Content
- [ ] The calendar's edge stripe inside Colours; the checkout's shop links inside Order; the product's price word inside Shop
- [ ] A number field (an icon's size, the map's zoom, a calendar's count) is compact, its words on one line
- [ ] A setting standing alone that gains a neighbour (the text box switched on, a ribbon's motion chosen, «Ask before loading» on a video): its group opens where it stands, and the control just used keeps the focus

### Test batch (0.7.30.3): the element menu's frame, Pinned, and one icon button

- [ ] The element menu, wide: Pinned at the top with the block's pinned settings as rows in two columns, no gap at the top of either; under it Content, Style and Placement running through two columns, no group split between them, no empty column
- [ ] A pinned setting stands in Pinned only: unpinning the text box puts its switch back in Style's «Text box» fold; pinning Alignment and the text box on a text block leaves no Style area at all; «Reset Pinned» brings the defaults back
- [ ] A block with designs (a button, a quote, a gallery, the privacy page): the Design row with its picture first in Style when unpinned, and in Pinned while pinned (the default for most); a block with a phone design has its Phone design row under it; a pin made before the update (a gallery's view) still stands in Pinned as Design
- [ ] The text block's «Edit the text» and the image's «Open the image editor» first in Content
- [ ] A calendar whose design has no options: no empty Options fold; a filled circle: no thickness in Pinned or in Style
- [ ] Narrow (the menu's width button, and the Properties panel): Pinned's heading in small accent capitals, its rows under each other, then the three areas with their sticky headings
- [ ] The menu's head: the width button and close are squares of one size, as tall as the search field; Link target's copy button is as tall as the link name field, square, its icon in the middle
- [ ] Placement's Size and Smallest scale (with Shrink chosen): the two sliders equally wide, each with its value at the right; Size's pin on the line of its name
- [ ] The search in the wide menu: the three areas' matches in two columns, an area without a match saying so; 1, 2 and 3 still go to the areas
- [ ] What belongs to a pinned choice stands under it in Pinned: Shrink or Both under Narrow screen brings Smallest scale under it (and none in Placement); the text box switched on brings its colour, shadow, border and glass under it; a ribbon's motion has Play, the direction, the speed and the pausing under it
- [ ] Every row in Pinned shows its setting's tooltip on hover
- [ ] A design other than the block's first (a privacy page as Ledger) shows the amber dot on its Design row in Style and a reset that brings the first design back; a phone design chosen does the same on its row
- [ ] The privacy page's and the terms of sale's menus open with their Appearance fold; a contact block's menu opens
- [ ] A quote and a gallery: the fold under the design is «Settings for the design» and says Standard or what differs; a gallery as a carousel has no such fold
- [ ] The new and changed words in bokmål and Turkish: Pinned, Pin to the top, Take out of Pinned, Reset Pinned, Settings for the design

### Test batch (0.7.30.2): the row kit, the terms of sale as a block of their own, and the grid and guides

- [ ] The Grid panel: dragging Cell size changes the grid and the value beside it follows (16 px, 24 px …); Snap to grid switches snapping; «Drawn as» switches between Lines, Dots and In a drag at once, and the choice is still there after a reload
- [ ] The element menu, floating and in the Properties panel: folds open and close, and stay as left when another block of the same kind is selected; a fold alone in its area starts open the first time (a button's «Text and link»); the product block's «Choose the catalogue» on the canvas opens the menu with the catalogue fold open
- [ ] A block with designs (a quote, a gallery, the privacy page, the terms of sale): the Design row shows the chosen design's picture and opens the design picker; the Phone design row shows the phone design's picture, or the design's own with «Same as the design»; the pins beside them still work
- [ ] The menu's search: typing narrows the settings, Escape empties the field, Enter goes to the first match, / puts the cursor in the field and 1, 2 and 3 go to the areas
- [ ] A setting made the block's own inside a fold (the text box's shadow): the amber dot and the reset appear, and the reset puts it back
- [ ] «Terms of sale» stands in the Blocks list beside the privacy page and adds a block in the Long read, written in the site's language with the seller's details from the Legal panel, the withdrawal form as a card and the parts to fill in marked; its menu has Design with its picture, Phone design and the look, and the picker holds five designs
- [ ] A text block: no design button on its bar and no Appearance fold in its menu; Alignment and Text box remain
- [ ] A new page from the «Terms of sale» template starts with the terms block; the Pages panel counts its parts to fill in, the warning before publishing names them, and the Legal panel's terms fold gives its reason
- [ ] A page saved before the update with a text in a document design (a terms page made earlier) draws the same after it, now as a Terms of sale block; one with a phone design of plain text draws its own design on the phone
- [ ] The grid as Lines: faint, every fourth line stronger, the page readable under it; a line on the content's centre and equal part cells at both edges; a block twelve cells wide dragged to the middle stands centred with both edges on lines
- [ ] The grid as Dots: a dot on each crossing, larger every fourth; as In a drag: the content's quarters as faint columns at rest, the quiet grid while a block is held
- [ ] Guides on: the lines at 25, 50 and 75 % alike in colour and thickness, each with its share at the top, on a dark site and a light one; with the grid as Dots, ticks on the section's edges instead; no line across the section's middle
- [ ] A drag: a snap to the content's quarters or middle draws a short magenta line just past the block with its share below it; a snap to a neighbour draws the line between the two; every line ends in a dot; equal gaps still show their bands
- [ ] G shows and hides the grid with the focus on the canvas and in the panels, but not while typing; the shortcut sheet lists it, and the Grid button's tooltip names it
- [ ] The new words in bokmål and Turkish: Drawn as with Lines, Dots and In a drag; Terms of sale and its tooltip; the G row in the shortcut sheet; the guides' tooltip

### Test batch (0.7.32.2): menus of folds in every layout, menus on hover in the top bar, and the Collections table and two columns

- [ ] «The page's tabs»: resting on the Site button opens its menu (a pass on the way elsewhere does not), its rows compact and evenly spaced like the tabs' menus; resting on Footer opens its folds beside the row; Collections leads to its collections and entries; the menu closes a moment after the mouse leaves it; the Site button is outlined in the accent while open, its arrow turned
- [ ] «The page's tabs»: pressing the open tab again, the Site menu's open panel or a panel's own close folds the column to its handle instead of leaving it empty; the handle opens the panel last open (Pages the first time)
- [ ] The icon rail: resting on an icon with folds opens a flyout beside it headed by the panel's name (no tooltip), a press on the name opens the panel; icons without folds keep their tooltip; the right arrow on a focused icon opens it, the left arrow returns
- [ ] The sidebar of words: no horizontal scrollbar; by default the open panel's folds stand under its word (Collections lists its collections), a fold opens alone in its panel; «Folds in the sidebar» set to «Under the word, on hover» also opens a hovered word's folds while the open panel's stay; «Beside the word» opens them in a flyout
- [ ] «Tabs at the top of the panel»: no menus under the tabs until «Menus under the tabs» is On in Urd settings; «Tab menus» and «After a pick» show only where menus are in use
- [ ] The page switcher (every layout) opens on a rest without taking the focus, a press puts the cursor in its search, typing keeps it open after the mouse leaves; the device buttons open their sizes on a rest, a size picked switches to that device; none of these, nor the collection's ⋮, shows a tooltip
- [ ] The Collections table: a row is dragged to a new place with a dashed landing row and one undo step; Alt and the arrows on a title move it; «+ New entry», ⋮ and × in the head are one height; the drawer's fields keep their height (a long product's description box full height) and scroll
- [ ] The Collections two columns: the heading reads «Collections › Produkter ▾ ⋮» («Collections» goes back, the name opens the picker); the search stays at the list's top and «+ New entry» at its foot while the entries scroll behind them; the entry's head (its name, its place, its tools) stays over its fields; the panel itself does not scroll; the ⋮ opens on a rest with its card inside the panel
- [ ] The new words (Folds in the sidebar and its three choices, Menus under the tabs) in bokmål and Turkish

### Test batch (0.7.31.5): how long the other companies keep what they get, and Cloudflare's own counting of visits

- [ ] The privacy page in a prose design (long read, contents at the side): each frame provider, each payment provider, the counting of visits and the host have the line «How long … keeps what it gets is set out in its own terms, under «…», as read on 6 November 2026», the section's name a link that opens the right part (Google's retention page, Vimeo's Data Retention, OpenStreetMap's automatic data, Cloudflare's section 11, Vipps' «2.7 Lagringstid», Stripe's section 5, PayPal's statement)
- [ ] The ledger designs (table and cards): the «How long» cell of every other company's row links the same part; each payment provider has its own row «Your payment details», «To take the payment»
- [ ] The Vipps link opens vipps.no/personvern (the old vippsmobilepay.com/privacy answered 404)
- [ ] The date in bokmål and Turkish is written in the language of the sentence («6. november 2026»)
- [ ] On a deployed site on its own domain on Cloudflare's free plan with Cloudflare's Web Analytics on: the page source of `/` carries `beacon.min.js`; the privacy page has its «Besøkstelling» part though counting is off in Urd; the Legal panel's Privacy fold says «Cloudflare counts the visits», and its «?» tells how to turn it off
- [ ] With Cloudflare's Web Analytics disabled (Web Analytics, Manage RUM Settings, Disable): the beacon is gone from `/`, the privacy page has no counting part (with counting off in Urd), and the Legal panel's row is gone
- [ ] On a plain `*.pages.dev` address: note whether Cloudflare adds its beacon there too
- [ ] The setup guides' own-domain step names Cloudflare's own counting and how to turn it off (en-GB and nb)

### Test batch (0.7.31.4): how long the visitor's browser keeps each thing

- [ ] The privacy page's «What is kept in your browser», in every design: each line ends with its period: the page fetched early «for up to 5 minutes», the light or dark choice «until you change it», the closed announcement «until the announcement is changed», the cart «until the order is placed or you empty it», the last order and a calendar's height «while the tab is open», a payment's reference «while you pay», a calendar's events «for up to 10 minutes», the loaded providers «until you take the choice back»
- [ ] The lines shown follow the site: the cart line where a page sells («until you empty it» with no checkout or an email-draft checkout), the order line only with a checkout, the payment line only with a payment provider, the two calendar lines only with a calendar, the providers line only with a covered frame; the first two always
- [ ] The first line explains the fetching ahead plainly: a page whose link you point at, press or move to, fetched early
- [ ] A payment cancelled at the provider leaves no «urd-pay-reference» in session storage once the page has asked and been told the payment is not open
- [ ] The same lines in bokmål and Turkish, with the minutes as digits

### Test batch (0.7.31.3): how long orders are kept

- [ ] The Legal panel's Privacy fold on a site with a checkout: «Orders» under «How long you keep», with «We keep accounts by law», «A sports club under NIF», «For a set time» and «Not decided» while the country under Who you are is Norway, and only the last two with another country; a site without a checkout shows no Orders row
- [ ] The «?» beside Orders opens a help card with five lines: the business and the association's thresholds, the sports club, a set time, not decided, and the sources with their date; a press on it does not open the dropdown
- [ ] The privacy page's shop section in the long read: with «We keep accounts by law» the sentence «Your order is kept for five years after the end of the financial year, as bokføringsloven § 13 requires…» with the law linked to Lovdata; with «A sports club under NIF» the same years under NIFs lov § 2-11, linked to idrettsforbundet.no; with a set time «kept for 3 years after it is placed»; with «Not decided» «has not been decided yet; feel free to ask at …»
- [ ] The ledger designs (table and cards): the order row's «How long» cell says the same, the law linked; the old «depends on the accounting rules…» appears nowhere
- [ ] The Privacy heading counts an undecided Orders («1 not decided») and clears when a choice is made
- [ ] A new terms of sale page: the «Personal data» clause says how long the order is kept stands on the privacy page, with the link
- [ ] The Site and Legal panels' tooltips, the checkout's seller tooltip and the setup's name and email placeholders no longer name an association; in bokmål and Turkish too
- [ ] The new words (the choices, the Orders row, the help card, the privacy sentences) in bokmål and Turkish

### Test batch (0.7.0.77): the dialogs fading in and out

- [ ] The large dialogs (the image editor, the design picker, Urd settings, the shortcut sheet, page settings, redirects) fade in quickly as they open and out as they close, the dark backdrop with them, nothing moving; the small ones (the command palette, the link dialog in both its forms, the CSV import, the confirm question) fade a little slower, as the menus do
- [ ] Every way out fades: the dialog's own buttons (Done, Cancel, ×), Escape, a press on the backdrop, and a dialog that closes because its question was answered
- [ ] The confirm question asked from inside page settings fades over it, and page settings stay until their own close; focus returns to the button that opened a dialog once it has faded
- [ ] Escape pressed right after a dialog opened from the keyboard, without a click or a keystroke inside it, may close it at once (the browser's own rule); after any press inside it, Escape fades
- [ ] With reduced motion in the system settings, every dialog opens and closes at once

### Test batch (0.7.32.3): the Collections tab's menu, entry rows without arrows, and the image editor opening at the picture's shape

- [ ] The strip and the panel's own tabs: Collections has an arrow and a menu of the site's collections by name; a collection made in the panel shows in the menu at once, with «New collection» at the foot
- [ ] Resting on a collection opens its entries beside it in the panel's order (a product catalogue as stored, news newest first), with «New entry» at the foot, an empty collection included; a click on a collection opens it in the panel and a click on an entry opens the entry
- [ ] Resting on an entry opens a third menu: «Add image» on an entry without a picture asks for a file and then opens the image editor on it; «Edit image» on one with a picture opens the image editor; «Duplicate» makes a copy and opens it
- [ ] «New entry» adds an entry to its collection and opens it; «New collection» opens the Collections panel with the caret in the new collection's name
- [ ] The keyboard: the down arrow on the tab opens the menu, the right arrow opens a collection's entries and an entry's actions, the left arrow and Escape go back one level, and Escape on the first menu returns to the tab
- [ ] The Collections panel's entry rows have no up and down arrows; a row moves by dragging, or by Alt and the up or down arrow on the focused row, which keeps the focus; the row's tooltip says so; the table view's drawer keeps its arrows
- [ ] The image editor opens with the picture at its own shape from the first frame, with no empty frame or 16:9 box before it: from the Collections panel, the tab menu, a collection picture on the page, a double-click on an image block and the menu's «Open the image editor»
- [ ] The new words (New entry, Edit image, Duplicate, the row's tooltip) in bokmål and Turkish

### Test batch (0.7.31.2): how long form messages and the newsletter are kept, and the tabs' menus of their folds

- [ ] The Legal panel's Privacy fold, on a site with a form on a page and the footer's newsletter sign-up: «How long you keep» with Form messages and Newsletter list; a site without one shows no row for it, and a site with neither shows no heading
- [ ] Form messages: «For a set time» shows an empty number and Months, and stores nothing until a number is typed (the privacy page still says not decided); a number stores the period, 0 or 250 is held at 1 or 99, an emptied field keeps the number; «Until the matter is closed» and «Not decided» each change the page
- [ ] The privacy page, published or in the draft view, in the long read and the ledgers: «beholdes i 6 måneder etter at det kom inn», «til saken er avsluttet», the newsletter «i 2 år, eller til du melder deg av om det skjer før», and with not decided «er ikke bestemt ennå; gjerne spør oss på …» (or «gjerne spør oss» without an email); no sentence keeps «så lenge saken trenger»
- [ ] The Privacy heading says «1 not decided» or «2 not decided», its tooltip naming them, and each undecided row has the amber mark; the tab's amber dot does not come for it
- [ ] The strip's Legal tab: the dot on the word's top corner and the arrow close after it, about as wide as Nav or Footer with their arrows
- [ ] The strip and the panel's own tabs: Site, Legal, Theme, Nav and Footer have an arrow and a menu of their folds; Pages, Blocks, Properties, Grid, Collections, Plugins, History and Updates have none
- [ ] A row in a menu opens its panel with that fold alone unfolded and brought into view, the other folds (Site's Advanced among them) closing with their motion; Footer's Design opens the design picker at once
- [ ] The menu stays open after a pick until the mouse leaves it, in the strip and in the panel's tabs while the panel scrolls; «After a pick» set to Closes in Urd settings closes it at the pick
- [ ] «Tab menus» in Urd settings (shown in the strip and the panel's tabs layouts only): Grouped puts Nav's and Footer's rows under Content, Look, Behaviour, Extras and Look, Content, Bottom row (no label repeats a row's name); Lines between draws a faint line between the rows; Plain list neither; the choice's pictures match
- [ ] The Footer panel's Appearance fold stands after Starting point, as in its menu
- [ ] The new words (the kinds and their choices, the menu groups, the settings and their options) in bokmål and Turkish, and a nynorsk site's privacy page reading its period in bokmål with the rest of the sentence

### Test batch (0.7.31.1): the Legal panel, and folds, menus and pop-ups that open and close smoothly

- [ ] Every admin layout (Icon rail, Sidebar of words, Tabs at the top of the panel, Strip under the top bar, the page's tabs and a Site menu): Legal stands right after Site, with the scales in the rail
- [ ] The Legal panel's Who you are holds the contact details as before (country, legal name, numbers, VAT, representative, address with «Find on the map», phone, email, contact points), and a site set up before shows the same details
- [ ] The fold headings: Who you are says «Filled in» or how many are left, the empty legal name, email, street address and town each marked with an amber dot and frame, the count dropping as they are typed; Privacy says «Page chosen» or «No page»; Terms of sale says «Page chosen», «No page» or how many parts are left
- [ ] Privacy and Terms of sale: a page chosen there changes the footer's link and the checkout's link; the pencil opens the page; with None, «Make the privacy page» and «Make the terms of sale page» open Pages with the template picked and the cursor in the name, and the page made is chosen, also where the page chosen before was hidden
- [ ] Terms of sale shows only while a page sells, the shop's blocks are shown or a terms page is chosen; the Shop group's terms row follows it
- [ ] The amber dot on the Legal tab in every layout (and on the Site menu's button, and on «The site» while another group's tabs show): with a form or a shop and no legal name or email, with a form and no privacy page, and with terms parts left while a page sells; gone when each is put right; no tooltip on the tab
- [ ] The rows left behind: the Site panel's «Contact details» shows the legal name and what is left to fill in, the Shop group's «Terms of sale page» and the Footer panel's «Privacy page» show the page chosen; each opens Legal with its group unfolded and its heading lit; the checkout's and the contact block's «Edit the contact details» open Legal at Who you are
- [ ] The strip layout: resting the mouse on Legal opens its menu, a quick pass does not, moving down into it keeps it open, and a row opens the panel at its group; the down arrow key on the tab opens the menu, the arrows move through it and Escape returns to the tab; a tap on a touch screen opens the panel; in Safari and Firefox, a row clicked after opening the menu from the keyboard opens its group
- [ ] Folds everywhere in the admin (the panels, the element menu's groups, Urd settings) grow open and shrink shut, and a focus ring inside an open fold is not cut off; with reduced motion they open and close at once
- [ ] Dropdown lists, the colour, glyph, date and mark pickers, the size presets and the redirects' place list fade and slide in and out and never fade out empty; the top bar's menus, the Site menu, the page switcher, the undo list, the collection menu, the element menu and the strip's Legal menu slide and fade; a background layer's settings, a launcher row in Nav and the redirects' paste box grow and shrink
- [ ] A change in the Legal panel stands in History as «Changed the legal settings» with the scales
- [ ] The panel's words, the chips, the marks' tooltips and the moved texts (the contact block's placeholders and help, the footer's tooltips, the publish warning about the seller's details) in bokmål and Turkish

### Test batch (0.7.0.76): the design picker's preview on hover and keys, and phone designs for six blocks

- [ ] The design picker (any block's): moving the mouse over a tile shows its preview and description; a picker opening under a resting mouse shows the marked design; leaving the list shows the marked design again
- [ ] The design picker with the keyboard: the arrow keys move the mark (up and down to the nearest tile), Home and End to the first and last, and the preview follows; Enter applies the marked design; with the mouse resting over another tile, a key press makes the preview follow the keys
- [ ] The menu's Appearance on a gallery, a collection, contact details, numbers (stats), a privacy page and a text: «Phone design» under Design opens a picker at phone width with «Same as the design» first and a phone picture of each design; a choice there changes the block in the phone view only
- [ ] The phone view's toolbar: the design button beside the gear on those six blocks and the calendar opens the phone picker; on a block with designs but no phone design (a quote, an FAQ) it opens the design picker
- [ ] A block with a phone design in a narrow column on the desktop (under 540 px, a stats block at its default width among them) draws its phone design; dragged wider than the line it keeps the phone design while dragged and switches when released; dragged back narrower it switches back
- [ ] Typing into a text in a narrow column drawn in its phone design: the words stay, and the menu still shows the main design; reloading keeps both
- [ ] A gallery set to Grid with Ribbon as its phone design: on the phone the ribbon has its height; a text in Long read with Questions on a phone: the folded rows stand without empty space under them, on the published page at phone width
- [ ] The published page widened and narrowed across the phone width: each of the six blocks changes design at the line without flickering, and a calendar is unaffected
- [ ] «Phone design», the picker's title and «Same as the design» in bokmål and Turkish

### Test batch (0.7.24.2.4): the designs of the privacy page and long texts, the same facts in every design, and the design button

- [ ] The privacy block's menu, Appearance: «Design» opens the picker with six designs (Long read, Contents at the side, At a glance, Questions, Ledger table, Ledger cards), each with a picture, a description and a live preview of the site's own page; a design chosen there draws on the canvas at once
- [ ] A text block's menu, Appearance: «Design» opens the picker with Plain text and five document designs; an existing text stays Plain text until a design is chosen, and a text without headings is previewed with a sample
- [ ] The design button (the four squares) on the toolbar of a text, a privacy page, a calendar or another block with designs, beside the gear, opens the picker; an image, a map or product cards have no such button
- [ ] Contents at the side, on the privacy page and on a long text: the list follows the reader down and marks the part in view; a press on an entry jumps there, in the editor too; «Contents side» puts the list right; on a phone the list folds into one row
- [ ] Placement: a privacy page in every design stands centred in its block unless set to Left; Contents at the side in a block about 950 px wide or more centres the text with the list at the block's edge, and stands beside the list in a narrower block
- [ ] At a glance: the privacy page's four cards (responsible, what is collected, who else gets something, cookies); on a text, its first list before the first heading as cards, the squares centred on the labels
- [ ] Questions: on the published page the parts fold out one at a time, smoothly in Chrome-based browsers and at once elsewhere; in the editor a text's parts all stand open, and a privacy page's question opens on a press once the block is selected; switching a long text to Questions leaves no empty space under its rows, on the published page with a part opened too
- [ ] Ledger table and Ledger cards at the width of the text, on a wide page and on a phone; the video and map companies share one row; «How long» for another company reads «Står i vilkårene til …» with each name linking to its terms; the orders' row ends «gjerne spør oss»
- [ ] Numbered clauses: each part numbered in a badge and its paragraphs 7.1, 7.2; the withdrawal form inside is not numbered; a heading with italic or a link keeps its spacing
- [ ] The look settings: accent, heading and card colours, lines over the parts off, the four corners, the heading font and the privacy page's text font, each changing the canvas; a colour row stands on one line in the menu
- [ ] A new terms page from the template: Long read, the main points as a list under the introduction, the withdrawal form as a card; on the published page «Skriv ut skjemaet» prints the form alone on one page
- [ ] The privacy page in every design: how long each kind is kept (the newsletter, the forms, the orders by the neutral wording, the host and the counting by their companies' terms), the calendar's events and height when a page has a calendar, and the card under «Dine valg» with room before the section's end and its words about videos and maps from other companies
- [ ] The designs' names, descriptions and settings in bokmål and Turkish

### Test batch (0.7.24.2.3): the shop's terms of sale page, its parts to fill in, and the checkout's link

- [ ] Pages panel, a new page from the «Terms of sale» template with the admin in English and the site in bokmål: the whole page is in bokmål (heading «Kjøpsvilkår», the parts, and the standard withdrawal form under «Angrerett»), with room above each heading and between paragraphs
- [ ] The Site panel's Contact details filled in (legal name, organisation number, address, email, phone): a new terms page names the seller and those details in «Partene» and in the withdrawal form's «Til:» line; with the details empty, both stand as a marked [placeholder]; with a privacy page set in the footer, «Personopplysninger» links it
- [ ] The template's [bracket] parts are tinted with a dashed outline in the editor; writing over a part and deleting its brackets takes the tint away; on the published page no part is tinted
- [ ] The page's row in the Pages panel shows the number of parts left in amber, its tooltip saying what it counts; the number drops as parts are written, and stands on the row while another page is open
- [ ] Publish with parts left on the terms page: the question before publishing has «Parts not filled in» with the page and its count, and a line about the seller's details where they are missing; «Publish anyway» publishes, Cancel stops
- [ ] The checkout page after making the terms page: «Kjøpsvilkår» stands under the seller line and leads to the terms page; the Site panel's Shop group has «Terms of sale page» with the page chosen, «None» takes the link away, and deleting the terms page takes it away too
- [ ] Shop currency set to EUR with a payment provider on: the checkout's prices show €; clearing the currency afterwards keeps the terms link
- [ ] Typing a long answer into the terms text in the editor: the section grows with the text, and the footer stays below it
- [ ] The template's name, «Terms of sale page», its tooltip, the row count's tooltip and the publish warning in bokmål and Turkish

### Test batch (0.7.24.2.2): the privacy page in the footer and in the site's language, and the video cover's play button

- [ ] Pages panel, a new page from the «Privacy» template, with the admin in English and the site in bokmål: the page's heading reads «Personvern» like the text under it; the block's menu has «Page heading» (on), which takes the heading away, and no plugin «Settings» button
- [ ] A long privacy page in the editor: the section grows with the text and the footer stands below it, never over it
- [ ] Footer panel, the contact group: «Privacy page» with every page; a page chosen shows its title as a link in every page's footer (the rich footer: first among the bottom links; the simple footer: a line under the legal line); a new page from the «Privacy» template is chosen by itself where none is; a hidden page, or «None», draws no link
- [ ] A video with the owner's cover picture: the play button stands on the picture, in the editor's Clean view and on the published page; in the editor's desktop view a press on the video selects the block; in Clean view the pressed player can be paused
- [ ] The video's menu with a cover picture: «Remove the cover image» beside «Edit cover image» takes the picture away, the cover then in the site's colours; one undo brings it back
- [ ] Footer panel, a footer layout chosen with a privacy page set: the columns' «Privacy» links the privacy page, and the bottom row has no second «Privacy»; deleting the privacy page takes the footer's link away, and a new page from the template is chosen again

### Test batch (0.7.24.2.1): the privacy page

- [ ] Pages panel, a new page from the «Privacy» template: a page with the heading «Personvern» and the privacy block under it; the block has no settings in its menu, and no plugin «Settings» button
- [ ] On the published site, the page reads in the site's language with these parts: who is responsible (the Site panel's legal name, organisation number, address, email and phone; the site's title where there are none), what the site collects (a line per form with its page, its fields and its recipient or the service's host; the shop with its page and its payment providers linked; «Counting visits» when analytics is on; «Videos and maps from other companies» naming the providers the pages hold, each linked to its terms), what is kept in the browser (no cookies; the light or dark choice, the cart, the embed choice, each only where it applies), the host, the rights with Datatilsynet linked, and the visitor's choices
- [ ] Switch analytics on in the Site panel: «Counting visits» appears on the page; add a form on another page and publish: the form is listed; set a map to load with the page: the page says OpenStreetMap sees every visit to that page; remove the last video from Vimeo: Vimeo is gone from the list
- [ ] In a fresh private window, tick «Always load from YouTube on this site» on a video, then open the privacy page: YouTube is listed under the visitor's choices; «Ask me first again» removes it, says so, and the next page with a YouTube video shows the cover again
- [ ] The page in a screen reader: the outline is the heading, then the parts as second-level headings with the collecting parts under them as third-level
- [ ] The page in bokmål, English and Turkish; the block's name, tooltip and the template's name in the admin in bokmål and Turkish

### Test batch (0.7.29.5): the image block's menu without the editor's sliders, and a pencil on each gallery picture

- [ ] The image block's menu: «Open the image editor» first in Content; Style holds only Fit and Corners, each with its pin, and no focus, zoom, brightness, contrast or saturation slider stands anywhere in the menu; the Fit and Corners quick tiles change the picture and can be unpinned and pinned again from Style; «brightness» or «zoom» typed in the menu's search finds the editor's button
- [ ] A gallery's menu: a pencil on each picture opens the image editor on that picture, its crop window at the tile's shape (square on the grid view); its changes show on the canvas and stay after «Done»
- [ ] The pencil's tooltip in bokmål and Turkish

### Test batch (0.7.29.4): the other pictures in the image editor, and loading an embed without its cover

- [ ] Site panel: a new site icon opens the image editor at a square, titled «Site icon»; after a look, a turn and «Done» the icon beside the field is the edited one; the pencil opens it again from the original (the picture at its own size, the look and turn still set), and a second edit is as sharp as the first; «Remove» in the editor takes the icon away; Cancel leaves it as it was
- [ ] A page's settings: «Choose image» under Sharing opens the editor at 1.91:1, «Sharing image»; after «Done» the thumbnail is the crop, the pencil edits it from the original and the cross removes it; on the deployed site a link to the page pasted into a chat or a social network shows the crop
- [ ] Nav panel, an image logo: the pencil beside the logo opens «Logo» with the shapes Original, 1:1, 4:3, 3:2, 16:9, 9:16 and 4:5; «Done» with nothing changed keeps the SVG logo as it is; cut to 1:1 with a look, the nav shows the new logo, and the pencil opens the original again; switching the logo to text and back leaves no stray picture; the Footer panel's logo the same
- [ ] An icon uploaded for a site link or the icon block (the glyph picker's own picture): the editor opens at a square, «Icon», and «Done» puts the cropped icon in the field; Cancel puts nothing there
- [ ] A quote in the card design with a portrait: a new portrait opens the editor at its circle; zoom, a turn and a look show on the portrait in the card, on the published page too; «Edit the portrait» and a double-click on the portrait open it again; «Remove the portrait» takes it and its settings away; an old portrait looks exactly as before
- [ ] A section's image background layer: the pencil beside «Change image» opens «Background picture» with Look (ten looks), Adjust and Size, no frame or zoom; a look, a brightness and the blur show on the section at once and stay after «Done»; one undo takes the edit back; the layer's size and position are unchanged
- [ ] A slideshow layer's picture: its pencil opens «Slideshow picture» with the frame alone; dragging the frame moves the part the slideshow keeps in view
- [ ] The video, the map and the contact block's map design: «Ask before loading» on by default; off, the video or map loads with the page and no cover, in the editor and on the published page; on a video, the cover picture's button and «Start playing when pressed» are hidden while it is off
- [ ] The image block's menu: «Open the image editor» with its pencil first in Content
- [ ] An image block or a logo at the picture's own shape, turned a quarter in the editor: the crop window covers the whole turned picture; a new site icon, sharing image or logo shows no «Remove» until it is stored; while «Done» bakes, the sliders take no change
- [ ] The new titles, buttons and tooltips in bokmål and Turkish

### Test batch (0.7.29.1-3): one drawing for every picture, the image editor in a dialog, size budgets per use, and a sharpness check

- [ ] Every picture on the example site (the image blocks, a gallery, the news and product cards, a video's cover, the lightbox) looks exactly as before, in the editor and on the published page
- [ ] The image editor opens from an image block's pencil, a double-click on it and «Open the image editor» in its menu; from a click on a gallery picture; from a collection or product picture on the canvas and in the Collections panel; and from a video's «Edit cover image»: one large dialog with the picture at its true shape in the middle
- [ ] The frame: dragged over the picture it chooses the part that shows, a click beside it moves it there, the arrow keys move it (Shift a larger step), a corner dragged zooms, the wheel and + and - zoom; the canvas behind shows each change at once
- [ ] An image block's shapes under the picture: 16:9 and 1:1 keep the block's height and set its width, «The picture's own» takes the picture's shape, «Free» keeps the frame as dragged; the block's height then follows its width when it is dragged wider, on the phone and on the published page; a collection picture's shapes (auto, wide, 1:1, tall, round) change the card
- [ ] Turn: a quarter left and right, mirroring across and up and down, and straightening to 15 degrees either way, with no empty corners; the same on the published page and in the lightbox
- [ ] Look: the twelve looks, each with a thumbnail of the picture; Duotone shows Shadows and Highlights with black, white and the site's colours, and the rainbow swatch opens the colour picker for any colour; two colours shade the picture from one to the other (no solid colour), and a theme change follows on the canvas
- [ ] Adjust: brightness, contrast, saturation and blur; each value beside a slider typed, stepped with its small arrows (held, it repeats) or with the keyboard's up and down arrows (Shift for ten)
- [ ] Overlay: none, the site's colours or an own colour from the picker, with its strength; Corners: none, small, large (not on a round picture)
- [ ] The dialog's undo and redo step through the changes, a slider's drag one step; Compare held shows the picture as it was opened; each section's Reset and «Reset all» take their settings back; the cross and Escape cancel the whole edit, the image block's frame too; «Done» keeps it, and one Ctrl+Z in the admin takes the whole edit back
- [ ] A description typed and closed with «Done» at once is kept; «Upload another» swaps the picture; «Remove» takes it away (a gallery picture leaves the gallery)
- [ ] A press on the dialog's buttons in quick succession under the Ripple press feel: the ring always spreads from the button pressed, never from the window's upper left corner
- [ ] Size: an image block's picture shows «N kB of 400 kB» on a meter; a picture over it (an old upload) shows the meter red and «Make smaller», which brings it under; a 600 px wide picture in a wide block, or a picture zoomed far in, reads «Not sharp: … px wide, shown at … px» with the numbers explained in its tooltip; an SVG reads «A drawing: sharp at every size»
- [ ] A large photo added to an image block, a gallery, a collection picture, a video cover, a share image, the quote's portrait, a logo and a background layer comes in under that place's budget, sharp at its size; an animated GIF or an SVG over the budget asks «Larger than its budget» before it is kept, Cancel leaves it out (said in the status line) and «Keep anyway» keeps it; several pictures to a gallery ask once
- [ ] In Safari: a photo added comes in whole (the canvas there writes PNG), and when it is over its budget the question is asked
- [ ] A gallery picture's «Apply to all» gives every picture in the gallery its look, adjustments and overlay, each keeping its own framing and turn; the dialog's undo takes it back, Cancel takes it back, and after «Done» one Ctrl+Z does
- [ ] The dialog, its tooltips, the size line and the budget question in bokmål and Turkish

### Test batch (0.7.23.2): every star in a redirect's target

- [ ] On a deployed site: a redirect `/arkiv/* → /gammelt/*/side/*` published; `/arkiv/2024` answers 301 to `/gammelt/2024/side/2024`, and the published `_redirects` has `/arkiv/* /gammelt/:splat/side/:splat 301`
- [ ] GitHub's Security and quality tab: code scanning alerts #25 and #26 closed after the push

### Test batch (0.7.24.1.1): videos and maps behind a cover until a visitor presses, a video's shape and cover image editor, centring by the guide lines, and «Discard drafts» in the undo menu

- [ ] A published page with a YouTube video, in a fresh private window: the cover in the site's colours with «YouTube» in a corner, the play button in the accent, «Play the video. It loads from YouTube…» and «Always load from YouTube on this site»; the browser's network panel shows no request to YouTube until the press, and the video loads on the press
- [ ] The box ticked, then play: on a reload, and on another page with a YouTube video, the video loads at once; a Vimeo video and a map still ask
- [ ] Two YouTube videos on one page, the box ticked on the first: the second loads too
- [ ] The video's settings: «Choose a cover image» with an embedded video; the picture under the cover, darkened, the words light; the button then reads «Edit cover image» and opens the image editor beside the video (the pencil on the block's toolbar too): the focus point, zoom, brightness, contrast and saturation change the cover live and are kept after a reload and on the published page; «Change image» swaps it and «Remove» takes it away
- [ ] The map block and the contact block's map design: the cover with «OpenStreetMap» and a map pin; no request to OpenStreetMap before the press; «Larger map» under the map block as before
- [ ] In the editor the covers stand as a visitor first sees them, a click selecting the block; the phone view the same; a cover pressed in the editor (the phone view, a map block) loads there, and with its box ticked the published site still shows the cover
- [ ] A cover from the keyboard: Tab reaches «Always load from YouTube on this site» before the play button; Enter on the button loads the player with the focus on it; a screen reader reads the line with the button
- [ ] A small video (a 21:9 shape in a narrow column) keeps its shape before the press; the line, then the box, then the provider's corner are left out as the cover gets smaller, the play button always whole; a short map block shows «Larger map» below the cover, not under it
- [ ] A video's «Shape» dropdown: 16:9, 4:3, 1:1, 9:16, 21:9, 4:5 and «Fill the frame»; choosing 1:1 or 9:16 keeps the block's height and narrows it to the shape, and back to 16:9 widens it again to the same height; a block near the section's right edge set to 21:9 moves left to make room and keeps its height; the selection outline is the video's own box exactly; dragging the side handles keeps the shape, the height following; on the phone and on the published page at a narrower window the video keeps its shape with no bars; a new video starts at 16:9; an existing video keeps filling its frame
- [ ] The video menu: Content with the source, the link, the cover button, «Start playing when pressed» and «Title (for screen readers)» standing open, no folds (a file video's Playback keeps its fold); Style with «Shape»; the cover button centred
- [ ] Drag a 16:9 video (or a picture) so its middle meets the section's middle: it holds at the centre over a few pixels of pointer travel, the magenta centre line over the block, and stays centred on release; a block exactly half the width shows the quarter lines with the centre line; dragged up and down, the horizontal centre line runs through the block's middle handles; a block dragged beside another lines up with its edge even near the section's middle; with «Show guides» on, the dashed lines run over the video too
- [ ] Press play on a cover: the video starts by itself as it loads (where the browser allows sound to start); with «Start playing when pressed» off it waits for the player's own play; a video that loads at once because YouTube is remembered never starts by itself
- [ ] The undo menu (the arrow beside undo and redo) after a few changes: no sideways scrollbar, every time («just now», «2 min ago») whole; a page with a long name renamed and changed: the menu widens, and past that the name ends in «…»; «Moved blocks · Kaker» with a space on both sides of the dot
- [ ] The undo menu after a few changes: the foot's last row reads «Discard drafts» (it was «Start of the session») in dark red, greyed with nothing unpublished; pressed, it asks «Discard the drafts?» with Cancel (nothing happens) and a dark red «Discard drafts»; after that the site is back at its published version, and both the message «The drafts are discarded» and the menu's foot offer «Redo everything», which brings every change back, on the other pages too (change Om oss, then Kaker, discard from Kaker, redo everything: Om oss has its change); it is then gone from the foot (it never discards again)
- [ ] Undo a few steps with the arrow or a row: «Redo everything» at the foot brings them all back in one press
- [ ] The undo menu stays open: a click on an older step jumps there with the menu still open; «Discard drafts» keeps it open behind the question, and after either answer; it closes on a click outside it (the panels, the preview, the top bar) or Escape (Escape in the question answers only the question)
- [ ] History panel: «Undo last publish» in dark red with a drawn undo arrow, in every admin language
- [ ] The cover's texts, «Shape» and «Start playing when pressed», «Edit cover image», and the discard question and «Redo everything» in the undo menu in bokmål and Turkish

### Test batch (0.7.23): redirects, old addresses kept working, and pages hidden from visitors

- [ ] Pages panel: «Redirects» under the pages (with its count) and Ctrl+K «Redirects» open the dialog; a rule typed in the row at the foot is added with Enter, its kind set to Permanent or Temporary, its fields changed, and the rule removed with its cross; one undo takes each change back
- [ ] The dialog's marks: `/kaker → /shop` (Kaker a page) dark red, «Hides the page Kaker» in the tooltip; `/a → /b` and `/b → /a` dark red, «Leads in a circle»; `/admin → /` dark red; `/gml → /butikk` amber, «Not a page on the site»; the same old address twice, the second amber; a typed old address with a space stays in its field in dark red
- [ ] «Paste a list» with `/a /b`, `/c -> /d 302`, `/blogg/* /nyheter/*` and a line of words: three added, the line of words left out and said so; «Import CSV» with a file from a spreadsheet (comma or semicolon) reads the same; «Export CSV» saves `redirects.csv` with `from,to,status`
- [ ] The count «N of 2,000 · M of 100 with a *» follows the rules, each old address without a * counted twice
- [ ] Each address field's arrow opens the site's places: for the old address «Former addresses» (an address the published site has that no page has now, after a rename or a delete) and then the pages, for the target the pages and then «Places on the pages» (`/kaker#meld-deg-inn`); a pick fills the field, a target picked on the new row adds the rule; typing first narrows the list
- [ ] «Paste a list» opens a framed box with Cancel and «Add these» at its right
- [ ] On a deployed site: Om oss renamed to om-urd and published; `/om-oss` and `/om-oss/` answer 301 to `/om-urd`; the page settings show «Keep /om-oss working» on, and off then published, `/om-oss` answers «not found»; the page renamed back to om-oss: the switch is gone and the rule with it
- [ ] Deleting a published page asks «Delete Kaker?» with the front page, another page or «Nowhere»; after the publish, `/kaker` answers 301 to the choice (or «not found»); one Ctrl+Z before publishing brings the page back and takes the rule away
- [ ] Hiding: the eye on Kontakt's row asks «Hide Kontakt?», the row dims with an amber crossed eye; in the settings «Hidden» stands in amber at the top with «While hidden, visitors to /kontakt go to» and its choice; after the publish Kontakt is gone from the nav and the sitemap and `/kontakt` answers 302 to the choice, while the admin still opens and edits it; shown again and published, it answers at its address and the redirect is gone
- [ ] Hide from inside the page settings dialog: the question stands above the dialog, centred, and Escape cancels the question only; the front page's eye and «Hide» are greyed
- [ ] The page switcher and the page settings' list: a hidden page with the amber crossed eye, a page hidden from search with a crossed magnifier; the table layout's columns «Not in search» and «Hidden»
- [ ] Publish with a rule that hides a page: «Before you publish» has «Redirects that cannot do what they say» naming it; Cancel publishes nothing
- [ ] A site with a `_redirects` added by hand and no `content/redirects.json`: on opening the admin, «Redirects read from the site's _redirects file: N», the rules in the dialog; a change published writes both files, the hand rules kept
- [ ] «Delete the page» in a page's settings deletes it (it stopped with an error before)
- [ ] Urd settings «Button press» with six pictures, Ripple chosen: every button and ghost control shows a ring spreading from where the pointer pressed; each of Press in (shrinks a little while held), Nudge, Sink, Ring and Spring (a small bounce as the press lets go) answers as its picture says, the choice kept after a reload; the arrow in an address field stays inside its field under every feel; with reduced motion on in the system, only the colour changes
- [ ] The dialog, the question, the hide controls, «Button press» and their tooltips in bokmål and Turkish

### Test batch (0.7.10.32): undo by whole changes, undo buttons and the session's steps, the page switcher, the device buttons, a page's name and address in its settings, and Escape to cancel a drag

- [ ] The Theme panel's radius slider dragged from one end to the other, then Ctrl+Z once: the radius is back where it started; the nav's thickness and a footer slider the same
- [ ] Ten characters typed into a text, a press on the section's bare surface, Ctrl+Z: the text is as before the typing, the block selected and the caret in the text where the typing began; a second Ctrl+Z goes on to the step before
- [ ] After an undo, a click on another block and Ctrl+Y (or Ctrl+Shift+Z): the undone change comes back
- [ ] A block dragged and, with the button still held, Escape: the block is back where it stood and stays there on release; Ctrl+Z then undoes the change before the drag, not the drag; a resize the same
- [ ] The page settings on a page that is not open (Kaker, with Hjem on the canvas): a search title set, the dialog closed, Ctrl+Z: Kaker has its old title and the canvas stays on Hjem; Ctrl+Y puts it back; the dialog opened again shows the title as it now is, and an undo with it open changes the field
- [ ] The top bar after the page's name: undo, redo and an arrow, greyed with nothing to undo; after a change, the undo tooltip names it («Undo: Changed the theme (Ctrl+Z)»); a press undoes, redo comes back
- [ ] The arrow's list: the steps newest first with their kind, page and time, the newest on the accent; a click on an older one goes back to just after it, the undone ones greyed above, a click on one goes forward to it; «Start of the session» undoes everything
- [ ] A reload after some changes, also right after typing and with another page than the front page open: the undo button is still live and the list holds the same steps; after «Discard drafts» and a reload the list holds the discard as its newest step, and an undo brings the drafts back; after the drafts changed in another tab and a reload, the list starts empty
- [ ] Kaker renamed from its settings with Hjem open, then a theme change, then «Start of the session» in the list: Kaker has its old name in the list and in its tab once opened; a jump forward to the newest step brings the new name back
- [ ] Two blocks deleted quickly one after the other: two undo steps; an FAQ question or a table cell typed in, then Ctrl+Z: the field's own typing undoes, a letter at a time as the browser does
- [ ] The page's name opens the page switcher: the search has the focus, «kak» and Enter open Kaker; the arrows walk the list, and with the mouse resting on a row only the row the arrows reached is lit; each row shows the address, the house on the front page, a crossed eye on a hidden page and a dot on a page with unpublished changes; a row's gear opens that page's settings; «Page settings for …» and «New page» (the Pages panel with the name field ready) at the foot; Escape closes and gives the focus back
- [ ] The device buttons: each one button of its icon and an arrow; a press on the Phone while on the Screen switches without a menu, a second press opens the Phone's sizes, the same for the Screen
- [ ] Page settings (each of the three layouts): «Name and address» first; a new name shows in the list, the head, the Pages panel and the nav's item that carried the old name; a new address is made a slug («Om Urd!» gives om-urd), a reserved one («admin») is turned down with the field back as it was; the front page's address stands locked at /
- [ ] Empty a page's address, in its settings and in the Pages panel's row: the field stays empty on a dark red ground, its tooltip «The page needs an address», no message at the bottom right, and the page keeps its address; the row and the page's settings show the same text and the same red, and typing in one shows in the other; a keystroke takes the red away; an emptied name, a taken address («kaker» on Kontakt) and a reserved one («admin») the same; a new page named «?» in the Pages panel or the Nav panel turns its field red; a new collection named «?» is turned down
- [ ] Leave an address empty and red, then close the page settings, or open another panel: the field shows the page's address again
- [ ] Leave an address empty and red with the Pages panel open, change something else, and Publish: «Before you publish» has a section «Page names and addresses not saved» with «Om oss: the address field is empty, so the page is published at /om-oss.»; Cancel publishes nothing, says «Publishing cancelled» and the field stays red; «Publish anyway» publishes with the address that stands and refills the field
- [ ] The same while someone else has published to the same files (or the baseline could not be loaded): one question with both sections under their headings, one «Publish anyway»; with no page field left, the conflict alone in the same question, and Cancel advises a reload
- [ ] Rename a page that is not open from its settings, then Ctrl+Z: the name goes back in the list and in the page's own tab title once it is opened; Ctrl+Y brings it back
- [ ] An empty «Sharing description» on a page without a description: grey text saying what it is for; with a description, the description in grey
- [ ] The shortcut sheet's Escape row, the undo buttons' tooltips, the steps' words, the switcher's texts and «Name and address» in bokmål and Turkish

### Test batch (0.7.10.31): a page's settings in three layouts, the search title and the title format, and «Make front page»

- [ ] The Pages panel's rows: the name, the address, the open arrow and a gear, with every page name whole; the gear opens the dialog by default with the pages down the left, the front page marked with a house and a hidden page with a crossed eye, and the chosen page's name and address at the top; Ctrl+K «Page settings» opens it on the open page
- [ ] The dialog laid out in pairs: the page's switches side by side, each on its own tile with its name, the search title beside «Preview in the tab and in search», the sharing title beside the sharing image, the fields clear of the dialog's edge, the parts under rules; «The page» holds «Make front page» and «Delete the page» (both gone on the front page), «Duplicate the page» and «Save as template», whose name is asked for over the admin once the dialog has closed
- [ ] In the dialog on a page that is not open on the canvas: a search title typed goes into that page's draft without the canvas switching, «Preview in the tab and in search» shows the title it gives, the description (its empty field saying in grey what it is for) and the sharing fields write the same way, a sharing image uploads and removes, and «Hide from search engines» sets the page's flag; the Nav panel's and the Footer panel's per-page lists show the same switches as «On this page» («Nav», «Announcement bar» while the strip is on, «Footer» while the footer is on), and the nav switch off shows «Reached by» under the switches
- [ ] The nav and the announcement bar apart, on the template site: on Checkout (the nav reached by a pull tab) the template's own list keeps the strip off, and «Announcement bar» on brings it in with the nav pulled down; on Kontakt «Announcement bar» off leaves the nav without the strip; «Nav» off with «Reached by» Hidden and the strip on leaves the strip alone at the top, its cross closing it; the Nav panel's Announcement group lists the pages with the same state
- [ ] A site published before this update with an announcement on and a page in the nav's «Show nav on pages» unticked: with «Reached by» Hidden that page still has neither after the update, both switches in its settings off; with a pull tab, the pointer or the ghost the strip still comes in with the nav, its switch on
- [ ] Urd settings, «Page settings»: the three pictures; «In the panel» opens the settings as a step in the Pages panel with the way back, Escape returning to the list, and Ctrl+K «Page settings» opens the Pages panel on it from any other panel; «Table over the page» opens every page as a row over the canvas with the front page radio, the nav, announcement, footer and hidden switches, the search title and the description as cells, a row's name opening its every field in the drawer, Escape and × closing it
- [ ] «Make front page» on Kaker, from the settings and from the table's radio: Kaker stands first at /, Hjem at /hjem, the status line says so, the nav's links still land, Ctrl+Z restores both; a site whose old front page's id is taken as an address gets the next free number; after a publish the site answers at / with Kaker and at /hjem with the old front page
- [ ] The Site panel's «Title in the tab and in search»: «Site - Page» turns the settings' preview into «Urd - Hjem» at once, a page opened with `?draft=1` shows it in its browser tab, and the published pages' titles follow; a page with a search title shows it in place of its name in every format («Bestilling og betaling - Urd» on the template's checkout page); «Page» shows the page alone
- [ ] The texts in bokmål and Turkish: the gear's tooltip, «Nav og kunngjøringslinje» and «Gezinme ve duyuru çubuğu», the dialog's and the step's headings, the table's columns, the status line after «Make front page», the title format's three options and the settings' three options

### Test batch (0.7.10.30): cut, copy and paste of blocks and sections, across pages

- [ ] A block selected, Ctrl+C: the status line says it is copied; on another page Ctrl+V pastes it into the selected section, or into the section in view when none is selected, selected with Properties on it; Ctrl+Z removes it in one step
- [ ] Ctrl+X on a block and on a set of three: they go in one step, the status line says so, Ctrl+V brings them back with their layout, and Ctrl+Z after the cut restores them
- [ ] A block cut with Ctrl+X, then Ctrl+X again: nothing more goes, the section stays; Ctrl+Shift+X and Ctrl+Alt+X on a selected block do nothing
- [ ] A section deleted with its × and brought back with Ctrl+Z: Ctrl+C right after copies nothing until the section's surface is clicked
- [ ] A section's surface clicked (Properties on the section), no block selected: Ctrl+C copies the whole section; on another page Ctrl+V puts it below the selected section with all its blocks, selected with Properties open; Ctrl+X on it cuts it, and Ctrl+Z brings it back
- [ ] A section with a name (`#priser`) pasted on a page that has `priser`: the copy is named `priser-2`; pasted where the name is free, it keeps `priser`
- [ ] The block's right-click menu: Cut and Copy before Duplicate, with their keys; the section's: «Cut the section» and «Copy the section» before «Duplicate the section», and its first Paste item reads «Paste the section below» while a section is copied
- [ ] The canvas zoomed out (for example 77 %), a right click near the right edge and near the bottom of the page: the menu stays whole inside the view
- [ ] The shortcut sheet («?»): Cut under Blocks on the page, and the group Sections on the page with its three rows; the paste row's tooltip
- [ ] The texts in bokmål and Turkish: Cut, Copy, the three section items, the four status lines, and the sheet's group and rows
- [ ] A section added with «+ New section», duplicated, or inserted from a template: right after, Ctrl+V pastes below it and Shift+F10 opens its menu, the same section Properties shows
- [ ] The Site panel's Media group opened on the local server: the count stays unknown and the status line stays quiet; on a site with so many pages that one publish cannot carry the moves, «Tidy the media folder» says so instead of failing

### Test batch (0.7.10.29): a page and a section duplicated

- [ ] The Pages panel: a row's ⋮ menu holds «Duplicate the page» first; on «Om oss» it adds «Om oss (copy)» at `om-oss-2` as the last row, opens it with every section and block of the original, the status line says it is created and opened, and the menu in the preview does not show it; the Navigation panel can add it; pressed again on «Om oss», the next copy is `om-oss-3`, and a copy of the copy is numbered on; Ctrl+Z removes the row
- [ ] A duplicated page with unpublished changes on the original: the copy holds the changes as they stand; the SEO fields come along, and a rename of the copy changes nothing on the original
- [ ] The section's toolbar (pointed at) holds a duplicate button between ↓ and the fit-height button, and the section's right-click menu holds «Duplicate the section» after «Move the section down»: the copy lands directly below the original with every block, is selected with Properties open, its blocks are edited and moved apart from the original's, and Ctrl+Z removes it in one step
- [ ] A section with a name (`#priser`) duplicated: the copy's name is `priser-2` and a named block in it `name-2`; a section with a repeating template (cards, people) duplicated keeps its own plus button
- [ ] The texts in bokmål and Turkish: Duplicate the page with its tooltip and status line, Duplicate the section in the toolbar's tooltip and the right-click menu

### Test batch (0.7.10.28): the media folder sorted by kind, and the tidy

- [ ] Add a picture to an image block, a PDF to a button in the link editor, a sound to an audio block and a film to a video block, then publish: the commit holds `media/images/…webp`, `media/files/…pdf`, `media/audio/…mp3` and `media/video/…mp4`, the page JSON references those paths, and the published page shows and plays them
- [ ] A mark on the menu's tab, a portrait on a quote block and an own icon on a links block, published: each lands in `media/images/` and the page JSON holds the path, not inline data
- [ ] The link editor's File kind lists a PDF that stands in `media/files/`, and a button linked to it reads as a file (its name, «save the file»); a PDF used only by a collection entry or a template is listed too
- [ ] The Site panel's **Media** group: opened on a site with files at the root of `media/`, «Files outside the folders» shows their count; with unpublished changes the button is greyed and its tooltip says to publish first; «Tidy the media folder» publishes once, the commit moves every root file into its folder with no new upload and rewrites the pages, the menu, the footer and the collections that use them, the status line says how many moved, and the published pages show every picture; opened again, the count is 0 and the button greyed
- [ ] On the template site as shipped (its seven files already in `media/images/`), the group shows 0 and the pages show every picture; a site built before the folders, never tidied, renders as before
- [ ] The texts in bokmål and Turkish: Media, Files outside the folders, Tidy the media folder with its two tooltips, and the status lines after a tidy

### Test batch (0.7.10.27): the CSV round trip with its preview, and the Collections panel's one menu

- [ ] Export CSV from a products collection in a Norwegian admin and open it in a spreadsheet: it opens in columns with æøå whole, prices with decimal commas, and the columns of a product only (no date); in an English admin the file has commas; Import the same file again: the preview says every row is unchanged and Import is greyed
- [ ] Change a price, add a row without an id, write «ca. 90» as a price on another row and leave a title empty, save with semicolons and import: the dialog lists Not stored first (each with its reason and row number), then New, Changed (the price struck before the new one) and Not in the file; the chips narrow the list; Import stores the new and changed rows in one step and «Undo» in the status line takes it back
- [ ] «Rows that match an entry» set to «Skip them» leaves the changed entries as they were; «Entries not in the file» set to «Remove» takes away the ones the file does not name; each choice shows only when it applies; a date written 02.11.2026 imports as that date
- [ ] «Show every cell» opens the import as a table over the page with the old value struck above each changed cell and the refused cell ringed; «Summary» goes back; Escape in the table goes back, and with the table as the chosen preview it cancels
- [ ] «Import preview» in Urd settings, as pictures: «In the panel» shows the import as a step in the Collections panel with the choices at its foot; «Table, every cell» opens it straight in the table; the choice survives a reload
- [ ] The Collections panel's buttons: the back arrow, the ⋮ and an entry's steps, copy and removal are the same square, the arrows centred, the removal's ✕ red
- [ ] With entries selected, a press on a row selects or deselects it (Enter still opens it), a press on an empty place in the panel clears the selection, and the bar under the search reads «2 selected» with Clear, Duplicate and Delete
- [ ] The ⋮ menu: Rename, Type (only for a collection that is not products, with the kinds its entries fit), Select all (Ctrl A, the entries shown), then Set a field, Move, Copy and Export the selected greyed while nothing is selected, Export and Import CSV, and Delete selected with its count and Delete the collection in red
- [ ] The mouse resting on Type, Set a field, Move or Copy opens its submenu flush against the menu; in Set a field each field shows what the selected entries hold, and resting on one opens its card beside the list with the value field, the badges in use as chips, «Clear the badge» and «Set the badge»; crossing over keeps them open, typing keeps them open, and leaving closes them; Escape and the left arrow step back one level at a time
- [ ] «Presets» beside Sizes near the bottom of the window opens its card above the button, never clipped by the panel; with one entry selected the texts read «Move 1 entry to» and «1 entry deleted»
- [ ] A file saved from Excel on Windows as plain «CSV» (not UTF-8) imports with æ, ø and å whole; a date written 02/11/2026 imports as 2 November; a price of 1.125 exported and imported again stays 1.125; an imported product with sizes can be duplicated and moved at once after the import
- [ ] The texts in bokmål and Turkish: Import preview and its three choices, the import's chips, groups, reasons and choices, the ⋮ menu's items, «valgt»/«seçili» for the selection, and Set a field's lines

### Test batch (0.7.10.26): several entries at once, sizes from presets, the buyer's quantity and the Screen's sizes

- [ ] In a collection's entries, the pointer over a row shows a tick box in the grip's place; one ticked puts a tick on every row and a bar under the search reading «1 ticked» with Clear, Duplicate, More and Delete; Shift+click ticks a run, Space ticks the focused row and Enter opens it, Ctrl+A ticks all shown, Escape clears them; «Find an entry» keeps the ticks and the bar says how many it hides
- [ ] Duplicate puts copies below the ticked and the status line offers «Undo»; Delete removes three and one Ctrl+Z or «Undo» brings them back; More › «Set a field» gives the ticked products a badge, a price or a member price (other kinds a date) or clears it with «Clear»; Move and Copy list the other collections, those of a kind the entries do not fit greyed with the reason, and «New collection» makes one with the ticked in it, undone with one Ctrl+Z; «Export the ticked» gives a CSV of only them
- [ ] In the table: the head's checkbox ticks all shown and shows a dash with some ticked; the bar stands over the rows; Escape clears the ticks first and closes the table next
- [ ] The collection's ⋮ menu: Rename keeps the entries, the feed and the blocks that show it; Type lists the kinds, those the entries do not fit greyed with the reason; Tick all entries; Export CSV, Import CSV and Delete the collection as before
- [ ] An entry's head has a duplicate button that opens the copy below; «Edit the picture» opens a product's picture in the image editor with focus, zoom, shape, radius and filters, the thumb beside it follows, and the product card on the page shows the focus and the filters
- [ ] «Presets» beside Sizes opens a card in the form with «In this shop» (the sets other products use, named by their product), «Common» (S M L XL, XS to XXL, Small Medium Large) and «Numbered»: numbers «2, 4, 6» and the wording «#-pack» preview 2-pack, 4-pack, 6-pack and «Add 3 sizes» adds them once, in one undo step; a set added twice adds nothing; the chip adder in Sizes shows one focus ring, not two
- [ ] «The buyer types the quantity» on a product shows Least and Most under it, each optional; with a most of 10 the card and the quick view show «Quantity» with minus, a field, plus, the note «At most 10» and the sum «3 × 120 kr = 360 kr»; 40 typed falls to 10; the basket line stops at 10 with plus greyed and the drawer says why; a least of 2 starts the line at 2 with minus greyed; a product with the switch off adds one at a time as before
- [ ] The Device cluster shows Screen and Phone, each with a caret; the Screen's caret opens «Screen sizes»: My window with its width, Small laptop, Laptop, Large laptop and Full HD screen with their sizes and ratios (16:10, 16:10, 16:9, 16:9), the «Aspect ratios» chips 16:9, 16:10, 21:9, 3:2 and 4:3, and Own size; Laptop draws 1440 × 900 with the laptop icon on the Screen button; My window fills the panel again; Urd settings have no Screen row, and a Screen size set before this round opens as the own size
- [ ] The Phone's fold-out shows each size's ratio (19.5:9, 20:9 and the tablet's 4:3) and the chips 19.5:9, 20:9, 18:9, 16:9 and 4:3; a chip keeps the width the device stands at and sets the height (16:9 on a 1600 window gives 1600 × 900, 20:9 on the 393 phone gives 393 × 873), its tooltip names that size, the chip stands tinted and the choice survives a reload; the own size row shows its ratio once a height is typed; in a window narrower than 1000 px the Device menu lists both devices' sizes and ratios
- [ ] With «The buyer types the quantity» and a most of 10, put 8 in the basket, change the product's most to 5 in the admin and publish, then pay on the checkout page with a payment provider set up: the payment stops with «A quantity in the basket was set to the product's limits», the basket line now stands at 5 with plus greyed, and paying again goes through
- [ ] The Phone's own-size fields name their bounds in their tooltips (280 to 1280 and 400 to 2000); «View site» in the command palette can be pinned as a shared shortcut
- [ ] The texts in bokmål and Turkish: the bar and its More card, the ⋮ menu, Presets with its three groups and fields, The buyer types the quantity with Least and Most, Quantity and the basket's notes, Screen sizes, the four screen names, Aspect ratios and its tooltips, and «19,5:9» in bokmål

### Test batch (0.7.10.25): the Collections panel's three layouts

- [ ] Collections opens on the collections as rows with their kind and count and the new-collection form under them; a row opens its entries with a picture, the title and the date or the price and sizes; a row opens the entry with all its fields, «n of m», the arrows to the entry before and after, and the back arrow to the list
- [ ] In the entries: «Find an entry» narrows the rows by a word of the title, text, sizes or colours, and nothing moves while it does; a product or an undated entry is dragged into order or moved with its arrows; «+ New entry» opens the new entry with its title selected; the CSV out and in and the collection's removal work from the head
- [ ] Close the panel on an entry and open it again: it opens on the same entry; a click on a product card on the page opens that entry with the field clicked focused, in every layout
- [ ] «Collections editor» set to «Two columns»: the panel widens while a collection is open, the collection is switched at the top, the first entry stands chosen as it opens, and the chosen entry's fields stay in view at the right while a long list scrolls; back on the collections the panel has its own width again
- [ ] «Collections editor» set to «Table over the page»: a collection opens as a table over the page with the columns its kind has (a product's price, member price, sizes, colours and badge; a news entry's date and text), the first entry stands chosen in the drawer at the right and a row opens another, «+ New entry» opens a new one with its title selected, the arrow keys step through the rows from a title, and the close button or Escape (outside a field) goes back to the page unchanged; with the tab layouts' column folded the table goes too
- [ ] The texts in bokmål and Turkish: Collections editor and its three choices, Find an entry, the back and step tooltips, «n of m», No entry matches, the table's close tooltip
- [ ] With the keys alone: Tab to an entry's row and Enter steps in with the focus on the way back, the back arrow returns the focus to the row stepped out of, and a screen reader names a row's move arrows as buttons of their own

### Test batch (0.7.10.24): the Urd settings as a dialog, a panel or a sheet

- [ ] The gear opens «Urd settings» as a dialog: the groups Look and language, Editing, Window and This site (marked Shared) down the left with «Find a setting» above them, the rows at the right; a section button scrolls its section to the top and is marked, and scrolling to the end marks This site; Escape and a press outside close it and the gear takes the focus
- [ ] Every look choice is a row of pictures with the chosen one ringed: the seven themes as swatches, the five panel navigations, the three settings windows, the new block menu, the layout picker, the element menu, the link editor and the update notice; a press on a picture applies at once (a theme repaints the admin, a navigation rearranges the panels)
- [ ] «Look choices» set to Words turns every picture row into a dropdown and back; the search narrows the rows and the section list to the settings whose name or option holds the word, and an empty field brings them all back
- [ ] «Settings window» set to Panel closes the dialog and opens the settings as a panel in the panel column with the groups as folds and the pictures smaller, their names in tooltips and the chosen one's name beside the setting; the gear closes and reopens it; set to Sheet the settings open as a wide dialog with the look at the left and the rest at the right; set back to Dialog from the panel, the panel closes and the dialog opens; each choice survives a reload
- [ ] «Panels on a fresh load» set to «Always the same panel» shows «Panel to start with» directly under it, indented; choose Site and reload: the admin opens on Site whatever was open before; «Start with none» and a reload open no panel
- [ ] With «Panel navigation» on «Tabs at the top of the panel» or «The page's tabs and a Site menu», «Panels on a fresh load» also offers «Start with the column folded», and a reload shows the handle at the edge; on «Remember the last one», fold the column and reload: it comes back folded, and the handle opens the last panel; back on the icon rail the folded choice reads «Start with none»
- [ ] The texts in bokmål and Turkish: the group names, Shared, Settings window and its three options, Look choices and its two, Find a setting, No setting matches, the version line, the four choices for a fresh load and «Panel to start with»

### Test batch (0.7.10.23): the Phone's sizes and the dragged width

- [ ] The Device cluster shows Screen, Laptop and Phone; Phone draws 393 × 852 with the letterbox below the fold, scaled to the panel's height; the caret beside the phone icon opens «Phone sizes» from any device, with the names at the left and the sizes along the right edge, the current row tinted in the admin's accent
- [ ] Each size redraws the canvas at its width and height; «Tablet» draws 810 × 1080 as a desktop with the tablet icon on the Phone button; «Phone, no height» fills the panel at 390 as before; «Own size» 375 × 700 takes effect on Enter or blur; the choice survives a reload; at a window narrower than 1000 px the Device cluster is a menu with the sizes listed under the devices
- [ ] Drag the bar at the canvas's right edge from the Laptop: the width follows with its number beside the pointer, the dashed «Phone 640» mark stands at the breakpoint, the width snaps at 640, 810, 1280 and the phone widths, the cluster reads «Own width · N px» with no device lit, and on release the readout goes; Shift+Right on the focused bar adds 50 px; pressing Tablet in the fold-out or any device leaves the own width
- [ ] A section's blocks at an own width of 700 px wrap and push as they do at the Tablet's width; below 640 the phone layout takes over; the arrow keys and the drag never scroll the page behind
- [ ] The tooltips in bokmål and Turkish: the Phone's size, the tablet, the sizes' names, «Own width», the handle

### Test batch (0.7.10.22): shared shortcuts and the update notice

- [ ] Ctrl+K on the example site: «Shared shortcuts» stands first with «Open Collections» and «Go to Kaker»; hover a row and press its pin: the command joins the group and the draft marks the site changed; press the pin again: it leaves, and the draft clears when nothing else changed; the arrow keys and the pointer mark one full row, never two highlights; Tab from the field reaches a pin and Enter on it pins without closing; «Publish», «View as …» and «Go to section …» carry no pin
- [ ] Pin a page, publish, delete the page and publish: the palette shows no dead row; a pin pressed in one browser stands first in another after the publish and a reload
- [ ] On the deployed site with a newer Urd released (or locally with the console override from the round, then «Try again» in Updates): a dot on Updates in the rail, the sidebar, the tabs (and on the System segment while another group is shown), the strip and the Site menu's button and row, with «Urd vX is out» as the tooltip; up to date: nothing
- [ ] Urd settings, «Update notice», Pill: «Urd vX» in the admin theme's accent beside Clean view, no dot; a click opens the Updates panel; narrow the window below about 1080 px: the dot again and no pill; the choice is in `content/site.json` under `admin` after a publish and holds in another browser
- [ ] The words in bokmål and Turkish: the palette group, the pin tooltips, the setting, its two options and the pill's tooltip

### Test batch (0.7.10.19-21p): the pressed state in the strip and the Site menu

- [ ] «Strip under the top bar» and «The page's tabs and a Site menu»: a screen reader reads the open panel's tab in the strip, and the open panel's row in the Site menu, as pressed

### Test batch (0.7.10.21): the icon rail and the panel layouts

- [ ] Reload the admin with no layout chosen: an icon rail of twelve icons in three groups with thin lines between, the open panel's icon filled in the accent; hover shows each name; the panel head has a «fold» button that closes the panel, and the icon opens it again; the mark and the gear at the rail's foot, and the gear's popover opens as before
- [ ] Urd settings, «Panel navigation»: «Sidebar of words» draws the column as before this round; «Tabs at the top of the panel»: a segment This page, The site, System over that group's tabs, the segment follows the open panel, the fold button beside the segment folds the column to a thin handle at the edge and the handle opens it again; Ctrl+K opening a panel unfolds it
- [ ] «Strip under the top bar»: every panel in one row with group labels and dividers, the open one underlined, the gear at the strip's right end with its popover under it; «The page's tabs and a Site menu»: four tabs in the panel, a Site button at the left of the top bar whose menu lists the site's and the system's panels and opens one with a click, Escape and a click outside close it; the fold button at the end of the tab row
- [ ] In every layout: Clean view hides the rail, the strip and the panel; the choice survives a reload; the gear stands once; the three layouts without a rail show it in the top bar or the strip; the words in bokmål and Turkish
- [ ] «The page's tabs and a Site menu» at a laptop width (about 1300 px): the top bar's clusters fold into menus early enough that Publish stays inside the window

### Test batch (0.7.10.20): a section's own content width

- [ ] Click a section's bare surface, Properties, «Size and grid»: «Content width» reads «The site's», and the group's line shows nothing for it; the tooltip on the choice in English, bokmål and Turkish
- [ ] «Own»: a Width slider appears with the site's width, nothing on the page moves; drag it to 900: the section's blocks draw inside 900 px, the group's line reads «900 px», and one Ctrl+Z takes the drag back; «The site's» takes the field away again and the slider goes
- [ ] «Full width» on a wide screen (wider than the site's width plus its margins): the section's blocks spread to the window's width inside the site's side margin, the sections around keep the site's width; the background spans the whole width in every choice
- [ ] Publish a section at 900 px and one at full width: the published page draws the same widths, and the phone view is unchanged by either
- [ ] A section from «+ New section» and a section never set: «The site's», and they look as before the update
- [ ] The phone view, a section selected: «Size and grid» has no «Content width»; back on the desktop it stands again
- [ ] A section at 600 px with an image across half of it set to «Shrink» at 60 %: narrow the window below the design width; the image stops at about 180 px and never covers the block beside it; the block's design picker draws it at its width in the section

### Test batch (0.7.10.19): every font list in its own typefaces

- [ ] Theme, Typography: open Headings and Body text; each of the seven names is drawn in its typeface, and the closed fields show the chosen one in its face; a custom font stack in the theme («Custom font») is drawn in that stack
- [ ] A text block, Content, «Font for the whole text»; a calendar's Text fields, the field font; Nav, the logo's font: each list draws the names in their faces, «Inherit» in the admin's font, and the closed field the chosen face
- [ ] Click into a text in the preview: the toolbar's font list draws the names in their faces, and after a choice the button shows the chosen name in its face; the text selection survives the choice
- [ ] The same lists in Firefox and Safari, where the list is placed by measuring; a long name in its face ends with an ellipsis in a narrow field instead of breaking the row

### Test batch (0.7.10.13-18p): the shop tab in the canvas menu at boot

- [ ] On a site with a products collection and no «List the shop's blocks» setting (the example site with `"shop"` removed from `commerce` in site.json, or a fresh site with a catalogue): reload the admin and press «+ New block» in the first section: the Shop tab stands there, as in the Blocks panel and Ctrl+K
- [ ] Site panel, Shop, Hidden: «+ New block» in the same section without a reload has no Shop tab, a search for «product» in it finds nothing, and a product block added earlier is gone from the slim menu's Recent row; Shown brings all three back

### Test batch (0.7.10.18): pages held after a publish, the text block's room given back, and the caret through a redraw

- [ ] Locally, any page in the admin: the preview draws the page and the console has no «Urd: boot failed»
- [ ] Om oss, the text ending «…Krumpfurt.»: paste a long paragraph at its end; the block grows and the button below moves down with it; select the pasted words and delete them (or Ctrl+Z inside the text): the block returns to its height and the button to its place, and back exactly as before, Publish greys out
- [ ] The same, with a click outside and back in between the paste and the delete: the room is given back; with a block in the section dragged in between: the height stays until the bottom edge is dragged up
- [ ] A long text pasted, then the top bar's undo: the text, its height and the button go back in one step
- [ ] A redraw while typing: type a word into the Om oss text, run in the admin window's console `const old = JSON.parse(localStorage.getItem('urd-draft-om-oss')).sections.find((s) => s.id === 'sec-82c3367e'); setTimeout(() => document.querySelector('iframe').contentWindow.postMessage({ type: 'urd-preview', section: old }, location.origin), 4000);` and type on in the text: when the old copy lands the field keeps every letter typed, the caret stays where it is and the next letters land there
- [ ] On the deployed site: edit two pages, publish, and switch to the other page before the status says live: it shows the edit; a menu label changed and published shows in the preview after a page switch in the same minute

### Test batch (0.7.10.17): the shop's blocks behind a choice, and the date picker

- [ ] Site panel, Shop: «List the shop's blocks» as Shown and Hidden, Shown marked on the example site; the tooltip, the label and both words in bokmål and Turkish
- [ ] Hidden: the Shop group leaves the Blocks panel (a search for «product» finds no block), «+ New block» has no Shop tab, Ctrl+K offers no «Insert Product cards» and no «New section: Products», «Shop …» or «Checkout», and «+ New section» has no Shop category; Shown brings them all back without a reload
- [ ] Hidden, the Shop page: the product cards block renders and opens its menu; the basket and the checkout pages work; the menu's basket tool is unchanged; a publish writes `"shop": false` under `commerce` in `content/site.json` and nothing else changes
- [ ] «Discard drafts» and reload: Shown, from the product catalogue; on a site with no products collection and no setting: Hidden, and Shown there shows the group anyway; Ctrl+Z after a change flips it back
- [ ] Collections, a news entry: the date reads like «19 Jul 2026» in the panel's field look; a click opens a month grid under it with the week in the admin language's order, today framed and the entry's day filled; another day picked moves the entry in the list and on the page; «Today» and «Clear» do what they say
- [ ] The grid on the keyboard: the arrows move a day and a week, PageUp and PageDown a month, Home and End to the week's ends, Enter picks, Escape closes; a click in the preview closes it; an entry low in the panel opens its grid upward
- [ ] A countdown block: «Counting down to» reads date and time together; the grid has Hour and Minute under it, a change in either moves the countdown on the page, and a day picked keeps the time
- [ ] The picker in bokmål and Turkish: month and weekday names, «Today», «Clear», «Hour» and «Minute»; the same in Firefox and Safari, where the grid is placed by measuring

### Test batch (0.7.10.16): the command palette, the drop indicators, the layout help chip and the stacked Properties panel

- [ ] Ctrl+K with the focus in the panels or on the canvas, and Ctrl+Shift+P: the palette opens with Actions, Pages, Panels, Insert a block and New section; the arrows walk it, Enter runs the marked command, Escape and a press outside close it; the field has the focus on opening
- [ ] Type «kak»: «Go to Kaker» alone; Enter switches the page; open the palette again: «Recent» stands first with it; the same for a block inserted, a section added at the foot of the page, a panel opened, a device chosen and Clean view
- [ ] «Publish» stands in the palette only while there is something to publish; «Show the grid» reads «Hide the grid» while it is on, the guide lines likewise
- [ ] Ctrl+K while typing in a text block opens the link editor, not the palette; Ctrl+K in a text field of the panels does nothing; with the link editor or the design picker open, Ctrl+K leaves them as they are
- [ ] The shortcut sheet («?») lists «Command palette» under General with both ways; the palette in bokmål and Turkish: the groups and every command translated
- [ ] Drag a block by its ⠿ handle wholly out of its section over the next one: that section gets a dashed accent frame inside its edge; back into the own section the frame goes; the release clears it and the block lands there; a block still overlapping its own section gets no frame
- [ ] The phone view: drag a block in the flow by its handle; a magenta line across the section shows the row it will land in and moves row by row; on release it is gone and the block sits where the line was; a resize draws no line
- [ ] The element menu's Placement area (the narrow menu, the wide menu's column and the Properties panel): a «?» on the heading opens a card with six lines in the admin's colours; Escape and a press outside close it; the card in bokmål and Turkish
- [ ] The Properties panel on a text block: no tab row; Content, Style and Placement under each other with a heading each in the accent; scroll the panel and the headings stick to the top; «2 groups» beside Style, «3 groups» beside Placement; change a Style setting: «1 changed» joins it; the same in the floating menu switched narrow with the «><» button; the wide menu keeps its three columns
- [ ] The quick tiles in the panel: «Alignment» across the row with Left, Centred and Right at a field's height, «Text box» and «On a phone» side by side under it, «Narrow screen» across; the pins at the right edge; every tile's choice changes the page at once; another block type's tiles pack the same way
- [ ] With the focus in the panel, press 1, 2 and 3: the panel scrolls to the area and the focus lands on its first group head, never on the «?» chip; Urd settings, Element menu: the narrow choice reads «Narrow (areas under each other)»

### Test batch (0.7.10.15): the gradient bar, the opacity per colour and the animations' pace

- [ ] Properties on Kaker's first section, Background, the gradient layer: a bar under Shape with a handle per colour where its row's slider says; drag a handle and the strip, the page and the row follow, and the rows sort into position order on release; a press on the bar adds a colour there in the nearest colour; «+ Add colour» lands in the widest gap; Tab to a handle and the arrow keys move it one step, ten with Shift
- [ ] Two handles dragged to one spot give a hard edge on the page; a row's opacity at 40 lets the layer under show through that colour, 100 is opaque; × stands on the rows from three colours and is gone at two; Ctrl+Z takes a drag back in one step
- [ ] The tooltips on the bar, a handle, the position slider, the opacity field and «+ Add colour», in English, bokmål and Turkish
- [ ] Kaker's gradient and the front page's rolling eight-colour gradient look as before the update in the editor and published, the loop seamless; a gradient of two equal shares before shows 25 % and 75 %
- [ ] «+ New section», Hero: a dark-to-purple gradient, and its card in the gallery drawn in the gradient's first colour; «Hero over a photo»: the veil fades from clear at the top as before
- [ ] Motion on a gradient: «Time per cycle» appears under it with the animation's own pace (Pan 18 s, Pan one way 30 s, Rotate 40 s, Pulse 7 s, Orbit 26 s); 10 s runs the animation faster in the preview and published, the loop still seamless; None hides the slider; under reduced motion nothing moves

### Test batch (0.7.10.14): the menu's second submenu level and the arrow in the pill

- [ ] Butikk › Shop FP › Checkout, on the published page and in the editor: the second panel opens at the first panel's edge with no gap and no overlap, «Checkout» level with «Shop FP», in Card (standard), Flat surface, Pill items and Underline list, and to the left with the menu items on the right
- [ ] Move the pointer slowly from «Shop FP» over to «Checkout», resting on the way: the second panel stays open, and in the editor no «+ New section» button or section toolbar appears over it
- [ ] Pill items: the arrow of «Shop FP» stands inside its pill at the right end, a click on it opens and closes the second level, and a click on the words opens the page; a submenu item with no page of its own is a pill with its arrow inside; the same in the phone menus, with the submenu under the pill
- [ ] Nav panel, Menu items: the field for a new page reads «Title» (bokmål «Tittel», Turkish «Başlık»)

## Releases and the deployed site

- [ ] At the next release: the release Action runs green by itself, urd-template gets the release with its tag, `URD-LICENSE.md` stands at its root, and the License link in its README (English, and the Norwegian and Turkish under `readme/`) opens it
- [ ] A site on the previous release opens Updates and is offered the new one: an update with few files goes through in one start, one with many new pictures shows «Copying files from the template: N of M ...» and goes through without a new start; the site's content, pages and own plugins stay as they were, the Swedish language pack still loads, and `URD-LICENSE.md` is added
- [ ] The Updates panel shows a changed `_headers` as a «change by hand» note with the `media-src 'self' data:` line; once the line is added, an unpublished video background, audio block and video file in the draft play in the deployed admin preview
- [ ] On a released site an engine file is served `immutable`; on the test site deployed from the monorepo it is `no-cache` and answers 304 on a reload, `base.css` and the pictures under `/media/` stay `immutable`, and a missing engine file gives a 404 without the year-long rule
- [ ] After a change to an engine file a plain reload shows it, on the test site and with `python3 dev-server.py` run from the repo root or from `template/`, without emptying the cache
- [ ] History: «Undo the last publish» reverts the last publish; the Update panel lists the files it skips

## Publishing

- [ ] Remove a news collection in Collections and publish: its `.json` and `.xml` are gone from the repo in that commit and the feed answers 404 after the deploy; a news collection changed to a kind without a feed loses its `.xml`; a collection that never had a feed publishes with no deletion
- [ ] With the request for `content/samlinger.json` blocked in the network panel, reload the editor: a toast and the Collections panel say the collections could not be read, a product block offers no «Create product catalog», and a publish of a page writes no collection file, index or deletion; lifted and reloaded, the collections are back
- [ ] After a Publish that changes a collection or a template, «Unpublished» goes off, and the next Publish of a page alone does not rewrite them
- [ ] A page titled «Samlinger» or «Collections» with an unpublished change keeps the change after a reload
- [ ] Remove a plugin and publish, then change another plugin and publish: the second goes through without deleting anything again; remove a plugin, change a file in its folder on GitHub and publish: Publish asks about the conflict and names the file
- [ ] An update or publish error with a long address or a reply from GitHub wraps inside the toast, with its × at the top

**The collection index, after the next update**

- [ ] A new site from the template: Collections shows «Nyheter» and «Produkter» and no «F», and the repo has no `content/collections.json` and no `content/samlinger/f.json`
- [ ] A site whose collections stand in both `content/samlinger.json` and `content/collections.json`: after the update Collections shows them all and the editor shows «Unpublished»; Publish lists them all in `content/samlinger.json` and deletes `content/collections.json`; on a site whose `collections.json` adds nothing, a publish of a page alone deletes it and the commit message names the page
- [ ] On such a site before the first Publish: «F» removed in Collections stays removed after a reload, and Publish deletes `content/samlinger/f.json` and `content/collections.json`; Discard drafts keeps the collections of both files; a collection created in the editor before the update stands beside the published ones, and Publish deletes no collection file
- [ ] Publish, reload at once and publish a page before the deploy finishes: that commit leaves `content/samlinger.json` alone; after the deploy, a collection removed and published does not come back after a reload

## The editor

**Keyboard and the shortcut sheet**

- [ ] Select a block and press ?: the Keyboard shortcuts sheet opens with seven groups; Esc, the × and a press outside close it, and the arrow keys then move the block without a click
- [ ] ? in the panels opens the sheet, also right after moving a slider or flipping a toggle; in a text field, a search field or a text on the page it types a ?; with a confirmation box open (deleting a page) it does nothing and Esc answers the box
- [ ] «Keyboard shortcuts» at the foot of Urd settings opens the sheet; a fresh site's setup wizard ends with the name and the colours, has «Keyboard shortcuts» left of Skip, and is as it was when the sheet closes
- [ ] The sheet in Norwegian and Turkish: every row and key name translated; a group heading's tooltip says where its keys work, and «Keep the ratio while resizing» names the blocks it holds for
- [ ] Try a few rows: Ctrl+Shift+↑ puts a block in front, Home and End in the right-click menu jump to its first and last item, Enter in the element menu's search goes to the first setting found; in a text with the toolbar Ctrl+B, Ctrl+I and Ctrl+U set and light bold, italic and underline, and do nothing in an FAQ question or a table cell
- [ ] «All calendar designs …» from the canvas menu, closed with Esc, the × or «Use»: the arrow keys work on the page again without a click
- [ ] The welcome on a fresh clone has the keys line, the search field's «?» text names /, and the user guide (English, bokmål, nynorsk) has the bullets on the area keys

**Urd settings**

- [ ] Four groups (Look and language, Editing, Window, Visitor measurement), every value readable in full, spell check as On/Off, «Editing size» showing its width and height under the Screen choice, the analytics field like the panels' fields; in a short window the card scrolls
- [ ] «Spell check in the texts» Off removes the underlines while writing, On brings them back, the Clean view shows none, the setting survives a reload, and the published page carries no spell-check attribute

**The right-click menu**

- [ ] A right click on a block opens the menu at the pointer, Settings first and Delete last, each item doing what it says; the arrows, Home, End, Escape and Tab behave and a click outside closes it; Shift+F10 and the context-menu key open it for the selected block
- [ ] Copy style and Paste style: a block of the same type takes the look with its words kept, another type only the animation, hover, size, height and fit; Ctrl+Alt+C and Ctrl+Alt+V do the same; Ctrl+Z undoes a paste
- [ ] A right click on a section's empty surface: New block here, Paste, Section settings (Properties on that section, also with another panel open), New section below, the moves, Save as template, and Delete with a second press; Shift+F10 with no block selected opens it for the active section
- [ ] A text being written, the Clean view, the phone view and the section toolbar's buttons keep the browser's own menu
- [ ] No section gets an amber outline; «1 section needs mobile review» in the top bar lands on the flagged section with its card in view in the phone view, also on a long page and at every zoom, and «Reviewed» clears it

**Tooltips, icons and search**

- [ ] Hover the labels in the Site panel's contact details, the Collections panel's entries, the element menu's Placement, an image block's settings and a section background's gradient, glow and pictures, and the up, down and remove buttons in the Footer panel, the Site panel's calendars, the FAQ, form, gallery and timeline lists and a gallery background's images: each has a tooltip in the admin's language, also in bokmål and Turkish; the mark picker's own images show their file name
- [ ] Drawn icons, never characters: the steppers' minus and plus (a text box's border thickness, a background image's size), the close and remove crosses (the colour picker on the canvas, the image editor, the admin's colour picker, the status message), the colour picker's save button and an empty mark picker
- [ ] Admin in English: «kalender» finds Calendar in the Blocks panel and the canvas block menu, «kontakt» the contact sections in «+ New section», «farge» the ribbon's colour settings, «bare tekst» the ribbon design «Text only»; admin in bokmål: «calendar» and «takvim» find «Kalender», and «size» finds the size settings, not «Normal» or «Smal skjerm»
- [ ] A word in the admin's own language comes first; «tid» in an English admin finds Timeline after three letters, and two letters find nothing through other languages; «kalender» pasted as the first search of a session shows Calendar a moment later

**Pages**

- [ ] The Pages panel: no row carries a warning triangle; a page without a description shows a small hollow dot in «Search and sharing» with a tooltip, gone once one is written
- [ ] A new page named «Café» gets the address `/cafe`

## Adding blocks and sections

- [ ] The Blocks panel: seven groups (Text, Pictures and media, Lists and facts, Events and places, Contact and sharing, Shop, Shapes and decor), each kind with its picture; a click adds the block in the view; Image opens the file chooser and adds the picture, «Gallery with images» takes several, and a picture over the size limit warns in the status line
- [ ] «All calendar designs …» in the Blocks panel opens the design picker and a design adds a calendar in it; the block search finds «Calendar», its views and a design by name («Week strip»)
- [ ] «+ New block» on a section: the search on top, the groups at the left and Text's blocks beside them, the groups in the Blocks panel's order, plugin blocks and saved block groups as groups of their own
- [ ] «+ New block» low in the window opens upward, in a short window it shrinks and scrolls inside, near the left edge it opens right of the pointer; Image, «Gallery with images» and «All calendar designs …» land the block in that section at the point double-clicked, and a cancelled file chooser adds nothing
- [ ] With a block selected, open «+ New block», click a group, then press the arrows, Delete and a letter: the arrows walk the menu, the block stays, the letter searches, Enter adds the marked row and Escape closes; double-click a section and type «quo»: the first hit is marked, Enter inserts it, and the arrows walk on from it
- [ ] Urd settings, «New block menu» set to «Slim, recent blocks first»: a slim list with the three blocks added last at the top (a cancelled «All calendar designs …» never among them); a group opens its blocks in a panel beside it on hover or tap, to the left near the window's right edge; set back, the box returns without a reload
- [ ] «+ New section» near the bottom of the view opens upward and stays inside the canvas, near the top downward, and in a short window it is shortened and scrolls; on a light theme the categories, the search text and the card names read light on the dark gallery; Escape after a category click closes it
- [ ] A new Step by step section: the numbers are plain text, the outline lists one heading per step title, and an added step gets a plain number

## The canvas

**Handles, drags and guides**

- [ ] Select an image block: eight handles, each with its direction's cursor; the top edge grows it upward keeping its bottom edge, the left edge leftward keeping its right, a corner both; the handles keep their size at every zoom; an FAQ or a form shows only the left, right and bottom-right handles; the phone view shows the corner alone
- [ ] A block cannot be pulled or dragged above the first section's top (under an overlay menu); a block in a later section can still hang above its section's top
- [ ] A small button over a large text block that stands above it in the layer order: hovering raises the button and a click selects it; Clean view shows the true order
- [ ] Drag a block's ⠿ handle past the bottom or the top of the view and hold: the page scrolls under it, the block stays under the pointer and lands where it is dropped; at the page's end the scroll stops
- [ ] A block dragged near a neighbour's edge or centre shows a line between the two, to the section's midline a line across it; three blocks at equal distances show the bands with the number; over another section the grid shows on every section, and the block moves there on release
- [ ] Shift while moving holds the axis; Ctrl (Cmd on a Mac) places freely without the grid and the lines; at 60 % zoom a snap feels as strong as at 100 %; a section's top or bottom edge or the «+ New section» bar dragged and released leaves the pointer normal, and Ctrl frees the height
- [ ] A block dragged over a section's bottom edge stays in its section and lies over the next one; dragged wholly into the next, it moves there; the same upward
- [ ] A Shift-drag of the corner on an image, a video, a shape and an icon keeps the ratio with the width on the grid; while resizing a text block or an FAQ a readout shows the width in percent and the height in px, and the last value shown is what stands
- [ ] A text block rotated to -15° and 15°: the toolbar stands upright above it, level with its outermost edge and covering none of the text, under it at the very top of the page, and follows the rotation handle
- [ ] The selection outline sits tight against a text box with a background, in the scaled preview and at browser zoom
- [ ] Zoom the canvas to about 50 % and back: the section toolbar's «Change layout» strip and its gallery, the text toolbar's lists and the custom text colour picker keep the admin panels' size on screen, and the strip stands below the section toolbar
- [ ] «Pin to screen»: a block dragged into the menu's band docks under the menu; with a side column the side docks keep clear of it; the middle row is centred in the free area; the same in the phone view
- [ ] A sticky block's «until» choice lists the sections below it
- [ ] No errors in the console while blocks are dragged back and forth

**The height that follows the content, and the block's own height**

- [ ] A change of variant or settings (an FAQ between cards and list, a calendar's design, count, switcher or «Size»): the outline follows at once, the blocks below move with it, and one undo puts the setting, the height and the blocks back
- [ ] Every calendar design in turn, with sample data and with a real feed: the outline ends where the calendar ends; a section with its own height and a calendar near its bottom changed to a taller design grows to hold it
- [ ] A long line typed into an FAQ question or a quote: the block grows, the caret stays, the blocks below move down; an FAQ answer opened, typed in and closed goes back to its closed height; on the published page an opened answer pushes the blocks below and closing brings them back, also on a phone
- [ ] The lower corner of a block whose height follows its content: a sideways arrow and the tooltip; a pull straight down or up shows the magenta «The height follows the content» mark and changes nothing; sideways it narrows or widens the block with the height following; a text or an image block follows the pointer in both directions
- [ ] The front page's top section is as tall with the editing chrome as in Clean view; its collection dragged a little keeps the section's bottom edge; dragged past it, the section keeps its height and the collection lies over the next section, in the editor, in Clean view and published; the bottom handle can make the section shorter again
- [ ] A block with a block drawn pushed down under it, dragged sideways: the lower one stays where it was shown and one Ctrl+Z restores both, also for a Shift-click set dragged by a block or by its toolbar grip and for a drag into another section; the arrow keys, «Align bottom» and «Distribute» line up by the boxes you see
- [ ] An FAQ near a section's bottom dragged narrower: the section grows during the drag and stays so
- [ ] «Height» at the top of Placement on blocks that follow their content (FAQ, stats, table, calendar), not on image, text and button: «Own height» keeps the box with a free lower handle and «Content in the box» Top, Middle and Bottom; «Stretch» on stats, countdown, quote and the calendar's list and card designs fills the box (never on a «Coming up» design); back to «Follows the content» the frame fits again; the choices undo and survive a reload
- [ ] The map on Hjem fills its frame with «Larger map» under it, on desktop and in the mobile view, and its frame resizes it; a new map from the palette and from the «Find us» preset fills its box
- [ ] A block whose content grows past a section with its own height lies over the next section in the editor; on the published page the section grows; a section without its own height grows in both
- [ ] A calendar, collection or product block published and opened on a phone in a new private window stands at its final height while it loads, and nothing below jumps; a design or count change in the desktop view carries to the phone height without a drag; on desktop a collection holds its frame while loading; a collection with no entries leaves no space under its empty state
- [ ] Collection and product cards in Clean view: the outline matches the cards; the audio block's outline is as tall as the player; an open basket drawer leaves the blocks below in place

**«Size» and narrow screens**

- [ ] «Size» (40 to 200 %) in Placement on a text, an FAQ, a collection and a calendar, not on image, video, shape, icon and map: at 150 % and 70 % the box and the text scale with the same line breaks and the blocks below move; «Smallest text» and «Largest text» hold the text while the rest scales, stand empty showing the current size while a size is set, and a value typed moves the slider; a drag of the outline keeps the percentage; the slider undoes as one step
- [ ] Under 100 %: a stylised calendar (Departure board, Tear-off pad) keeps its desktop design, as do Bento, Split card, Month with side panel, Year wheel and the ApeironLF designs; a product list and a table keep their columns, a gallery its columns, an alternating timeline its sides, and a statistic's figure shrinks with its label; dragged narrow at 100 % they take their narrow layout
- [ ] Published, on desktop and a phone, a sized block is the size the preview showed; in a window narrower than the content width «Shrink the content» keeps its line breaks down to its smallest scale, «Shrink and wrap the content» shrinks and wraps, «Wrap the content» wraps at its size, a block at 150 % shrinks from 150 %, and nothing flickers
- [ ] A square shape with «Size px» 300 takes 300 px at the content width and keeps its ratio, and a line with «Length» 500 takes 500 px; the tooltips on «Size» and «On narrower screens» read as plain words
- [ ] A narrow calendar on a wide page looks as in the mobile view; a gallery with four columns takes two in a narrow block, product cards with a fixed count two (one below 320 px), an alternating timeline below 480 px runs along the left line, and a table and a statistic in a narrow block tighten with nothing outside the box

**The phone view**

- [ ] A section with a block moved on the phone: one click on the section's reset brings the block back in sync with desktop, and Ctrl+Z brings the move back; Placement reads «As on desktop: in the reading order» for a flowing block and «pinned to row N» with the dot for a dragged one, and «Back to the reading order» lets it flow
- [ ] A pinned FAQ dragged by its corner up or down keeps its height with the stop bar shown; sideways it changes width and the readout follows

## The element menu

**The frame**

- [ ] The gear opens the menu wide: Content, Style and Placement as columns, an area without settings taking none; the head's button switches to tabs and back; Urd settings «Element menu» Narrow opens with tabs after a reload; the Properties panel is always tabs; with Properties open the floating menu never lies over the panels, and opens narrow when the wide one does not fit
- [ ] The floating menu opens beside the block (right, else left, else below, never over the block) at every zoom and in the device views; its head drags it within the window and off the panels (the search field, the width button and the cross are not drags); the next block's menu opens where it was left until «Back beside the block»; a reload starts beside the block
- [ ] Placement on any block: «On narrower screens», «Hide on mobile» and «Pin while scrolling» open at the top, «Motion» and «Placement, layer and rotation» as groups with their value
- [ ] The quick row: «Narrow screen» and «On a phone» on every block, Design and its counts on a calendar; a choice there shows in the preview at once and stays marked after the menu is closed and opened; the pin beside a setting adds it to the row, filled, for every block of that type and after a reload; the pin on a tile takes it out; «Reset the quick row» shows only while the row differs; a calendar's row changed leaves an image's row alone
- [ ] Wide menu: each label with its pin at the end of its line and the control under it ending level with the controls around it (a text's alignment, «On narrower screens», the product cards' Columns, a button's «Goes to», a video's source, an icon's size and colour, a shape's colour and thickness, a table's lines, a form's sending mode, an image's fit and corners, a gallery's columns, the max count of a collection and a calendar, a map's zoom); the calendar's Design, Design on a phone and Pop-up rows keep their pins inside the row border, and a click on the pin pins without opening the picker; a ribbon's «Motion» over its dropdown
- [ ] The choice pill slides to the new choice in the quick tiles, the Content, Style and Placement tabs and a choice inside a group; with reduced motion it moves at once
- [ ] The narrow menu («><»): quick tiles two to a row with every label on one line, a tile of three choices on the whole row, the calendar's fourth tile on a second row at half width; the tab's area a card with spaced groups; labels over their controls, «Edit the text» across, «Inherit from theme» in full; the same in the Properties panel; with the focus on a group's head, 2, 3 and 1 switch the tab and keep the focus on it

**Groups and marks**

- [ ] The calendar's menu with everything closed shows group rows with their values; a group left open stays open for the next block in every menu form; a block whose area holds one group opens it at the first showing, and a group closed by hand stays closed for the session
- [ ] A setting at its default shows no dot, switches and numbers a dimmed «Default: …» line; a changed setting gets the amber dot and its reset, its group a dot and «Reset this group»; the row's reset puts that one back, the group's all of them, and one undo brings them back; colour settings that fall back to the theme say «Back to the theme's»; the rows look alike in the narrow and wide menu, Properties, the floating menu and the search's copy
- [ ] Table, quote, statistic, FAQ, timeline, form, collection, product, cart, checkout, Links, countdown, audio and map: every setting stands in a group with the right closed value, the pins reach the quick row, and no divider line ends a Style area
- [ ] A second click on a selected table cell, a statistic's number or label, a quote and a timeline's year, title or text puts the caret there with the text cursor; the first click still selects and drags
- [ ] «Reset the texts» shows under Content only after a text in the block was rewritten
- [ ] The calendar's colours in Style as swatches in rows with the name under each, three across wide and five narrow, the clear button on the swatch's corner

**The search and the keys**

- [ ] The calendar's menu, «clock»: only «Clock» with «View and count» open, Style and Placement saying nothing matches; «colour» opens Colours, Edge stripe and Text fields; «size» shows «Text fields» with the field picker; two words in any order find the same; a group's name shows the whole group; a gallery or a form is found by a word from its labels or tooltips
- [ ] Esc empties the field, a second Esc closes the menu; emptying the field brings back the groups and the tab as they were left; the narrow menu shows the three areas under each other while searching; the search over the menu in Properties narrows that menu alone, and another block empties it; a setting hidden by its switch («The week starts») stays hidden until a word finds it; a word typed closes the design picker
- [ ] A block selected on the canvas: 1, 2 and 3 open Content, Style and Placement in Properties or switch the floating menu's area; the arrows, Delete and Shift+F10 work right after the click with no focus ring on the block; a second click gives the caret
- [ ] The floating menu opens with the focus in its search: typing searches, 1, 2 and 3 in the empty field choose the area and a digit is typed when the field holds words, / goes to the menu's own field; in the wide menu an area key scrolls its column into view and focuses its first head; a digit in a number field or in text switches nothing; no key caps anywhere, the dimmed / hidden while the field holds words

## The design picker

- [ ] Every block with more than one look has a Design row under Style and a Design tile in the quick row (Contact details, Gallery, Statistic, Collection, Countdown, Ribbon, FAQ, Timeline, Quote, Links, Basket, Button, Shape and Calendar); a setting pinned to the quick row before (Gallery's View, Button's Style, the Variant of Quote, Statistic, FAQ, Timeline and Links, Collection's and Basket's View) is still pinned and opens the picker
- [ ] The picker: a picture of each design in its own proportions on the dark tile; the search finds a design by name and says when none matches; «In use» marks the current one; the preview shows the block's own content at its real width, with sample content for a gallery without pictures, a contact block without details and a calendar without a feed (a calendar with a feed shows its own events), and a draft collection for a collection block; «Use this design» applies and closes, Escape closes without a change, and the editor's own preview is untouched by the picker's
- [ ] A click outside the card closes the picker; a click inside it, or a drag from inside out, keeps it open; opened from the floating menu, its cross, a tile press and Escape leave the menu open
- [ ] Calendar: the design, the phone design and the card pickers with their pictures, the view filter (Month: Plain, Month with side panel, Overview on cream), and «About the design» and «What you can change» (Colours, Text and Options, a row left out when empty) reading right in nb, en-GB and tr; the open card in the card preview
- [ ] The contact designs stand in four families (Lists, Boxes, Actions, Bold), and every design's description reads right in nb, en-GB and tr

## Sections

- [ ] Properties for a section: six closed groups (Height and grid, Section theme, Link target, Background, Edge shapes, Motion) with their values («Glow · Grain · Image», «None», «#priser»); a group left open is open after a reload, and a change shows in its closed group at once («Wave», an entrance's name, «Grid 24 px»)
- [ ] Background in Properties, Nav and Footer: each layer a row with its type, arrows and cross, and its arrow opens its settings; «+ Add layer» arrives open; a moved layer keeps open or closed; removing one leaves the others as they were
- [ ] Pattern layer: dots over the section; each of the eight patterns draws without a seam; with a theme colour it follows a palette change and the light and dark button without a reload, an own colour stays; Size, Strength and Angle grow, fade and turn it, still covering the section at 45 degrees; Invert fills the surface with the pattern cut out; also as a layer on the menu and the footer
- [ ] Edge shapes: each of the five shapes as Bottom edge at the section's foot in the chosen colour, over the background and under the blocks, and upside down as Top edge, both on one section; Height, Mirror and Invert follow and show only once an edge has a shape, and None removes it
- [ ] A divider in the next section's colour shows no hairline at the seam at 100 % and at a fractional zoom; on a phone it is lower and spans the width; blocks at the foot of a section with a divider can be clicked and dragged; a section with the inverse theme and a default-coloured wave at the bottom shows it in the page's background colour
- [ ] The Kaker page has a wave at the first section's foot, the Kontakt page a faint dot pattern; a section preset's thumbnail with a pattern layer draws without it and without an error

## Links and spots on a page

**The link editor**

- [ ] A button's «Goes to» and its quick tile open the link window: Page, Web address, Email, Phone and File as a radio list on the left (the arrow keys move between them), the right side holding only the chosen kind's fields, the box as tall as the fields; «kak» finds Kaker, and Kaker lists «A spot on the page» (the top, «Section 1 · …», «Section 2 · Video #video» and the named block); «Use this link» stores it and the field shows «Kaker › #video»
- [ ] «Open link in new tab» in the header opens the published link in a new tab and is greyed with a tooltip for Email and Phone; «Ask search engines not to follow it» and «Paid or sponsored link» show only for a web address and set rel="nofollow" or rel="sponsored"; `www.example.org` is stored as `https://www.example.org`, and `javascript:…` is refused; Escape, the cross and a click beside close without a change, and Enter uses the link
- [ ] Urd settings, Link editor «Beside the field»: a small box under the field (above it when the field stands low) with one search over pages and spots («sec 2» finds every page's second section) and the chosen page's spots under the results; Escape, a click outside and a click in the preview close it with the focus back on the field; Ctrl+K in text and the block menu's row still open the window
- [ ] Every link field opens the same window: an image (a Phone link makes it call, and a link hides «Full screen on click»), a gallery picture (an Email link with a subject), the cart block and the menu's cart (pages only), the calendar's announcement, the Links block and the Site panel's links (a page link kept as the page's address), a menu item, a submenu item, a launcher shortcut and the announcement bar, the footer's column links, bottom line, link row and call to action, and a collection entry (whose published title goes there, and «Export CSV» writes the page's address)
- [ ] A menu item with a submenu can have no link («No link (only opens the submenu)») and opens its submenu; an item without a submenu offers no «Remove the link»
- [ ] Text: select words and press the link button or Ctrl+K: choosing «Om oss» makes a link that still works after Om oss changes address; Ctrl+K on a link edits it, Ctrl+Shift+K removes it; selected `post@apeiron.no` opens on Email with the address filled in, a selected phone number on Phone
- [ ] Published, the button to Kaker's video section and the example footer's «Bli med» to «Meld deg inn» still land after Kaker's address is changed in the Pages panel; «Kakevideoen» (typed `/kaker#sec-…`) shows «Kaker › #video» and opens with both chosen; «Urd på GitHub» opens in a new tab
- [ ] The cart drawer's «Go to checkout» goes to the checkout page from the menu's cart and the Cart block, and in the editor switches to that page; the calendar's announcement and programme links go where they point

**Spots on a page**

- [ ] Published in a new tab, `/kaker#video`, `/kaker#sec-4c908354`, `/kaker#meld-deg-inn` and `/kaker#blk-b35fc0b9` land with the spot right under the menu once the page has loaded, the address showing the name; with «Hide, show on scroll up» the menu stays in view during the jump and hides on a scroll down after; with «Shrink the menu» the spot lands under the shrunk menu; a menu that does not stick puts it at the window's top, the side column at the top or under a strip fixed across the page
- [ ] With reduced motion an in-page link jumps without animation; the phone's dropdown, full-screen menu and launcher close when a link on them goes to a spot on the page; the back button returns to where you were, a reload keeps the place, and scrolling while a calendar or collection above the spot loads is never undone
- [ ] Editor: a menu or footer link in the preview to another page's spot switches to that page and scrolls to the spot
- [ ] Section Properties, «Link name»: offers a name from the first heading as a small underlined «Name it «…»» link; «Priser» is stored as `priser`; a name another spot on the page has is refused with «Another spot on this page has this name»; emptying it removes the name; the section's toolbar shows `#priser`; the copy button copies the whole link (or the id without a name) and the toast shows it
- [ ] A block's Placement, «Link target»: the same field; a named block hidden on phones shows the dotted «Hide on mobile» mark with its tooltip, and at phone width a link to it lands on its section; Ctrl+C/Ctrl+V and Ctrl+D give a block without the name; a named section saved as a template and inserted on the same page arrives as `priser-2`, and a template with a button to its own heading inserted twice links each copy to its own heading
- [ ] A footer link to a spot on Kaker, then that section deleted: «Kaker › the spot is gone» in amber with a warning sign; a menu item to a deleted page shows «The page is gone»; a site link `/gammel-side` shows «No page at /gammel-side»; links to `/media/` files, to `/admin` and `/kaker?ref=nyhetsbrev` show no warning
- [ ] Kaker's video section, Link target: «Links here» lists the footer's «Kakevideoen» and any button to it, and a link added or removed (also in a text on the page) shows at once; a button's entry selects it, a menu or footer entry opens its panel
- [ ] Footer panel, Columns and Link row: each link's name and its up, down and remove buttons on one line as tall as the name, the link field under them; Site panel, Links: the icon and the name, then the link field; the words in every link field start at the left

**Links to files**

- [ ] «Goes to», File: the site's files in `media/` that are not pictures; «Upload a PDF» lists it first with «Not published yet»; an HTML file renamed .pdf or a PDF over 15 MB is refused with a message, one over 4 MB taken with a warning; a 5 MB PDF on a page with no other change shows the storage message and keeps «Unpublished» on, and Publish writes the page and the PDF
- [ ] Published with «Download instead of opening»: the repo gets `media/<name>-<hash>.pdf`, the field shows that name, and the button saves the file (two buttons to one PDF give one file); without it the PDF opens in the browser, with «Open in a new tab» in a new tab; the footer's call to action and the example footer's «Last ned logoen» save their files; hovering a link to a PDF fetches nothing ahead
- [ ] Text, Ctrl+K, File: the published files and no «Upload a PDF»; «Download instead of opening» makes the words save the file

## Navigation

**The Nav panel**

- [ ] The Nav panel closed: Menu items, Logo, Layout and size, Colours and frame, Mobile, Scrolling and pages, Tools and Announcement, none with a fold inside; a setting changed in each survives a reload, and «Discard drafts» takes it back; scrolled with several groups open after a few segment clicks, nothing is drawn twice
- [ ] Menu items: a closed row shows the name, the link's words and marks for a button look, a description and a submenu; a click opens the card with a slide, one at a time; the arrows move the row; the head drags a top-level or submenu row, dimmed in place with a clone where it lands; a second-level row has no grip and orders by its arrows; a long name and its link read well side by side, and the arrows show on hover, after Tab and always on a touch screen
- [ ] Empty a menu item's name and click elsewhere: it becomes the linked page's title, also on a submenu item
- [ ] With a submenu in the menu, the Submenu part shows Design, «Opens» one option to a row, the pill colour (Pill items only) and Columns 1 to 4; without one the part is gone
- [ ] Layout and size: the six menu forms, then Thickness, Text size, Side padding and Item spacing at once, the side column hiding thickness, padding and spacing; Colours and frame: with «Transparent at the top of the page» on, «Shown once the page scrolls» stands under Background, and an uploaded background picture shows once the page is scrolled; the side column hides the note and Frame
- [ ] Mobile: «The bar» with Thickness, Text size, Size, Border, Menu placement, Tool buttons and the two Same/On/Off choices, then «The menu» with the burgers four to a row and the full-screen menu's switches and surface; «Align to content width» Off draws the phone bar to the window edge while desktop keeps its own
- [ ] The burger tiles (three lines, two lines, three dots, nine dots) redraw the burger; «Show the word beside the drawing» adds «Menu» in the site's language and offers a fifth tile «No drawing»; an own word replaces it and a screen reader reads it
- [ ] Scrolling and pages: the «When scrolling» card, then the pages two to a row with a long title cut with «…»; the side column shows the pages alone
- [ ] Tools: the link launcher as a card with «Show in the menu» first and its settings once it is on; the links tool off by default, and on it shows the site's links as icons in the cluster and in the mobile sheet with their names; the cart's currency word shows after the prices in the menu's cart drawer
- [ ] The launcher with a long shortcut name: the panel keeps its width; «Long names» «Cut with …» ends it with «…» shown whole on hover, «Onto more lines» folds it, also in the list and image card designs and the mobile menu; Size from Small to Extra large scales the panel, the icons and the names together; Panel width, Icon size and Text size change their part alone, an emptied field follows the size again, and a very small panel keeps its icons inside the tiles
- [ ] «Show the strip again», with the Nav panel opened before the preview has loaded or after a preview reload, brings a dismissed announcement back

**The menu on the page**

- [ ] A top-level item with Look set to Button is an accent pill in the bar and a centred full-width row in both mobile menus and the column, under every hover style; a submenu item's description is a second line in the submenu and the mobile menus, never in the bar
- [ ] An item under a submenu item: on desktop with card, flat, pills or lines and one column it opens beside the panel on the outer side by hover and by click; Tab to the arrows and Enter opens, Escape closes the inner level and then the outer, and closing the outer closes the inner; with Submenu columns 2 or the flyout, the item with items is a bold heading with its entries under it, open, its arrow gone and skipped by Tab, and a description under it wraps in its column
- [ ] Phone width: with «Closed» submenus a tap on the parent opens its list with the parent's own page first and a tap on the item with items opens the nested list, the outer staying open; with «Open from the start» every level is open; in the panel, the full-screen sheet and the side column
- [ ] «Show nav on pages»: an unticked page has no menu or strip and starts at the top, redrawn at once when switching pages; «On the pages without it» offers Hidden, Pointer at the top (the bar slides in at the top edge and leaves shortly after), Ghost at the top (faint at the edge, solid once the pointer rests on it or clicks it) and Pull tab (a click opens and closes the bar, hovering the tab opens it, Escape and a click outside close it); Tab into the bar brings it in; a phone shows the tab for Pointer and Ghost too
- [ ] Pull tab, Own design: an icon or an uploaded image, a word and the two colours on the published tab; Default draws the burger lines in the menu's surface; the example site's checkout page has no menu and a pull tab, the other pages unchanged; a menu without the new fields renders as before (one-level submenus, the three-line burger, the menu on every page)

## Footer

- [ ] Footer panel, Design: the row shows the current design, and «Choose design» opens the picker with Standard, Chapters and Split, each with a picture and a description; the preview shows the site's own footer without the menu (a sample brand and two columns of the site's pages when it has none, never written into the footer); «Use this design» keeps every column, link and text, and Standard clears it again
- [ ] Chapters: the brand on its own row, the columns numbered 01, 02, 03 under a rule each, two columns on a phone; Split: the brand with its button on a tinted half and the columns in the other, the brand on top on a phone; both in a dark theme and with a footer background layer
- [ ] In Minimal, Columns, Chapters, Split, Big CTA, Contact and the plain text footer: the bottom line shows the legal line, and the address, phone and email show as a Contact column (one centred row in Big CTA and the plain footer) with phone and email as links and the street kept with the postcode and town; at phone width the Contact column moves below like the link columns and the plain footer's row wraps
- [ ] Footer panel, Contact details: «Show the legal line» and «Show the address, phone and email» each hide only their part and show only when there is something to hide, and «Edit the contact details» opens the Site panel with the group open; applying a footer template turns both back on
- [ ] The site's links row in the footer with the names spoken; «Show the site's links» in the Footer panel takes it out

## The Site panel and contact details

- [ ] The Site panel: the name, the description, the language, the time zone and the map service at the top, Shop currency in the Shop group, the own meeting addresses at the foot of Calendars; every field's label above it at full width with nothing wrapping; Description grows with its text, Enter adds no line break (also in Firefox), and it keeps its height after Ctrl+Z
- [ ] Site panel, Links: a link with a library icon and one with an own uploaded image, with and without a label, moved and removed; «+ New link» puts the caret in the label; a site from before keeps its old footer links as site links with the brand names
- [ ] An own icon from an animated GIF becomes a small still icon; a GIF over 4 MB is too large
- [ ] Contact details, Country: 57 countries named in the admin language and «Other country» last; a new site starts on its language's country (Norway for bokmål); picking the same country keeps the numbers and another clears them, a picked country stays when its last field is emptied; «Other country» shows «The number's name», «Number» and «VAT number»; Ctrl+Z takes back a typed field in one step
- [ ] Norway: 974 760 673 is shown as «974 760 673»; 974 760 674 is refused with the red note, announced as invalid by a screen reader; 12345 gives «The number is not in the form the country writes it»; Register offers Enhetsregisteret, Foretaksregisteret and Frivillighetsregisteret, and «Registered for VAT» follows; Iceland 540269-6039 is saved with the grey note; Germany: Number type offers five registers, only the chosen one has a field, switching clears it, «12345 B» as a Vereinsregister number becomes «VR 12345 B», and the Register court and USt-IdNr. appear once needed
- [ ] The legal line in the footer: «Apeiron Linjeforening · Org.nr. 974 760 673 MVA · Foretaksregisteret»; Germany «Vereinsregister: Amtsgericht Berlin-Charlottenburg, VR 12345 B» and «USt-IdNr. DE259582878»; Switzerland with HR and VAT «UID CHE-135.626.465 HR/MWST»; a representative last («Representative» in en-GB, «Temsilci» in tr); «Other country» with a VAT number «Mva-nr. …» («VAT no.» in en-GB); with an empty court or register the line still reads cleanly («Vereinsregister: VR 12345 B», «Company No. 07510759»)
- [ ] Published: `content/site.json` holds the contact group, the live footer matches the preview, and the `application/ld+json` has `legalName`, `iso6523Code` 0192:974760673, `vatID`, the address and a `ContactPoint` for each contact point with a phone or a valid email
- [ ] On the published site, signed in: «Find on the map» under the address stores the point and shows «On the map: lat, lon» with a remove button, and a changed address removes the point; locally the lookup says it could not be reached
- [ ] Contact points: «Add a contact point» gives Role, Email, Phone and Note, with a remove button as tall as the field

## Text, pictures and media

- [ ] A text block's Content: «Edit the text» opens the words with the text toolbar while the menu steps aside; a font for the whole text applies to every word and «Inherit from theme» takes it back; a size typed applies to every word and an empty field gives the theme's size back; the toolbar's own font and size still apply to a selection alone
- [ ] Published: an image with «Full screen on click» is reached with Tab with a visible focus ring, named by its alt text and «Show the picture full screen» as a button, and opened by Enter and Space; a picture with a link keeps the link and no lightbox; in the editor it is not in the Tab order
- [ ] An animated GIF, WebP and APNG uploaded as an image, in a gallery, as a background and as a quote portrait move in the preview and on the published page, ending in .gif, .webp and .png in media/; a still PNG, JPG and WebP become webp; an animation of 1 to 4 MB is kept with a status line about its size, one over 4 MB refused with the size and the limit, in the panel and in the image editor
- [ ] Video block, Source File, an mp4: the film with the browser's controls, a click selects it in the editor and plays it in Clean view; a poster stands until play; Loop loops it; Muted with «Start by itself» starts silently on the published page and waits for play with reduced motion; with Muted off «Start by itself» is gone and the film waits
- [ ] A video file over 15 MB is refused, one over 4 MB warns, and a .mov or .avi is refused with the format message; published, the file and its poster land in media/ and play from there; a YouTube or Vimeo link block still embeds with Source Link; an empty or unrecognised address shows a hint in the editor and nothing on the published page, and a file video without a film shows nothing
- [ ] Gallery, View Mosaic with about nine pictures: a wall without holes at 2, 3, 4 and 6 columns and two on a phone; Row height from 80 to 400 follows, with the block growing; Shuffle (also in the scatter view) makes another wall that survives a reload and a publish
- [ ] Gallery, View Polaroid: white cards with a wider foot, each leaning its own way; Lean 0 stands them straight and hides Shuffle; Frame colour with a theme or an own colour, and the clear button back to white; «Image text on the card» shows the description; published, a card straightens and lifts under the mouse, and a click opens the lightbox or follows its link
- [ ] Both gallery views: a click on a tile with the chrome on opens the image editor, and Rounding and the gap apply; a gallery block and an image gallery background in Mosaic on one page keep their own row heights and gaps
- [ ] A ribbon and a gallery in band view: «Content width» spans the content, «The whole page width» runs from edge to edge, «Own width» keeps the block's box, following a resized window and a «Size» under 100 %; a new ribbon starts at «Content width»; dragging a gallery band's height changes the band and its pictures while held, «Band height» moves the block's edge, and a phone keeps the desktop height; a page made before looks as it did
- [ ] The pause button at the band's right edge pauses and plays a ribbon, a gallery band and the calendar's Band design («Pause the band», «Play the band» in the site's language) and survives an edit of the words; with «Pause» set to «Touch» or «Pointer and touch» it hides until it gets keyboard focus, a touch on the band pauses it and a tap on empty space plays again; a gallery's slides show the button at the foot, a step on an arrow or a dot stops the advance for good, and the pointer over the show holds it; with reduced motion nothing moves and no button is drawn

## Other blocks

- [ ] Statistic designs Plain, Card and Band (the band in the accent with readable text), three in a row with one design standing as one strip, and an older statistic still counting up; Quote «As a card» with an accent line on top, not offered for the short design; FAQ List as bare rows with rules opening as before, its «Card style» settings hidden until Card; a line with «Text on the line» in the middle in the line's colour and thickness, gone when emptied, not offered for an arrow, also rotated and on a phone
- [ ] A timeline's events in the menu: the year with its up, down and remove buttons on one line, the title across under it and the text under that, each landing in the timeline
- [ ] A shape's «Filled» on a circle or rectangle follows the colour, and unticked the stroke and thickness return; a line and an arrow offer no «Filled», a filled circle no «Thickness»; a shape filled before keeps its colour
- [ ] A form in mailto mode says after sending that the mail program has opened the message (nb, en-GB, tr); in endpoint mode the receipt text or «sent» shows, and its field shows only in that mode; a new form has the field ids `name`, `email` and `message`, and an endpoint gets both `page` and `side`; an older form keeps its ids
- [ ] The map block's help chip names the zoom on its third line, in nb, nn, en-GB, se and tr
- [ ] The Links block from the Blocks panel shows the site's links at once, its tooltip describing a row of links; the site's links first, each switchable off for the block, then its own list with the icon library and an own image; a page link, an external one in a new tab and a mailto, followed with one click in Clean view and by the second click while editing; «Edit the site's links» opens the Site panel at Links; a page with the old share buttons shows the site's links; publishing writes own icons to media/
- [ ] An icon block's glyph picker, and a mark picker's Icons tab: typing goes to the search at once; «hjerte» in an English admin gives the heart icon and the hearts, «pil» the arrows, an emptied field the categories; the first hit is marked, the arrows move the mark by cell and row, Enter chooses and closes, and with an empty field Down starts at the chosen glyph

**Contact details**

- [ ] Blocks panel, «Contact details»: with no details typed the editor says where to type them and the published page shows nothing; Name, Address, Phone, Email and Legal line show and hide their parts; «Edit the contact details» opens the Site panel at Contact details; the «Contact» section template gives a heading and the block with no sample address
- [ ] Each of the eleven designs (Lines, Icon rows, Card, Three tiles, Fact list, Action buttons, With a map, Contact strip, Poster, By role, With a QR code) at desktop width, in the phone view and in a narrow frame: phone and email call and write, and Directions (Action buttons, With a map) opens the map service with the address; «Coloured band» shows only on Contact strip
- [ ] «Add to contacts button» downloads `<name>.vcf`, which a phone's contacts app imports; the QR code reads as a contact on a light and a dark theme; with the phone switched off neither carries the number, and with Address off «With a map» draws no map point
- [ ] «Call bar on phones»: Call, Email and Map stay at the bottom while scrolling with the page's last line clear of them, two blocks give one bar, and desktop has none; With a map: no OpenStreetMap request before «Show map» (DevTools Network), then the point; without a point the published page shows the details alone and the editor says where the point is found
- [ ] By role: a card per contact point and the site's phone and email as «General»; a point with only a role is not shown
- [ ] A screen reader reads the block as an address, the QR code as «QR code with the contact details», and the call bar as a navigation named «Contact»

## Collections

- [ ] The Collections panel: News and Products as rows with their kind and count; a click opens a collection with a grow and closes it with a shrink, and two can stand open together; no line at the left edge anywhere (the panel selector, the Pages panel, the rows)
- [ ] Entries as cards like the Nav panel's items: the grip, the title and the date or price, the arrows on hover, after Tab reaches the row's chevron, and always on a touch screen; an entry opens with a grow
- [ ] Drag a product by its head: a dashed clone shows where it lands, any part of the dragged box over another row is enough, Escape cancels, one Ctrl+Z puts it back, and the new order shows on the Shop page
- [ ] News: dated entries newest first with no grip or arrows (the tooltip says why); a new entry gets today's date and lands first; an undated entry moves among the undated ones
- [ ] An open product: the picture at 112 px with «Change image» and «Remove image» and the «Alt text» field, which matches the image editor's on the canvas both ways; Price, Member price and Badge on one grid; the sizes as chips, several added at once divided by commas with Enter and each taken away with its ×; the colours across the card, each with its picture button
- [ ] «+ Colour» at the top adds a colour first in the list with its name selected; a name another colour has too is framed in amber with a warning sign and a tooltip
- [ ] «Export CSV» and the import back keep a collection's entries
- [ ] Select a product cards block and click a card's price: the Collections panel opens on that product with the price focused; the badge, a size chip and the picture open the same entry; the title still takes typing and the buy button still fills the basket; on an unselected block the first click only selects

## The shop

- [ ] Product cards: title, text, price, chips and «Add to basket» at one height across a row; a card without colours leaves that row empty; a card's red request line never stretches another card's chips; the «+ Product» card stretches nothing; the cards never run into the section below
- [ ] A product with a picture and a badge: the badge just inside the picture's top left corner
- [ ] A product card under the mouse keeps its picture; a mouse resting on a colour chip with a picture shows it, and leaving gives the chosen one back; a tap on a phone chooses without a preview; two colours with the same name each show their own picture and are pressed on their own
- [ ] «A size must be chosen» under Sizes and «A colour must be chosen» under Colours, each only while the product has them; «Grey out «Add to basket» until chosen» indented under the first requirement that is on
- [ ] Shop page, a product that requires a size: «Add to basket» without one adds nothing, frames the sizes in red with «Choose a size» and puts the focus on the first size; with «Grey out» on, the button is greyed with the missing choice in its tooltip until it is chosen; the quick view behaves the same
- [ ] Shop page: each card's title is an h3 in the outline whose words are a button looking like the heading; a screen reader names the picture and that button «Se Sjokoladekake»; the quick view opens by click, Enter and Space, with a focus ring on both
- [ ] Product cards: Columns and Max count stand empty with «Auto» and «All» (also the Columns quick tile and the Grid group's value), 3 gives three columns, emptied back to «Auto», 0 or 9 give «Auto» or 6; a collection list's Max count shows 6, and emptied it reads «All» and shows every entry
- [ ] The product cards block's menu: «+ New product» and «Edit the product catalogue» stacked, each on one line, the second opening Collections with the catalogue open, also after it was folded; the Shop group's «Go to the checkout page» switches to the page with the checkout (or scrolls to it on the same page), and «Shop currency» opens the Site panel's Shop group with the field focused; with no catalogue the canvas says so, and «Choose the catalogue» opens the Catalogue group
- [ ] The checkout block's Shop group: «Edit the product catalogue», «Go to the shop page» and «Shop currency», each going where it says; on a site without product cards «Go to the shop page» says no page has them yet
- [ ] The basket drawer (the menu's basket and the basket block): «Empty the basket» under the lines asks «Empty the whole basket?»; «Keep it» keeps everything with the focus back on the button, «Empty it» shows the empty state, sets the count to 0 and puts the focus on the close button
- [ ] With something in the basket, the floating basket's «Til kassen» goes where the menu's basket goes, or to the basket block's own checkout page, which its Checkout group names
- [ ] Checkout with products: the order in one line with the total right above the buttons, after the contact fields, with the summary still at the top; emptied in another tab the line goes, and comes back with a product; a payment line stands above the summary, never between it and the buttons; at phone width the summary and the buttons stay together and wrap without overlapping
- [ ] The order button reads «Bekreft kjøp» in bokmål, nynorsk and Sami, «Confirm purchase» in English, «Satın almayı onayla» in Turkish and «Bekräfta köp» with the Swedish pack; the help chip says why its text is fixed, in nb, en-GB, tr and sv; a screen reader reads the order and the total with each button
- [ ] Under the order buttons «Seller:» with the name, organisation number, address, phone and email; «Show the seller» in the menu hides it; at phone width it wraps cleanly

**The order confirmation**

- [ ] An order through the endpoint and one through the email draft: «Ordrebekreftelse» above the form with the date, the lines and the total, the buyer, the chosen payment instruction, the seller's details, the right-of-withdrawal note and the standard withdrawal form with the seller and the order date filled in; after a Vipps, card or PayPal payment it names the payment («Betalt med Vipps») and the reference
- [ ] «Skriv ut» prints the confirmation alone, black on white, without the menu, form or button, and the page is as before afterwards; a refresh keeps it, a new order replaces it, a new tab shows none; the email draft ends with a «Selger» line; on an English site the heading reads «Order confirmation» and the form uses the directive's English words

## Payments

**For every provider**

- [ ] A site made before the payments setting: the checkout renders its Vipps button and number line as before, and the Payment group shows Vipps on with the number as the first instruction
- [ ] Site panel, Shop currency: DKK or EUR shows kr or € on the checkout and the basket while a provider is on; a value that is not three letters marks the field; empty is NOK
- [ ] Element menu, Payment: the «Pay with Vipps» button, Card payment (Off, Card page at Vipps, Stripe) and «Pay with PayPal» under it; Take the money shows only with Stripe, its tooltip saying PayPal takes the money at the order; the Vipps tooltip names the setup guide and the capture in the portal; the quick tile toggles Vipps, and a pinned PayPal joins the quick row
- [ ] The checkout's menu wide: two columns, «Pay with Vipps» on one line beside its toggle, the card choice on one row, the Payment group's title, its orange mark and its value apart, Endpoint (URL) lined up with Recipient email and Currency word, «Reset this group» at the left; the toggles end at the right edge with their pins left of them; narrow: Vipps, Narrow screen and On a phone in one row with nothing cut off; in Placement «Hide on mobile» and «Pin while scrolling» line up
- [ ] Payment instructions: three (Vipps with a number, Bank with an account, one with a text only) give «Betaling» with three radios above the summary, none chosen; «Bekreft kjøp» without a choice asks «Velg hvordan du vil betale.» and sends nothing; chosen, the email draft has a «Betaling» line and the status repeats it, and an endpoint gets `payment` with the name and the text; a single instruction stands as a line; the group's closed value counts them while no provider is on; at phone width the radios wrap within the block
- [ ] Every provider on a deployed site with test keys: «Bekreft kjøp», «Betal med Vipps», «Betal med kort» and «Betal med PayPal» in that order; each opens its provider with the catalogue's total in the shop currency, and each return empties the basket and thanks the buyer only after that provider confirms
- [ ] Without a provider's secrets its button answers «Betaling er ikke satt opp for denne siden ennå», on a host without functions as well, while the other buttons and «Bekreft kjøp» work; in the editor a click on a pay button says the provider is set up, set up on test keys, not set up (naming the setup guide), or that the functions do not answer locally, and «Bekreft kjøp» says orders are sent from the published page only
- [ ] The published checkout with test keys shows the dashed «Test mode» line naming those providers; with live keys no line
- [ ] «Test the payment» under the providers, with an empty basket: a new tab opens the checkout with the pay buttons as set in the editor, the amber mark saying the changes show in this browser only, and the first published product in the basket, the status line saying what was done; `/checkout/?draft=1` in another browser or after «Discard drafts» shows the published page; a blocked pop-up is reported in the status line; on the deployed site with test keys each pay button reaches its provider's test page, the return lands on the draft view and empties the basket, and «Cancel» comes back with the basket kept
- [ ] The checkout page opened with `?ordered=1`, or with someone else's return address, leaves the basket, shows no message and drops the parameter; a basket edited in storage with a variant the product does not have («XL · Lilla») is refused with the could-not-send message, while a real variant pays and shows on the receipt
- [ ] A paid return whose function fails at first (`/api/pay/vipps/session` blocked once in the network panel): the address keeps `?ordered=…`, the page asks again within seconds and empties the basket once answered; a reload while open asks once more; locally without functions a return leaves the basket and shows no error

**Vipps**

- [ ] With the test sales unit's keys and `VIPPS_API_BASE=https://apitest.vipps.no` (setup guide section 5): «Pay with Vipps» opens the Vipps MT app (a phone) or the number dialog (a desktop); the test user shares name, email and phone and approves; back on the checkout the basket is empty and the buyer is thanked by name, and a reload shows no second message
- [ ] In the Vipps portal: reserved, not captured, with the order lines and the contact fields in the description, the receipt with the lines in the test app, and the capture goes through; a seller with «Registered for VAT» pays without the receipt in the app
- [ ] A payment aborted in the app keeps the basket, shows no thank-you and drops `?ordered=`; with the contact fields empty Vipps still pays, while «Bekreft kjøp» still asks for the name and the email
- [ ] The webhook registered with `VIPPS_WEBHOOK_SECRET`: the deliveries get 200 in the portal's log, and a POST to `/api/pay/vipps/webhook` without the headers gets 401
- [ ] «Card page at Vipps» with production keys: «Pay with card» opens Vipps's card page with the total, and the return empties the basket (a production check with a small amount, refunded in the portal)
- [ ] A product collection created in the editor and published is paid for through Vipps on a deployed site

**Stripe**

- [ ] A sandbox restricted key (Checkout Sessions Write, Payment Intents Read) in `STRIPE_SECRET_KEY` and Card payment set to Stripe (setup guide, section 5): the key's request log shows no refused call, and «Pay with card» opens Stripe's page with the lines and the total in the shop currency, in the site's language; Apple Pay or Google Pay switched on in the dashboard shows on a device that has it
- [ ] The card 4242 4242 4242 4242: the basket empties and the buyer is thanked by the name typed on Stripe's page; the payment is Uncaptured with «When I ship» (Capture in the dashboard goes through) and Succeeded with «At the order»; 4000 0000 0000 9995 declines; «Back» returns with the basket kept and no thank-you
- [ ] The webhook destination with `checkout.session.completed` and `STRIPE_WEBHOOK_SECRET`: the deliveries stand as delivered (200), and a POST without the signature gets 401

**PayPal**

- [ ] With the sandbox app's keys and `PAYPAL_API_BASE=https://api-m.sandbox.paypal.com` (setup guide, section 5): «Pay with PayPal» opens PayPal with the order's lines, the total in the shop currency and the site's name; with the personal sandbox account the basket empties and the buyer is thanked by name, the business account shows the payment completed, and the address drops `token` and `PayerID`; a refresh right after captures nothing twice; «Cancel» returns with the basket kept and no thank-you
- [ ] Shop currency ISK: «Pay with PayPal» answers with the unavailable text and nothing is created at PayPal
- [ ] The webhook with `PAYMENT.CAPTURE.COMPLETED` and `PAYPAL_WEBHOOK_ID`: the deliveries stand as delivered in the app's events, and a POST without PayPal's headers gets 401

## The calendar

**Adding a calendar**

- [ ] The section templates «What is on», «What is on: cards», «month», «week» and «next» each give a heading and a calendar in that view, inside the section
- [ ] A new calendar from the palette, the block menu or a section template: no category filter, subscribe or «Sign up» buttons until switched on, and no «changed» dot on its view group; a «Coming up» design chosen on it shows three events in the card and three under «Later», while a calendar whose counts were set keeps them; a new Index cards calendar shows four, one at six switched to Index cards shows four, one at five keeps five
- [ ] The parser (ics.js) is fetched only on a page with a calendar, after the page has rendered (the Network panel); the help chip's last line says the texts are rewritten by clicking them and that Style sets the colours, the stripe and the font per field, and Clean view hides the chip
- [ ] A calendar without sources grows with its sample data in the preview and pushes the blocks below; the published page shows the empty state

**The site's calendars**

- [ ] Site panel, Calendars, with the example «Apeiron»: «New calendar» adds a row with the caret in its name in one press, also on a site without calendars; the head folds and opens it with a slide and a turning chevron, one row at a time, and the panel never jumps; an unnamed calendar keeps its row's width with the address cut with «…»
- [ ] The open row: Basics (name, address, description), Colours (the main colour and three extra swatches on one line) and Shown to visitors (web page, organiser, the two switches); remove and move work; after a reload the stored calendar holds only the fields set
- [ ] A calendar block's Sources: the home page's reference as a read-only row with «Apeiron»; the site's calendars as checkboxes; «Add calendar» with an address and «Save in the site's calendars» moves it to the Site panel; «Edit the site's calendars» opens the Site panel at the group; a reference to a removed calendar says so in the editor and shows the sample data with a note
- [ ] On a real feed, a named source (an own address with a name and a colour, or a registry calendar) gives its events the name as chip and the colour on the chip, the date and the edge stripe; «In the calendar filter» off gives no chip and leaves it out of the chip row and the side panel's key; «Can be subscribed to» off leaves it out of the subscribe row and the card's links; the extra colours colour the event boxes, the chips and the filter button, and the text on the main colour
- [ ] An event from a registry calendar with an organiser, a description and a web page: «Organiser» as a fact, the description under the event's own, «More about <name>» opening the page, and the JSON-LD's organiser with that page as its url

**Sources and what is read from a feed**

- [ ] A source with a name: its events wear the name as their chip and the filter shows it, and a title like «Møte: Årsmøte» stays whole; a source with a colour: chips, date badges and the filter button take it, and cleared they follow the accent; two sources with the same event show it once, keeping a sign-up link or a place found in only one copy
- [ ] «Calendars on the site» lists the sources of the other calendar blocks and adds one with a click, and says so when there are none
- [ ] A Nextcloud share link pasted as it is shows the events, and «Subscribe» gives an address a calendar app can follow; a Proton, Outlook or Nextcloud host added to `ICS_HOSTS` as the calendar guide and the setup guide describe makes its calendar show
- [ ] A real feed with «the last Thursday of every month», «the second Sunday of May», single extra dates, a fortnightly event on Sunday and another weekday, a «last Friday of the year» and a «Friday the 13th»: every occurrence lands where Google Calendar shows it
- [ ] An Outlook feed with `TZID=W. Europe Standard Time` shows each event at its local time for a visitor in Oslo and one in London (the site's zone off), in summer and winter; a zone given only in a `VTIMEZONE` block follows the block's offsets on both sides of the clock change
- [ ] `DTSTART` with `DURATION:PT2H30M` ends two and a half hours later; an all-day `DURATION:P2D` spans two days; «Add to calendar» on a weekly event gives a file that Google Calendar, Apple Calendar and Thunderbird import as the weekly series, a single event one date
- [ ] A feed whose events carry `CATEGORIES` and whose calendar has no name: the chips and the category filter show the feed's categories, and a title with a colon is left whole; a Google calendar with formatted descriptions shows the words without tags in the excerpt
- [ ] A month, week or day design with a feed that has events in earlier months: the back arrows show them, in the preview and published, a year back
- [ ] A feed that answers with junk: the quiet empty state on the published page, never standing loading bars; a block without sources published, and a feed with nothing coming up, show the icon and the line; own words and another icon in Content change it, and None removes the icon

**Times and dates**

- [ ] A real feed: an event from 18:00 to 21:00 reads «18:00-21:00» in every design that shows a time, one with no end its start; an all-day event over three days reads «until» its last day; a timed event ending on a later day reads its start, the last day and the end time
- [ ] An all-day event over a Saturday and a Sunday shows on both days in Week strip, the month on a phone and Day plan; «Add to calendar» gives the right last day in Google Calendar and in the file
- [ ] An event cancelled in the calendar app: a struck, dimmed title, «Cancelled» where the time stands and no sign-up, in every design; «Show cancelled events» off removes them everywhere
- [ ] «Clock» 24 h is marked whatever the site language, 12 h writes «6:00 pm-9:00 pm»; «The week starts» on month, week, year and agenda designs, Bento and with the view switcher: Sunday puts Sunday first and moves the grids, Auto follows the site language
- [ ] Site panel, «Time zone»: Europe/Oslo is accepted, «Mars/Olympus» refused with «Unknown time zone», an empty field removes it; with the zone set and the computer in another zone, the times stay on the site's clock, an all-day event on its day, a line under the calendar names the zone, and «today» and the countdowns follow the real moment; with no zone and a feed in another zone, the line says the times are in your own zone
- [ ] The site in English: dates read «5 Oct», never «5. Oct»; the page source of a published calendar has its dates and times as `<time datetime>`, the day for a date and the true moment for a clock time, also with a time zone, and «Cancelled» is not a time

**Finding events and the view switcher**

- [ ] Content: «Show place filter», «Show search field» and «Show earlier events» under the category filter, off on a new calendar, «Show earlier events» hidden for a month, week, day or year design, and the group's reset switching all three off; the calendar filter is off on a new calendar and shows the calendars' names when on
- [ ] «Show search field» on, published: a word leaves only the events with it in the title, place or description, whatever the case; two words must both be found; the field keeps its text and caret while the list changes; no match shows «No events match»; emptying it brings every event back
- [ ] «Show place filter» on with two or more venues: a button per venue («All places» first) named up to the place's first comma, narrowing the list and keeping the focus; one venue draws no row
- [ ] «Show earlier events» on with events in the last 90 days: «Earlier (n)» with the right count, the latest first, a press on a row opening the card, and nothing that is over among the coming events; the sample data shows one under «Earlier»
- [ ] Search, place and category together each narrow what the others leave, and «Earlier» follows them; the field and button rows fit the width on a phone in a list, a card and a «Coming up» design; on a phone the switcher and a search button share a row, the button opens the field, which stays open while it holds words, and the chips scroll sideways
- [ ] «Show view switcher» on a list, cards, agenda or next calendar: «Upcoming», «Week» and «Month» at the top, «Upcoming» pressed; Week and Month show the week strip and the month with their arrows, including this week's and this month's earlier events, in the design's colours on a dark design; the published page starts on «Upcoming»; Week design and Month design appear only with the switcher on, and the ApeironLF month is the default on the Ap designs
- [ ] The switcher is not offered for a month, week, day or year design, and a block that had it on shows no buttons with such a design; its words are rewritten by clicking them (a click on the word edits, on the button's edge it switches); in the switcher's week about 650 px wide, the time and title stay inside each event's box
- [ ] The tools' size setting changes the switcher's buttons, the chips, the search field and the week's and month's arrows together; the selected chip is visible on Overview on cream, List on navy and the poster designs, and the tools stand on their own ground on the navy, board, dark glass and cork sets
- [ ] The edge stripe on a calendar with Week plan behind the Week button: off gives no edge, on the calendar's colour, an own colour that colour; Month with side panel behind the Month button shows the key only with the calendar filter on, the sample calendars in three colours

**The event card**

- [ ] Published and in Clean view, every design: a click on an event, or Tab and Enter, opens its card over the calendar with the calendar shaded; the page does not scroll when it opens or closes, also scrolled far down; the page scrolls as usual while it is open, and the card scrolls away with its calendar under the navigation bar
- [ ] Escape, the close button and a press outside close it with the focus back on the event; another event closes it and opens its own; a card open while the calendar is drawn again closes
- [ ] The card is never wider or taller than its calendar (a calendar under 300 px lets it reach below), and more content scrolls inside it; with the editing handles on, a click on an event selects the block, and switching to Clean view closes the element menu
- [ ] The card in each design takes the design's set: ground, ink, accent, radius and type (cream and navy on the Ap designs, a pinned note on Noticeboard, a hard-shadowed square on the posters, glass on the glass designs, the theme's colours on the plain designs), and its words, date line and button have contrast in every design
- [ ] With a real feed: the whole description with clickable links (an Outlook description with paragraphs, lists, bold and links, without pictures, colours or forms), the picture, and no sign-up or «Add to calendar» on a cancelled event
- [ ] «Join» for a meeting link from Zoom, Teams, Meet, Whereby, Jitsi, Webex, Proton Meet, kMeet or Element Call, also for a Meet or Teams meeting with no link in the description; «Own meeting addresses» in the Site panel stores a host or a pasted address as the host, several divided by commas, and a link to it shows «Join»
- [ ] «Show «Sign up» buttons» on: «Sign up: https://…» or «Tickets: https://…» in a description gives the button to that address, an event service's own address to that page, a plain link no button, and a picture or meeting link never becomes it; «Sign up» and «Join» show their host as their tooltip; off, no design shows a sign-up button
- [ ] «Add to calendar» unfolds without moving the card off its calendar: «Add to Google» opens Google Calendar filled in, «Download as a file (.ics)» opens in Apple Calendar and Outlook at the right time, and «Subscribe» shows the iCal address, selected at a click; «Show «Add to calendar»» off removes the fold and its subscribe links, and the Buttons group counts and resets it; «Show subscribe button» off leaves no subscription anywhere
- [ ] In the calendar, in Clean view and published: a place opens the map in a new tab, an address in a description is a link, and an excerpt ends at a word with «…» keeping an address near the cut whole; «Address of the whole programme» to another site opens in a new tab in Clean view
- [ ] The editor: the first press on an event selects the calendar, the next opens its card; «When», «Where» and «Add to calendar» in the card are rewritten by clicking them, and it stays open while you write; Escape or a press outside closes it; a selected calendar drags by its move handle, not by its events

**Places and the map service**

- [ ] Site panel, «Map service»: OpenStreetMap, DuckDuckGo Maps, Brave Maps, HERE WeGo, Google Maps, Apple Maps, Norgeskart and FINN kart in that order, each with a note that reads in the list's width in a Norwegian, English and Turkish admin; OpenStreetMap on a site that never set it
- [ ] With each service published, a place with a venue's name before its address («Mormors Stue, Nedre Enkeltskillingsveita 2, 7011 Trondheim, Norge») opens the right spot; a name alone and an address alone open it with that text, and a web address opens that address
- [ ] An event whose calendar app stores a point: OpenStreetMap and Apple Maps open the point, the others the search; with a point and no place in words the card has «Show on the map»

**Search engines**

- [ ] A published page with a real feed: the live `<head>` holds a `script type="application/ld+json"` with the events beside the site's `Organization`, and the Schema Markup Validator reads them without errors, each with a name, a start and a place, plus `endDate`, all-day dates, `EventCancelled`, `VirtualLocation` and `MixedEventAttendanceMode` where they apply; Google's Rich Results Test finds them (warnings for price, ticket link and performer are expected)
- [ ] «Tell search engines about the events» off: the events script is gone and `Organization` stands; another page removes the script of the page left; the preview and sample data write none

**Loading, keyboard, screen reader and print**

- [ ] Published with a real feed: quiet bars while the calendar is fetched (also with reduced motion) at the frame's height, nothing below moving when the events arrive; a screen reader announces «Loading the calendar»; the preview with a feed shows the bars, never «No upcoming events» for a moment
- [ ] A day grid on the keyboard (the plain month, Overview on cream, Month with side panel, Week strip, Day plan's day picker, Heat map, the months on a phone): one tab stop, the arrows between days, Home and End to the week's ends, PageUp and PageDown to the month or week before and after, Tab through the day's events and out, Enter opening a card; with the editing handles on the arrows do nothing there
- [ ] A screen reader: a day reads its date and count («Sunday 4 October, 1 event»), an arrow reads the new month, week or day, the arrows are named for the previous and next month in the site's language, and «Week», «Month» or a category keep the focus on the pressed button, read as pressed
- [ ] At 360 px with a real feed of long titles and places, nothing in any design runs out of the block or makes the page scroll sideways: List on navy puts its sign-up on its own line, Coming up on navy the date above the text, Regular event and Billboard set their titles smaller, Poster wall shows one column, a very long word breaks inside the block, and the search field is never wider than the block

**The words of the calendar**

- [ ] The site in English, every design with sample data: not one Norwegian word without an edit, in the design, the switcher's week and month, «Show all» and «Earlier», the printed list and the card, and the sample events in English too
- [ ] The site in Turkish: dates in Turkish order on the cards and month heads, the Year wheel's months in capitals with a dotted İ, Dark glass's share written «%45», and the 12-hour clock as «ÖÖ»/«ÖS»
- [ ] Billboard and Countdown ring one day away: «1 DAY» and «Tomorrow»; an event tomorrow at 01:00 says «Tomorrow», not «Today!»; Day plan, Heat map and Month with side panel on another day than today count that day, and an empty day or month says so in its own words
- [ ] The words of a design («Next event», «Later», «All», «Sign up», «Subscribe», «Programme», «Today», the units) are rewritten by a click in the preview with bold or a colour, and survive a reload and a publish; a number inside a rewritten text («In N days») stays, also with bold across it and a Backspace after it; «Reset the texts» puts every word back and keeps the announcement's own heading and text
- [ ] A label, «For whom» or the announcement's label emptied: a faint hint in the editor, nothing in Clean view, published or on a phone, and the design closes up (the Regular event falls to one column); a page saved with emptied words shows the default words
- [ ] The calendar's row for the event's card reads «Pop-up», its picker «Choose the pop-up design»; «Departure board, screen» is described in English in en-GB and in Norwegian in nb; «Show open to everyone» is gone from Buttons and filter, a calendar that had it off still shows no «Open to everyone», and the reset leaves it off
- [ ] «Repeats» shows on no event by default; «Mark repeating events» shows it in List on navy, Grid on cream, Index cards, Receipt and the pop-up

**The announcement**

- [ ] Content → Announcement: «Heading» and «Text» fill the note in the preview at once, a line break stays and `<` is written as it is; the alert band shows «Heading» alone; without words, hints in the editor and nothing published
- [ ] Coming up on cream with the announcement as an alert band with an address: a press on its words in the editor puts the caret there and stays on the page; in Clean view it follows its link
- [ ] A long text in Noticeboard, Coming up on cream and Regular event: four lines (six in Regular event) ending in «…» and «Read it all», the same in Firefox and a WebKit browser; a short text has none
- [ ] Published and in Clean view a click on the announcement or «Read it all» opens a card with the label, the heading, the whole text and «Read more» with an address, in the note's colours and heading font; Tab and Enter open it, Escape closes it with the focus back; in the editor the first click selects, a click on the cut text opens the card where the whole text is written, «Read it all» is rewritten by clicking it, and the note shows all of its text while you write

**Every design**

- [ ] Every design in turn, sample data in the preview and a real feed published: it draws, «View» stands in Content only on Plain, the month, week, day and year designs also show the earlier events of their span; the colour slots follow the design's own colours when empty and a dark theme stays readable; «Edge stripe on the boxes» adds the stripe in the event's calendar colour, «Stripe colour» overrides it and off removes it
- [ ] Style, «Text fields»: Title with font, size, Bold or Normal, italic, underline and colour changes every title and nothing else; the same for Date, Time, Place, Description, Category and Large numerals
- [ ] Style, «Settings for the design»: a group only on the designs that have settings, holding only that design's; each change shows at once and survives a reload and a publish
- [ ] «Show all N (M more)» in the editor: the press that selects the block leaves it, the next opens it and puts the caret in the words, later presses edit them, and a press after leaving the words closes it; in Clean view one press toggles it
- [ ] The description setting (Content): shown on Programme booklet, Split card, Regular event and the plain cards only; «Only in the card» removes the excerpt from the rows while the card keeps the whole description; an older booklet or split card with the description off in Style reads as «Only in the card»
- [ ] The phone design: «Design on a phone» and «The card» under Design, each opening the picker on its list with the calendar's choice «In use», both also in the quick row; the phone list holds «Plain list» under Neutral, every design that reads on a phone and the board's «two flap rows» and «flap strip», never Departure board, Table or Heat map, and no entry scrolls sideways; a phone design from another design keeps its own colours on a phone while desktop shows the calendar's design
- [ ] Table and Heat map on a phone or narrower than 540 px show the stacked list with «Upcoming», a row per event and «Show all N», in the design's colours; the Heat map's list holds what is coming by the max count; Table with the switcher on shows its own week and month phone layouts
- [ ] The card list: «Plain card» under Neutral, the shared cards under «Shared by several designs» (a search on a design's name finds its set's card), the own cards and the board's three; a card from another design opens in that design's look, as tall as its content without a scrollbar and following the block's size (130 % opens at 130 %)
- [ ] The seven own cards as drawn: Tickets (a stub with the day, a tear-off line with notches), Poster wall (a taped poster, the day large), Programme booklet (staples and «Programme»), Billboard (a framed board with lamps and legs, facts as tiles), Noticeboard (a pinned note, the day on a second note), Glass (a frosted plate, the calendar blurred behind) and Dark glass (edge-lit smoked glass)

**The designs, one item each**

- [ ] Plain, List: more events than the max count give «Show all N (M more)», which opens the rest in the same design; «Fold the rest under «Show all»» off removes the fold; the same fold in Timeline, Table, Programme booklet, Numbered programme, List on navy and Glass
- [ ] Plain, Cards and Agenda: the cards fill the width; Agenda's rows stand under their month with the day number and weekday, and the max count counts like the list
- [ ] Plain, Month: chips per day and the keyboard grid; below 540 px every day is a button with up to four dots in the calendars' colours, today picked first, a press lists the day's events under the grid («Nothing on this day» when empty) and the arrows change the month
- [ ] Plain, Next: «Events in the card» 1, 2 and 3 hold that many under «Next event» or «Coming up»; «Under «Later»» 0 to 10 lists one-line rows below
- [ ] Timeline: the date on one line at the left, a rail with a dot per event, the sign-up as a filled button, the chip under the title; a click on an event's words opens its card, and a cancelled title is struck
- [ ] Table: the header row in its colours, every other row tinted, «all day» for an all-day event, the sign-up at the right end; «Show the Time column», «Show the Place column» and «Striped rows» off remove each; a narrow block scrolls it sideways
- [ ] Programme booklet: the paper with a shadow, «Programme» and the month span, a column per month that wraps to one in a narrow block, the day in the accent and the description's first line; «Show the description» off removes it
- [ ] Numbered programme: 01, 02, 03 in Numerals, «3 events» at the top right, the sign-up or the chip in the right column; the fold counts on (03, 04 …); «Count 01, 02, 03» off counts 1, 2, 3, also through the fold
- [ ] List on navy: navy rows, the day in gold and the month in capitals, the category outlined, the place underlined in gold, the title in the heading font, the chips and subscribe buttons in the row colour; the view switcher, search field and the switcher's month read light on dark
- [ ] Glass: three blobs behind frosted cards (Colour blob 1 to 3, The glass, Glass edge), transparent so a section picture or gradient shows through, and «Ground» makes it solid; the chips, subscribe button and switcher in glass
- [ ] Poster wall: the first poster twice as large in Poster 1, the next two in Poster 2 and 3, the fourth plain, then again; category and place in capitals at the top, the day huge, title and time at the foot; «Columns» 2, 3 and 4 fix the count and Auto fills; «Address of the whole programme» adds a last dashed tile; one column on a phone, the first poster no wider than it, the same for Picture cards
- [ ] Tickets: the stub in the Stub colour with day, month and time, a dashed tear, place · category under the title, the sign-up at the right end; without a sign-up «Open to everyone» (rewritable, and «Show «Open to everyone»» off removes it); the programme address as a foot link
- [ ] Day carousel: the cards scroll sideways and snap, the two arrows move one card, the first card in The first card colours with the sign-up on it; a dot per card follows the scroll and a click on a dot scrolls to it; no dots with one card
- [ ] Picture cards: a picture attached to the event or linked in its description shows in the band when its host is in PHOTO_HOSTS, otherwise the Without a picture colour; the date badge and chip on the band; «Columns» 2 to 4 or Auto
- [ ] Grid on cream: cream cards with a navy head, the day in gold, the category as a gold pill, the place underlined in gold; Header row, Card, Text and Gold recolour them
- [ ] Bento: the hero tile with the «Next» pill and «In N days» (the next event's picture filling it, the words readable), two small tiles, the current month with today ringed and the event days in Soft accent, the subscribe tile with a source, wide rows for the rest, and no subscribe row under the block; two columns in a narrow block, also in a wide window
- [ ] Billboard: the pulse beside «Coming up», three tiles counting days, hours and minutes that move on each minute (also after many edits in a row, with the editor as quick as before), the sign-up as a full-width bar, «Then:» with the later events, and the subscribe link and programme address at the foot; a cancelled next event has only its title struck
- [ ] Stacked cards: with «Events in the card» 3, three cards with the front one readable, «Browse the cards» turns the next to the front, «3 next» at the top right, the later rows under
- [ ] Noticeboard: the next event on a pinned yellow note; «Show announcement» adds a blue note with a rewritable label, heading and text, and «Read more» with a link; «Later» on the strip
- [ ] Split card: the weekday, the huge day and the month on the panel in the calendar's colour, the chip, title, first line and sign-up beside it, «Later» under; «Show the description» off removes it; the panel stacks above the words in a narrow block and on a phone
- [ ] Band: the tag at the left, the next events in one line with dots between; with more than fit the band rolls and pauses under the pointer, and «Roll when the band is too narrow» off stands it still to scroll by hand; a press anywhere along it opens the event's pop-up; «Width» «Own width», «Content width» or «The whole page width», following a resized window and a «Size» under 100 %
- [ ] One line: the first rows marked «Coming up» with the accent dot and stripe, the rest «Later», «In N days» at the right and the sign-up as a button; emptying one of its words leaves the rest of the list in place
- [ ] Countdown ring: the ring fills over the last two weeks, the middle counts days and on the last day hours, two later rows with dots under a rule
- [ ] Dark glass: a blurred, half transparent dark ground («Ground» makes it solid), the countdown in monospace («01d 15h 22m» on an English site), «Until the start» with the percentage and the bar, the sign-up and subscribe buttons side by side, «Then» in a glass box, Colour blob 1 and 2
- [ ] Coming up bento: the hero tile in the calendar's colour with «Coming up» and «In N days», a date tile per later event (the third dark), the link tile with the count, the subscribe link and the programme address; no subscribe row under the block; «Events in the card» 3 with one later event gives three day tiles beside the first
- [ ] Week strip: the current week with today framed, «Week N» and the span, the arrows a week at a time, a pill per event; at about 650 px the time and title stay inside each box; below 540 px the days stand under each other with today marked, and dragged wider the seven columns come back
- [ ] Week plan: the hours from the earliest event (at most 08) to past the latest (at least 18), today tinted, an all-day row, timed events as blocks of their length; «First hour» 6 and «Last hour» 22 give 06 to 21, empty gives 08 to 17, an event at 23:00 still shows with the last hour 20; «Tint the weekend»; an event from 22:00 past midnight is drawn to 23; the 12-hour clock writes «1 pm» on the axis; the arrows around the end of October keep whole weeks; below 540 px the days stand under each other in clock order, all-day first
- [ ] Calendar layers: a row per named calendar with a switch that hides and shows it, a bar per event across its days, today tinted, no chip row and «Show category filter» hidden; on a phone each calendar with its events under its name and the day written on each («Sun 4», «Mon 5 to Wed 7»)
- [ ] Month with side panel: at most two chips per day and «+N», today ringed, a click or Enter on a day shows its events in the panel, a grey day of the next month moves the month, the legend lists the calendars; «Side of the panel» Right, Left and Under; the panel goes under below 600 px (also while dragged) and on a phone
- [ ] Overview on cream: the month on cream with a gold rule, gold arrows, today in a gold circle, pills with a gold line and the time in dark gold; below 540 px the dots and the day list of the plain month
- [ ] Day plan: today with «Today» and «N today», the week strip picks another day (Enter keeps the focus), the now line and the shaded past hours on today only; «First hour» and «Last hour»; an event past midnight shows in the row above the hours on the next day; the 12-hour axis reads «1 pm»
- [ ] Year wheel: twelve arcs, past months in Past, this month in the accent, a dot per event, the year and the count in the middle; a click, press or Enter on a month's arc or name lists its events beside the wheel (in Clean view at once, in the editor after the first press has selected the calendar), every month name whole and the wheel still when the list changes height; «The month at the top of the wheel» August reads «2026/27» with August to July holding this season and only its passed months dimmed, January «2026»; «The current month» moves by itself; a screen reader reads the months as buttons with their pressed state
- [ ] Heat map: twelve small months, days shaded None, Few, More and Many, today ringed, a day pointed at or focused reads its events under the grid; one tab stop for the year
- [ ] Coming up on cream: the navy head with the gold dot, the next event with the navy date badge and «In N days», «Later» on a gold rail, an arrow on an event with an address; the announcement as Section (at the foot) or Alert band (under the head); «Panel text» and «Text» colour their parts alone
- [ ] Coming up on navy: with «Events in the card» 2 or 3, the first on a cream card with the chip outlined, the place underlined and «Read more» with an address, the others as navy cards with a gold edge, «2 next» at the top right, «Later» as lines
- [ ] Regular event: the next event's title large in red, the first paragraph of its description, When, Where and For whom («Open to everyone» rewritable), «All dates» folding out every coming date with the same title (Max count caps them, no fold with one date); the announcement aside to the right, under the card in a narrow block and on a phone
- [ ] Agenda, dark: the month, this week's days with today in the accent and dots under days with events, a card per event with the time at the left and a stripe in the calendar's colour, «Today» before today's date; with two or more named calendars a chip beside the month opens «All» and the calendars, a choice filters and names it, Escape or a press outside closes it, also in Clean view and published
- [ ] The ApeironLF designs with nothing coming up: the pill «Dates · Dates to come» (rewritable), the dashed box with the own line and icon from Content, the subscribe button in gold, readable on a light and a dark page
- [ ] Tear-off pad (Retro): the month bar, the huge day and weekday, the next event with its countdown, time and place, excerpt and «Read more», the sign-up and «Add to calendar», and the later events as dashed rows, a cancelled one struck; on a phone it fits its width and a long later title keeps whole with the time under it
- [ ] Tear-off pad's card: the perforation along the top and the date as the red bar with the close cross; «Today in {n} days» two or more days away, «In {n} days» with «Word choice: Neutral»; nynorsk and Northern Sami sites show the common word in their language; no rewriting switch, the colour slots paper, head, ink, rule and edge, and the empty state, the switcher's week and month and the finding tools in the pad's colours
- [ ] Index cards (Retro): typewritten cards on lined paper, each a little askew, «Card no. 01» … with the category in the head and the writing on the lines; «Date:», «Time:» (left out when cancelled) and «Place:», «Sign-up: yes, see link» or «Sign-up: not needed», «Repeats: yes», the excerpt with «Read more», and a rotated «Cancelled» stamp; «Columns» two to four, one on a phone; a long calendar name runs on under the red rule with the title a line lower
- [ ] Index cards' card: the punched hole at the top, the date over the red rule, the facts on the lines and the common words on its button and labels; «Word choice: Neutral» gives «No. 01», «Date», «Time», «Place», «Sign up», «Open to everyone» and «Repeats»
- [ ] Departure board (Retro): an amber heading with «Updated», the heads Date, Time, Event, Place and Status over split-flap rows, every letter in the middle of its flap also at 50 % and 150 %; the status «Enrol» in amber, «Open» or «Cancelled»; the first row carries the excerpt; «Rewrite calendar data» off shows the calendar's own words whole in columns; «Word choice: Neutral» gives «Coming up», «Sign up» and «Open to everyone»
- [ ] A row's card opens centred over the part of the calendar in view at its own width, past the calendar's edges when it must be, never scrolling inside itself, also at 50 % and 150 % and with the calendar partly scrolled out
- [ ] Cinema marquee (Retro): a red frame with lit bulbs around a letter board; «★ Now showing ★» with the day word over the next title, its date, time and place, the excerpt with «Read more», and «Coming soon» with the names starting on one line; at 100 % its rows the size of the departure board's flaps; «Word choice: Neutral» gives the common words; on a phone or in a narrow frame «Cinema marquee, rows», also offered as a phone design; its card a ticket with bulbs and a stub
- [ ] Receipt (Retro): a till receipt with a torn bottom edge, «* PROGRAMME *», «AUTUMN 2026» and the place, a row per event with a dot leader to the time, the place and status under it, the totals, «ADMISSION FREE», the barcode with «Subscribe: scan or tap here» and «Thank you for coming!»; titles start and times end on one line, a long title cut with an ellipsis; its card «Receipt no. 001» with dot-leader lines and «Sign up» in ink
- [ ] Seventies poster (Retro): the sunrise, «What's on?» and «October and November», the events as pills with round date badges in turn orange, mustard and brown, «Join in» on a sign-up and «Follow the calendar, far out»; its card a band of stripes with a row of matches
- [ ] Art deco (Retro): the gold double frame on black, the sunburst, «PROGRAMME» and «◆ THE 2026 SEASON ◆», rows of the day in gold, the title with time and place and the countdown at the right, the sign-up and subscribe links at the foot; its card a fan in each corner, rays over the date and a rule with a diamond
- [ ] Receipt, Seventies poster and Art deco: the period line is rewritten by clicking it, emptied it is gone published and a faint hint in the editor, and it stays when the calendar changes between the three; «Word choice: Neutral» gives the common words; at 100 % their type is the size of the others', at 50 % half as tall with the same lines; on a phone none scrolls sideways; the picker's pictures show each in its own look

**Languages and guides**

- [ ] Admin in nynorsk, a calendar's menu: the labels in nynorsk, none running out of its control
- [ ] The site in English, Turkish and Swedish (the language pack on): the buttons, dates, «Today», «Tomorrow», «In N days» and plural forms read in that language
- [ ] The site in Northern Sami: the calendar's visitor texts read by someone who knows the language, with the wrong ones noted
- [ ] The calendar guide (English and Norwegian) read through: the steps for the iCal address match Google Calendar, and for each other service tried the «Tested» column and the steps are corrected; its «Designs» section and the user guide's calendar paragraph read well, and the links from the user guide and the README tables open it

## Plugins

- [ ] The Plugins panel: a plugin switched off and on, one added from the found list and one by id, and the CSP warning against the live headers; with no new plugin folder «No new plugins in plugins/» with the explanation in its tooltip
- [ ] × on «Swedish language pack» takes it out of the list, it does not come back under «Found» after a reload, and after publishing `plugins/lang-sv` is gone from the repo; taken back into the list before publishing, the folder stays
- [ ] A plugin block that declares `designs` shows the Design row and the picker, and the picker's preview draws the plugin block
- [ ] A plugin block with `fields: [{ key: 'more', type: 'link', label: 'More' }]` (the example in template/plugins/README.md): its menu shows «More» with the link field, and Om oss with a spot chosen there gives a published link to `/om-oss#…`, also after Om oss changes address

## Browsers and the page without scripts

- [ ] In Chromium, Firefox and Safari at 1280 and 1024 px window width: the lightbox opens, fits the window and closes; a parallax background moves without a gap at the section edges; the text toolbar stands above or below its text, never off the canvas
- [ ] In Firefox and Safari: the canvas zoom check under The canvas (the section toolbar's strip and the text toolbar's lists keep their size), and a published PDF opened from a link in the browser's own viewer, under the site's `Content-Security-Policy`
- [ ] A page without JavaScript shows the English noscript line
