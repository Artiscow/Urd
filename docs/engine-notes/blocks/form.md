# blocks/form.js

The full text of the longer comments in the engine's `blocks/form.js`, in the file's order, under the name each one explains: a declaration by its name, a comment inside a function by the names around it and the code it stands before. The code keeps a short version of each in its place.

## The module

Core block: form. A contact form following the ApeironLF model: by
default it sends through the visitor's email client (mailto, zero setup),
or to an optional endpoint (the owner's Apps Script or Pages Function)
via fetch. A honeypot field guards against bots. The settings (send mode,
recipient, fields, texts) are edited in the Properties panel, and the
fields' names and the button's words on the page too; the help
chip (ADR-0008) explains the conventions.

Visitor input is NEVER set as HTML (only .value/textContent). Endpoint mode
requires the owner to open connect-src for the endpoint in \_headers; the
tooltip in Properties says so.

## `fieldControl › if (field.type === 'select'`

A visitor-facing dropdown is a NATIVE select, which takes the site's light
or dark look from the page's root (ADR-0009 decision 5; its ban covers
editing UI only); an empty placeholder option is what makes the required
check possible.

## `fieldName`

The field's name stands in a box of its own beside the star of a required field, so the editor can open the name for writing without the star in it. A visitor's page has the same box, which carries no class and no look.

## `renderForm › const by`

A form with neither a recipient nor an endpoint looks finished on the page, so the editor's canvas says under the button that visitors cannot send it, before anyone presses. A visitor who presses it on the published page is told that nothing was sent (`form.noRecipient`). An endpoint form whose address is empty is sent by email where a recipient still stands from the other mode, so a message is never lost; the preview names that address, since the settings show the endpoint's field alone.

## `renderForm › addEventListener('submit') › const done`

Endpoint mode shows the owner's receipt text, or that the message was sent; mailto mode always says that the visitor sends the opened draft, since nothing has been sent yet.
