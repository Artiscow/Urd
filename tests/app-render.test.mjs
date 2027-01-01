/**
 * The editor shell rendered in node (0.7.26.5): App.svelte with the state
 * modules under editor/src/state/ and the shell parts under editor/src/shell/
 * are compiled for the server through tests/_svelte-loader.mjs and drawn as
 * they stand before the site has loaded, so a module that reads another's
 * handle while the modules still load, or a name the split left behind in
 * the shell's markup, fails here instead of in the browser. No DOM: the
 * effects and the startup (onMount) do not run.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import './_svelte-loader.mjs';

const store = new Map();
globalThis.localStorage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k) };
globalThis.window = globalThis;
globalThis.innerWidth = 1600;
globalThis.innerHeight = 900;
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
globalThis.location ??= { search: '', origin: 'http://localhost', href: 'http://localhost/admin/' };
globalThis.navigator ??= { language: 'nb' };
globalThis.document ??= { documentElement: { dataset: {}, style: { setProperty() {} }, classList: { add() {}, remove() {}, toggle() {} } }, addEventListener() {}, removeEventListener() {}, querySelector: () => null, querySelectorAll: () => [] };

const { render } = await import('svelte/server');

test('every state module loads, and no module reads another\'s handle while they load', async () => {
  const names = ['media', 'history', 'preview', 'shell', 'site', 'page', 'collections', 'templates', 'plugins', 'updater', 'blocks', 'bridge', 'publish', 'saved', 'drafts'];
  for (const name of names) {
    const mod = await import(`../editor/src/state/${name}.svelte.js`);
    const handle = mod[`${name}State`];
    assert.ok(handle && typeof handle === 'object', `${name}: the handle is exported`);
    // The shell runs a module's effects through its handle; a module with effects must carry them there.
    if (mod.effects) assert.equal(handle.effects, mod.effects, `${name}: the effects stand on the handle`);
  }
});

test('the shell renders before the site has loaded', async () => {
  const { default: App } = await import('../editor/src/App.svelte');
  const { body } = render(App);
  assert.match(body, /class="editor/, 'the editor frame is drawn');
  assert.match(body, /class="loading/, 'the loading line stands in for the workspace');
  assert.match(body, /class="topbar/, 'the top bar is drawn');
});

test('the shell draws the rail of destinations, «Help» and «Settings» at its foot, and a panel pinned with «Fold» or over the page with «Keep open»', async () => {
  const { default: App } = await import('../editor/src/App.svelte');
  const { siteState } = await import('../editor/src/state/site.svelte.js');
  const { shellState } = await import('../editor/src/state/shell.svelte.js');
  const { liftSiteFile } = await import('$engine/migrate.js');
  const { readFileSync } = await import('node:fs');
  const site = liftSiteFile(JSON.parse(readFileSync(new URL('../template/content/site.json', import.meta.url), 'utf8')));
  siteState.site = site;
  siteState.siteDraft = structuredClone(site);
  shellState.closePanel();
  // The column of the selection's settings stands in this window whatever panel is open, and is left out here.
  const drawn = () => render(App).body.replace(/<aside class="panel[^"]*\bsettings-place\b[^]*?<\/aside>/, '');
  let body = drawn();
  assert.equal([...body.matchAll(/class="rail-dest[ "]/g)].length, 7, 'five destinations, Help and Urd settings');
  assert.match(body, /class="kit coming [^"]*stacked[^]*?shell\.shop[^]*?v1\.1[^]*?shell\.help/, 'and «Store» to come over them');
  for (const word of ['shell.pages', 'shell.add', 'shell.design', 'shell.content', 'shell.site', 'shell.help', 'settings.railWord']) assert.match(body, new RegExp(`class="rail-word">${word.replace('.', '\\.')}<`), word);
  assert.doesNotMatch(body, /<aside class="panel/, 'no panel until one is opened');
  shellState.openDestination('design');
  body = drawn();
  assert.match(body, /<aside class="panel(?![^"]*\bover\b)/, 'a press pins the panel beside the page');
  assert.match(body, /class="rail-dest[^"]*\bactive\b[^"]*"[^>]*>[\s\S]*?shell\.design/, 'its destination is marked');
  const keep = () => body.match(/<button[^>]*\bcolumn-fold\b[^]*?<\/button>/g).map((one) => [...one.matchAll(/>([^<]+)/g)].map(([, words]) => words).join(''));
  assert.deepEqual(keep(), ['ui.fold']);
  assert.equal([...body.matchAll(/role="tab"/g)].length, 4, 'Design\'s four tabs');
  assert.match(body, /aria-selected="true"[^>]*>panel\.theme</, 'on its first tab');
  shellState.openDestination('pages', { pin: false });
  body = drawn();
  assert.match(body, /<aside class="panel[^"]*\bover\b/, 'a rest lays the panel over the page');
  assert.deepEqual(keep(), ['shell.keepOpen']);
  assert.doesNotMatch(body, /role="tablist"/, 'Pages is one list, with no tabs');
  shellState.activePanel = 'history';
  body = drawn();
  assert.match(body, /<h2[^>]*>(?:<!---->)*panel\.history</, 'a loose panel stands under its own name');
  assert.doesNotMatch(body, /class="rail-dest[^"]*\bactive\b/, 'with no destination marked');
  shellState.closePanel();
});

test('the settings of what is selected stand in a column at the right, a hint in it with nothing selected, and a slim tab once it is folded', async () => {
  const { default: App } = await import('../editor/src/App.svelte');
  const { pageState } = await import('../editor/src/state/page.svelte.js');
  const { selectionSettings } = await import('../editor/src/state/selection-settings.svelte.js');
  const column = () => render(App).body.match(/<aside class="panel[^"]*\bsettings-place\b[^]*?<\/aside>/)?.[0] ?? '';
  assert.match(column(), /panel\.properties[^]*?ui\.fold[^]*?hint\.props\.empty/, 'its head, with «Fold», and the hint');
  const before = pageState.store;
  pageState.store = { data: { sections: [{ id: 's1', blocks: [{ id: 'b1', type: 'text', props: {}, frames: { desktop: { x: 0, y: 0, w: 10, h: 10, z: 1, rot: 0 } } }] }] }, save() {} };
  pageState.onSelectBlock({ sectionId: 's1', blockId: 'b1' });
  try {
    const drawn = column();
    assert.match(drawn, /blocks\.text[^]*?class="[^"]*emenu-tabs/, 'the block\'s name over its areas as tabs');
    assert.doesNotMatch(drawn, /hint\.props\.empty/);
    assert.doesNotMatch(drawn, /canvas\.ctx\./, 'copy, the layer order and delete stand in the block\'s right-click menu alone');
    selectionSettings.foldAway();
    assert.equal(column(), '');
    assert.match(render(App).body, /<button[^>]*class="kit fold-tab settings-tab[^>]*aria-label="menu\.showSettings"/);
  } finally {
    selectionSettings.unfold();
    pageState.onSelectBlock({});
    Object.assign(pageState, { activeSectionId: null, store: before });
  }
});

test('a new Urd puts the yellow mark on «Settings» while it is ready, and nothing while up to date', async () => {
  const { default: App } = await import('../editor/src/App.svelte');
  const { shellState } = await import('../editor/src/state/shell.svelte.js');
  const { updaterState } = await import('../editor/src/state/updater.svelte.js');
  updaterState.updateInfo = { upToDate: false, target: 'v0.7.8', current: 'v0.7.7', changes: [] };
  let body = render(App).body;
  assert.match(body, /class="rail-mark"/, 'the mark is drawn');
  assert.match(body, /class="sr-only">shell\.updateReady</, 'and told to a screen reader');
  updaterState.updateInfo = { upToDate: true, target: 'v0.7.7', current: 'v0.7.7', changes: [] };
  assert.doesNotMatch(render(App).body, /class="rail-mark"/, 'nothing while up to date');
  updaterState.updateInfo = null;
  shellState.closePanel();
});

test('the shell renders the workspace with every panel open in turn, from the modules\' own state', async () => {
  // The panels and windows loaded on demand (lib/parts.svelte.js) are drawn once their code is in, here at once.
  const { partsState } = await import('../editor/src/lib/parts.svelte.js');
  await partsState.loadAll();
  assert.equal(Object.keys(partsState.loaded).length, partsState.names.length, 'every part loads');
  const { default: App } = await import('../editor/src/App.svelte');
  const { siteState } = await import('../editor/src/state/site.svelte.js');
  const { shellState } = await import('../editor/src/state/shell.svelte.js');
  const { liftSiteFile } = await import('$engine/migrate.js');
  const { readFileSync } = await import('node:fs');
  const site = liftSiteFile(JSON.parse(readFileSync(new URL('../template/content/site.json', import.meta.url), 'utf8')));
  siteState.site = site;
  siteState.siteDraft = structuredClone(site);
  for (const panel of ['pages', 'nav', 'site', 'theme', 'blocks', 'properties', 'footer', 'collections', 'plugins', 'history', 'update', 'settings']) {
    shellState.activePanel = panel;
    const { body } = render(App);
    assert.match(body, /class="rail/, `${panel}: the rail is drawn`);
    assert.match(body, panel === 'settings' ? /class="st-panel/ : /class="panel-body/, `${panel}: the panel is drawn`);
    assert.match(body, /class="frame-wrap/, `${panel}: the preview stage is drawn`);
  }
  shellState.activePanel = null;
  shellState.showSettings(true);
  assert.deepEqual([shellState.activePanel, shellState.settingsOpen, shellState.settingsShown], ['settings', false, true], 'on a computer they open in the panel');
  shellState.showSettings(false);
  assert.deepEqual([shellState.activePanel, shellState.settingsShown], [null, false]);
});

test('the Collections panel steps in: the collections, a collection\'s entries, and one entry with its fields', async () => {
  const { default: App } = await import('../editor/src/App.svelte');
  const { siteState } = await import('../editor/src/state/site.svelte.js');
  const { shellState } = await import('../editor/src/state/shell.svelte.js');
  const { collectionsState } = await import('../editor/src/state/collections.svelte.js');
  const { liftSiteFile } = await import('$engine/migrate.js');
  const { readFileSync } = await import('node:fs');
  // The titles are read as plain words; node has no DOMParser, so a stand-in returns the text as it is.
  globalThis.DOMParser ??= class { parseFromString(s) { return { body: { textContent: s } }; } };
  const site = liftSiteFile(JSON.parse(readFileSync(new URL('../template/content/site.json', import.meta.url), 'utf8')));
  siteState.site = site;
  siteState.siteDraft = structuredClone(site);
  collectionsState.collectionIds = ['kaker'];
  collectionsState.collectionsView = { kaker: { name: 'Kaker', kind: 'products', entries: [{ id: 'a', title: 'Sjokoladekake', price: 350, sizes: ['Liten'] }, { id: 'b', title: 'Kanelboller', price: 120 }] } };
  shellState.activePanel = 'collections';

  collectionsState.panelCollection = null;
  assert.match(render(App).body, /class="cl-collection/, 'the collections stand as rows');
  collectionsState.panelCollection = 'kaker';
  let body = render(App).body;
  assert.match(body, /class="cl-row/, 'stepping in: the entries');
  assert.doesNotMatch(body, /coll-entry/, 'no entry yet');
  assert.match(body, /class="kit tick-box cl-tick/, 'each row has its tick box');
  assert.doesNotMatch(body, /class="sb[ "]/, 'no bar while nothing is ticked');
  collectionsState.panelTicks = ['a'];
  assert.match(render(App).body, /class="sb[ "]/, 'a tick brings the bar under the search');
  collectionsState.panelTicks = [];
  collectionsState.panelEntry = 'b';
  body = render(App).body;
  assert.match(body, /coll-entry/, 'stepping in: one entry with its fields');
  assert.match(body, /coll-place/, 'its place among the entries');
  assert.match(body, /ui\.presets/, 'a product\'s sizes have their presets');
  assert.match(body, /data-field="quantity"/, 'and the quantity switch');
  assert.match(body, /tip.collections.duplicateEntry/, 'the entry can be duplicated');

  collectionsState.panelCollection = null;
  collectionsState.panelEntry = null;
  collectionsState.collectionIds = [];
  collectionsState.collectionsView = {};
});

test('Drafts opens from its row in the Publish menu, the top bar says nothing of saving, and the window folds to its pill', async () => {
  const { default: App } = await import('../editor/src/App.svelte');
  const { siteState } = await import('../editor/src/state/site.svelte.js');
  const { shellState } = await import('../editor/src/state/shell.svelte.js');
  const { draftsState } = await import('../editor/src/state/drafts.svelte.js');
  const { liftSiteFile } = await import('$engine/migrate.js');
  const { readFileSync } = await import('node:fs');
  const site = liftSiteFile(JSON.parse(readFileSync(new URL('../template/content/site.json', import.meta.url), 'utf8')));
  siteState.site = site;
  siteState.siteDraft = structuredClone(site);
  assert.ok(!shellState.PANEL_IDS.includes('drafts'), 'Drafts is no panel the column holds');
  shellState.toolMenu = 'publish';
  let menuBody = render(App).body;
  assert.equal([...menuBody.matchAll(/data-opens-publish/g)].length, 1, 'the button the window stands by');
  assert.match(menuBody, /class="ghost publish-act">(?:<!---->)*<svg[^]*?<span>panel\.drafts<\/span>(?:<!--[^>]*-->)*<\/button>/, 'the row, with no mark while nothing is new');
  const bar = menuBody.slice(menuBody.indexOf('<header class="topbar'), menuBody.indexOf('</header>')).replace(/<div class="tool-pop publish-pop[^]*/, '');
  assert.doesNotMatch(bar, /save\.|saved\.|status\.|update-dot|save-/, 'neither words nor a mark for what is saved in the bar');
  shellState.toolMenu = null;
  shellState.activePanel = null;
  draftsState.openDrafts({ tab: 'browser' });
  let body = render(App).body;
  assert.match(body, /class="float-window drafts-window/, 'the window is drawn');
  assert.match(body, /class="wip-tag[^"]*" data-tip="drafts\.wipTip"[^>]*>drafts\.wip</, 'with W.I.P. on its head, and why in its tooltip');
  assert.equal([...body.matchAll(/role="tab"/g)].length, 3, 'three tabs');
  assert.doesNotMatch(body.match(/<button[^>]*dw-more-btn[^>]*>/)[0], /\sdata-tip=/, 'no tooltip on the «⋯», which opens on a rest');
  assert.match(body, /aria-label="drafts\.pill"/, 'the fold to a pill stands in the head as an icon');
  assert.doesNotMatch(body, /aria-label="drafts\.backToTab"/, 'by its button, no way back to stand there');
  draftsState.moveDrafts({ left: 200, top: 300 });
  assert.match(render(App).body, /aria-label="drafts\.backToTab"/, 'dragged, the way back to its place');
  draftsState.resetDraftsPlace();
  assert.equal(draftsState.draftsPlace, null, 'and it lets the dragged place go');
  assert.match(body, /data-tab="browser"[^>]*aria-selected="true"/, 'at the tab asked for');
  draftsState.foldDraftsToPill();
  body = render(App).body;
  assert.doesNotMatch(body, /drafts-window/);
  assert.match(body, /class="drafts-pill/, 'folded to its pill');
  draftsState.openDrafts();
  assert.equal(draftsState.draftsPill, false, 'the pill opens the window again');
  draftsState.closeDrafts();
});

