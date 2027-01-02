/**
 * The status line at the foot of the page: which lines stand and which wait (lib/status-lines.js), what the state says into them (setStatus), and the Publish menu's first row, which tells the last thing done.
 */
import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import './_svelte-loader.mjs';
import { said, standing, standsFor, standLine, STANDS } from '../editor/src/lib/status-lines.js';

globalThis.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
globalThis.window = globalThis;
globalThis.innerWidth = 1600;
globalThis.innerHeight = 900;
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
globalThis.location ??= { search: '', origin: 'http://localhost', href: 'http://localhost/admin/' };
globalThis.document = { documentElement: { dataset: {}, style: { setProperty() {} }, classList: { add() {}, remove() {}, toggle() {} } }, addEventListener() {}, removeEventListener() {}, querySelector: () => null, querySelectorAll: () => [] };

const { render } = await import('svelte/server');
const { shellState } = await import('../editor/src/state/shell.svelte.js');
const line = (id, words, more = {}) => ({ id, words, kind: 'ok', about: '', action: null, ...more });
const words = (lines) => lines.map((l) => l.words);
const say = (...args) => shellState.setStatus(...args);

afterEach(() => {
  while (shellState.statusLines.length) shellState.endLine(shellState.statusLines[0].id);
});

test('two lines stand at the most, the newest at the bottom, and a third waits until one has left', () => {
  const lines = [line(1, 'a'), line(2, 'b')].reduce(said, []);
  assert.deepEqual(words(standing(lines)), ['a', 'b']);
  const three = said(lines, line(3, 'c'));
  assert.deepEqual(words(standing(three)), ['a', 'b'], 'the third waits');
  assert.deepEqual(words(standing(three.filter((l) => l.id !== 2))), ['a', 'c'], 'the lower one gone, it comes in at the bottom');
});

test('the same words, or a line about the same thing, are said anew in their own place', () => {
  const lines = [line(1, 'Undone', { about: 'step' }), line(2, 'Copied', { about: 'clipboard' })];
  const redone = said(lines, line(3, 'Redone', { about: 'step' }));
  assert.deepEqual(words(redone), ['Redone', 'Copied']);
  assert.equal(redone[0].id, 1, 'and it stands still on the page');
  assert.notEqual(redone[0], lines[0], 'as a new line, whose time starts anew');
  assert.deepEqual(words(said(lines, line(3, 'Copied', { about: 'clipboard' }))), ['Undone', 'Copied']);
});

test('how a work ended takes the place of the line that told of it, and of no other work\'s', () => {
  const lines = [line(1, 'Publishing', { kind: 'busy', about: 'publish' }), line(2, 'Compressing', { kind: 'busy' })];
  assert.deepEqual(words(said(lines, line(3, 'Could not read the image', { kind: 'error' }))), ['Publishing', 'Could not read the image']);
  assert.deepEqual(words(said(lines, line(3, 'Published', { about: 'publish' }))), ['Published', 'Compressing']);
  assert.deepEqual(words(said([line(1, 'Saved')], line(2, 'Copied'))), ['Saved', 'Copied'], 'what is done stands on');
});

test('a line stands about six seconds, one with a button about ten, and a long message until it can be read', () => {
  assert.equal(standsFor(line(1, 'Saved')), 6000);
  assert.equal(standsFor(line(1, 'Saved', { action: { label: 'Show' } })), 10000);
  assert.equal(standsFor(line(1, 'x'.repeat(200))), 200 * STANDS.letter);
});

/** A line on a page of stand-ins, with the clock in the test's hands: what holds it is set, and `gone` tells whether it has left. */
function stood(t, more = {}, { sheet = false } = {}) {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const page = Object.assign(new EventTarget(), { activeElement: null, visibilityState: 'visible', dialog: null, querySelector() { return this.dialog; } });
  const before = globalThis.document;
  globalThis.document = page;
  const node = Object.assign(new EventTarget(), { matches: () => false, contains: (el) => el === node });
  const seen = { page, node, gone: false, from: undefined };
  const end = standLine(node, line(1, 'Saved', more), { sheet, leave: () => { seen.gone = true; }, focusFrom: (el) => { seen.from = el; } });
  t.after(() => {
    end();
    globalThis.document = before;
  });
  seen.fire = (target, name, props = {}) => target.dispatchEvent(Object.assign(new Event(name), props));
  seen.wait = (ms) => t.mock.timers.tick(ms);
  return seen;
}

