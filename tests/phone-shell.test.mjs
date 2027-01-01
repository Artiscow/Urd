/**
 * The shell on a phone (ADR-0041): App.svelte drawn in node in a small window, its bars, its sheet and what «More» opens,
 * and the canvas's part of the layout (phone-layout.js). No DOM: the effects do not run.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import './_svelte-loader.mjs';
import { ENGINE_DIR, engineImport } from './_engine.mjs';

const store = new Map([['urd-collections-layout', 'table'], ['urd-page-settings', 'table'], ['urd-csv-preview', 'table'], ['urd-panel-open', 'theme']]);
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
globalThis.window = globalThis;
globalThis.innerWidth = 390;
globalThis.innerHeight = 844;
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
globalThis.location ??= { search: '', origin: 'http://localhost', href: 'http://localhost/admin/' };
globalThis.navigator ??= { language: 'nb' };
const page = { clientWidth: 390, clientHeight: 844, dataset: {}, style: { setProperty() {}, getPropertyValue: () => '' }, classList: { add() {}, remove() {}, toggle() {} } };
globalThis.document = { documentElement: page, activeElement: null, addEventListener() {}, removeEventListener() {}, querySelector: () => null, querySelectorAll: () => [] };

const { render } = await import('svelte/server');
const { default: App } = await import('../editor/src/App.svelte');
const { siteState } = await import('../editor/src/state/site.svelte.js');
const { pageState } = await import('../editor/src/state/page.svelte.js');
const { shellState } = await import('../editor/src/state/shell.svelte.js');
const { searchState } = await import('../editor/src/state/search.svelte.js');
const { layoutState } = await import('../editor/src/state/layout.svelte.js');
const { touchState } = await import('../editor/src/state/touch.svelte.js');
const { previewState } = await import('../editor/src/state/preview.svelte.js');
const { menuDocked } = await import('../editor/src/menu/state.svelte.js');
const { liftSiteFile } = await import('$engine/migrate.js');

const site = liftSiteFile(JSON.parse(readFileSync(new URL('../template/content/site.json', import.meta.url), 'utf8')));
siteState.site = site;
siteState.siteDraft = structuredClone(site);
shellState.auth = { loggedIn: true, login: 'kari', allowed: true };

/** The admin drawn in a window of this size, nothing open. */
function inWindow(width, height) {
  Object.assign(page, { clientWidth: width, clientHeight: height });
  layoutState.windowChanged();
  previewState.frameH = height - 120;
  touchState.closeSheet();
  searchState.searchOpen = false;
}
const body = () => render(App).body;
/** What stands between two marks in the markup. */
const between = (html, from, to) => html.slice(html.indexOf(from), html.indexOf(to, html.indexOf(from)));
const topBar = (html) => between(html, '<header class="phone-bar', '</header>');
const tabBar = (html) => between(html, '<nav class="tab-bar', '</nav>');
const sheet = (html) => between(html, '<aside class="sheet', '</aside>');
const order = (html, words) => words.map((word) => html.indexOf(word));
const inOrder = (html, words) => {
  const at = order(html, words);
  assert.deepEqual(words.filter((_, i) => at[i] < 0), [], 'each stands');
  assert.deepEqual(at.toSorted((a, b) => a - b), at, 'in this order');
};

