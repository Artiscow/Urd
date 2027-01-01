/**
 * The shell on a tablet (ADR-0041): App.svelte drawn in node in a tablet's window, its rail, its bar with its pop-ups, its panel and its settings sheet,
 * and what the canvas shows and is told. No DOM: the effects do not run.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import './_svelte-loader.mjs';
import { ENGINE_DIR } from './_engine.mjs';

const store = new Map([['urd-collections-layout', 'table'], ['urd-page-settings', 'table'], ['urd-csv-preview', 'table'], ['urd-panel-open', 'theme']]);
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
globalThis.window = globalThis;
globalThis.innerWidth = 820;
globalThis.innerHeight = 1180;
/** The main pointer, which the layout reads with the window. */
const coarse = { matches: false, addEventListener() {}, removeEventListener() {} };
globalThis.matchMedia = (query) => (query === '(pointer: coarse)' ? coarse : { matches: false, addEventListener() {}, removeEventListener() {} });
globalThis.location ??= { search: '', origin: 'http://localhost', href: 'http://localhost/admin/' };
globalThis.navigator ??= { language: 'nb' };
const page = { clientWidth: 820, clientHeight: 1180, dataset: {}, style: { setProperty() {}, getPropertyValue: () => '' }, classList: { add() {}, remove() {}, toggle() {} } };
globalThis.document = { documentElement: page, activeElement: null, addEventListener() {}, removeEventListener() {}, querySelector: () => null, querySelectorAll: () => [] };

const { render } = await import('svelte/server');
const { default: App } = await import('../editor/src/App.svelte');
const { siteState } = await import('../editor/src/state/site.svelte.js');
const { shellState } = await import('../editor/src/state/shell.svelte.js');
const { searchState } = await import('../editor/src/state/search.svelte.js');
const { layoutState } = await import('../editor/src/state/layout.svelte.js');
const { touchState } = await import('../editor/src/state/touch.svelte.js');
const { previewState } = await import('../editor/src/state/preview.svelte.js');
const { selectionSettings } = await import('../editor/src/state/selection-settings.svelte.js');
const { liftSiteFile } = await import('$engine/migrate.js');

const site = liftSiteFile(JSON.parse(readFileSync(new URL('../template/content/site.json', import.meta.url), 'utf8')));
siteState.site = site;
siteState.siteDraft = structuredClone(site);
shellState.auth = { loggedIn: true, login: 'kari', allowed: true };

/** The admin drawn in a window of this size with the finger or the mouse as its main pointer, nothing open. */
function inWindow(width, height, { finger = true } = {}) {
  coarse.matches = finger;
  Object.assign(page, { clientWidth: width, clientHeight: height });
  layoutState.windowChanged();
  previewState.frameH = height - 56;
  touchState.closeSheet();
  searchState.searchOpen = false;
  shellState.showView('desktop');
}
const body = () => render(App).body;
/** What stands between two marks in the markup. */
const between = (html, from, to) => html.slice(html.indexOf(from), html.indexOf(to, html.indexOf(from)));
const bar = (html) => between(html, '<header class="tablet-bar', '<div class="workspace"');
const rail = (html) => between(html, '<nav class="rail', '</nav>');
const sheet = (html) => between(html, '<aside class="sheet', '</aside>');
const pop = (html) => between(html, '<div class="pop-in"', '<div class="workspace"');
const inOrder = (html, words) => {
  const at = words.map((word) => html.indexOf(word));
  assert.deepEqual(words.filter((_, i) => at[i] < 0), [], 'each stands');
  assert.deepEqual(at.toSorted((a, b) => a - b), at, 'in this order');
};
const css = readFileSync(new URL('../editor/src/app.css', import.meta.url), 'utf8');

