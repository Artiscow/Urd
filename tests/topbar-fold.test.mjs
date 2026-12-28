/**
 * Guard that the topbar folds instead of wrapping.
 *
 * The bar must keep ONE height at every window width: whatever does not fit
 * is folded away in fixed steps. Three things can break this silently, and
 * none of them shows up in a unit test of logic:
 *
 * 1. `flex-wrap: wrap` sneaks back into the topbar, and it becomes two rows
 *    again.
 * 2. The steps are set by the shell (FOLD_MQ) in the chrome's own pixels and
 *    read by the CSS ladder as data-fold keys, so a part of the bar and the
 *    rules around it fold together at any «Text size».
 * 3. The short forms (the save state's short words) are hidden by default
 *    and enabled in a fold step with a stronger
 *    specificity. Source order then decides: if the default rule comes after
 *    the query, it wins, and the short form stays invisible at exactly the
 *    widths it exists for.
 *
 * Same genre as the canvas and modulepreload tests: read the source,
 * recompute, require equality.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

/* The top bar's rules live in the admin's global stylesheet, and the thresholds that swap a cluster for a menu in the shell's state module (0.7.26.5). */
const SRC = readFileSync(new URL('../editor/src/state/shell.svelte.js', import.meta.url), 'utf-8');
const CSS = readFileSync(new URL('../editor/src/app.css', import.meta.url), 'utf-8');
const NO_COMMENTS = CSS.replace(/\/\*[\s\S]*?\*\//g, '');

/** The declarations in the rule for one selector, comments stripped.
 *  All regex metacharacters are escaped, not just dots (CodeQL
 *  js/incomplete-sanitization). */
function ruleBody(selector) {
  const esc = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = NO_COMMENTS.match(new RegExp(`(^|\\})\\s*${esc}\\s*\\{([^}]*)\\}`, 'm'));
  return match ? match[2] : null;
}

test('.topbar is one row of three columns, the search at its centre, and the groups beside it as they need', () => {
  assert.match(ruleBody('.topbar'), /display:\s*grid;\s*grid-template-columns:\s*1fr minmax\(160px, 340px\) 1fr;/, 'the search 340 px where the bar has room, down to 160 px');
  assert.match(ruleBody('.topbar.search-left'), /grid-template-columns:\s*auto 1fr auto;/);
});

for (const selector of ['.topbar-group']) {
  test(`${selector} never wraps to multiple rows`, () => {
    const body = ruleBody(selector);
    assert.ok(body, `rule ${selector} is missing`);
    assert.match(body, /flex-wrap:\s*nowrap/, `${selector} must state nowrap explicitly`);
    assert.ok(
      !/flex-wrap:\s*wrap/.test(body),
      `${selector} sets flex-wrap: wrap, and the topbar becomes two rows again`,
    );
  });
}

/* The fold steps are delimited by their own heading, so an unrelated media
   query elsewhere in the file does not count as a step. */
const FOLD = CSS.slice(CSS.indexOf('---- The fold steps'));

/** The fold keys the ladder in app.css and the save state turn on: `.editor[data-fold~="<key>"]`. */
const cssKeys = () => new Set([...(FOLD + readFileSync(new URL('../editor/src/shell/SaveState.svelte', import.meta.url), 'utf-8')).matchAll(/\.editor\[data-fold~="(\w+)"\]/g)].map((m) => m[1]));

/** The thresholds in FOLD_MQ, that is the steps that swap a cluster for a menu. */
function jsSteps() {
  const block = SRC.match(/const FOLD_MQ = \{([^}]*)\}/);
  assert.ok(block, 'could not find FOLD_MQ in shell.svelte.js');
  return Object.fromEntries(
    [...block[1].matchAll(/(\w+):\s*(\d+)/g)].map((m) => [m[1], Number(m[2])]),
  );
}