test('the Drafts window: an open folds its pill away, and what is kept for later goes with a publish of everything', async () => {
  const { draftsState } = await import('../editor/src/state/drafts.svelte.js');
  draftsState.closeDrafts();
  draftsState.openDrafts();
  draftsState.foldDraftsToPill();
  assert.equal(draftsState.draftsPill, true);
  draftsState.openDrafts();
  assert.equal(draftsState.draftsPill, false, 'opened, it is unfolded');
  draftsState.closeDrafts();
  draftsState.toggleLater('page-kaker');
  assert.deepEqual(draftsState.draftsLater, ['page-kaker']);
  draftsState.clearLater();
  assert.deepEqual(draftsState.draftsLater, []);
});

test('a change that is not undone, the media tidy, lets every step go, so no undo brings back the paths it changed', async () => {
  const { historyState } = await import('../editor/src/state/history.svelte.js');
  const { readFileSync } = await import('node:fs');
  const history = readFileSync(new URL('../editor/src/state/history.svelte.js', import.meta.url), 'utf8');
  const body = history.slice(history.indexOf('function startAnew()'), history.indexOf('\n}\n', history.indexOf('function startAnew()')));
  assert.match(body, /history\.length = 0;/, 'the undo steps go');
  assert.match(body, /redoStack\.length = 0;/, 'and the redo steps');
  assert.match(body, /stepsChanged\(\);/, 'and the buttons and the kept history follow');
  historyState.startAnew();
  assert.equal(historyState.steps.undo.length, 0);
  assert.equal(historyState.steps.redo.length, 0);
  const publish = readFileSync(new URL('../editor/src/state/publish.svelte.js', import.meta.url), 'utf8');
  const tidy = publish.slice(publish.indexOf('async function tidyMedia'), publish.indexOf('async function askDiscard'));
  assert.ok(tidy.indexOf('historyState.startAnew()') > 0 && tidy.indexOf('historyState.startAnew()') < tidy.indexOf('setMoves(plan.moves)'), 'the tidy starts the history anew before its moves are set');
  assert.ok(!tidy.includes('pushHistory'), 'and is no step of its own');
});

