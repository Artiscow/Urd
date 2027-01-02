/**
 * A block put in from the text being written (editor/src/state/blocks.svelte.js), and the undo steps of what the strip's tools do (history.svelte.js), on the real state.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ENGINE_DIR, engineImport } from './_engine.mjs';
import './_svelte-loader.mjs';

const stored = new Map();
globalThis.localStorage = { getItem: (k) => stored.get(k) ?? null, setItem: (k, v) => stored.set(k, String(v)), removeItem: (k) => stored.delete(k), key: (i) => [...stored.keys()][i] ?? null, get length() { return stored.size; } };
globalThis.window = globalThis;
globalThis.innerWidth = 1440;
globalThis.innerHeight = 900;
globalThis.addEventListener ??= () => {};
globalThis.matchMedia ??= () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
globalThis.location = { search: '', hash: '', pathname: '/admin/', origin: 'http://localhost', href: 'http://localhost/admin/' };
globalThis.history = { state: null, pushState() {}, replaceState() {} };
const root = { clientWidth: 1440, clientHeight: 900, dataset: {}, style: { setProperty() {}, getPropertyValue: () => '' }, classList: { add() {}, remove() {}, toggle() {} } };
globalThis.document = { documentElement: root, activeElement: null, addEventListener() {}, removeEventListener() {}, querySelector: () => null, querySelectorAll: () => [] };

globalThis.fetch = async () => Response.json({ schemaVersion: 1, id: 'hjem', title: 'Hjem', sections: [] });

await import('../editor/src/App.svelte');
const { siteState } = await import('../editor/src/state/site.svelte.js');
const { pageState } = await import('../editor/src/state/page.svelte.js');
const { historyState } = await import('../editor/src/state/history.svelte.js');
const { blocksState } = await import('../editor/src/state/blocks.svelte.js');
const { bridgeState } = await import('../editor/src/state/bridge.svelte.js');
const { createDraftStore } = await import('../editor/src/lib/draftStore.js');

const site = { schemaVersion: 1, title: 'Prøve', grid: { columns: 12 }, pages: [{ id: 'hjem', path: '/', title: 'hjem', file: 'content/pages/hjem.json' }] };
siteState.site = structuredClone(site);
siteState.siteStore = createDraftStore('urd-draft-site', () => structuredClone(site), () => {});
siteState.linkSiteDraft();
await pageState.selectPage('hjem');

const WORDS = '<p>one</p><p>two</p>';
const CUT = { blockId: 'text', h: 80, keep: '<p>one</p>', rest: '<p>two</p>', keepH: 40, restH: 30 };
const text = (more = {}) => ({ id: 'text', type: 'text', version: 1, frames: { desktop: { x: 20, y: 100, w: 30, h: 80, z: 1 } }, props: { html: WORDS }, ...more });
const button = { id: 'below', type: 'button', version: 1, frames: { desktop: { x: 20, y: 200, w: 20, h: 40, z: 1 } }, props: { label: 'B' } };

const { stackOrder, phoneSetupOf } = await engineImport('phone-order.js');
const onPhone = (sec) => stackOrder(sec.blocks, phoneSetupOf(sec)).map((b) => b.id);

/** The section anew with a text and a button under it. */
function section(block = text()) {
  pageState.store.data.sections = [{ id: 'sec', blocks: [structuredClone(block), structuredClone(button)] }];
  historyState.startAnew();
  return pageState.store.data.sections[0];
}
const of = (sec, id) => sec.blocks.find((b) => b.id === id);
const added = (sec) => sec.blocks.at(-1);

