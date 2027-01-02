# blocks/cart.js

The full text of the longer comments in the engine's `blocks/cart.js`, in the file's order, under the name each one explains: a declaration by its name, a comment inside a function by the names around it and the code it stands before. The code keeps a short version of each in its place.

## The module

Core block: basket (the shop). A button with a count badge that opens a
drawer built on the native `<dialog>`/showModal (ADR-0011: top layer,
::backdrop, focus trap and Escape for free). The basket lives in
localStorage (shop.js); the drawer shows the lines with quantity controls,
the total and an optional link to the checkout page. Badge and drawer both
follow the urd-cart-change event.


## `emptyRow`

«Empty the basket» under the lines. It asks once in its own place, since the visitor cannot take it back:
«Empty it» empties the whole basket (the drawer then shows its empty state, and the focus goes to the
drawer's close button), and «Keep it» puts the button back with the focus on it.

## `cartCheckoutHref`

The checkout page a basket block's drawer links to: the block's own page or path, or else the menu basket's, so a basket dropped on a page leads to the same checkout without a setting of its own. A page hidden from visitors counts as not chosen.

## `createCartDrawer`

The basket drawer as a reusable factory: the block AND the nav basket
(nav.js) build the same drawer. The caller attaches the dialog to the DOM
and calls open()/refresh().

Where neither the block nor the menu names a checkout page, the drawer looks for one itself: the first page in the register that is shown and holds a checkout block. The register does not say what a page holds, so the pages' files are read, one at a time until one is found, and only as the drawer first opens with goods in it: a site whose basket has a page chosen reads nothing, and neither does a visitor who never opens the basket. Where a page could not be read and no checkout was found, the search is made again the next time the drawer opens, so a lost connection never leaves the basket without a way on. In the preview and the draft view a page's draft is read ahead of its published file, since the checkout may stand on a page not published yet.
Every press in the drawer draws its lines again, so `redraw` gives the focus back to the same control of the same line, to the line's other step where the pressed one is at its end, and to the close button where the line is gone.

## `cartBlock › render › let openArmed`

While editing, the drawer opens only when the block was already selected
AT the press (selection happens on pointerdown, before click): the
two-step pattern from the text blocks. The first click selects the
block, the second opens the drawer. In the Clean view, where no press
selects a block, it opens at once, as on the published page.
