/**
 * A drag the browser breaks off ends there: its listeners are gone, and at most one undo step is written.
 * The drags run as their modules write them, each cut out with stand-ins for what it draws on.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ENGINE_DIR } from './_engine.mjs';
import { followPointer } from '../editor/src/lib/follow-pointer.js';
import { sortStops, pointerAt } from '../editor/src/lib/gradient-stops.js';

const engine = (name) => readFileSync(new URL(name, ENGINE_DIR), 'utf8');
const editor = (name) => readFileSync(new URL(`../editor/src/${name}`, import.meta.url), 'utf8');

/** An element that is pressed: its listeners by kind, and how many stand. */
function pressed() {
  const heard = new Map();
  const on = (type) => heard.get(type) ?? heard.set(type, new Set()).get(type);
  return {
    setPointerCapture() {},
    closest: () => ({ getBoundingClientRect: () => ({ left: 0, width: 100 }) }),
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 100 }),
    addEventListener(type, run, { signal } = {}) {
      on(type).add(run);
      signal?.addEventListener('abort', () => on(type).delete(run));
    },
    removeEventListener(type, run) { on(type).delete(run); },
    send(type, x, more = {}) { for (const run of [...on(type)]) run({ type, button: 0, pointerId: 1, currentTarget: this, clientX: x, clientY: 0, preventDefault() {}, stopPropagation() {}, ...more }); },
    get held() { return ['pointermove', 'pointerup', 'pointercancel'].reduce((sum, type) => sum + on(type).size, 0); },
  };
}

/** The listener `source` puts on `name` for a press, its words from there to the line that closes it. */
function pressOn(source, name) {
  const start = source.indexOf(`${name}.addEventListener('pointerdown', (event) => {`);
  assert.ok(start > 0, `a press on ${name} is heard`);
  const indent = /[ ]*$/.exec(source.slice(0, start))[0];
  return source.slice(start, source.indexOf('\n', source.indexOf(`\n${indent}}`, start) + 1));
}

/** A function a component writes, its words. */
function functionOf(source, name) {
  const start = source.indexOf(`\n  function ${name}(`) + 1;
  assert.ok(start > 0, `the component has ${name}`);
  return source.slice(start, source.indexOf('\n  }\n', start) + 4);
}

/** Runs `body` with these names in reach and gives what it returns. */
const run = (names, body) => new Function(...Object.keys(names), body)(...Object.values(names));

/** A drag begun, moved and ended by `last`, and then the pointer moving on with nothing pressed: what `read` says at each, and the listeners left. */
function drag(el, last, read) {
  if (!el.begun) el.send('pointerdown', 0);
  const said = [];
  for (const [type, x] of [['pointermove', 30], [last, 30], ['pointermove', 70]]) {
    el.send(type, x);
    said.push(read());
  }
  assert.equal(el.held, 0, `${last}: no listener is left`);
  return said;
}

test('the side menu\'s edge goes back to where it was, and only a lifted pointer tells the width', () => {
  for (const [last, widths, told] of [['pointercancel', ['280px', '250px', '250px'], []], ['pointerup', ['280px', '280px', '280px'], [280]]]) {
    const grip = pressed();
    const posted = [];
    let width = '';
    run({
      grip, rightSide: false, signal: new AbortController().signal, site: { nav: { style: { width: 250 } } }, clampSideWidth: (w) => w, location: { origin: '' },
      document: { body: { style: { setProperty: (name, value) => { width = value; } } } }, window: { parent: { postMessage: (msg) => posted.push(msg.width) } },
    }, pressOn(engine('nav.js'), 'grip'));
    assert.deepEqual(drag(grip, last, () => width), widths, last);
    assert.deepEqual(posted, told, last);
  }
});