test('a block put in from inside a text lands after the caret\'s line, the text in two around it and the blocks below moved down', async () => {
  const sec = section();
  await blocksState.handleRequestBlock({ sectionId: 'sec', kind: 'table', after: CUT });
  const [first, rest] = sec.blocks;
  const table = added(sec);
  assert.equal(table.type, 'table');
  assert.equal(first.props.html, '<p>one</p>');
  assert.equal(rest.props.html, '<p>two</p>');
  assert.notEqual(rest.id, first.id);
  assert.deepEqual([first.frames.desktop.y, first.frames.desktop.h], [100, 40]);
  assert.deepEqual([table.frames.desktop.x, table.frames.desktop.y, table.frames.desktop.w], [20, 156, 30], 'at the text\'s edge and no wider');
  assert.equal(rest.frames.desktop.y, table.frames.desktop.y + table.frames.desktop.h + 16);
  assert.ok(of(sec, 'below').frames.desktop.y >= rest.frames.desktop.y + 30, 'nothing lies over the text\'s second part');
  historyState.undo();
  await new Promise((done) => { setTimeout(done, 50); });
  const back = pageState.store.data.sections[0];
  assert.deepEqual(back.blocks.map((b) => b.id), ['text', 'below'], 'one undo takes the block and the cut away');
  assert.equal(back.blocks[0].props.html, WORDS);
});

test('once the new block\'s box is fitted, what stands below comes up to it, the space it had kept', async () => {
  const sec = section();
  await blocksState.handleRequestBlock({ sectionId: 'sec', kind: 'table', after: CUT });
  const table = added(sec);
  blocksState.handleNewFitted({ sectionId: 'sec', blockId: table.id, w: 15, h: 50 });
  assert.deepEqual([table.frames.desktop.x, table.frames.desktop.w, table.frames.desktop.h], [20, 15, 50], 'its left edge is kept');
  assert.equal(sec.blocks[1].frames.desktop.y, 156 + 50 + 16);
  const low = section();
  await blocksState.handleRequestBlock({ sectionId: 'sec', kind: 'table', after: { blockId: 'text', h: 80 } });
  blocksState.handleNewFitted({ sectionId: 'sec', blockId: added(low).id, w: 15, h: 1 });
  assert.equal(of(low, 'below').frames.desktop.y, 196 + 1 + 20);
});

test('with nothing after the line, or the words changed since, the block lands under a text left whole', async () => {
  const whole = section();
  await blocksState.handleRequestBlock({ sectionId: 'sec', kind: 'table', after: { blockId: 'text', h: 80 } });
  assert.equal(whole.blocks.length, 3);
  assert.equal(whole.blocks[0].props.html, WORDS);
  assert.equal(added(whole).frames.desktop.y, 196);
  const changed = section();
  const after = blocksState.afterOf({ sectionId: 'sec', after: CUT });
  changed.blocks[0].props.html = '<p>one more</p><p>two</p>';
  blocksState.insertBlock('sec', blocksState.buildBlock('table'), { after });
  assert.equal(changed.blocks.length, 3);
  assert.equal(changed.blocks[0].props.html, '<p>one more</p><p>two</p>');
});

test('the phone\'s own words stay whole in the first part, and the second stands on the desktop alone', async () => {
  const sec = section(text({ phoneProps: { html: '<p>short</p>' } }));
  await blocksState.handleRequestBlock({ sectionId: 'sec', kind: 'table', after: CUT });
  assert.equal(sec.blocks[0].phoneProps.html, '<p>short</p>');
  assert.equal(sec.blocks[0].hideMobile, undefined);
  assert.equal(sec.blocks[1].phoneProps, undefined);
  assert.equal(sec.blocks[1].hideMobile, true);
});

test('a place that names no text of the section is none', () => {
  section();
  assert.equal(blocksState.afterOf({ sectionId: 'sec' }), null);
  assert.equal(blocksState.afterOf({ sectionId: 'sec', after: { blockId: 'gone', h: 10 } }), null);
  assert.equal(blocksState.afterOf({ sectionId: 'sec', after: { blockId: 'text' } }), null);
});

