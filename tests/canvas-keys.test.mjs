/**
 * The canvas's keys and presses (preview-edit.js) run as the module writes them, each part cut out with stand-ins for what it draws on.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ENGINE_DIR, engineImport } from './_engine.mjs';

const source = readFileSync(new URL('preview-edit.js', ENGINE_DIR), 'utf8');
const { groupDelta, alignInSection } = await engineImport('selection.js');
const { layerStep, layerChanges } = await engineImport('layer-order.js');

/** The source from `start` to the line that closes it, `end`. */
function cut(start, end) {
  const from = source.indexOf(start);
  assert.ok(from > 0, start);
  return source.slice(from, source.indexOf(end, from) + end.length);
}

/** Runs `body` with `names` in reach, every other name a function that does nothing; `put` holds what it set. */
function run(names, body) {
  const noop = () => {};
  const scope = new Proxy(names, { has: (t, k) => typeof k === 'string' && !(k in globalThis && !(k in t)), get: (t, k) => (k === Symbol.unscopables ? undefined : k in t ? t[k] : noop) });
  return new Function('scope', `with (scope) { ${body} }`)(scope);
}

class Element { closest() { return null; } }
class HTMLElement extends Element {}

/** The canvas with one block at x 33.33 on a surface `width` px wide, its keys heard; `press` sends one. */
function canvas({ clean = false, set = [], width = 1200 } = {}) {
  const posted = [];
  const done = [];
  const ctx = (id, x) => ({ block: { id, frames: { desktop: { x, y: 10, w: 30, h: 40 } } }, section: { id: 's' }, grid: { size: 8 }, host: {} });
  const blocks = { a: { _urdCtx: ctx('a', 33.33) }, b: { _urdCtx: ctx('b', 2) } };
  let heard = null;
  run({
    Element, HTMLElement, window: { addEventListener: (type, fn) => { heard = fn; } }, clamp: (v, a, b) => Math.min(Math.max(v, a), b), groupDelta,
    document: { body: { classList: { contains: () => clean } }, querySelector: () => blocks.a, addEventListener() {} },
    isMobile: () => false, lastPointer: null, selectedBlockId: 'a', multiIds: new Set(set), clipboard: { kind: 'blocks' }, selectedEls: () => set.map((id) => blocks[id]), settleFrames: () => null,
    canvasOf: () => ({ clientWidth: width }), yFloor: () => -Infinity, post: (msg) => posted.push(msg),
    ...Object.fromEntries(['pasteClipboard', 'deleteSelection', 'copySelection', 'duplicateBlock', 'duplicateSelection', 'copyBlockStyle', 'pasteBlockStyle', 'selectBlock', 'openBlockMenuAt'].map((name) => [name, () => done.push(name)])),
    bumpBlockZ: (host, section, block, el, dir, one) => done.push('bumpBlockZ', `${dir}${one ? ' one layer' : ''}`),
  }, `${cut('const bracketOf = ', ';\n')}${cut("// The keys on a selected block or set, never in text or fields", '\n});')}`);
  const press = (key, more = {}) => heard({ key, target: {}, preventDefault() { done.push('kept'); }, ...more });
  return { press, posted, done, blocks };
}

const CHANGES = [['Delete'], ['Backspace'], ['v', { ctrlKey: true }], ['x', { ctrlKey: true }], ['c', { ctrlKey: true }], ['d', { ctrlKey: true }], ['v', { ctrlKey: true, altKey: true }], ['ArrowUp', { ctrlKey: true, shiftKey: true }], [']', { ctrlKey: true }], ['ArrowLeft'], ['/']];

test('no key in the Clean view changes a block that is out of sight, and the browser keeps its own', () => {
  for (const set of [[], ['a', 'b']]) {
    for (const [key, more] of CHANGES) {
      const shown = canvas({ set });
      shown.press(key, more);
      assert.ok(shown.posted.length + shown.done.length, `${key} works while the handles are shown`);
      const clean = canvas({ clean: true, set });
      clean.press(key, more);
      assert.deepEqual([clean.posted, clean.done], [[], []], `${key}, ${set.length} in the set`);
    }
  }
});

test('the arrows move a block by the grid\'s own step and by one pixel, and back to where it was', () => {
  for (const width of [360, 1200, 2560]) {
    for (const [more, px] of [[{}, 8], [{ shiftKey: true }, 1]]) {
      const c = canvas({ width });
      c.press('ArrowRight', more);
      const moved = (c.blocks.a._urdCtx.block.frames.desktop.x - 33.33) * width / 100;
      assert.ok(Math.abs(moved - px) <= 0.01 * width / 100, `${px} px at ${width}: ${moved}`);
      c.press('ArrowLeft', more);
      assert.equal(c.blocks.a._urdCtx.block.frames.desktop.x, 33.33, `back at ${width}`);
      const set = canvas({ width, set: ['a', 'b'] });
      set.press('ArrowRight', more);
      assert.deepEqual(set.posted.map((msg) => Math.sign(msg.frame.x - (msg.blockId === 'a' ? 33.33 : 2))), [1, 1], `a set at ${width}`);
    }
  }
});

