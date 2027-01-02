/**
 * How a look is chosen from pictures (ADR-0016 decision 3): the form its number of designs gives it, the designs each form draws, where the arrow keys step (lib/look-choice.js),
 * and every choice's designs in their groups with their pictures, their words and, past thirty, the page the gallery's pane draws (design-sources.js).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
// The design sources reach the engine through the editor's alias, which the loader resolves.
import './_svelte-loader.mjs';
import { engineImport } from './_engine.mjs';

const { lookForm, looksShown, stepTo, LOOKS_FEW, LOOKS_PANEL, LOOKS_SHOWN } = await import('../editor/src/lib/look-choice.js');
const { PREVIEW_BLOCK, SAME_DESIGN, blockDesigns, blockPreview, calendarDesignSource, footerPresetSource, lookFamilies, looksFound, phoneDesignOf, phoneSource, pictureList, toTopDesignSource } = await import('../editor/src/lib/design-sources.js');
const { FOOTER_PRESETS } = await engineImport('footer-presets.js');
const { BLOCK_DESIGNS } = await engineImport('block-designs.js');
const { PHONE_DESIGNS } = await engineImport('push-model.js');

const list = (n) => Array.from({ length: n }, (_, i) => ({ id: `d${i}` }));
const ids = (items) => items.map((d) => d.id);
const SOME = list(11);

test('the number of designs gives the form: no row for one, every picture to six, five and «See all» to thirty, the one in use and the gallery past that', () => {
  assert.deepEqual([0, 1].map(lookForm), ['none', 'none']);
  assert.deepEqual([2, LOOKS_FEW].map(lookForm), ['all', 'all']);
  assert.deepEqual([LOOKS_FEW + 1, LOOKS_PANEL].map(lookForm), ['some', 'some']);
  assert.equal(lookForm(LOOKS_PANEL + 1), 'gallery');
  assert.deepEqual([LOOKS_FEW, LOOKS_SHOWN, LOOKS_PANEL], [6, 5, 30]);
});

test('each form draws its designs: all, the first five or the one in use and the first four, or the one in use alone', () => {
  assert.deepEqual(looksShown(list(1), 'd0'), []);
  assert.deepEqual(ids(looksShown(list(6), 'd5')), ids(list(6)));
  assert.deepEqual(ids(looksShown(SOME, 'd4')), ['d0', 'd1', 'd2', 'd3', 'd4']);
  assert.deepEqual(ids(looksShown(SOME, 'd8')), ['d8', 'd0', 'd1', 'd2', 'd3']);
  assert.deepEqual(ids(looksShown(SOME, 'gone')), ['d0', 'd1', 'd2', 'd3', 'd4'], 'a design no longer listed shows the first');
  assert.deepEqual(ids(looksShown(list(41), 'd20')), ['d20']);
  assert.deepEqual(looksShown(list(41), null), []);
});

test('the five already drawn stay where they stand while the design in use is among them', () => {
  const kept = ids(looksShown(SOME, 'd8'));
  assert.deepEqual(ids(looksShown(SOME, 'd2', kept)), kept, 'a press on one of them moves none');
  assert.deepEqual(ids(looksShown(SOME, 'd9', kept)), ['d9', 'd0', 'd1', 'd2', 'd3'], 'a design outside them draws them anew');
  assert.deepEqual(ids(looksShown(SOME, 'd2', ['d2', 'gone', 'd0', 'd1', 'd3'])), ['d0', 'd1', 'd2', 'd3', 'd4'], 'and so does one that is gone');
});

test('the arrow keys step along the line, to the nearest picture in the line over or under, and to the ends', () => {
  // Two groups of pictures, three to a line: 0 1 2 / 3 4, then 5 6 under the next name, with names of one line and of two.
  const box = (col, top, height = 80) => ({ left: col * 110, width: 100, top, bottom: top + height });
  const boxes = [box(0, 0), box(1, 0, 96), box(2, 0), box(0, 110), box(1, 110), box(0, 240), box(1, 240)];
  const step = (key, at) => stepTo(key, at, boxes);
  assert.deepEqual([step('ArrowRight', 2), step('ArrowLeft', 3), step('ArrowLeft', 0), step('ArrowRight', 6)], [3, 2, -1, -1]);
  assert.deepEqual([step('ArrowDown', 1), step('ArrowDown', 2), step('ArrowDown', 4), step('ArrowDown', 5)], [4, 4, 6, -1]);
  assert.deepEqual([step('ArrowUp', 6), step('ArrowUp', 4), step('ArrowUp', 1)], [4, 1, -1]);
  assert.deepEqual([step('Home', 4), step('End', 4), step('Home', 0), step('End', 6)], [0, 6, -1, -1]);
  assert.deepEqual([step('Enter', 1), stepTo('ArrowRight', -1, boxes)], [-1, -1], 'no other key steps, and none from outside the pictures');
});

const pictureFile = (url) => new URL(`../template${url}`, import.meta.url);
const CHOICES = {
  'footer presets': footerPresetSource(),
  'back to top': toTopDesignSource(),
  calendar: calendarDesignSource(),
  'calendar to add': calendarDesignSource({ mode: 'add' }),
  'calendar on phones': calendarDesignSource({ mode: 'phone', design: 'departures', props: { design: 'departures' } }),
  'calendar pop-up': calendarDesignSource({ mode: 'card' }),
  ...Object.fromEntries(Object.keys(BLOCK_DESIGNS).map((type) => [type, blockDesigns(type)])),
  ...Object.fromEntries(Object.keys(PHONE_DESIGNS).map((type) => [`${type} on phones`, { ...blockDesigns(type), picture: blockDesigns(type).phonePicture }])),
};

test('every design of every choice has its name, its words and a picture that is a file', () => {
  for (const [name, source] of Object.entries(CHOICES)) {
    const looks = pictureList(source);
    assert.ok(looks.length > 0, name);
    assert.equal(new Set(ids(looks)).size, looks.length, `${name}: each design once`);
    for (const look of looks) {
      assert.ok(look.name && look.about, `${name}: ${look.id} has a name and words`);
      assert.ok(existsSync(pictureFile(look.picture)), `${name}: ${look.id} has no picture at ${look.picture}`);
    }
  }
  assert.deepEqual(ids(pictureList(CHOICES['footer presets'])), FOOTER_PRESETS);
});

test('a choice that opens the gallery has a page of its own content for the pane to draw', () => {
  // The block sources take theirs where they are chosen (menu/design-choice.js), from blockPreview.
  for (const [name, source] of Object.entries(CHOICES)) {
    if (lookForm(pictureList(source).length) !== 'gallery' || BLOCK_DESIGNS[name]) continue;
    assert.ok(source.preview?.head && source.preview.width, name);
    const [look] = pictureList(source).slice(-1);
    const [drawn] = source.preview.page(look.id, {}).sections[0].blocks;
    assert.equal(drawn.id, PREVIEW_BLOCK);
    assert.equal(name.endsWith('phones') ? drawn.props.phoneView : drawn.props.design, look.id, `${name}: the design chosen is the one drawn`);
  }
});

test('the pane draws a block shown on phones only, or hidden on them, in the design chosen and never in its phone design', () => {
  const type = 'contact';
  const designs = blockDesigns(type);
  const block = { id: 'b1', type, version: 1, hideDesktop: true, hideMobile: true, props: { phoneDesign: 'icons' }, frames: { desktop: { x: 10, y: 0, w: 80, h: 300 } } };
  const [drawn] = blockPreview({ block, designs }).page('lines', {}, null).sections[0].blocks;
  assert.deepEqual([drawn.hideDesktop, drawn.hideMobile], [false, false]);
  assert.equal(drawn.props[designs.prop], 'lines');
  assert.equal('phoneDesign' in drawn.props, false);
});

test('a phone\'s designs have «Same» first, in words with the name of the desktop\'s design, and a design no longer listed counts as the same', () => {
  const designs = blockDesigns('contact');
  const looks = pictureList(phoneSource(designs, 'Lines'));
  assert.equal(looks.length, pictureList(designs).length + 1);
  assert.equal(looks[0].id, SAME_DESIGN);
  assert.equal(looks[0].words[1], 'Lines');
  assert.equal(phoneDesignOf(designs, {}), SAME_DESIGN);
  assert.equal(phoneDesignOf(designs, { phoneDesign: 'icons' }), 'icons');
  assert.equal(phoneDesignOf(designs, { phoneDesign: 'no-such-design' }), SAME_DESIGN);
});

test('the search and «Show» narrow the groups, and a group with nothing left is not drawn', () => {
  const source = CHOICES.calendar;
  const all = lookFamilies(source);
  const shape = (groups) => groups.map((f) => [f.family, ids(f.designs)]);
  assert.deepEqual(shape(looksFound(source, {})), shape(all));
  const one = looksFound(source, { show: all[1].family });
  assert.deepEqual(one.map((f) => f.family), [all[1].family]);
  const look = all[1].designs[0];
  const found = looksFound(source, { query: look.name.toUpperCase() });
  assert.ok(found.some((f) => f.designs.some((d) => d.id === look.id)), 'found by its name, whatever the case');
  assert.ok(found.every((f) => f.designs.length));
  assert.deepEqual(looksFound(source, { query: 'no such design' }), []);
});