test('a line that stays is not timed', (t) => {
  const s = stood(t, { stays: true, action: { label: 'Log in' } });
  s.wait(600000);
  assert.equal(s.gone, false);
});

test('a line leaves by itself after its time', (t) => {
  const s = stood(t);
  s.wait(5999);
  assert.equal(s.gone, false);
  s.wait(1);
  assert.equal(s.gone, true);
});

test('the mouse over a line holds it, a finger does not, and its time starts anew as the mouse leaves', (t) => {
  const s = stood(t);
  s.wait(5000);
  s.fire(s.node, 'pointerenter', { pointerType: 'mouse' });
  s.wait(60000);
  assert.equal(s.gone, false);
  s.fire(s.node, 'pointerleave', { pointerType: 'mouse' });
  s.wait(5999);
  assert.equal(s.gone, false);
  s.fire(s.node, 'pointerenter', { pointerType: 'touch' });
  s.wait(1);
  assert.equal(s.gone, true);
});

test('the focus in a line holds it and tells where it came from, also where it came without an event', async (t) => {
  const s = stood(t, { action: { label: 'Show' } });
  const field = {};
  s.page.activeElement = s.node;
  s.wait(10000);
  assert.equal(s.gone, false, 'the time is up, and the line stands');
  s.fire(s.node, 'focusin', { relatedTarget: field });
  assert.equal(s.from, field);
  s.page.activeElement = null;
  s.fire(s.node, 'focusout', { relatedTarget: field });
  await Promise.resolve();
  s.wait(9999);
  assert.equal(s.gone, false);
  s.wait(1);
  assert.equal(s.gone, true);
});

for (const [name, more] of [['with a button', { action: { label: 'Show' } }], ['that tells of a fault', { kind: 'error' }], ['that warns', { kind: 'warn' }]]) {
  test(`a line ${name} waits under a sheet and under a dialog, and its time starts as the dialog closes`, (t) => {
    const sheet = stood(t, more, { sheet: true });
    sheet.wait(60000);
    assert.equal(sheet.gone, false);
    t.mock.timers.reset();
    const s = stood(t, more);
    s.page.dialog = {};
    s.wait(35000);
    assert.equal(s.gone, false);
    s.page.dialog = null;
    s.fire(s.page, 'close');
    s.wait(5999);
    assert.equal(s.gone, false);
    s.wait(4001);
    assert.equal(s.gone, true);
  });
}

test('a line of what is done leaves under a sheet and a dialog too', (t) => {
  const s = stood(t, {}, { sheet: true });
  s.page.dialog = {};
  s.wait(6000);
  assert.equal(s.gone, true);
});

test('no line leaves while the browser\'s tab is out of sight', (t) => {
  const s = stood(t);
  s.page.visibilityState = 'hidden';
  s.fire(s.page, 'visibilitychange');
  s.wait(60000);
  assert.equal(s.gone, false);
  s.page.visibilityState = 'visible';
  s.fire(s.page, 'visibilitychange');
  s.wait(6000);
  assert.equal(s.gone, true);
});

test('setStatus says a line and gives back what takes it away; no words end the work under way alone', () => {
  say('Saved', 'ok');
  const leave = say('Too narrow', 'warn');
  assert.deepEqual(words(shellState.statusLines), ['Saved', 'Too narrow']);
  leave();
  assert.deepEqual(words(shellState.statusLines), ['Saved']);
  say('Compressing', 'busy');
  say('');
  assert.deepEqual(words(shellState.statusLines), ['Saved']);
  const old = say('One', 'ok', null, { about: 'x' });
  say('Two', 'ok', null, { about: 'x' });
  old();
  assert.deepEqual(words(shellState.statusLines), ['Saved', 'Two'], 'a line said anew since is left alone');
});

test('a screen reader is told each line, an error ahead of what it has queued', () => {
  const told = [];
  document.ariaNotify = (text, { priority }) => told.push([text, priority]);
  try {
    say('Saved', 'ok');
    say('Failed', 'error');
    say('');
  } finally {
    delete document.ariaNotify;
  }
  assert.deepEqual(told, [['Saved', 'normal'], ['Failed', 'high']]);
});