test('Ctrl+D from a panel copies the whole set, and a new block takes the set\'s place', () => {
  const asked = [];
  const names = (set) => ({
    selectedBlockId: 'a', multiIds: new Set(set), document: { body: { classList: { contains: () => false } }, querySelector: () => ({ _urdCtx: { section: {}, block: {} } }) },
    duplicateSelection: () => asked.push('set'), duplicateBlock: () => asked.push('block'),
  });
  const body = cut('function duplicateSelected() {', '\n}');
  run(names([]), `${body}\nduplicateSelected();`);
  run(names(['a', 'b']), `${body}\nduplicateSelected();`);
  assert.deepEqual(asked, ['block', 'set']);
  // A set left standing beside a new block would be what Delete takes.
  for (const name of ['duplicateBlock', 'placeBlock']) {
    const fn = cut(`function ${name}(`, '\n}');
    assert.ok(fn.indexOf('clearMulti();') > 0 && fn.indexOf('clearMulti();') < fn.indexOf('selectedBlockId ='), name);
  }
});

test('a block is dragged, sized and turned with the main button alone', () => {
  const body = cut('function wireDrag(handle, kind, opts = {}) {', '\n      handle.setPointerCapture(event.pointerId);');
  const turn = cut("rotHandle.addEventListener('pointerdown', (event) => {", '\n      rotHandle.setPointerCapture(event.pointerId);');
  for (const button of [0, 1, 2]) {
    let captured = 0;
    let hear = null;
    const handle = { addEventListener: (type, fn) => { hear = fn; }, setPointerCapture() { captured += 1; } };
    run({ multiIds: new Set(), block: { id: 'a' } }, `${body} }); }\nreturn wireDrag;`)(handle, 'move');
    hear({ button, pointerId: 1, preventDefault() {}, stopPropagation() {} });
    run({ rotHandle: handle, multiIds: new Set(), block: { id: 'a' } }, `${turn} });`);
    hear({ button, pointerId: 1, preventDefault() {}, stopPropagation() {} });
    assert.equal(captured, button === 0 ? 2 : 0, `button ${button}`);
  }
});