test('the site is set together with its draft, after the saved drafts are met, so a panel drawn meanwhile never finds a site without its draft', async () => {
  const { readFileSync } = await import('node:fs');
  const init = readFileSync(new URL('../editor/src/state/shell.svelte.js', import.meta.url), 'utf8').split('async function init()')[1];
  const met = init.indexOf('await meeting');
  const set = init.indexOf('siteState.site = ');
  const store = init.indexOf('siteState.linkSiteDraft()');
  assert.ok(met > 0 && set > met && store > set, 'the meeting, then the site, then its draft linked');
  assert.doesNotMatch(init.slice(set, store), /await /, 'nothing waits between the site and its draft');
});

test('the command palette opens every panel the shell holds, on its destination\'s tab, and Drafts in its window', async () => {
  const { paletteState } = await import('../editor/src/state/palette.svelte.js');
  const { shellState } = await import('../editor/src/state/shell.svelte.js');
  const { DESTINATION_PANELS } = await import('../editor/src/lib/destinations.js');
  const panels = paletteState.buildCommands().filter((c) => c.group === 'panels').map((c) => c.id);
  assert.deepEqual(panels, [...shellState.PANEL_IDS, 'drafts'].map((id) => `panel:${id}`));
  for (const id of DESTINATION_PANELS) assert.ok(panels.includes(`panel:${id}`), id);
  paletteState.buildCommands().find((c) => c.id === 'panel:footer').run();
  assert.equal(shellState.activePanel, 'footer');
  assert.ok(shellState.panelPinned, 'pinned beside the page');
  assert.equal(shellState.destTabs.design, 'footer', 'Design opens on it next');
  shellState.closePanel();
});

