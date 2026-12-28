/**
 * The layout the admin takes from its window (ADR-0041), and what the phone layout's bars and sheet do as the page scrolls and a finger pulls.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BARS, barsAfterScroll, barsSlide, countAlone, layoutOf, opensBeside, pullEnd, sheetHeight, swipeEnd } from '../editor/src/lib/layout.js';

test('a window under 600 px wide or under 500 px high takes the phone layout', () => {
  for (const [width, height, layout] of [
    [390, 844, 'phone'], [599, 900, 'phone'], [830, 390, 'phone'], [640, 325, 'phone'], [320, 256, 'phone'], [1280, 499, 'phone'],
    [600, 500, 'computer'], [820, 1180, 'computer'], [1024, 500, 'computer'], [1440, 900, 'computer'],
  ]) assert.equal(layoutOf({ width, height }), layout, `${width} × ${height}`);
});

test('in the phone layout a destination opens as a sheet under 600 px and beside the page from 600 px', () => {
  assert.equal(opensBeside({ width: 390 }), false);
  assert.equal(opensBeside({ width: 599 }), false);
  assert.equal(opensBeside({ width: 600 }), true);
  assert.equal(opensBeside({ width: 830 }), true);
});

test('Publish shows its count alone in a window under 360 px', () => {
  assert.equal(countAlone({ width: 359 }), true);
  assert.equal(countAlone({ width: 360 }), false);
});

test('a sheet opens over the lower half, a selection\'s settings a little higher, and is pulled up until 48 px of the page are left', () => {
  const room = 844 - BARS.top - BARS.tabs;
  assert.equal(sheetHeight({ room }), 419);
  assert.equal(BARS.top + room - sheetHeight({ room, settings: true }), 316, 'its top at 316 px in a window 844 px high');
  assert.equal(sheetHeight({ room, tall: true }), room - 48);
  assert.equal(sheetHeight({ room, pull: -100 }), 519, 'it grows with the finger');
  assert.equal(sheetHeight({ room, pull: -900 }), room - 48, 'up to its full height');
  assert.equal(sheetHeight({ room, pull: 80 }), 419, 'pulled down it keeps its height, and moves');
  assert.equal(sheetHeight({ room: 136 }), 136, 'and takes the whole of a low window');
});

test('the bars slide only where the page keeps less than 200 px between them', () => {
  assert.equal(barsSlide({ height: 844 }), false);
  assert.equal(barsSlide({ height: 390 }), false);
  assert.equal(barsSlide({ height: 320 }), false);
  assert.equal(barsSlide({ height: 319 }), true);
  assert.equal(barsSlide({ height: 256 }), true);
});

test('app.css draws the bars at the heights the layout counts with', () => {
  const css = readFileSync(new URL('../editor/src/app.css', import.meta.url), 'utf8');
  assert.ok(new RegExp(`\\.phone-bar \\{[^}]*height: ${BARS.top}px;`).test(css), 'the top bar');
  assert.ok(new RegExp(`\\.tab-bar \\{[^}]*height: ${BARS.tabs}px;`).test(css), 'the tab bar');
});

/** The bars after a row of scroll places on a page of one height. */
const scrolled = (tops, max = 2000) => tops.reduce((at, top) => barsAfterScroll(at, { top, max }), { away: false, top: 0, max, up: 0 });

test('the bars leave as the page is scrolled down, and come back on a scroll up of more than 40 px', () => {
  assert.equal(scrolled([30]).away, true);
  assert.equal(scrolled([300, 280]).away, true, 'a nudge up leaves them away');
  assert.equal(scrolled([300, 280, 260]).away, true, '40 px up is still a nudge');
  assert.equal(scrolled([300, 280, 259]).away, false, 'more than 40 px brings them back');
  assert.equal(scrolled([300, 270, 290, 262]).away, true, 'a scroll down between two nudges starts the count again');
  assert.equal(scrolled([300, 0]).away, false, 'they stand at the page\'s top');
});

test('a page that grows or shrinks under the bars is no scroll', () => {
  const away = scrolled([300]);
  assert.equal(barsAfterScroll(away, { top: 180, max: 1880 }).away, true, 'the frame grew as the bars left, and the page was moved by it');
  const back = scrolled([300, 200]);
  assert.equal(barsAfterScroll(back, { top: 320, max: 2120 }).away, false, 'nor does it send them away');
});

test('the bars stay over a page that is hardly longer than its window', () => {
  assert.equal(scrolled([100], 160).away, false);
  assert.equal(scrolled([100], 161).away, true);
});

test('a pull of the sheet\'s tip closes it, leaves it or makes it tall, and a tap changes its height', () => {
  for (const [by, tall, end] of [
    [0, false, 'tall'], [0, true, 'rest'], [5, false, 'tall'],
    [-51, false, 'tall'], [-20, false, 'rest'], [60, false, 'rest'], [71, false, 'closed'],
    [40, true, 'tall'], [71, true, 'rest'], [200, true, 'rest'], [201, true, 'closed'],
  ]) assert.equal(pullEnd({ by, tall }), end, `${by} px, ${tall ? 'tall' : 'at rest'}`);
});

test('a swipe up from the tab bar opens the sheet, or lets go of it', () => {
  assert.equal(swipeEnd({ up: 20, room: 724 }), 'closed');
  assert.equal(swipeEnd({ up: 48, room: 724 }), 'rest');
  assert.equal(swipeEnd({ up: 520, room: 724 }), 'tall');
});
