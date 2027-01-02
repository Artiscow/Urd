# endpoint.js

The full text of the longer comments in the engine's `endpoint.js`, in the file's order, under the name each one explains: a declaration by its name, a comment inside a function by the names around it and the code it stands before. The code keeps a short version of each in its place.

## The module

The form block, the checkout and the footer's newsletter send what a visitor
wrote to an address the owner has pasted in. The request is made here, so the
three send alike. The address's host needs connect-src in \_headers
(ADR-0006).

## `PLAIN_TEXT_HOSTS`

Before a browser sends JSON to another site it asks that site for leave, with
an OPTIONS request. A Google Apps Script answers GET and POST alone, so the
JSON is never sent. Text marked `text/plain` is sent without asking, and the
script reads the same JSON from it with `JSON.parse(e.postData.contents)`. Its
answer comes from `script.googleusercontent.com`, which therefore needs
connect-src too: without it the script gets what was sent, and the visitor is
told that the sending failed. The host is compared whole, so every other address gets
`application/json`.
