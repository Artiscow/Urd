# The code: guidance for coding agents

This file is part of the root [AGENTS.md](../AGENTS.md), whose rules hold here too. It holds the mistakes that come back in the code, each as the rule that avoids it. A path in code marks is from the repo root unless it is a file name, or a path in the engine or in `template/`.

## Keys, answers and undo

- **A late answer never wins**: the answer to a fetch, a file read or a module load is used only while it is the newest one asked for and what asked for it is still open. A button that sends is held until the answer comes.
- **A key does one thing**: Escape closes the topmost part alone, and a plain key pressed in a field, a dialog or a grip never acts on the canvas.
- **The focus always lands somewhere**: where a press removes or redraws the control that was pressed, the code says which control takes the focus.
- **Every control has a name of its own**: an icon-only button, and one whose words fold away, carries an `aria-label`, and rows of one list are named apart.
- **An undo step stands under its right name**: a new kind of change gets a key of its own, named in `stepKind` (`editor/src/lib/history-model.js`). Two changes join one step only where `joinsLast` says so, and a press that changes nothing writes no step.
- **A drag follows the pointer that began it**, and lets go of its listeners on `pointerup` and `pointercancel` alike.
- **Hover UI must be guarded against hybrid devices:** `pointerenter` also fires on a tap on a laptop with a touchscreen, so without an `event.pointerType === 'mouse'` guard a hover element opens and closes in the same tap. See the hover handling in `engine/nav.js`.

## Blocks, sections and drafts

- **A new field on a block or a section is added everywhere fields are read**: the copied style, the reset, the phone check and the undo step's name, and only on the blocks that hold it.
- **An id follows its copy**: where a duplicate, a paste or a template gives new ids, every field that names a block names the copy's.
- **Sections MUST have an `id`.** `handleAddSection` assigns one defensively if a preset forgets it.
- **Id generation:** `crypto.randomUUID` does not exist on insecure origins (e.g. the local test server opened from a phone with `--lan`, `http://192.168.1.10:8000`). Use `crypto.getRandomValues` (works everywhere). See `makeId` in `sections/presets.js`.
- **A `$state` proxy is never sent or cloned**: `postMessage` and `structuredClone` both throw on it. Use `$state.snapshot(...)`.
- **Auto-grow changes the display only, never the frame** (ADR-0024): a block whose content is taller than its frame grows its own box, and the push pass in render.js moves the blocks below; the measured height is never written into `frames.desktop.h` (the push pass would then not see the growth). Plugin copies may post `urd-grow` with ONLY the height, never the whole frame, otherwise a dragged block is teleported back.
- **The browser's storage can be full or blocked**: every write is guarded, the work goes on in memory, and the owner is told what was not kept.

## Drawing and measuring

- **Build components native/CSS-first (ADR-0011):** use browser primitives over custom JS - `<dialog>`/`showModal()` for modal and lightbox, `<details name>` for accordion, `animation-timeline: view()` for scroll-linked effects (parallax), the Popover API for menus where anchoring exists. Gate everything that is not baseline with `@supports` or a feature check; fallback = either a JS path or the element in its END STATE (never hidden). `IntersectionObserver`/`ResizeObserver` are still right for LOGIC (one-off reveal, resize), not for scroll animation - one-off entrance therefore stays on IntersectionObserver.
- **What the editor draws is checked as a visitor gets it**: a class or a wrapper that stands only in the editor, or only on the published page, changes the layout.
- **A length is measured where it is drawn**: against the panel or the frame that holds it, never the window, and in that surface's own pixels where it is zoomed.
- **A pinned block is measured at its slot**, never where it stands stuck.
- **A `display` beats `hidden`**: an element that sets its own `display` and is hidden by the attribute has a `[hidden]` rule too.
- **Contrast is measured on the ground the words stand on**, in every theme, light and dark. Words on the accent take the theme's «Text on accent», never white.
- **Engine components that re-render per draft message and set listeners on document must detach the previous set** (otherwise the listeners stack up for every editor change). The pattern: a module-level AbortController that is aborted at the top of the render function, and `{ signal }` on every addEventListener. See `renderNav` in `engine/nav.js`.

## Modules, plugins and functions

- **New engine modules stay outside the static import closure** (`tests/modulepreload.test.mjs`) unless every visitor needs them: a block or a background is one entry in `core-types.js` (ADR-0036), a feature the boot draws one entry in `features.js`, and other rarely used code is loaded dynamically by an absolute `/assets/urd/` path with `/* @vite-ignore */`. A module the editor bundles never imports `features.js`.
- **A change to `base.css` restamps every HTML shell, and the slug copies stay byte-identical to the root** (`tests/modulepreload.test.mjs`): the stamp is the file's `imageTools.contentHash`, written into the root, `admin/index.html` and every copy in the same commit, and anything that swaps the engine version writes the root and all copies together (ADR-0013).
- **Plugins import ONLY `/assets/urd/` paths** (i18n, hint, dropdown, links; `language-packs.js` beside them is the engine's own loader path, not a plugin API): the engine lives in a versioned, immutable-cached directory that is swapped at every release, so a hard-coded versioned path breaks at the next update. Shells and engine end up on the same module URL, so the i18n registries remain singletons (ADR-0013).
- **Local development must work** (`python3 dev-server.py` from the repo root, which starts `template/dev-server.py`, the server every site gets with the template; `python3 -m http.server` lets the browser keep old engine and plugin files until its cache is emptied): plugin developers work locally. Things that only work on the deployed site (functions) must degrade gracefully locally. The server answers this machine's names only and never a path segment that starts with a dot; `--lan` shares it on the network.
- **A call that changes something is sent as JSON** (`content-type: application/json`): `requirePublisher` and the checkout refuse anything else with 415, since a form cannot send JSON. A function's answer gets nosniff and a policy that runs nothing from `functions/api/_middleware.js`; a function that answers with HTML or needs another policy sets its own.
- **New error codes in functions get `api.<code>` keys in all five admin dictionaries**; `tests/i18n.test.mjs` holds nb, en-GB and tr. Functions never have locale infrastructure: the client translates with `taApiError`, falls back to the English `error` text, and never compares against literals.
- **New UI keys go into nb, en-GB and tr with the same {var}s** (`tests/i18n.test.mjs`); nn and se are filled in translation rounds. `ta()` is never called at module level, and seed text is translated once, on insertion. A translation needs no rebuild (ADR-0012).
- **What CodeQL flags**: (1) a URL is parsed and its host compared exactly, never searched for a substring; (2) a regex that validates a URL or data is anchored; (3) a tag or a comment taken out of a text is replaced by a space, or taken out again until none is left; (4) no two parts of a regex that repeat can take the same characters.

## Tests, and what a change leaves behind

- **A new test is seen to fail without the change it holds**: a test of what a function does calls the function, and a stand-in has the shape of the real answer.
- **A change takes its leftovers with it**: unused keys, exports and classes go in the same commit, and the old name is searched for in the code, the dictionaries, the guides and the documents.
- **A comment stands right above what it describes**: new code never goes between the two, and the comment is read again when its code changes.