test('Escape ends every drag on the canvas, and reaches nothing under it', () => {
  const heard = new Map();
  let ended = 0;
  let focused = 0;
  const el = { isConnected: true };
  const escapeEnds = run({ window: { focus: () => { focused += 1; } }, document: { hasFocus: () => focused > 0, addEventListener: (type, fn) => heard.set(type, fn), removeEventListener: (type, fn) => { if (heard.get(type) === fn) heard.delete(type); } } }, `${cut('function escapeEnds(el, cancel) {', '\n}')}\nreturn escapeEnds;`);
  const unhear = escapeEnds(el, () => { ended += 1; });
  assert.equal(focused, 1, 'the page takes the focus from the admin');
  const stopped = [];
  const key = (name) => heard.get('keydown')({ key: name, preventDefault: () => stopped.push('browser'), stopPropagation: () => stopped.push('page') });
  key('a');
  assert.deepEqual([ended, stopped], [0, []]);
  key('Escape');
  assert.deepEqual([ended, stopped], [1, ['browser', 'page']]);
  unhear();
  assert.equal(heard.size, 0);
  // A block drawn anew under the drag leaves Escape to the page.
  escapeEnds(el, () => { ended += 1; });
  assert.equal(focused, 1, 'a page with the focus keeps it');
  el.isConnected = false;
  key('Escape');
  assert.deepEqual([ended, stopped.length, heard.size], [1, 2, 0]);
  // Each drag that holds the pointer hears it, and lets go of it as it ends.
  for (const [name, end] of [['startSelectionDrag', '\n}'], ['flowDrag', '\n  }'], ['cellResize', '\n  }'], ['mobileDrag', '\n  }'], ['wireDrag', '\n  }']]) {
    const body = cut(`function ${name}(`, end);
    const heardHere = body.match(/const unhearEscape = escapeEnds\(/g)?.length ?? 0;
    assert.equal(heardHere, name === 'wireDrag' ? 2 : 1, `${name} hears Escape`);
    assert.ok((body.match(/\bunhearEscape\(\);/g)?.length ?? 0) >= heardHere, `${name} lets go of it`);
  }
});

test('a drag broken off draws the blocks back before the pinning measures them, and a press that moved nothing draws nothing', () => {
  for (const moves of [0, 1]) {
    const order = [];
    const on = {};
    const handle = { setPointerCapture() {}, addEventListener: (type, fn) => { on[type] = fn; }, removeEventListener() {} };
    const el = { closest: () => ({}), _urdCtx: { section: {} } };
    const frames = [{ id: 'a', x: 10, y: 0, w: 20, h: 40 }, { id: 'b', x: 40, y: 0, w: 20, h: 40 }];
    let escape = null;
    const start = run({
      CSS: { escape: String }, selectionItems: () => frames, selectedEls: () => [el, el], canvasOf: () => ({ getBoundingClientRect: () => ({ width: 1000 }) }), settleFrames: () => null, groupDelta: (items, dx, dy) => ({ dx, dy }),
      document: { querySelector: () => el }, drawFrame: (_, frame) => order.push(frame.x), suspendSticky: () => order.push('let go'), resumeSticky: () => order.push('pin'),
      escapeEnds: (_, cancel) => { escape = cancel; return () => {}; },
    }, `${cut('function startSelectionDrag(', '\n}')}\nreturn startSelectionDrag;`);
    start({ button: 0, isPrimary: true, pointerId: 1, clientX: 0, clientY: 0, currentTarget: handle, preventDefault() {}, stopPropagation() {} });
    if (moves) on.pointermove({ clientX: 50, clientY: 0 });
    escape();
    assert.deepEqual(order, moves ? ['let go', 15, 45, 10, 40, 'pin'] : ['let go', 'pin']);
  }
  assert.match(cut('function wireDrag(', '\n  }'), /const onCancel = \(\) => \{[^]*?if \(started\) \{\s+drawFrame\(el, block\.frames\[frameKey\] \?\? orig\);[^}]*\}\s+dropSticky\(\);/);
});

test('Ctrl+] and Ctrl+[ move the block one layer, on a keyboard without the brackets by the keys at their place, and a key that is the browser\'s stays its own', () => {
  const layers = (key, more) => { const c = canvas(); c.press(key, { ctrlKey: true, ...more }); return c.done.join(' '); };
  assert.equal(layers(']', { code: 'BracketRight' }), 'kept bumpBlockZ 1 one layer');
  assert.equal(layers('[', { code: 'BracketLeft' }), 'kept bumpBlockZ -1 one layer');
  assert.equal(layers(']', { code: 'Digit9', altKey: true }), 'kept bumpBlockZ 1 one layer', 'AltGr and 9');
  assert.equal(layers('å', { code: 'BracketLeft' }), 'kept bumpBlockZ -1 one layer', 'a Norwegian keyboard');
  assert.equal(layers('Dead', { code: 'BracketRight' }), 'kept bumpBlockZ 1 one layer');
  assert.equal(layers('¨', { code: 'BracketRight' }), 'kept bumpBlockZ 1 one layer', 'an accent the browser gives as itself');
  assert.equal(layers('+', { code: 'BracketRight' }), '', 'the browser\'s zoom on a German keyboard');
  assert.equal(layers('ArrowUp', { shiftKey: true }), 'kept bumpBlockZ 1');
  assert.equal(layers(']', { ctrlKey: false }), '');
});

test('a layer step on the desktop is an undo step of its own, and a press that changes no layer writes none', () => {
  const posted = [];
  const block = { id: 'a', frames: { desktop: { z: 1 } } };
  const section = { id: 's', blocks: [block, { id: 'b', frames: { desktop: { z: 1 } } }] };
  const el = { style: { setProperty() {} } };
  const bump = run({ layerStep, layerChanges, makeId: (kind) => `${kind}-${posted.length}`, post: (msg) => posted.push(msg) }, `${cut('function bumpBlockZ(', '\n}')}; return bumpBlockZ;`);
  bump({ querySelector: () => el }, section, block, el, 1);
  bump({ querySelector: () => el }, section, block, el, 1);
  assert.deepEqual(posted.map((m) => [m.blockId, m.frame.z]), [['a', 2]], 'in front already at the second press');
  bump({ querySelector: () => el }, section, block, el, -1, true);
  assert.equal(new Set(posted.map((m) => m.groupKey)).size, 2);
});

test('«Align» reckons with the height a block is drawn at, where that is less than its frame', () => {
  const moved = [];
  const align = run({ alignInSection, settleFrames: () => null, shownHeight: () => 40, canvasOf: () => ({ clientHeight: 400 }), applySelectionMoves: (moves) => moved.push(...moves) }, `${cut('function alignBlock(', '\n}')}; return alignBlock;`);
  align({}, {}, { id: 'a', frames: { desktop: { x: 0, y: 0, w: 30, h: 100 } } }, {}, 'bottom');
  assert.deepEqual(moved, [{ id: 'a', y: 360 }]);
});
