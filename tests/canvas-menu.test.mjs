/**
 * The canvas's right-click menu (canvas-menu.js) and the help it opens (hint.js): the menu beside a row, the keys, the mouse's rest, and where both stand, in a headless browser.
 * Skipped on a machine without a Chromium-family browser.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { ENGINE_DIR } from './_engine.mjs';
import { findBrowser, openPage } from './_browser.mjs';

const BROWSER = findBrowser();
const SKIP = { skip: BROWSER ? false : 'no Chromium-family browser on this machine' };
/** A module's text as a plain script's: its imports stood in for by the page's own names. */
const plain = (file) => readFileSync(new URL(file, ENGINE_DIR), 'utf8').replace(/^import [^\n]*;\n/gm, '').replace(/^export \{[^\n]*\n/gm, '').replace(/^export /gm, '');

const PAGE = `<!doctype html><meta charset="utf-8"><style>${readFileSync(new URL('preview.css', ENGINE_DIR), 'utf8')}</style>
<body class="urd-preview" style="margin: 0; height: 3000px"><div class="urd-block" id="block" style="position: absolute; left: 300px; top: 300px; width: 200px; height: 80px"><i id="inner"></i></div><aside id="other"></aside>
<script type="module">
  const ta = (key) => key;
  const adminIcon = (name) => '<svg width="16" height="16" data-icon="' + name + '"></svg>';
  const spacedKeys = (keys) => keys.replace(/\\+(?=.)/g, ' ');
  const phoneBars = () => false;
  const touchLayout = () => false;
  const barButton = () => document.createElement('button');
  ${plain('canvas-menu.js')}
  ${plain('hint.js')}
  const block = document.getElementById('block');
  const wait = (ms) => new Promise((done) => setTimeout(done, ms));
  window.ran = [];
  window.open = async (x, y, from) => {
    closeContextMenu(false);
    window.ran.length = 0;
    showContextMenu(block, x, y, 'Actions', ({ item, sep, sub, coming }) => {
      item('Settings', '', () => ran.push('settings'));
      item('Paste', 'Ctrl+V', () => ran.push('paste'), { disabled: true });
      sep();
      sub('Align', (add) => { add.item('Left', '', () => ran.push('left')); add.item('Centre', '', () => ran.push('centre')); add.coming('To other blocks', 'v0.8'); });
      sub('Order', (add) => { for (let i = 0; i < 4; i++) add.item('Layer ' + i, 'Ctrl+]', () => ran.push(i)); });
      coming('Lock', 'v0.7.47');
      item('Help', '', () => { ran.push(document.activeElement.id); openHintCard(block, { title: 'Calendar', lines: ['One line.'] }, { x, y }); }, { back: true });
      item('Delete', 'Delete', () => ran.push('delete'), { danger: true });
    }, from);
    await wait(200);
  };
  const cards = () => [...document.querySelectorAll('.urd-ctx:not(.urd-ctx-gone)')];
  window.seen = () => cards().map((card) => card.getAttribute('aria-label') + ': ' + [...card.querySelectorAll('button')].filter((b) => b === document.activeElement).map((b) => b.querySelector('span').textContent)).join(' | ');
  window.key = async (key) => { document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })); await wait(200); return seen(); };
  window.press = async (words) => { [...document.querySelectorAll('.urd-ctx button')].find((b) => b.textContent.startsWith(words)).click(); await wait(200); return seen(); };
  window.mouse = async (type, words, ms) => { [...document.querySelectorAll('.urd-ctx button')].find((b) => b.textContent.startsWith(words)).dispatchEvent(new PointerEvent(type, { pointerType: 'mouse' })); await wait(ms); return seen(); };
  window.boxes = () => cards().map((card) => { const r = card.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom].map(Math.round); });
  window.rowTop = (words) => Math.round([...document.querySelectorAll('.urd-ctx button')].find((b) => b.textContent.startsWith(words)).getBoundingClientRect().top);
  window.help = { attachHint, helpOf, closeHint };
  window.ready = true;
</script>`;

test('the menu beside a row: the arrows go in and back, Escape closes one at a time, and the focus goes back to the block', SKIP, async () => {
  const page = await openPage(BROWSER, PAGE);
  const go = (expression) => page.evaluate(expression);
  try {
    assert.equal(await go('ready'), true);
    await go('open(300, 300)');
    assert.equal(await go('seen()'), 'Actions: Settings');
    assert.equal(await go(`key('ArrowUp')`), 'Actions: Delete', 'round to the last row');
    await go(`key('Home')`);
    await go(`key('ArrowDown')`);
    assert.equal(await go(`key('ArrowDown')`), 'Actions: Align', 'past the divider');
    assert.equal(await go(`key('ArrowRight')`), 'Actions:  | Align: Left');
    assert.equal(await go(`document.querySelector('[aria-expanded="true"]').textContent`), 'Align');
    assert.equal(await go(`key('End')`), 'Actions:  | Align: To other blocks');
    assert.equal(await go(`key('ArrowLeft')`), 'Actions: Align');
    await go(`key('ArrowRight')`);
    assert.equal(await go(`key('Escape')`), 'Actions: Align', 'Escape closes the inner one alone');
    await go(`key('ArrowRight')`);
    await go(`key('ArrowDown')`);
    assert.equal(await go(`press('Centre')`), '');
    assert.deepEqual(await go('ran'), ['centre']);
    await go('open(300, 300)');
    await go(`key('Escape')`);
    assert.deepEqual(await go(`[seen(), document.activeElement.id, document.querySelectorAll('.urd-ctx').length]`), ['', 'block', 0], 'and the cards are gone from the page');
  } finally {
    await page.close();
  }
});

test('a row out of use and one that comes later take no press, and help closes the menu, gives the block the focus and stands until Escape or a press outside', SKIP, async () => {
  const page = await openPage(BROWSER, PAGE);
  const go = (expression) => page.evaluate(expression);
  const card = `document.querySelectorAll('.urd-hint-card').length`;
  try {
    await go('open(300, 300)');
    for (const words of ['Paste', 'Lock']) assert.equal(await go(`press('${words}')`), 'Actions: Settings', words);
    assert.deepEqual(await go('ran'), []);
    assert.equal(await go(`document.querySelector('.urd-ctx kbd').textContent`), 'Ctrl V', 'keys as the tooltips write them');
    await go(`press('Help')`);
    assert.deepEqual(await go(`[seen(), ran, ${card}]`), ['', ['block'], 1]);
    assert.deepEqual(await go(`(() => { const r = document.querySelector('.urd-hint-card').getBoundingClientRect(); return [r.left, r.top]; })()`), [300, 300], 'where the menu stood');
    await go(`key('Escape')`);
    assert.equal(await go(card), 0);
    await go('open(300, 300)');
    await go(`press('Help')`);
    await go(`document.getElementById('block').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))`);
    assert.equal(await go(card), 0, 'a press on the block itself is outside the card');
  } finally {
    await page.close();
  }
});

test('the mouse\'s rest opens the menu beside a row without the focus, another row\'s in its place, and a moment away closes it', SKIP, async () => {
  const page = await openPage(BROWSER, PAGE);
  const go = (expression) => page.evaluate(expression);
  try {
    await go('open(300, 300)');
    assert.equal(await go(`mouse('pointerenter', 'Align', 60)`), 'Actions: Settings', 'not as it passes');
    assert.equal(await go(`mouse('pointerenter', 'Align', 220)`), 'Actions: Settings | Align: ');
    await go(`mouse('pointerleave', 'Align', 0)`);
    assert.equal(await go(`mouse('pointerenter', 'Order', 220)`), 'Actions: Settings | Order: ');
    assert.equal(await go(`mouse('pointerleave', 'Order', 400)`), 'Actions: Settings');
    await go(`mouse('pointerenter', 'Align', 220)`);
    assert.equal(await go(`press('Align')`), 'Actions:  | Align: Left', 'a press keeps it');
    assert.equal(await go(`mouse('pointerleave', 'Align', 400)`), 'Actions:  | Align: Left');
    assert.equal(await go(`press('Align')`), 'Actions: Align', 'and the next closes it');
    await go('open(300, 300)');
    await go(`mouse('pointerenter', 'Align', 220)`);
    assert.equal(await go(`key('Escape')`), 'Actions: Settings', 'Escape closes the one beside it alone, though the focus is in the menu');
    assert.equal(await go(`key('Escape')`), '');
  } finally {
    await page.close();
  }
});

test('the menus stand inside the window: the first row beside its row, to the left at the right edge, over the menu in a narrow window, and up from a point at the foot', SKIP, async () => {
  for (const width of [1280, 390]) {
    const page = await openPage(BROWSER, PAGE, { width });
    const go = (expression) => page.evaluate(expression);
    try {
      const inside = ([left, top, right, bottom]) => assert.ok(left >= 0 && top >= 0 && right <= width && bottom <= 900, `${width}: ${[left, top, right, bottom]}`);
      await go(`open(${width === 390 ? 20 : 300}, 100)`);
      await go(`press('Align')`);
      let [menu, sub] = await go('boxes()');
      inside(menu);
      inside(sub);
      if (width === 1280) {
        assert.equal(sub[0], menu[2] + 5);
        assert.equal(await go(`rowTop('Left')`), await go(`rowTop('Align')`));
        await go('open(1200, 100)');
        await go(`press('Align')`);
        [menu, sub] = await go('boxes()');
        assert.equal(sub[2], menu[0] - 5, 'to its left');
      } else assert.ok(sub[1] > await go(`rowTop('Align')`), 'under its row, which stays in sight');
      await go('open(100, 850)');
      [menu] = await go('boxes()');
      inside(menu);
      assert.equal(menu[3], 850, 'up from the point');
    } finally {
      await page.close();
    }
  }
});

test('a press in the menu, in the one beside it or in the help card is none on the page, so what is selected stays', SKIP, async () => {
  const page = await openPage(BROWSER, PAGE);
  const go = (expression) => page.evaluate(expression);
  const down = (selector) => go(`document.querySelector('${selector}').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))`);
  try {
    await go(`void (window.pressed = 0, document.addEventListener('pointerdown', () => { window.pressed += 1; }))`);
    await go('open(300, 300)');
    await go(`press('Align')`);
    await down('.urd-ctx-item');
    await down('.urd-ctx-sub .urd-ctx-item');
    assert.deepEqual(await go('[pressed, seen()]'), [0, 'Actions:  | Align: Left']);
    await go(`press('Help')`);
    await down('.urd-hint-card strong');
    assert.deepEqual(await go(`[pressed, document.querySelectorAll('.urd-hint-card').length]`), [0, 1]);
    await down('#other');
    assert.deepEqual(await go(`[pressed, document.querySelectorAll('.urd-hint-card').length]`), [1, 0]);
  } finally {
    await page.close();
  }
});

test('attachHint: a block\'s help, given on the block or a part of it, is for its menu, and anything else gets the «?»', SKIP, async () => {
  const page = await openPage(BROWSER, PAGE);
  const go = (expression) => page.evaluate(expression);
  try {
    assert.equal(await go(`help.helpOf(document.getElementById('block'))`), null);
    for (const id of ['block', 'inner']) {
      assert.deepEqual(await go(`(() => { help.attachHint(document.getElementById('${id}'), { title: '${id}', lines: ['A'] }); return [help.helpOf(document.getElementById('block')), document.querySelectorAll('.urd-hint-chip').length]; })()`), [{ title: id, lines: ['A'] }, 0]);
    }
    assert.deepEqual(await go(`(() => { const chip = help.attachHint(document.getElementById('other'), { title: 'Other' }); chip.click(); return [chip.parentNode.id, chip.getAttribute('aria-expanded'), document.querySelector('.urd-hint-card').textContent]; })()`), ['other', 'true', 'Other']);
    const seen = `getComputedStyle(document.querySelector('#other > .urd-hint-chip')).opacity`;
    await go(`void (document.getElementById('other').style.cssText = 'position: absolute; left: 20px; top: 100px; width: 80px; height: 40px')`);
    await page.hover(900, 700);
    assert.equal(await go(seen), '0', 'out of sight while the mouse is elsewhere');
    await page.hover(50, 120);
    assert.equal(await go(seen), '0.92', 'shown with the mouse on what it belongs to');
  } finally {
    await page.close();
  }
});

test('every block with help has it in both views: no block asks for the view before it gives its help', () => {
  const folder = new URL('blocks/', ENGINE_DIR);
  let found = 0;
  for (const file of readdirSync(folder).filter((name) => name.endsWith('.js') && name !== 'calendar-edit.js')) {
    const source = readFileSync(new URL(file, folder), 'utf8');
    if (!/attachHint\(|helpChip\(/.test(source)) continue;
    found += 1;
    const before = source.slice(0, source.search(/import\('\.\.\/hint\.js'\)|helpChip\(el\)/));
    assert.equal(before.slice(before.lastIndexOf('if (')).match(/^if \(([^)]+)\)/)[1], 'ctx.preview', file);
  }
  assert.equal(found, 17);
});
