/**
 * The layout the admin takes from its window (ADR-0041), what the phone layout's bars and the sheet do as the page scrolls and a finger pulls,
 * and what gives way in the tablet layout.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BARS, COMPUTER_BAR, TABLET_BAR, barsAfterScroll, barsSlide, computerBar, countAlone, dockFits, fitsComputer, layoutOf, layoutWaits, layoutsFor, leftOpen, openOver, opensBeside, pageIsWide, pullEnd, railLow, searchAlone, settingsBeside, sheetHeight, swipeEnd, textSizeIn, textSizeMost } from '../editor/src/lib/layout.js';

test('a window under 600 px wide or under 500 px high takes the phone layout, one under 1024 px wide the tablet\'s, and one a finger points in no other', () => {
  for (const [width, height, layout] of [
    [390, 844, 'phone'], [599, 900, 'phone'], [830, 390, 'phone'], [640, 325, 'phone'], [320, 256, 'phone'], [1280, 499, 'phone'],
    [600, 500, 'tablet'], [820, 1180, 'tablet'], [1023, 900, 'tablet'], [1024, 500, 'computer'], [1440, 900, 'computer'],
  ]) assert.equal(layoutOf({ width, height, finger: false }), layout, `${width} × ${height}`);
  for (const [width, height, layout] of [[390, 844, 'phone'], [1376, 499, 'phone'], [820, 1180, 'tablet'], [1024, 500, 'tablet'], [1376, 960, 'tablet']]) {
    assert.equal(layoutOf({ width, height, finger: true }), layout, `${width} × ${height}, a finger`);
  }
});

/* The windows of LY1.2, in the browser's px and with the keys down: the window, «Text size», and the layout it gets. */
const WINDOWS = {
  finger: [
    [375, 555, 100, 'phone'], [440, 840, 100, 'phone'], [830, 390, 100, 'phone'], [344, 770, 100, 'phone'], [382, 580, 100, 'phone'], [594, 368, 100, 'phone'],
    [385, 571, 100, 'phone'], [320, 1000, 100, 'phone'], [390, 760, 150, 'phone'],
    [690, 720, 100, 'tablet'], [829, 600, 100, 'tablet'], [836, 730, 100, 'tablet'], [669, 867, 100, 'tablet'], [951, 585, 100, 'tablet'], [600, 900, 100, 'tablet'],
    [960, 505, 100, 'tablet'], [744, 1050, 100, 'tablet'], [1133, 660, 100, 'tablet'], [820, 1100, 100, 'tablet'], [1180, 750, 100, 'tablet'], [1280, 700, 100, 'tablet'],
    [1032, 1300, 100, 'tablet'], [1376, 960, 100, 'tablet'], [1368, 800, 100, 'tablet'], [1536, 730, 100, 'tablet'],
  ],
  mouse: [
    [390, 760, 100, 'phone'], [640, 325, 100, 'phone'], [320, 256, 100, 'phone'], [960, 485, 100, 'phone'], [1366, 650, 150, 'phone'],
    [960, 970, 100, 'tablet'],
    [1024, 600, 100, 'computer'], [1024, 500, 100, 'computer'], [1280, 640, 100, 'computer'], [1366, 650, 100, 'computer'], [1366, 650, 120, 'computer'],
    [1280, 750, 100, 'computer'], [1536, 730, 100, 'computer'], [1920, 970, 100, 'computer'],
  ],
};

test('each window that was drawn gets its layout, by its size over «Text size» and the main pointer', () => {
  for (const [pointer, rows] of Object.entries(WINDOWS)) {
    for (const [width, height, textSize, layout] of rows) {
      assert.equal(layoutOf({ width, height, finger: pointer === 'finger', textSize }), layout, `${width} × ${height} at ${textSize} %, a ${pointer}`);
    }
  }
});

test('the owner\'s choice stands where the window has room for it, and the window decides where it has not', () => {
  assert.deepEqual(layoutsFor({ width: 390, height: 844 }), ['phone']);
  assert.deepEqual(layoutsFor({ width: 900, height: 900 }), ['phone', 'tablet']);
  assert.deepEqual(layoutsFor({ width: 1376, height: 960 }), ['phone', 'tablet', 'computer']);
  for (const [win, choice, layout] of [
    [{ width: 1376, height: 960, finger: true }, 'computer', 'computer'],
    [{ width: 1440, height: 900 }, 'tablet', 'tablet'],
    [{ width: 1440, height: 900 }, 'phone', 'phone'],
    [{ width: 900, height: 900, finger: true }, 'computer', 'tablet'],
    [{ width: 390, height: 844, finger: true }, 'tablet', 'phone'],
    [{ width: 1440, height: 900, textSize: 150 }, 'computer', 'tablet'],
  ]) assert.equal(layoutOf({ ...win, choice }), layout, `${choice} in ${JSON.stringify(win)}`);
});

test('«Text size» stops at the last step where the window still counts 320 px wide, and a phone on its side gets its choice back', () => {
  assert.deepEqual([320, 351, 352, 384, 390, 480, 639, 640, 1366].map(textSizeMost), [100, 100, 110, 120, 120, 150, 190, 200, 200]);
  assert.equal(textSizeMost(300), 100, 'and never under 100 %');
  assert.equal(textSizeIn(150, 390), 120);
  assert.equal(textSizeIn(150, 844), 150);
  assert.equal(textSizeIn(110, 390), 110);
});