test('the tablet layout keeps the rail, with «Store» last and no «Help», over it the bar with one button for the views, and nothing open', () => {
  inWindow(820, 1180);
  const html = body();
  assert.doesNotMatch(html, /class="topbar|class="phone-bar|class="tab-bar|<aside|class="[^"]*\bpop-in/);
  inOrder(rail(html), ['shell.pages', 'shell.add', 'shell.design', 'shell.content', 'shell.site', 'shell.shop', 'settings.railWord']);
  assert.doesNotMatch(rail(html), /shell\.help/, 'it is in «More»');
  assert.match(rail(html), /\bcoming\b[^"]*\bstacked\b[^]*?v1\.1/, 'an outline that is no button');
  inOrder(bar(html), ['phone-page', 'data-opens-sheet="search"', 'more.showAs: lbl.device.desktop', 'aria-label="tip.undoNone"', 'aria-label="tip.redoNone"', 'data-opens-sheet="more"', 'data-opens-sheet="publish"']);
  assert.equal([...bar(html).matchAll(/<button/g)].length, 7);
});

test('the rail\'s rows are 58 px high, and 48 px in a window lower than 528 px', () => {
  inWindow(951, 585);
  assert.match(body(), /<nav class="rail(?![^"]*\blow\b)/);
  inWindow(960, 500);
  assert.match(body(), /<nav class="rail[^"]*\blow\b/);
  assert.match(css, /\.tablet-layout \.rail :is\(\.rail-dest, \.coming\) \{[^}]*min-height: 58px;/);
  assert.match(css, /\.tablet-layout \.rail\.low \.rail-dest \{\s*min-height: 48px;/);
});

test('targets stand at touch sizes with a mouse too', () => {
  inWindow(820, 1180, { finger: false });
  assert.deepEqual([layoutState.layout, layoutState.touchLayout], ['tablet', true]);
  inWindow(1280, 800, { finger: false });
  assert.deepEqual([layoutState.layout, layoutState.touchLayout], ['computer', false]);
});

test('one panel at a time lies over the page beside the rail, closed by «Close» in words, and its destination is marked', () => {
  inWindow(820, 1180);
  shellState.openDestination('content');
  let html = body();
  assert.match(html, /<aside class="sheet from-left[^"]*\bover\b/);
  assert.match(sheet(html), /<h2[^>]*>(?:<!---->)*shell\.content</);
  assert.match(sheet(html), /<button[^>]*class="[^"]*\bbtn (?:(?!<\/button>)[^])*?ui\.close\s*(?:<!--[^>]*-->)*<\/span>/);
  assert.doesNotMatch(sheet(html), /sheet-tip|ui\.fold/);
  assert.match(rail(html), /class="rail-dest active"[^>]*data-opens-sheet="content"/);
  shellState.openDestination('site');
  html = body();
  assert.equal([...html.matchAll(/<aside/g)].length, 1);
  assert.equal(touchState.sheetOf, 'site');
});

test('«More» is a pop-up under the bar, without a row for the layout or the views, and «Zoom» opens inside it with the way back', () => {
  inWindow(820, 1180);
  touchState.toggleView('more');
  let html = body();
  assert.doesNotMatch(html, /<aside/);
  inOrder(pop(html), ['kari', 'ui.preview', 'panel.drafts', 'shell.steps', 'lbl.group.zoom', 'shell.help', 'ui.signOut']);
  assert.doesNotMatch(pop(html), /more\.showAs|shell\.shop|settings\.title|<h2/);
  touchState.openInside('zoom');
  html = body();
  assert.match(pop(html), /column-back[^>]*>[^]*?shell\.more[^]*?<h2[^>]*>(?:<!---->)*lbl\.group\.zoom</);
  inOrder(pop(html), ['lbl.zoom.fit', '75%', '50%', 'lbl.view.grid', 'lbl.view.guides']);
  assert.deepEqual([touchState.popOf, touchState.popView, touchState.openedFrom], ['more', 'zoom', 'more'], 'still the pop-up of «More»');
  touchState.stepOut();
  assert.equal(touchState.popView, 'more');
  touchState.openInside('person');
  inOrder(pop(body()), ['person.withGitHub', 'person.profile', 'person.whoPublishes']);
  touchState.closeView();
  assert.equal(touchState.popOf, null);
});