test('the bar: the person as a round mark with a menu of the name, its three rows and «Log out», «Phone» with its review count, and the latest publishes', async () => {
  const { default: App } = await import('../editor/src/App.svelte');
  const { siteState } = await import('../editor/src/state/site.svelte.js');
  const { shellState } = await import('../editor/src/state/shell.svelte.js');
  const { updaterState } = await import('../editor/src/state/updater.svelte.js');
  const { liftSiteFile } = await import('$engine/migrate.js');
  const { readFileSync } = await import('node:fs');
  const site = liftSiteFile(JSON.parse(readFileSync(new URL('../template/content/site.json', import.meta.url), 'utf8')));
  siteState.site = site;
  siteState.siteDraft = structuredClone(site);
  shellState.auth = null;
  let body = render(App).body;
  assert.doesNotMatch(body, /person-mark|api\/github\/login/, 'no person and no login before the sign-in is read');
  shellState.authLocal = true;
  shellState.toolMenu = 'person';
  body = render(App).body;
  assert.doesNotMatch(body, /api\/github\/login|person\.withGitHub|github\.com\/"/, 'the local server asks no one to sign in');
  const local = body.slice(body.indexOf('data-menu'), body.indexOf('data-opens-publish'));
  const stands = ['person.local<', 'person.localNobody', 'person.profile', 'person.whoPublishes', 'settings.title', 'ui.signOut'].map((k) => local.indexOf(k));
  assert.ok(stands.every((i, n) => i > (stands[n - 1] ?? 0)), 'the same menu there, its name the local server\'s');
  assert.match(local, /<button[^>]*menu-line[^>]* disabled=""[^>]*>(?:(?!<\/button>)[^])*person\.profile/, 'no profile to open');
  assert.match(local, /<button[^>]*aria-disabled="true"[^>]*data-tip="person\.localTip"[^>]*>(?:(?!<\/button>)[^])*ui\.signOut/, '«Log out» greyed, its tooltip saying why');
  assert.equal([...local.matchAll(/data-tip="person/g)].length, 1, 'and no tooltip over the row under it');
  Object.assign(shellState, { authLocal: false, toolMenu: null });
  body = render(App).body;
  assert.match(body, />ui\.preview</);
  shellState.auth = { loggedIn: false };
  assert.doesNotMatch(render(App).body, /person-mark|api\/github\/login/, 'nor does an admin whose sign-in has run out');
  shellState.auth = { loggedIn: true, login: 'kari', allowed: true };
  shellState.attentionCount = 2;
  body = render(App).body;
  assert.match(body, /class="kit person-mark[^"]*"[^>]*>(?:<!--[^>]*-->)*<span[^>]*>K</, 'the name\'s first letter');
  assert.match(body, /aria-label="person\.signedInAs"/);
  assert.match(body, /class="seg-count[^"]*" aria-hidden="true"><span>2</, 'the review count on Phone');
  assert.match(body, /class="sr-only">ui\.attentionMany</, 'its words for a screen reader, read once');
  assert.doesNotMatch(body, /badge attention|update-pill/, 'no badge and no pill of their own in the bar');
  shellState.toolMenu = 'person';
  body = render(App).body;
  const person = body.slice(body.indexOf('data-menu'), body.indexOf('data-opens-publish'));
  const said = ['person.withGitHub', 'person.alsoHere', 'person.profile', 'person.whoPublishes', 'settings.title', 'ui.signOut'].map((k) => person.indexOf(k));
  assert.ok(said.every((i, n) => i > (said[n - 1] ?? 0)), 'the name, what comes later, the three rows and «Log out» last');
  assert.match(person, /<a href="https:\/\/github\.com\/kari" target="_blank" rel="noopener" class="kit menu-line/, 'the profile in a tab of its own');
  assert.match(person, /person\.whoPublishes(?:<!--[^>]*-->)*<\/span>(?:\s|<!--[^>]*-->)*<span class="end[^"]*">shell\.site › panel\.access</, 'the place at the row\'s right');
  assert.doesNotMatch(person.slice(person.indexOf('settings.title'), person.indexOf('ui.signOut')), /class="end/, 'nothing at the right of «Settings»');
  assert.match(person, /class="kit btn btn-plain[^"]*"[^>]*>(?:(?!<\/button>)[^])*ui\.signOut/, '«Log out» as a plain button');
  assert.doesNotMatch(person, /danger/, 'and nothing on the removal\'s red');
  const { previewState } = await import('../editor/src/state/preview.svelte.js');
  const looking = Object.getOwnPropertyDescriptor(previewState, 'looking');
  Object.defineProperty(previewState, 'looking', { configurable: true, enumerable: true, get: () => ({ part: 'theme', name: 'Theme', from: '', when: '', both: false, showing: 'saved' }) });
  const looked = render(App).body;
  assert.equal([...looked.slice(looked.indexOf('data-menu'), looked.indexOf('data-opens-publish')).matchAll(/<button[^>]*menu-line[^>]* disabled=""/g)].length, 2, 'what opens a panel rests while a saved draft is looked at');
  Object.defineProperty(previewState, 'looking', looking);
  updaterState.historyList = [{ sha: 'a', date: new Date().toISOString(), author: 'kari' }, { sha: 'b', date: new Date(Date.now() - 86_400_000).toISOString(), author: 'ola' }, { sha: 'c', date: new Date(Date.now() - 3 * 86_400_000).toISOString(), author: 'per' }];
  shellState.toolMenu = 'publish';
  body = render(App).body;
  const menu = body.slice(body.indexOf('publish-pop'));
  assert.equal([...menu.matchAll(/class="ghost publish-act publish-was"/g)].length, 2, 'the two latest publishes');
  assert.match(menu, /publish\.by/);
  const order = ['publish.now', 'panel.drafts', 'publish.publishedHead', 'publish.every', 'publish.viewLive'].map((k) => menu.indexOf(k));
  assert.ok(order.every((i) => i > 0) && order.every((i, n) => !n || i > order[n - 1]), 'Publish now, Drafts, the publishes, Every publish, View the published site');
  assert.doesNotMatch(menu, /ui\.discard/, 'Discard drafts stands in the steps\' list');
  shellState.toolMenu = 'zoom';
  body = render(App).body;
  for (const word of ['lbl.zoom.fit', '100%', '75%', '50%', 'lbl.zoom.show', 'lbl.view.grid', 'lbl.view.guides']) assert.ok(body.includes(word), word);
  shellState.toolMenu = null;
  shellState.attentionCount = 0;
  shellState.auth = null;
  updaterState.historyList = null;
});

test('a press in a panel over the page pins it, the legal mark stands on Site and its Legal tab, and «No mark» hides the update mark', async () => {
  const { default: App } = await import('../editor/src/App.svelte');
  const { siteState } = await import('../editor/src/state/site.svelte.js');
  const { shellState } = await import('../editor/src/state/shell.svelte.js');
  const { updaterState } = await import('../editor/src/state/updater.svelte.js');
  const { liftSiteFile } = await import('$engine/migrate.js');
  const { readFileSync } = await import('node:fs');
  const site = liftSiteFile(JSON.parse(readFileSync(new URL('../template/content/site.json', import.meta.url), 'utf8')));
  siteState.site = site;
  siteState.siteDraft = structuredClone(site);
  shellState.openDestination('site', { pin: false });
  assert.equal(shellState.panelPinned, false);
  shellState.holdPanel({ target: { closest: () => null } });
  assert.equal(shellState.panelPinned, true, 'a press or the focus inside pins it');
  shellState.openDestination('site', { pin: false });
  shellState.holdPanel({ target: { closest: (sel) => (sel === '.column-fold' ? {} : null) } });
  assert.equal(shellState.panelPinned, false, '«Keep open» pins it by its own click');
  updaterState.updateInfo = { upToDate: false, target: 'v0.7.13', current: 'v0.7.12', changes: [] };
  assert.match(render(App).body, /class="rail-mark"/);
  siteState.siteDraft = { ...structuredClone(site), admin: { updateNotice: 'none' } };
  assert.doesNotMatch(render(App).body, /class="rail-mark"/, '«No mark» draws none');
  siteState.siteDraft = { ...structuredClone(site), admin: { updateNotice: 'pill' } };
  assert.match(render(App).body, /class="rail-mark"/, 'a stored pill reads as the mark');
  updaterState.updateInfo = null;
  shellState.closePanel();
});

test('what the law asks marks Site on the rail and its Legal tab, each told to a screen reader, and Urd settings holds the way to Updates in every place it opens', async () => {
  const { readFileSync } = await import('node:fs');
  const src = (path) => readFileSync(new URL(`../editor/src/${path}`, import.meta.url), 'utf8');
  const rail = src('shell/Rail.svelte');
  assert.match(rail, /\{@const legal = dest\.id === 'site' && ed\.legal\?\.dot === true\}/);
  assert.match(rail, /\{#if legal\}<span class="sr-only">\{ta\('legal\.dotLabel'\)\}<\/span>\{\/if\}/);
  assert.match(src('shell/DestTabs.svelte'), /\{#if id === 'legal' && ed\.legal\?\.dot === true\}<span class="dest-mark" aria-hidden="true"><\/span><span class="sr-only">\{ta\('legal\.dotLabel'\)\}<\/span>\{\/if\}/);
  assert.match(src('panels/SettingsPanel.svelte'), /<UpdatesRow \{onopen\}/, 'the panel');
  for (const holds of ['SettingsDialog', 'SettingsTablet']) assert.match(src(`settings/${holds}.svelte`), /<SettingsPanel /, `${holds} draws it too`);
  assert.match(src('settings/UpdatesRow.svelte'), /ed\.settingsOpen = false;\s*ed\.openPanel\('update'\);/);
});

test('the search stands in the bar\'s middle, or on its left after the page\'s name, and its list opens with the tabs and what it finds', async () => {
  const { default: App } = await import('../editor/src/App.svelte');
  const { siteState } = await import('../editor/src/state/site.svelte.js');
  const { shellState } = await import('../editor/src/state/shell.svelte.js');
  const { searchState } = await import('../editor/src/state/search.svelte.js');
  const { liftSiteFile } = await import('$engine/migrate.js');
  const { readFileSync } = await import('node:fs');
  const site = liftSiteFile(JSON.parse(readFileSync(new URL('../template/content/site.json', import.meta.url), 'utf8')));
  siteState.site = site;
  siteState.siteDraft = structuredClone(site);
  let body = render(App).body;
  const bar = body.slice(body.indexOf('<header'), body.indexOf('</header>'));
  assert.ok(bar.indexOf('class="zoom-cap"') < bar.indexOf('class="search-slot') && bar.indexOf('class="search-slot') < bar.indexOf('undo-group'), 'in the middle');
  assert.match(bar, /aria-label="search\.field"/);
  shellState.setSearchPlace('left');
  body = render(App).body;
  const left = body.slice(body.indexOf('<header'), body.indexOf('</header>'));
  assert.ok(left.indexOf('page-btn') < left.indexOf('class="search-slot') && left.indexOf('class="search-slot') < left.indexOf('tabs views'), 'on the left, after the page\'s name');
  assert.match(left, /<header class="topbar search-left"/);
  shellState.setSearchPlace('middle');
  searchState.searchOpen = true;
  // In node the words are their keys, so a key's word is typed.
  searchState.searchQuery = 'group';
  body = render(App).body;
  assert.equal([...body.matchAll(/data-tab="(?:all|setting|page|add|action)"/g)].length, 5, 'All, Settings, Pages, Add, Actions');
  assert.match(body, /role="group" aria-label="search\.group\.setting"/, 'the settings found, with no heading over them');
  assert.match(body, /<span class="kind[^"]*">shell\.design › panel\.theme</, 'each with the place it stands in');
  assert.doesNotMatch(body, /search\.keys/, 'no words on the keys under the list');
  searchState.searchOpen = false;
  searchState.searchQuery = '';
});

test('the views\' rows: a dragged width stands beside the view shown and over its own sizes, and what needs a look on the phone comes first', async () => {
  const { default: ViewRows } = await import('../editor/src/shell/ViewRows.svelte');
  const ed = (more) => ({ viewShown: 'desktop', freeWidth: null, reviewWords: '', attentionCount: 0, fitsBoth: true, looking: null, viewWords: (id) => id, devices: [{ id: 'desktop', width: 1440 }], screenPref: { size: 'window', width: 1440, height: 0 }, SCREEN_SIZES: [], ownWidth: 1440, deviceId: 'desktop', ...more });
  const rows = (more, props) => render(ViewRows, { props: { of: 'desktop', onclose() {}, ...props }, context: new Map([['urd-editor', ed(more)]]) }).body;
  assert.match(rows({ freeWidth: 820 }), /aria-current="true"[^]*?desktop[^]*?lbl\.ownWidth[^]*?mobile[^]*?both[^]*?lbl\.screenSizes/);
  assert.doesNotMatch(rows({}), /lbl\.ownWidth/);
  assert.match(rows({ freeWidth: 820 }, { sizes: true, heading: 'its sizes' }), /desktop[^]*?lbl\.ownWidth[^]*?its sizes[^]*?lbl\.screen\.own/);
  assert.doesNotMatch(rows({}, { sizes: true }), /lbl\.ownWidth|>both</, 'a view at one of its sizes has its sizes alone');
  assert.doesNotMatch(rows({ freeWidth: 820, viewShown: 'both' }, { sizes: true }), /lbl\.ownWidth|>desktop/, 'nor does one that is not the view dragged');
  assert.match(rows({ reviewWords: 'two to see', attentionCount: 2 }, { review: true }), /two to see[^]*?desktop/);
  assert.match(rows({ looking: {} }), /disabled[^>]*>[^]*?both/, 'no live phone while a saved draft is looked at');
});

test('a page\'s name the bar has no room for stands whole at the top of its menu', async () => {
  const { default: PageSwitcher } = await import('../editor/src/shell/PageSwitcher.svelte');
  const page = { id: 'a', title: 'A long name', path: '/' };
  const menu = (cut) => render(PageSwitcher, { props: { cut }, context: new Map([['urd-editor', { toolMenu: 'page', pageId: 'a', siteDraft: { pages: [page] }, unpublished: [] }]]) }).body;
  assert.match(menu(true), /<p class="page-whole[^"]*">A long name<\/p>/);
  assert.doesNotMatch(menu(false), /page-whole/);
});