test('the layout waits through a drag and while a text is written, but a mouse that changes the window\'s width gets it at once', () => {
  const now = { dragging: false, writing: false, finger: false, widened: true };
  assert.equal(layoutWaits(now), false);
  assert.equal(layoutWaits({ ...now, dragging: true }), true);
  assert.equal(layoutWaits({ ...now, writing: true }), false);
  assert.equal(layoutWaits({ ...now, writing: true, widened: false }), true, 'keys on the screen make the window lower alone');
  assert.equal(layoutWaits({ ...now, writing: true, finger: true }), true);
  assert.equal(layoutWaits({ ...now, finger: true, widened: false }), false, 'a window only made lower counts too');
});

test('the phone layout shows the page as a visitor\'s window of that width does', () => {
  assert.equal(pageIsWide(640, 640), false);
  assert.equal(pageIsWide(641, 640), true);
  assert.equal(pageIsWide(830, 900), false, 'by the site\'s own breakpoint');
});

test('«Both» has room from 1024 px, and the blocks in their order beside the phone view from 800 px', () => {
  assert.deepEqual([1023, 1024].map((width) => fitsComputer({ width })), [false, true]);
  assert.deepEqual([799, 800].map(dockFits), [false, true]);
});

test('the tablet layout\'s rail keeps its rows down to a window 528 px high, and draws them low under it', () => {
  assert.deepEqual([500, 527, 528, 585].map(railLow), [true, true, false, false]);
});

test('the computer layout\'s bar gives way in the search, the page\'s name, the search again, and last in the views', () => {
  const around = COMPUTER_BAR.sides + 4 * COMPUTER_BAR.gap;
  /** The bar with this much room for the name and the search, all else at its longest. */
  const at = (room, name = 300, more = {}) => computerBar({ bar: 700 + around + room, name, parts: 700, longest: 700, ...more });
  assert.deepEqual(at(700), { one: false, name: 224, cut: true, search: 340 }, 'both at their widest');
  assert.deepEqual(at(500), { one: false, name: 224, cut: true, search: 276 }, 'the search first');
  assert.deepEqual(at(384), { one: false, name: 224, cut: true, search: 160 });
  assert.deepEqual(at(300), { one: false, name: 140, cut: true, search: 160 }, 'then the name');
  assert.deepEqual(at(232), { one: false, name: 72, cut: true, search: 160 });
  assert.deepEqual(at(192), { one: false, name: 72, cut: true, search: 120 }, 'and the search again');
  assert.equal(at(191).one, true, 'one button for the views');
  assert.deepEqual(at(300, 100), { one: false, name: 101, cut: false, search: 199 }, 'a short name stands whole, with room for the part of a px its width was read without, and leaves the search the rest');
  assert.deepEqual(at(700, 300, { left: true }), { one: false, name: 224, cut: true, search: 320 }, 'on the left at most 320 px');
});

test('beside the one button the page\'s name is at most 144 px, and what stands in the bar now never decides between one button and three', () => {
  const bar = 1024;
  assert.deepEqual(computerBar({ bar, name: 300, parts: 600, longest: 790 }), { one: true, name: 144, cut: true, search: 232 });
  assert.equal(computerBar({ bar, name: 300, parts: 600, longest: 784 }).one, false);
  assert.equal(computerBar({ bar, name: 80, parts: 700, longest: 784 }).one, false);
});

test('the tablet layout\'s search gives its word up only once the page\'s name is at its least', () => {
  const least = 400 + TABLET_BAR.around + TABLET_BAR.name + TABLET_BAR.search;
  assert.equal(searchAlone({ bar: least, rest: 400 }), false);
  assert.equal(searchAlone({ bar: least - 1, rest: 400 }), true);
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
  assert.equal(BARS.top + room - sheetHeight({ room, as: 'settings' }), 316, 'its top at 316 px in a window 844 px high');
  assert.equal(sheetHeight({ room: 914, as: 'tablet' }), 503, 'half of a tablet\'s window, whose bar alone it stands under');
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
  assert.ok(new RegExp(`\\.phone-bar,\\s*\\.tablet-bar \\{[^}]*height: ${BARS.top}px;`).test(css), 'the top bar of the phone and the tablet layout');
  assert.ok(new RegExp(`\\.tab-bar \\{[^}]*height: ${BARS.tabs}px;`).test(css), 'the tab bar');
  assert.match(css, new RegExp(`\\.tablet-bar > \\.phone-page \\{[^}]*min-width: ${TABLET_BAR.name}px;`));
  assert.match(css, new RegExp(`\\.tablet-bar > \\.tablet-search \\{[^}]*min-width: ${TABLET_BAR.search}px;`));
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

test('Urd settings show their list beside a page from 760 px wide', () => {
  assert.deepEqual([600, 759, 760, 820].map((width) => settingsBeside({ width })), [false, false, true, true]);
});

test('the device\'s Back closes what stands uppermost: the search, Drafts, a view inside another, a pop-up, a page of Urd settings, Urd settings, then the sheet', () => {
  assert.deepEqual(openOver({}), []);
  assert.deepEqual(openOver({ sheet: true, popUp: true, inner: true, drafts: true, settings: true, settingsPage: true, search: true }), ['search', 'drafts', 'inner', 'popUp', 'settingsPage', 'settings', 'sheet']);
  assert.deepEqual(openOver({ sheet: true, popUp: false, inner: true }), ['inner', 'sheet'], 'a view inside the phone\'s sheet');
});

test('a step back in the browser\'s history always closes something that stands open, an entry left by one closed another way included', () => {
  assert.equal(leftOpen({ open: 3, from: 3, to: 2 }), 2);
  assert.equal(leftOpen({ open: 1, from: 3, to: 2 }), 0, 'two were closed by presses');
  assert.equal(leftOpen({ open: 3, from: 3, to: 0 }), 0, 'several entries at once');
  assert.equal(leftOpen({ open: 0, from: 2, to: 1 }), 0);
  assert.equal(leftOpen({ open: 1, from: 1, to: 2 }), 1, 'a step forward closes nothing');
});