test('a pop-up opens beside a panel and leaves it open, and only one is open at a time', () => {
  inWindow(820, 1180);
  shellState.openDestination('pages');
  touchState.popToggled('publish', true);
  assert.deepEqual([touchState.popOf, touchState.sheetOf], ['publish', 'pages']);
  assert.match(pop(body()), /publish\.now/);
  touchState.popToggled('more', true);
  touchState.popToggled('publish', false);
  assert.equal(touchState.popOf, 'more', 'the one that closed last was no longer the one that stands');
  touchState.closeView();
  assert.equal(touchState.sheetOf, 'pages');
});

test('the search is a pop-up that opens with the caret in its field, «Close» beside it', () => {
  inWindow(820, 1180);
  searchState.searchOpen = true;
  const html = body();
  assert.match(html, /<div class="pop[^"]*\bbar\b[^>]*aria-label="search\.field"/);
  assert.match(between(html, 'aria-label="search.field"', 'search.group'), /<input[^>]*autofocus/);
  assert.match(html, /class="kit search-list[^"]*\bwithin\b[^]*?ui\.close[^]*?role="listbox"/);
  assert.doesNotMatch(html, /from-top/);
  searchState.searchOpen = false;
});

test('the views\' menu: Desktop, Phone and Both, the last out of use under 1024 px, then «Phone sizes» inside the same pop-up', () => {
  inWindow(820, 1180);
  touchState.toggleView('views');
  let rows = pop(body());
  inOrder(rows, ['lbl.device.desktop', 'lbl.device.mobile', 'lbl.view.both', 'lbl.phoneSizes']);
  const row = (word) => rows.slice(rows.lastIndexOf('<button', rows.indexOf(word)), rows.indexOf(word));
  assert.match(row('lbl.view.both'), /\bdisabled\b/);
  assert.match(row('lbl.device.desktop'), /aria-current="true"/);
  inWindow(1376, 960);
  touchState.toggleView('views');
  rows = pop(body());
  assert.doesNotMatch(row('lbl.view.both'), /\bdisabled\b/);
  touchState.openInside('sizes');
  rows = pop(body());
  assert.match(rows, /column-back[^>]*>[^]*?more\.showAs[^]*?<h2[^>]*>(?:<!---->)*lbl\.phoneSizes</);
  assert.match(rows, /393 × 852[^]*19[.,]5:9/, 'a size with its ratio');
  assert.equal(touchState.popOf, 'views');
});

test('the count of what needs a look on the phone stands on the views\' button, in its name, and on «Phone» in its menu', () => {
  inWindow(820, 1180);
  shellState.attentionCount = 2;
  touchState.toggleView('views');
  const html = body();
  assert.match(html, /aria-label="more\.showAs: lbl\.device\.desktop, ui\.attentionMany"[^>]*>[^]*?seg-count[^>]*><span>2</);
  assert.match(pop(html), /lbl\.device\.mobile[^]*?seg-count[^>]*><span>2</);
  shellState.attentionCount = 0;
  assert.doesNotMatch(bar(body()), /seg-count|attention/);
});

test('Desktop is the site at the window\'s width, and Both the phone form beside it from 1024 px', () => {
  inWindow(1376, 960);
  assert.deepEqual([shellState.viewShown, previewState.device.width], ['desktop', 1376]);
  shellState.showView('both');
  assert.deepEqual([shellState.viewShown, shellState.livePhoneBeside, previewState.device.width], ['both', true, 1376]);
  coarse.matches = true;
  Object.assign(page, { clientWidth: 960, clientHeight: 1376 });
  layoutState.windowChanged();
  assert.deepEqual([shellState.viewShown, shellState.livePhoneBeside, previewState.device.width], ['desktop', false, 960], 'turned upright it keeps the choice for later');
  shellState.showView('mobile');
  assert.deepEqual([shellState.viewShown, previewState.phoneInView], ['mobile', true]);
  inWindow(640, 900);
  assert.equal(previewState.phoneInView, false, 'a narrow window\'s Desktop is no phone view');
});