test('a line put in is one undo step, the room it takes with it, and the typing after it is another', () => {
  const sec = section();
  const type = (html) => bridgeState.handleEdit({ sectionId: 'sec', blockId: 'text', props: { html } });
  type('<p>one</p><p>two!</p>');
  const before = historyState.history.length;
  historyState.ownStepNext('edit:text');
  // The room the words take is told before the words.
  bridgeState.handleMove({ sectionId: 'sec', blockId: 'text', frameKey: 'desktop', coalesce: true, frame: { ...sec.blocks[0].frames.desktop, h: 120 } });
  type('<p>one</p><hr><p>two!</p>');
  assert.equal(historyState.history.length, before + 1);
  type('<p>one</p><hr><p>two!!</p>');
  assert.equal(historyState.history.length, before + 2);
});

test('on the phone too, what is put in a text reads after it, where the order goes by keys of its own or by stacks', async () => {
  const card = (id, x, mobileOrder) => ({ id, type: 'text', version: 1, mobileOrder, frames: { desktop: { x, y: 100, w: 30, h: 80, z: 1 } }, props: { html: WORDS } });
  const cards = section();
  cards.blocks = [card('text', 2, 88), card('two', 35, 88.1), card('three', 68, 88.2)];
  await blocksState.handleRequestBlock({ sectionId: 'sec', kind: 'table', after: CUT });
  assert.deepEqual(onPhone(cards), ['text', added(cards).id, cards.blocks[1].id, 'two', 'three']);
  const stacked = section();
  stacked.phoneStacks = [['text', 'below']];
  await blocksState.handleRequestBlock({ sectionId: 'sec', kind: 'table', after: CUT });
  assert.deepEqual(onPhone(stacked), ['text', added(stacked).id, stacked.blocks[1].id, 'below']);
  assert.deepEqual(stacked.phoneStacks, [onPhone(stacked)]);
  const plain = section();
  await blocksState.handleRequestBlock({ sectionId: 'sec', kind: 'table', after: CUT });
  assert.deepEqual(onPhone(plain), ['text', added(plain).id, plain.blocks[1].id, 'below']);
  assert.ok(plain.blocks.every((b) => !b.phonePlace), 'no place of its own where the order holds without one');
});

test('a saved group of blocks put in from a text lands in it as one block does, its places among themselves kept', () => {
  const sec = section();
  const part = (id, x, y) => ({ id, type: 'button', version: 1, frames: { desktop: { x, y, w: 40, h: 50, z: 1 } }, props: { label: id } });
  blocksState.insertBlocks('sec', [part('a', 50, 300), part('b', 10, 360)], 410, [], null, blocksState.afterOf({ sectionId: 'sec', after: CUT }));
  const at = (id) => { const { x, y } = of(sec, id).frames.desktop; return [x, y]; };
  assert.deepEqual([at('a'), at('b')], [[60, 156], [20, 216]]);
  const rest = sec.blocks[1];
  assert.equal(rest.props.html, '<p>two</p>');
  assert.equal(rest.frames.desktop.y, 266 + 16);
  assert.ok(at('below')[1] >= 282 + 30);
  assert.deepEqual(onPhone(sec), ['text', 'a', 'b', rest.id, 'below']);
});

test('a pointer held down on the page stays held as the text it was pressed away from loses the focus', () => {
  const edit = readFileSync(new URL('preview-edit.js', ENGINE_DIR), 'utf8');
  const from = edit.indexOf('  let pointerHeld = false;');
  const heard = {};
  const view = { addEventListener: (name, fn) => { heard[name] = [...(heard[name] ?? []), fn]; } };
  const held = new Function('window', 'activeText', 'report', `${edit.slice(from, edit.indexOf('  /**', edit.indexOf("'pointercancel', 'blur']", from)))}\nreturn () => pointerHeld;`)(view, {}, () => {});
  const tell = (type, target) => heard[type].forEach((fn) => fn({ type, target }));
  tell('pointerdown', {});
  tell('blur', {});
  assert.equal(held(), true);
  tell('blur', view);
  assert.equal(held(), false, 'the window left behind lets it go');
});