test('the bar folds in steps, the save state\'s short words first while the search stands in the middle', () => {
  assert.deepEqual(jsSteps(), { save: 1399 }, 'the save state reads «Saved» on a window narrower than 1400 px');
  const save = readFileSync(new URL('../editor/src/shell/SaveState.svelte', import.meta.url), 'utf-8');
  const css = save.match(/<style>([\s\S]*?)<\/style>/)[1];
  const hidden = css.search(/\.save-short \{\s*display: none;/);
  const shown = css.search(/:global\(\.editor\[data-fold~="save"\] \.topbar:not\(\.search-left\)\) \.save-short \{\s*display: inline;/);
  assert.ok(hidden >= 0 && shown > hidden, 'the short words are hidden by default and shown in the step, after the default');
  assert.match(css, /:global\(\.editor\[data-fold~="save"\] \.topbar:not\(\.search-left\)\) \.save-long \{\s*display: none;/, 'while the search stands in the middle');
});

test('the ladder is set by the shell, never by the window\'s own width, so «Text size» folds it sooner', () => {
  assert.doesNotMatch(FOLD.slice(0, FOLD.indexOf('.toolmenu {')), /@media/, 'no step asks the window');
  for (const key of cssKeys()) assert.ok(key in jsSteps(), `the ladder names a fold «${key}» the shell does not set`);
  assert.match(SRC, /const room = window\.innerWidth \/ zoom;/, 'the room is the chrome\'s own');
  assert.match(SRC, /folded\[key\] = room <= px;/, 'each step folds at its own width');
  assert.match(readFileSync(new URL('../editor/src/App.svelte', import.meta.url), 'utf-8'), /data-fold=\{Object\.keys\(ed\.folded\)\.filter\(\(key\) => ed\.folded\[key\]\)\.join\(' '\)\}/);
});

test('the bar is 48 px, its buttons 32 px tall, and the controls stand in the drawn order', () => {
  assert.match(NO_COMMENTS, /\.topbar \{[^}]*height: 48px;/);
  assert.match(NO_COMMENTS, /:root \{\s*--urd-control: 32px;/);
  const kit = (name) => readFileSync(new URL(`../editor/src/lib/kit/${name}.svelte`, import.meta.url), 'utf-8');
  assert.match(kit('Button'), /\.btn \{[^}]*min-height: var\(--urd-control\);/);
  assert.match(kit('IconButton'), /\.btn-icon \{[^}]*height: var\(--urd-control\);/);
  assert.match(kit('Tabs'), /\.tabs\.views \{[^}]*height: var\(--urd-control\);/);
  const topbar = readFileSync(new URL('../editor/src/shell/TopBar.svelte', import.meta.url), 'utf-8');
  const markup = topbar.slice(topbar.indexOf('<header'));
  const order = ['<PageSwitcher', '<Tabs views ', 'class="zoom-cap"', '{:else}<SearchBar />', '<UndoButtons', '<SaveState', "ta('ui.preview')", '<PersonMenu', '<Button kind="accent"'];
  const at = order.map((mark) => markup.indexOf(mark));
  assert.ok(markup.indexOf("{#if ed.searchPlace === 'left'}<SearchBar />{/if}") > markup.indexOf('<PageSwitcher'), 'on the left, after the page\'s name');
  assert.ok(at.every((i) => i >= 0), `every control stands: ${order.filter((_, i) => at[i] < 0)}`);
  assert.deepEqual([...at].sort((x, y) => x - y), at, 'in the drawn order');
  assert.match(topbar, /<Button data-opens-preview disabled=\{Boolean\(ed\.looking\)\} onclick=\{ed\.toggleChrome\}>\{ta\('ui\.preview'\)\}/, 'Preview, resting while a saved draft is looked at');
  assert.match(readFileSync(new URL('../editor/src/shell/PageSwitcher.svelte', import.meta.url), 'utf-8'), /<Button class="page-btn"/, 'the page\'s name');
  const undo = readFileSync(new URL('../editor/src/shell/UndoButtons.svelte', import.meta.url), 'utf-8');
  assert.equal((undo.match(/<IconButton quiet /g) ?? []).length, 3, 'undo, redo and their steps, flat');
  assert.doesNotMatch(undo.match(/\.undo-group \{[^}]*\}/)[0], /border:/, 'without a frame');
});

test('the Publish count is centred on its digits, and the Publish menu ends inside the window with what waits scrolling in a box of its own', () => {
  const button = readFileSync(new URL('../editor/src/lib/kit/Button.svelte', import.meta.url), 'utf-8');
  const count = button.match(/\.count \{([^}]*)\}/)[1];
  assert.match(count, /display: inline-grid;\s*place-items: center;[^}]*min-width: 20px;\s*height: 20px;/, 'a circle of one fixed height, whatever the font');
  assert.match(button, /\.count > span \{\s*text-box: trim-both cap alphabetic;\s*\}/, 'the number centred on its digits');
  assert.match(button, /<span class="count" aria-hidden="true"><span>\{count\}<\/span><\/span>/);
  assert.match(readFileSync(new URL('../editor/src/shell/TopBar.svelte', import.meta.url), 'utf-8'), /<Button kind="accent" count=\{ed\.publishGoing\.size\}/, 'the count of what goes: the parts ticked, with the parts they cannot go without');
  assert.doesNotMatch(count, /tabular-nums/, 'a 1 stands in the middle as a 6 does');
  assert.match(NO_COMMENTS, /\.tool-pop\.publish-pop \{[^}]*max-height: min\(40rem, calc\(calc\(100vh \/ var\(--urd-zoom-here\)\) - 5rem\)\);/);
  assert.match(NO_COMMENTS, /\.publish-pop > \.publish-rows \{\s*flex: 1 1 auto;\s*min-height: 4rem;\s*overflow-y: auto;/);
  assert.match(readFileSync(new URL('../editor/src/shell/PublishMenu.svelte', import.meta.url), 'utf-8'), /<div class="publish-rows"><UnpublishedRows /);
});