test('the settings of the selection open in a sheet over the page\'s lower half beside the rail, which the canvas is told of', () => {
  inWindow(960, 970, { finger: false });
  assert.deepEqual(touchState.canvasLayout, { touch: true, phone: false, covered: 0, settings: false });
  shellState.openDestination('content');
  assert.equal(touchState.canvasLayout.covered, 0, 'a panel at the side covers none of its foot');
  touchState.pageTapped({ blockId: 'b1' });
  assert.deepEqual([selectionSettings.settingsPlace, selectionSettings.settingsStanding], ['sheet', true]);
  const html = body();
  assert.match(html, /<aside class="sheet from-bottom/);
  assert.match(sheet(html), /sheet-tip/);
  assert.doesNotMatch(sheet(html), /ui\.close/);
  assert.equal(touchState.sheetBox.height, 503);
  assert.ok(touchState.canvasLayout.settings && touchState.canvasLayout.covered > 400);
  assert.deepEqual([shellState.collectionsForm, shellState.pageSettingsForm, shellState.csvPreviewForm], ['drill', 'step', 'panel']);
  assert.match(css, /\.tablet-layout \.workspace > \.sheet:is\(\.from-left, \.from-bottom\) \{\s*left: 80px;/, 'beside the rail');
});

test('the status line stands on the settings\' sheet, and is covered only by one pulled up', () => {
  inWindow(960, 970);
  assert.deepEqual([touchState.statusOver, touchState.statusCovered], [0, false]);
  touchState.pageTapped({ blockId: 'b1' });
  assert.deepEqual([touchState.statusOver, touchState.statusCovered], [503, false]);
  touchState.endPull(-200);
  assert.deepEqual([touchState.sheetTall, touchState.statusOver, touchState.statusCovered], [true, 0, true]);
  touchState.closeSheet();
  shellState.openDestination('pages');
  assert.equal(touchState.statusCovered, false, 'it stands beside a panel');
});

test('the blocks in their order start folded beside the phone in a window under 800 px, and the fold chosen in a wider one is kept', () => {
  inWindow(820, 1180);
  const chosen = shellState.phoneDockOpen;
  shellState.setPhoneDockOpen(true);
  assert.equal(shellState.phoneDockOpen, true);
  inWindow(700, 1000);
  assert.equal(shellState.phoneDockOpen, false);
  shellState.setPhoneDockOpen(true);
  assert.equal(shellState.phoneDockOpen, true, 'opened here');
  shellState.setPhoneDockOpen(false);
  assert.equal(store.get('urd-phone-dock') ?? 'open', 'open', 'and not kept');
  inWindow(820, 1180);
  shellState.setPhoneDockOpen(chosen);
});

test('Escape on the canvas closes the settings, from a selected block and with none', () => {
  const edit = readFileSync(new URL('preview-edit.js', ENGINE_DIR), 'utf8');
  const leave = edit.slice(edit.indexOf('function leaveSheet('), edit.indexOf('\n}\n', edit.indexOf('function leaveSheet(')));
  assert.match(leave, /touchLayout\(\)/);
  assert.match(leave, /type: 'urd-page-tap', blockId: null/);
  assert.equal([...edit.matchAll(/(?<!function )leaveSheet\(/g)].length, 2);
});

test('every tool on a block\'s bar takes a finger\'s size on the canvas, whatever look the bar is given', () => {
  const canvas = readFileSync(new URL('preview.css', ENGINE_DIR), 'utf8');
  const touch = canvas.search(/\.urd-preview \.urd-edit-toolbar\.urd-bar-size-touch button \{\s*min-width: 44px;\s*height: 44px;/);
  const looks = [...canvas.matchAll(/\.urd-preview \.urd-edit-toolbar(?!\.urd-bar-size-touch)[^{},]* button(?:, [^{}]*)? \{[^}]*\bheight:/g)];
  assert.ok(touch > 0 && looks.length > 0);
  assert.deepEqual(looks.filter((rule) => rule.index > touch).map(([rule]) => rule), [], 'a look of the same weight stands before it');
});
