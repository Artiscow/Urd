/**
 * The measure of a section's blocks for its space (space-measure.js) and the bands over it (space-band.js), on stand-ins for the page's elements.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { engineImport } from './_engine.mjs';

const body = new Set();
const observers = [];
globalThis.document = { body: { classList: { contains: (name) => body.has(name) } }, createElement: () => element() };
globalThis.getComputedStyle = (el) => ({ minHeight: el.minHeight ?? '0px' });

const { drawnSection, spaceMeasure } = await engineImport('space-measure.js');
const { drawSpaceBands } = await engineImport('space-band.js');

globalThis.ResizeObserver = class {
  constructor(changed) { this.changed = changed; observers.push(this); }
  seen = [];
  observe(el) { this.seen.push(el); }
  disconnect() { this.seen = []; }
};

/** An element with children by the selector they answer to. */
function element(parts = {}) {
  const names = new Set();
  const el = {
    isConnected: true, children: [], dataset: {}, attributes: {}, style: {}, ...parts,
    classList: { contains: (name) => names.has(name), add: (name) => names.add(name), remove: (name) => names.delete(name) },
    setAttribute(name, value) { el.attributes[name] = value; },
    append(child) { child.remove = () => { el.children.splice(el.children.indexOf(child), 1); }; el.children.push(child); },
    querySelector: (selector) => parts.find?.(selector) ?? el.children.find((child) => selector.endsWith(`.${child.className?.split(' ')[1]}`)) ?? null,
    querySelectorAll: (selector) => parts.all?.(selector) ?? [],
  };
  return el;
}
/** A drawn block: its content's height, what lies open in it, and the parts it holds by selector. */
const drawnBlock = (id, content, { open = 0, holds = '' } = {}) => element({
  dataset: { blockId: id },
  offsetWidth: 500,
  offsetHeight: content,
  children: [{ matches: () => false, scrollHeight: content }],
  find: (selector) => (holds && selector.includes(holds) ? {} : null),
  all: (selector) => (open && selector === 'details[open]' ? [{ offsetHeight: open + 40, querySelector: () => ({ offsetHeight: 40 }) }] : []),
});
function host(blocks, more = {}) {
  const canvas = element({ clientWidth: 1000, all: () => blocks });
  return element({ minHeight: '400px', find: (selector) => (selector.endsWith('.urd-canvas') ? canvas : null), all: () => blocks, ...more });
}
const block = (id, type, more = {}) => ({ id, type, frames: { desktop: { x: 0, y: 0, w: 50, h: 100 } }, ...more });

test('a block is measured as a visitor sees it: an opened question closed, one still loading and an image by their frames', () => {
  const section = { id: 's', blocks: [block('faq', 'faq'), block('late', 'faq'), block('image', 'image', { height: { mode: 'own' } }), block('text', 'text', { height: { mode: 'own' } }), { id: 'phone', type: 'text', frames: {} }] };
  const drawn = drawnSection(host([drawnBlock('faq', 300, { open: 120 }), drawnBlock('late', 20, { holds: 'aria-busy' }), drawnBlock('image', 900), drawnBlock('text', 150), drawnBlock('phone', 10)]), section);
  assert.deepEqual(drawn, { height: 400, blocks: { faq: { w: 50, h: 180, follows: true }, late: { w: 50, h: null, follows: true }, image: { w: 50, h: null, follows: false }, text: { w: 50, h: 150, follows: false } } });
});

test('content that fits in its frame is told as the frame, so a frame made smaller is not grown back', () => {
  const section = { id: 's', blocks: [block('map', 'map', { height: { mode: 'own' } })] };
  assert.equal(drawnSection(host([drawnBlock('map', 100)]), section).blocks.map.h, null);
});

test('a section in its phone layout, or in the phone view, has no desktop measure', () => {
  const at = host([]);
  at.classList.add('urd-handoff');
  assert.equal(drawnSection(at, { blocks: [] }), null);
  body.add('urd-mobile');
  assert.equal(drawnSection(host([]), { blocks: [] }), null);
  body.clear();
});

test('only the section followed is told, at once and again when a height changes, and the phone view keeps what was told', async () => {
  const told = [];
  const measured = spaceMeasure((id, drawn) => told.push([id, drawn?.blocks.a?.h ?? null]));
  const section = { id: 's', blocks: [block('a', 'text', { height: { mode: 'own' } })] };
  const a = drawnBlock('a', 150);
  measured.drawn(host([a]), section);
  assert.equal(observers.length, 0, 'no section is followed yet');
  measured.follow('s');
  measured.drawn(host([a]), { ...section, id: 'other' });
  assert.equal(observers.length, 0);
  measured.drawn(host([a]), section);
  const [sizes] = observers;
  const settle = async () => { sizes.changed(); await new Promise((done) => setTimeout(done, 90)); };
  sizes.changed();
  assert.deepEqual(told, [['s', 150]]);
  await settle();
  assert.equal(told.length, 1, 'the same heights are not told again');
  a.children[0].scrollHeight = 170;
  await settle();
  body.add('urd-mobile');
  await settle();
  body.clear();
  assert.deepEqual(told, [['s', 150], ['s', 170]]);
  body.add('urd-mobile');
  measured.follow('s');
  measured.drawn(host([a]), section);
  sizes.changed();
  body.clear();
  assert.equal(told.length, 2, 'nor is anything told where the section is opened in the phone view');
  measured.follow();
  assert.deepEqual(sizes.seen, []);
});

test('each side has one band, as high as its space, a line where there is none, and nothing where blocks reach past the edge', () => {
  const at = element();
  const bands = () => at.children.map((band) => [band.className, band.style.height]);
  drawSpaceBands(at, { top: 64, bottom: 32 });
  drawSpaceBands(at, { top: 96, bottom: 32 });
  assert.deepEqual(bands(), [['urd-space-band urd-space-top', '96px'], ['urd-space-band urd-space-bottom', '32px']]);
  assert.equal(at.children[0].attributes['aria-hidden'], 'true');
  assert.equal(at.children[1].style.bottom, '0px');
  drawSpaceBands(at, { bottom: 96, under: 32 });
  assert.deepEqual([at.children.length, at.children[0].style.height, at.children[0].style.bottom], [1, '96px', '-64px'], 'a space to choose starts under the blocks and reaches past the foot');
  drawSpaceBands(at, { top: 0 });
  assert.deepEqual(bands(), [['urd-space-band urd-space-top', '0px']]);
  drawSpaceBands(at, { top: -8 });
  assert.deepEqual(bands(), []);
});