test('the phone layout has a top bar of five things, six destinations along the bottom, and neither the rail nor a panel', () => {
  inWindow(390, 844);
  const html = body();
  assert.doesNotMatch(html, /class="topbar|class="rail"|<aside/);
  const top = topBar(html);
  assert.equal([...top.matchAll(/<button/g)].length, 5);
  inOrder(top, ['phone-page', 'aria-label="search.field"', 'aria-label="tip.undoNone"', 'aria-label="tip.redoNone"', 'phone-publish']);
  const tabs = tabBar(html);
  assert.equal([...tabs.matchAll(/class="tab-dest/g)].length, 6);
  inOrder(tabs, ['shell.pages', 'shell.add', 'shell.design', 'shell.content', 'shell.site', 'shell.more']);
  assert.doesNotMatch(tabs, /aria-expanded="true"/);
});

test('a destination opens as a sheet over the page, marked in the tab bar, and a second press on it closes it', () => {
  inWindow(390, 844);
  touchState.toggleDestination('content');
  let html = body();
  assert.match(html, /<aside class="sheet from-bottom/);
  assert.match(sheet(html), /class="kit sheet-tip[^"]*" aria-label="sheet\.tip"/, 'held by its tip');
  assert.match(sheet(html), /<h2[^>]*>(?:<!---->)*shell\.content</);
  assert.doesNotMatch(sheet(html), /aria-label="ui\.close"|column-fold/, 'no cross, no «Fold»');
  assert.match(tabBar(html), /class="tab-dest[^"]*\bactive\b[^"]*" aria-expanded="true" data-opens-sheet="content"/);
  touchState.toggleDestination('site');
  assert.equal(touchState.sheetOf, 'site', 'another takes its place');
  touchState.toggleDestination('site');
  assert.equal(touchState.sheetOf, null);
  html = body();
  assert.doesNotMatch(html, /<aside/);
});

test('«More» holds the person, the page\'s view, Preview, Drafts, Steps, what comes later, Urd settings and Help, with «Log out» last and not on the red', () => {
  inWindow(390, 844);
  touchState.toggleView('more');
  const more = sheet(body());
  inOrder(more, ['kari', 'more.showAs', 'ui.preview', 'panel.drafts', 'shell.steps', 'shell.shop', 'settings.title', 'shell.help', 'ui.signOut']);
  const shop = between(more, 'shell.shop', 'settings.title');
  assert.match(shop, /v1\.1/);
  assert.match(between(more, 'more.showAs', 'ui.preview'), /class="tabs views[^]*aria-pressed="true"[^>]*>(?:<!---->)*lbl\.device\.mobile/, 'the views as the top bar has them');
  assert.match(more, /class="[^"]*\bcoming\b[^"]*"[^>]*>(?:<[^b>][^>]*>)*shell\.shop/, 'an outline');
  assert.doesNotMatch(more, /btn-danger/);
  shellState.auth = { loggedIn: false };
  assert.doesNotMatch(sheet(body()), /ui\.logIn|ui\.signOut/, 'no one signed in: neither logging in nor out');
  Object.assign(shellState, { auth: null, authLocal: true });
  const local = sheet(body());
  inOrder(local, ['person.local<', 'more.showAs', 'shell.help', 'ui.signOut', 'person.localTip']);
  assert.doesNotMatch(local, /ui\.logIn/, 'on the local server the person stands too, and «Log out» is greyed, the reason under it for a finger');
  assert.match(local, /<button[^>]* disabled=""[^>]*>(?:(?!<\/button>)[^])*ui\.signOut/);
  touchState.openInside('person');
  inOrder(sheet(body()), ['person.local<', 'person.localNobody', 'person.alsoHere', 'person.profile', 'person.whoPublishes']);
  assert.doesNotMatch(sheet(body()), /github\.com\/"/, 'no profile to open');
  touchState.stepOut();
  shellState.authLocal = false;
  shellState.auth = { loggedIn: true, login: 'kari', allowed: true };
});

test('Preview: the focus goes to «Back to editing» and from there to what opened it, unless it stands on something seen', async () => {
  inWindow(390, 844);
  const kept = { document: globalThis.document, requestAnimationFrame: globalThis.requestAnimationFrame };
  const went = [];
  const gone = { checkVisibility: () => false };
  globalThis.requestAnimationFrame = () => 0;
  globalThis.document = { ...kept.document, body: {}, activeElement: gone, querySelector: (selector) => ({ focus: () => went.push(selector) }) };
  try {
    await previewState.toggleChrome();
    await previewState.toggleChrome();
    assert.deepEqual(went, ['.chrome-restore', '[data-opens-preview], [data-opens-sheet="more"]']);
    globalThis.document.activeElement = { checkVisibility: () => true };
    await previewState.toggleChrome();
    await previewState.toggleChrome();
    assert.equal(went.length, 2);
  } finally {
    Object.assign(globalThis, kept);
  }
  assert.match(tabBar(body()), /data-opens-sheet="more"/);
});

test('Steps, Help and the person open inside the sheet with «More» over the name, the way back', () => {
  inWindow(390, 844);
  touchState.toggleView('more');
  touchState.openInside('help');
  let html = sheet(body());
  assert.match(html, /column-back[^>]*>[^]*?shell\.more[^]*?<h2[^>]*>(?:<!---->)*shell\.help</);
  inOrder(html, ['shortcuts.title', 'shell.guide', 'shell.whatsNew']);
  assert.equal(touchState.sheetOf, 'more', 'still More\'s sheet');
  touchState.stepOut();
  assert.equal(touchState.sheetView, 'more');
  touchState.openInside('person');
  html = sheet(body());
  inOrder(html, ['person.withGitHub', 'person.alsoHere', 'coming.afterV1', 'person.profile', 'person.whoPublishes']);
  assert.match(html, /href="https:\/\/github\.com\/kari"/);
  assert.match(html.slice(html.indexOf('person.whoPublishes')), /shell\.site › panel\.access/, 'who can publish leads to Site › Access');
  assert.equal([...html.matchAll(/class="[^"]*\bcoming\b/g)].length, 1, 'only «Also here now» is an outline');
  touchState.openInside('steps');
  assert.match(sheet(body()), /<h2[^>]*>(?:<!---->)*shell\.steps</);
  touchState.toggleView('more');
  assert.equal(touchState.sheetOf, null, 'a press on More closes its sheet from inside too');
});

test('in a wide window a destination stands at the left with a cross, and Publish at the right without', () => {
  inWindow(830, 390);
  touchState.toggleDestination('content');
  let html = body();
  assert.match(html, /<aside class="sheet from-left/);
  assert.match(sheet(html), /aria-label="ui\.close"/);
  assert.doesNotMatch(sheet(html), /sheet-tip/);
  assert.equal(touchState.statusCovered, false, 'the status line stands beside it');
  touchState.toggleView('publish');
  html = body();
  assert.match(html, /<aside class="sheet from-right/);
  assert.match(sheet(html), /publish\.now/);
  assert.doesNotMatch(sheet(html), /aria-label="ui\.close"/);
  assert.equal(touchState.statusCovered, true);
});

test('an open sheet and the search cover the status line, and it is seen again when they close', () => {
  inWindow(390, 844);
  assert.equal(touchState.statusCovered, false);
  touchState.toggleView('publish');
  assert.equal(touchState.statusCovered, true);
  touchState.closeSheet();
  assert.equal(touchState.statusCovered, false);
  searchState.searchOpen = true;
  assert.equal(touchState.statusCovered, true);
  assert.match(body(), /<div class="sheet from-top/);
  searchState.searchOpen = false;
});

test('in a low window both bars slide away as the page is scrolled down, never under a sheet, and come back with the focus', () => {
  inWindow(320, 256);
  touchState.showBars();
  touchState.pageScrolled({ top: 0, max: 2000 });
  touchState.pageScrolled({ top: 120, max: 2000 });
  assert.equal(touchState.barsAway, true);
  const html = body();
  assert.match(html, /<header class="phone-bar[^"]*\baway\b/);
  assert.match(html, /<nav class="tab-bar[^"]*\baway\b/);
  touchState.toggleView('more');
  assert.equal(touchState.barsAway, false);
  touchState.closeSheet();
  touchState.showBars();
  assert.equal(touchState.barsAway, false);
  assert.match(topBar(body()), /phone-publish[^>]*aria-label="ui\.publish"/, 'Publish without its word keeps its name');
  inWindow(390, 844);
  touchState.pageScrolled({ top: 0, max: 2000 });
  touchState.pageScrolled({ top: 120, max: 2000 });
  assert.equal(touchState.barsAway, false, 'a window with room for the page keeps them');
});

test('a tap on a block opens its settings, and the next tap, one in its words or on the bare page closes them', () => {
  inWindow(390, 844);
  touchState.pageTapped({ blockId: 'b1' });
  assert.equal(shellState.activePanel, 'properties');
  assert.equal(touchState.sheetOf, 'design', 'Design is marked');
  touchState.pageTapped({ blockId: 'b2' });
  assert.equal(shellState.activePanel, 'properties', 'another block: its settings');
  touchState.pageTapped({ blockId: 'b2', again: true });
  assert.equal(shellState.activePanel, null);
  touchState.pageTapped({ blockId: 'b2', again: true });
  assert.equal(shellState.activePanel, 'properties');
  touchState.pageTapped({ blockId: 'b2', again: true, writing: true });
  assert.equal(shellState.activePanel, null, 'writing has the page for itself');
  touchState.pageTapped({ blockId: 'b2', again: true, writing: true });
  assert.equal(shellState.activePanel, null);
  touchState.toggleDestination('content');
  touchState.pageTapped({ blockId: null });
  assert.equal(touchState.sheetOf, 'content', 'a tap on the bare page leaves a destination open');
  touchState.pageTapped({ blockId: 'b2', menu: true });
  assert.equal(touchState.sheetOf, null, '«More» on the bar: the menu alone');
  inWindow(830, 390);
  touchState.pageTapped({ blockId: 'b2' });
  touchState.pageTapped({ blockId: 'b2', menu: true });
  assert.equal(shellState.activePanel, 'properties', 'beside the page the settings take none of the menu\'s room, and stay');
  inWindow(1280, 800);
  touchState.pageTapped({ blockId: 'b1' });
  assert.notEqual(shellState.activePanel, 'properties', 'on a computer a click opens nothing by itself');
});

test('a sheet a finger lets go of to close is no longer held, so it slides out from where it stands', () => {
  inWindow(390, 844);
  touchState.toggleDestination('content');
  touchState.pullSheet(260);
  assert.equal(touchState.sheetHeld, true);
  assert.equal(touchState.sheetBox.down, 260);
  touchState.endPull(260);
  assert.deepEqual([touchState.sheetOf, touchState.sheetHeld, touchState.sheetBox.down], [null, false, 260]);
});

test('«Text size» zooms the search once: its sheet stands outside the top bar, and in that bar the page\'s name gives way', () => {
  inWindow(390, 844);
  searchState.searchOpen = true;
  const html = body();
  assert.match(html, /<div class="sheet from-top/);
  assert.doesNotMatch(topBar(html), /class="sheet/);
  searchState.searchOpen = false;
  const css = readFileSync(new URL('../editor/src/app.css', import.meta.url), 'utf8');
  assert.match(css, /:is\(\.phone-bar, \.tablet-bar\) > \.phone-page \{[^}]*flex: 0 1 auto;/);
  assert.match(css, /\.phone-bar > \.phone-publish \{[^}]*flex: none;/);
});

test('no word in the bar along the bottom is broken or laid over another, and a block\'s name keeps its room beside the actions in the sheet\'s head', () => {
  const css = readFileSync(new URL('../editor/src/app.css', import.meta.url), 'utf8');
  assert.match(css, /\.tab-dest:not\([^{]*\{[^}]*flex: 1 1 0;[^}]*min-width: min-content;/, 'a destination is as wide as its word');
  assert.match(css, /\.tab-dest > \.rail-word \{\s*overflow-wrap: normal;/);
  assert.match(css, /\.sheet \.line:has\(\.block-actions\) \{\s*flex-wrap: wrap;/, 'the actions take a line of their own where the name needs the room');
  assert.match(css, /\.sheet \.line:has\(\.block-actions\) > \.names \{\s*flex: 999 1 auto;/);
  assert.match(css, /\.sheet\.from-left \.line:has\(\.block-actions\) > \.head-tools \{\s*order: 1;\s*flex-basis: 100%;/, 'always in the column beside the page');
  const app = readFileSync(new URL('../editor/src/App.svelte', import.meta.url), 'utf8');
  inOrder(between(app, '{#snippet headTools()}', '{/snippet}'), ['class="head-tools"', '<BlockActions />', '<CapabilityAdd />', 'fold-toggle', '</span>']);
});

test('the canvas is told what the sheet covers, and the forms that need width give way', () => {
  inWindow(390, 844);
  assert.deepEqual(touchState.canvasLayout, { touch: true, phone: true, covered: 0, settings: false });
  touchState.pageTapped({ blockId: 'b1' });
  assert.equal(touchState.canvasLayout.settings, true);
  assert.ok(touchState.canvasLayout.covered > 200);
  assert.equal(menuDocked(), true, 'an element\'s menu stands in the sheet');
  assert.deepEqual([shellState.collectionsForm, shellState.pageSettingsForm, shellState.csvPreviewForm], ['drill', 'step', 'panel']);
  inWindow(830, 390);
  touchState.pageTapped({ blockId: 'b1' });
  assert.equal(touchState.canvasLayout.covered, 0, 'beside the page nothing covers it');
  inWindow(1280, 800);
  assert.deepEqual(touchState.canvasLayout, { touch: false, phone: false, covered: 0, settings: false });
  assert.deepEqual([shellState.collectionsForm, shellState.pageSettingsForm, shellState.csvPreviewForm], ['drill', 'dialog', 'dialog']);
});

test('the canvas: the selection is scrolled clear of the sheet with its bar in sight, and no further', async () => {
  const { scrollClear } = await engineImport('phone-layout.js');
  const room = { head: 64, foot: 240 };
  assert.equal(scrollClear({ top: 100, bottom: 200 }, room), 0, 'clear already');
  assert.equal(scrollClear({ top: 200, bottom: 300 }, room), 60, 'its foot comes over the sheet');
  assert.equal(scrollClear({ top: 100, bottom: 900 }, room), 36, 'one taller than the room keeps its top and its bar');
  assert.equal(scrollClear({ top: 20, bottom: 120 }, room), -44, 'one under the menu comes down');
});

test('the canvas: a press that ends where it began is a tap; a scroll, another finger and a held press are none', async () => {
  const { onTap } = await engineImport('phone-layout.js');
  const kept = globalThis.document;
  const press = (events) => {
    globalThis.document = new EventTarget();
    let taps = 0;
    onTap({ clientX: 10, clientY: 10, pointerId: 1 }, () => { taps += 1; });
    for (const [type, clientX, clientY, pointerId = 1] of events) document.dispatchEvent(Object.assign(new Event(type), { clientX, clientY, pointerId }));
    return taps;
  };
  assert.equal(press([['pointerup', 12, 14]]), 1);
  assert.equal(press([['pointerup', 12, 40]]), 0, 'let go elsewhere');
  assert.equal(press([['pointercancel', 10, 10], ['pointerup', 10, 10]]), 0, 'the browser took it to scroll');
  assert.equal(press([['contextmenu', 10, 10], ['pointerup', 10, 10]]), 0, 'held for the menu');
  assert.equal(press([['pointerup', 10, 10, 2], ['pointerup', 10, 10]]), 1, 'another finger is another press');
  assert.equal(press([['pointerup', 10, 10], ['pointerup', 10, 10]]), 1, 'one tap a press');
  globalThis.document = kept;
});

test('the canvas: the layout is set on the page, and the room under the sheet with it', async () => {
  const { setAdminLayout } = await engineImport('phone-layout.js');
  const kept = globalThis.document;
  const classes = new Set();
  const vars = new Map();
  globalThis.document = { body: { classList: { contains: (c) => classes.has(c), toggle: (c, on) => (on ? classes.add(c) : classes.delete(c)) }, style: { setProperty: (k, v) => vars.set(k, v) } } };
  assert.equal(setAdminLayout({ touch: true, phone: true, covered: 420, settings: true }), true, 'another layout: the bars are drawn anew');
  assert.deepEqual([...classes].sort(), ['urd-admin-phone', 'urd-admin-touch', 'urd-under-sheet']);
  assert.equal(vars.get('--urd-sheet-room'), '420px');
  assert.equal(setAdminLayout({ touch: true, phone: true, covered: 0, settings: false }), false);
  assert.deepEqual([...classes].sort(), ['urd-admin-phone', 'urd-admin-touch']);
  assert.equal(vars.get('--urd-sheet-room'), '0px');
  assert.equal(setAdminLayout({ touch: true, phone: false, covered: 500, settings: true }), true, 'the tablet\'s, which has a sheet too');
  assert.deepEqual([...classes].sort(), ['urd-admin-touch', 'urd-under-sheet']);
  assert.equal(setAdminLayout({ touch: false, phone: false, covered: 420 }), true);
  assert.deepEqual([...classes], [], 'on a computer no sheet covers the page');
  globalThis.document = kept;
});

test('the canvas: in the phone and the tablet layout the bars are drawn at a finger\'s size in their short form', async () => {
  const { barForm, barSize } = await engineImport('canvas-bar.js');
  const kept = globalThis.document;
  let touch = false;
  globalThis.document = { body: { classList: { contains: (c) => touch && c === 'urd-admin-touch' } } };
  try {
    assert.deepEqual([barForm(), barSize()], ['groups', 'regular']);
    touch = true;
    assert.deepEqual([barForm(), barSize()], ['short', 'touch']);
  } finally {
    globalThis.document = kept;
  }
});

test('the canvas: in the phone layout a pressed block\'s bar is its name, «Design» and «More», every part 44 px, and no other bar shows', () => {
  const bar = readFileSync(new URL('block-bar.js', ENGINE_DIR), 'utf8');
  assert.match(bar, /if \(phoneLayout\(\) \|\| \(phone && touchLayout\(\)\)\) return drawPhoneBar\(block, act\);/, 'on the phone\'s page in the tablet layout too');
  const drawn = bar.slice(bar.indexOf('function drawPhoneBar'), bar.indexOf('\n}\n', bar.indexOf('function drawPhoneBar')));
  assert.deepEqual([...drawn.matchAll(/act\.(\w+)/g)].map((m) => m[1]), ['up', 'look', 'menu']);
  assert.match(drawn, /grip: null/);
  const css = readFileSync(new URL('preview.css', ENGINE_DIR), 'utf8');
  assert.ok(/\.urd-bar-phone \.urd-bar-body \{\s*height: 44px;/.test(css));
  assert.ok(/\.urd-bar-phone button \{\s*height: 100%;\s*min-width: 44px;/.test(css));
  assert.ok(/\.urd-admin-touch \.urd-ctx-item \{\s*min-height: 44px;/.test(css), 'the menu\'s rows');
  assert.ok(/\.urd-section-toolbar\.urd-bar-size-touch button \{\s*height: 44px;\s*min-width: 44px;/.test(css), 'the section\'s tools');
});

test('the page has the form a visitor\'s window of that width gives it, at the window\'s width in the admin\'s px, and «Show the page as» another', () => {
  previewState.deviceId = 'mobile';
  inWindow(390, 844);
  previewState.frameW = 390;
  assert.deepEqual([previewState.deviceId, previewState.viewMode, previewState.device.width, previewState.zoom], ['mobile', 'mobile', 390, 1]);
  inWindow(830, 390);
  previewState.frameW = 830;
  assert.deepEqual([previewState.deviceId, previewState.viewMode, previewState.device.width], ['desktop', 'desktop', 830], 'on its side it has the desktop\'s');
  previewState.frameW = 510;
  assert.deepEqual([previewState.viewMode, previewState.device.width], ['desktop', 830], 'and keeps it while a panel stands beside it');
  assert.ok(Math.abs(previewState.scale - 510 / 830) < 1e-9);
  previewState.frameW = 830;
  previewState.deviceId = 'mobile';
  assert.deepEqual([previewState.viewMode, previewState.device.width, previewState.scale], ['mobile', 640, 1], '«Phone» shows its phone form, as wide as one gets');
  previewState.deviceId = 'desktop';
  inWindow(390, 844);
  assert.equal(previewState.deviceId, 'mobile', 'the form the window gives is no choice of the owner\'s');
});

test('«Text size» draws the page larger too, laid out in the width that leaves, and stops where the window would count under 320 px', () => {
  inWindow(390, 844);
  previewState.frameW = 390;
  layoutState.adminTextSize = 150;
  try {
    assert.deepEqual([layoutState.adminTextSize, previewState.device.width, previewState.scale, previewState.zoom], [120, 325, 1.2, 1]);
    inWindow(1366, 650);
    previewState.frameW = 1366;
    assert.deepEqual([layoutState.layout, layoutState.adminTextSize, previewState.device.width], ['phone', 150, 911], 'a wider window draws the size chosen');
    layoutState.adminTextSize = 100;
    assert.equal(layoutState.layout, 'phone', 'the layout stands while the size is moved');
    layoutState.settingsClosed();
    assert.equal(layoutState.layout, 'computer', 'and is read as Urd settings closes');
  } finally {
    layoutState.adminTextSize = 100;
  }
});

test('the layout waits while a text is written, for the keys on the screen and for a finger, and through a drag', () => {
  const { document } = globalThis;
  inWindow(820, 1180);
  try {
    document.activeElement = { tagName: 'IFRAME', contentDocument: { activeElement: { tagName: 'DIV', isContentEditable: true } } };
    inWindow(820, 460);
    assert.deepEqual([layoutState.layout, layoutState.windowH], ['tablet', 460], 'the keys take their room, and the layout stands');
    inWindow(560, 460);
    assert.equal(layoutState.layout, 'phone', 'a mouse that makes the window narrower gets the layout at once');
    document.activeElement = { tagName: 'INPUT', type: 'range' };
    inWindow(820, 1180);
    assert.equal(layoutState.layout, 'tablet', 'a slider is no text');
    const heard = {};
    const stop = layoutState.followHand({ addEventListener: (type, run) => { heard[type] = run; }, removeEventListener: (type) => { delete heard[type]; } });
    heard.pointerdown({ button: 0 });
    inWindow(390, 844);
    assert.equal(layoutState.layout, 'tablet', 'never under a drag');
    for (const end of ['pointerup', 'pointercancel']) assert.equal(typeof heard[end], 'function');
    heard.pointerup();
    inWindow(390, 844);
    assert.equal(layoutState.layout, 'phone');
    heard.pointerdown({ button: 2 });
    inWindow(820, 1180);
    assert.equal(layoutState.layout, 'tablet', 'a right press, whose release the browser\'s own menu takes, holds nothing');
    stop();
    assert.deepEqual(heard, {});
  } finally {
    document.activeElement = null;
  }
});
