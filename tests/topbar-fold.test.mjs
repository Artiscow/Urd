/**
 * Guard that the top bar keeps one height at every window width: a `flex-wrap: wrap` in it makes two rows, which no unit test of logic shows.
 * Same genre as the canvas and modulepreload tests: read the source, recompute, require equality.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { COMPUTER_BAR } from '../editor/src/lib/layout.js';

/* The top bar's rules live in the admin's global stylesheet. */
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

test('.topbar is one row, the search at its centre, and its sides and gaps are those it is fitted by', () => {
  assert.match(ruleBody('.topbar'), /display:\s*grid;\s*grid-template-columns:\s*1fr auto 1fr;/);
  assert.match(ruleBody('.topbar.search-left'), /grid-template-columns:\s*auto auto;\s*justify-content:\s*space-between;/);
  for (const rule of ['.topbar', '.topbar-group']) assert.match(ruleBody(rule), new RegExp(`gap:\\s*${COMPUTER_BAR.gap}px;`), rule);
  assert.match(ruleBody('.topbar'), new RegExp(`padding:\\s*0 ${COMPUTER_BAR.sides / 2}px;`));
  const shell = (name) => readFileSync(new URL(`../editor/src/shell/${name}.svelte`, import.meta.url), 'utf-8');
  assert.match(shell('PageSwitcher'), new RegExp(`max-width: var\\(--bar-name, ${COMPUTER_BAR.name.most}px\\);`));
  assert.match(shell('SearchBar'), /width: var\(--bar-search, /);
  assert.match(shell('TopBar'), /<PageSwitcher cut=\{fit\?\.cut\} \/>/, 'a name the bar cuts is told to its menu');
  assert.match(shell('TopBar'), /onpointerleave=\{\(e\) => ed\.toolMenu !== 'viewSizes' && menuRest\('views', false, e\)\}/, 'the mouse leaving takes back a menu that is about to open, and leaves the sizes standing');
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

test('the bar is 48 px, its buttons 32 px tall, and the controls stand in the drawn order', () => {
  assert.match(NO_COMMENTS, /\.topbar \{[^}]*height: 48px;/);
  assert.match(NO_COMMENTS, /:root \{\s*--urd-control: 32px;/);
  const kit = (name) => readFileSync(new URL(`../editor/src/lib/kit/${name}.svelte`, import.meta.url), 'utf-8');
  assert.match(kit('Button'), /\.btn \{[^}]*min-height: var\(--urd-control\);/);
  assert.match(kit('IconButton'), /\.btn-icon \{[^}]*height: var\(--urd-control\);/);
  assert.match(kit('Tabs'), /\.tabs\.views \{[^}]*height: var\(--urd-control\);/);
  const topbar = readFileSync(new URL('../editor/src/shell/TopBar.svelte', import.meta.url), 'utf-8');
  const markup = topbar.slice(topbar.indexOf('<header'));
  const order = ['<PageSwitcher', '<Tabs views ', 'class="zoom-cap"', "!== 'left'}<SearchBar />", '<UndoButtons', "ta('ui.preview')", '<PersonMenu', '<Button kind="accent"'];
  const at = order.map((mark) => markup.indexOf(mark));
  assert.ok(markup.indexOf("{#if ed.searchPlace === 'left'}<SearchBar />{/if}") > markup.indexOf('<PageSwitcher'), 'on the left, after the page\'s name');
  assert.ok(at.every((i) => i >= 0), `every control stands: ${order.filter((_, i) => at[i] < 0)}`);
  assert.deepEqual([...at].sort((x, y) => x - y), at, 'in the drawn order');
  assert.match(topbar, /<Button data-opens-preview disabled=\{Boolean\(ed\.looking\)\} onclick=\{ed\.toggleChrome\}>\{ta\('ui\.preview'\)\}/, 'Preview, resting while a saved draft is looked at');
  assert.match(readFileSync(new URL('../editor/src/shell/PageSwitcher.svelte', import.meta.url), 'utf-8'), /<Button class="page-btn"/, 'the page\'s name');
  const undo = readFileSync(new URL('../editor/src/shell/UndoButtons.svelte', import.meta.url), 'utf-8');
  assert.equal((undo.match(/<IconButton (?:data-undo-part )?quiet small /g) ?? []).length, 3, 'undo, redo and their arrow, flat parts that light up by themselves');
  const parts = undo.match(/\.undo-parts \{[^}]*\}/)[0];
  assert.match(parts, /--urd-part: calc\(var\(--urd-control\) - 4px\);/, 'each part inside the button, whatever the density');
  assert.match(parts, /height: var\(--urd-control\);[^}]*background: var\(--urd-color-raised\);/, 'in one raised button as high as «Preview»');
});

test('in the latest changes only the rows scroll, a long name wraps, and the one the site stands on is clear of the fade', () => {
  const src = (name) => readFileSync(new URL(`../editor/src/${name}.svelte`, import.meta.url), 'utf-8');
  const list = src('shell/StepsList');
  assert.match(list, /<div class="steps-rows"><ScrollArea bind:el=\{list\}>[\s\S]*<\/ScrollArea><\/div>[\s\S]*<MenuDivider \/>\s*<div class="steps-foot"[^>]*>/, 'the buttons stand outside what scrolls');
  assert.match(list, /\.steps-rows \{[^}]*flex: 0 1 auto;[^}]*min-height: 4rem;[^}]*max-height: min\(24rem, /);
  assert.match(list, /\.step-words \{[^}]*white-space: normal;/, 'the top bar holds its own words on one line');
  const fade = src('lib/kit/ScrollArea').match(/--urd-fade: (\d+px)/)[1];
  assert.match(list, new RegExp(`\\.steps-list > :global\\(\\*\\) \\{\\s*scroll-margin-block-end: ${fade};`), 'as far up as the fade is high');
  assert.match(list, /ta\(ed\.dirty \? 'history\.noneKept' : 'history\.none'\)/, 'drafts without a step kept are not «No changes yet»');
  assert.match(list, /\{#if changes\.length\}<SwitchRow label=\{ta\('history\.thisPage'\)\} [^\n]*\{\/if\}\s*\{#if rows\.length\}\s*<div class="steps-rows">/, '«This page only» stands still over the rows, and only where there are changes');
  assert.match(list, /class="steps-hidden"[^>]* aria-current=\{row\.now \? 'step' : undefined\} \{\.\.\.walked\(row\)\}/, 'the row of hidden changes the site stands on says so, and takes the focus as the others do');
  assert.match(readFileSync(new URL('../editor/src/state/shell.svelte.js', import.meta.url), 'utf-8'), /keepChoice\(PAGE_CHANGES_KEY, on \? 'on' : 'off', 'off'\);/, 'kept as it was left');
  assert.match(src('shell/MoreRows'), /:has\(> \.sheet-steps\)\) \{\s*display: flex;\s*flex-direction: column;/, 'in the sheet and the pop-up too');
  assert.match(src('lib/kit/MenuDivider'), /\.menu-divider \{\s*flex: none;/, 'the line keeps its height where the rows give way');
});

test('the Publish count is centred on its digits, and the Publish menu ends inside the window with what waits scrolling in a box of its own', () => {
  const button = readFileSync(new URL('../editor/src/lib/kit/Button.svelte', import.meta.url), 'utf-8');
  const count = button.match(/\.count \{([^}]*)\}/)[1];
  assert.match(count, /display: inline-grid;\s*place-items: center;[^}]*min-width: 20px;\s*height: 20px;/, 'a circle of one fixed height, whatever the font');
  assert.match(button, /\.count > span \{\s*text-box: trim-both cap alphabetic;\s*\}/, 'the number centred on its digits');
  assert.match(button, /<span class="count" aria-hidden="true"><span>\{count\}<\/span><\/span>/);
  assert.match(readFileSync(new URL('../editor/src/shell/TopBar.svelte', import.meta.url), 'utf-8'), /<Button kind="accent" data-opens-publish count=\{ed\.publishGoing\.size\}/, 'the count of what goes: the parts ticked, with the parts they cannot go without');
  assert.doesNotMatch(count, /tabular-nums/, 'a 1 stands in the middle as a 6 does');
  assert.match(NO_COMMENTS, /\.tool-pop\.publish-pop \{[^}]*max-height: min\(40rem, calc\(calc\(100vh \/ var\(--urd-zoom-here\)\) - 5rem\)\);/);
  assert.match(NO_COMMENTS, /\.publish-pop > \.publish-rows \{\s*flex: 1 1 auto;\s*min-height: 4rem;\s*overflow-y: auto;/);
  assert.match(readFileSync(new URL('../editor/src/shell/PublishMenu.svelte', import.meta.url), 'utf-8'), /<div class="publish-rows"><UnpublishedRows /);
});