test('the Publish menu begins with the last thing done, the newer of the publish and the save, and says in words how many saved drafts are new', async () => {
  const { default: PublishMenu } = await import('../editor/src/shell/PublishMenu.svelte');
  const at = (h, m) => new Date(new Date().setHours(h, m, 0, 0)).getTime();
  const menu = (state) => render(PublishMenu, {
    props: { onclose() {} },
    context: new Map([['urd-editor', { historyList: [], lastPublishAt: 0, lastSaveAt: 0, publishKept: [], publishGoing: new Set(), savedRows: [], draftsFresh: 0, steps: { undo: [] }, pageEntry: () => null, freshenHistory() {}, ...state }]]),
  }).body;
  const first = (body) => body.match(/class="publish-done">[^]*?<span>([^<]*)<\/span>/)?.[1];
  assert.equal(first(menu({})), undefined, 'no row on a site never published with nothing saved');
  const historyList = [{ sha: 'a', date: new Date(at(0, 1)).toISOString(), author: 'kari' }];
  assert.equal(first(menu({ historyList })), 'save.publishedAt');
  assert.equal(first(menu({ historyList, lastSaveAt: at(0, 2) })), 'save.toDraftsAt');
  assert.equal(first(menu({ historyList, lastSaveAt: at(0, 2), lastPublishAt: at(0, 3) })), 'save.publishedAt', 'a publish the history does not name yet');
  const body = menu({ historyList, draftsFresh: 1 });
  assert.ok(body.indexOf('publish-done') < body.indexOf('publish-main'), 'over «Publish now»');
  assert.match(body, /<span>panel\.drafts<\/span>(?:<!--[^>]*-->)*<span class="publish-new">more\.newDrafts\.one<\/span>/);
  assert.doesNotMatch(body, /update-dot|save-mark/, 'with no mark');
});

test('the lines stand over the page alone, so nothing beside it moves them, and scale with «Text size»', () => {
  const read = (path) => readFileSync(new URL(`../editor/src/${path}`, import.meta.url), 'utf-8');
  assert.match(read('App.svelte'), /<div class="page-room"><PreviewStage \/><TextStrip \/><LayoutButton \/><StatusLines \/><\/div>/);
  assert.match(read('app.css'), /\.page-room \{\s*position: relative;/);
  assert.ok(read('lib/chrome-zoom.js').includes('.status-lines, .layout-at,'));
});

test('Ctrl+S on the page saves the drafts, also while a text is written in: its listener stands apart from the block keys, which leave a text alone', () => {
  const page = readFileSync(new URL('../template/assets/engine/' + JSON.parse(readFileSync(new URL('../template/urd.json', import.meta.url), 'utf-8')).engine + '/preview-edit.js', import.meta.url), 'utf-8');
  const listener = page.split("window.addEventListener('keydown', ").find((part) => part.includes("'urd-save-key'"));
  assert.ok(listener, 'the key is listened for');
  assert.doesNotMatch(listener.slice(0, listener.indexOf("'urd-save-key'")), /isContentEditable/);
});

test('«Background adjusted» offers «Undo» until the theme or one of Custom\'s colours is changed again', () => {
  const ours = ['#f0f0f0', '#1a1a1a', '#eeeeee', '#16b89a', '#04211b'];
  const start = () => {
    shellState.adminTheme = 'custom';
    ours.forEach((hex, i) => shellState.setCustomColour(i, hex));
    shellState.adjustCustomColour(0, '#414141');
    assert.equal(shellState.adminCustom[0], '#414141');
    assert.equal(shellState.statusLines.length, 1);
    return shellState.statusLines[0];
  };
  start().action.run();
  assert.deepEqual(shellState.adminCustom, ours, 'the colour from before is back');
  for (const index of [0, 3]) {
    start();
    shellState.setCustomColour(index, '#8fe8d6');
    assert.equal(shellState.statusLines.length, 0, 'a colour chosen since is never undone by it');
    assert.equal(shellState.adminCustom[index], '#8fe8d6');
  }
  start();
  shellState.adminTheme = 'dusk';
  assert.equal(shellState.statusLines.length, 0);
  assert.equal(shellState.adminCustom[0], '#414141');
});