test('a block being turned goes back to its angle, and only a lifted pointer tells the turn', () => {
  for (const [last, turned, told] of [['pointercancel', '', []], ['Escape', '', []], ['pointerup', 'rotate(90deg)', [90]]]) {
    const rotHandle = pressed();
    let escape = null;
    const posted = [];
    const style = { transform: '', setProperty() {} };
    run({
      rotHandle, el: { style, getBoundingClientRect: () => ({ left: 0, top: 0, width: 60, height: 60 }) }, block: { id: 'b', frames: { desktop: { x: 0 } } }, host: {}, section: {}, multiIds: new Set(),
      markActiveVisual() {}, selectBlock() {}, placeToolbar() {}, post: (msg) => posted.push(msg), window: {}, location: {},
      escapeEnds: (el, cancel) => { escape = cancel; return () => { escape = null; }; },
    }, pressOn(engine('preview-edit.js'), 'rotHandle'));
    // From straight left of the middle to straight above it, and then on.
    rotHandle.send('pointerdown', 0, { clientY: 30 });
    rotHandle.send('pointermove', 30);
    assert.equal(style.transform, 'rotate(90deg)');
    if (last === 'Escape') escape(); else rotHandle.send(last, 30);
    assert.equal(escape, null, `${last}: Escape is let go of`);
    rotHandle.send('pointermove', 60, { clientY: 30 });
    assert.equal(style.transform, turned, last);
    assert.equal(rotHandle.held, 0, `${last}: no listener is left`);
    assert.deepEqual(posted.map((msg) => msg.frame.rot), told, last);
  }
});

test('the colour field on the canvas stops where it is broken off', () => {
  for (const last of ['pointercancel', 'pointerup']) {
    const area = pressed();
    const read = run({ area }, `let s = 0; let v = 0; const commit = () => {};\n${pressOn(engine('color-picker.js'), 'area')}\nreturn () => s;`);
    assert.deepEqual(drag(area, last, read), [0.3, 0.3, 0.3], last);
  }
});

test('a colour\'s handle on a gradient\'s bar stops where it is broken off, and the whole drag is one undo step', () => {
  const source = editor('section/BackgroundEditor.svelte');
  for (const last of ['pointercancel', 'pointerup']) {
    const handle = pressed();
    const stops = { stops: [{ color: 'a', at: 0 }, { color: 'b', at: 20 }, { color: 'c', at: 90 }] };
    const steps = new Set();
    const press = run({ window: handle, followPointer, sortStops, pointerAt, mutateGradient: (bg, i, key, change) => { steps.add(key); change(stops); } },
      `let handleDrag = null;\n${['setGradAt', 'sortGradStops', 'startHandleDrag'].map((name) => functionOf(source, name)).join('\n')}\nreturn startHandleDrag;`);
    const begin = () => press({ keyPrefix: 'section', keyId: 's' }, { button: 0, pointerId: 1, currentTarget: handle, preventDefault() {}, stopPropagation() {} }, 0, 0);
    const read = () => stops.stops.map((stop) => `${stop.color}${stop.at}`).join(' ');
    handle.begun = true;
    begin();
    handle.send(last, 0);
    assert.equal(steps.size, 0, `${last}: a press with no movement writes nothing`);
    begin();
    assert.deepEqual(drag(handle, last, read), ['a30 b20 c90', 'b20 a30 c90', 'b20 a30 c90'], `${last}: past another colour, and sorted as it ends`);
    assert.equal(steps.size, 1, `${last}: one step`);
  }
});

test('the picture editor\'s frame and its crop handle stop where they are broken off, each one gesture', () => {
  const source = editor('lib/PictureEditor.svelte');
  for (const [name, more] of [['startMove', []], ['startCrop', [{ x: 1, y: 1 }]]]) {
    for (const last of ['pointercancel', 'pointerup']) {
      const stage = pressed();
      let style = { x: 0, y: 0 };
      let ends = 0;
      const press = run({
        window: stage, followPointer, boxEl: {}, win: {}, style: { x: 0, y: 0 }, tools: {}, stageEl: { focus() {} }, pointAt: (e) => ({ x: e.clientX, y: 0 }), movedFrame: (win, x) => ({ x }),
        beginCrop: () => ({ free: true, from: {}, patch: (to) => ({ style: to }) }), croppedWindow: ({ point }) => ({ x: point.x }),
        ed: { changePicture: (patch) => { style = patch.style; }, endPictureGesture: () => { ends++; } },
      }, `let cropping = null;\n${functionOf(source, name)}\nreturn ${name};`);
      press({ button: 0, pointerId: 1, currentTarget: stage, clientX: 0, preventDefault() {}, stopPropagation() {} }, ...more);
      stage.begun = true;
      assert.deepEqual(drag(stage, last, () => style.x), [30, 30, 30], `${name}, ${last}`);
      assert.equal(ends, 1, `${name}, ${last}: one gesture`);
    }
  }
});
