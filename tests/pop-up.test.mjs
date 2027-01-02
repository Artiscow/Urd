/**
 * What opens at a control (lib/kit/PopUp.svelte): where it stands with and without the browser's anchors, and the keys of a menu's rows (lib/menu-walk.js).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { placePop } from '../editor/src/lib/menu-place.js';
import { menuStep, rowsOf, walkChanges, walkMenu } from '../editor/src/lib/menu-walk.js';
import { followPointer } from '../editor/src/lib/follow-pointer.js';
import { closesPop, goesIn, keptFromLabel, markAt, tabStep } from '../editor/src/lib/pop-rules.js';
import { ENGINE_DIR, engineImport } from './_engine.mjs';
import { StubElement, holdGlobals } from './_dom.mjs';

const POP = readFileSync(new URL('../editor/src/lib/kit/PopUp.svelte', import.meta.url), 'utf8');
const STYLE = POP.slice(POP.indexOf('<style>'));
const VIEW = { w: 1200, h: 800 };
const SIZE = { w: 288, h: 300 };
const at = (left, top) => ({ left, top, right: left + 40, bottom: top + 32 });

test('without anchors a pop-up stands under its control, above where the room below is short, and moved up where it grows', () => {
  assert.deepEqual(placePop(at(100, 100), SIZE, VIEW), { left: 100, top: 136 });
  assert.deepEqual(placePop(at(100, 700), SIZE, VIEW), { left: 100, top: 396 }, 'above, the same gap over the control');
  assert.deepEqual(placePop(at(100, 700), SIZE, VIEW, { grows: true }), { left: 100, top: 492 }, 'its foot a margin inside the window');
  assert.equal(placePop(at(100, 250), { w: 288, h: 600 }, VIEW).top, 192, 'with room neither under nor above, as low as it can stand');
});

test('it keeps inside the pane its control stands in and inside the window, its right edge at the control\'s with `end`', () => {
  assert.equal(placePop(at(900, 100), SIZE, VIEW, { end: true }).left, 652);
  assert.equal(placePop(at(240, 100), SIZE, VIEW, { end: true, pane: { left: 0, right: 320 } }).left, 8);
  assert.equal(placePop(at(240, 100), SIZE, VIEW, { pane: { left: 0, right: 320 } }).left, 24, 'the margin inside the pane\'s right');
  assert.equal(placePop(at(1150, 100), SIZE, VIEW).left, 904, 'and inside the window\'s');
  assert.equal(placePop(at(94, 100), SIZE, { w: 380, h: 800 }, { pane: { left: 86, right: 376 } }).left, 84, 'a pane narrower than it gives way to the window');
  assert.equal((STYLE.match(/left: max\(8px, min\(clamp\([^;]*\), 100% - var\(--pop-w\) - 8px\)\);/g) ?? []).length, 2, 'with the browser\'s anchors too');
});

test('beside a card it stands at the card\'s right with its first row level with the control, and at the left where the right has no room', () => {
  assert.deepEqual(placePop(at(40, 100), SIZE, VIEW, { card: { left: 20, right: 320 } }), { left: 324, top: 93 });
  assert.deepEqual(placePop(at(920, 100), SIZE, VIEW, { card: { left: 900, right: 1190 } }), { left: 608, top: 93 });
  assert.equal(placePop(at(40, 700), SIZE, VIEW, { card: { left: 20, right: 320 } }).top, 492);
  assert.match(STYLE, /\n {2}\.pop \{[^}]*padding: 6px;[^}]*border: 1px /);
  assert.match(STYLE, /\.anchored\.sized\.beside \{\s*top: anchor\(top\);[^}]*margin: -7px 0 0 4px;/, 'the padding and the edge stand over the row');
});

test('where neither side of the card has room it stands over the card, under its control and inside the window', () => {
  const phone = { w: 390, h: 800 };
  const card = { left: 24, right: 312 };
  assert.deepEqual(placePop(at(40, 100), SIZE, phone, { card }), { left: 94, top: 136 });
  assert.equal(placePop(at(40, 700), SIZE, phone, { card }).top, 492);
  assert.match(STYLE, /\.anchored\.sized\.beside \{\s*position-try-fallbacks: [^;]*flip-inline, --pop-over-card, --pop-over-card-fit;/, 'last of the places the anchors try');
});

test('the browser\'s anchors keep it by the same margin from both of its pane\'s edges, its width the one it is seen at', () => {
  assert.match(STYLE.match(/\n {2}\.pop \{\n([\s\S]*?)\n {2}\}/)[1], /^\s*box-sizing: border-box;$/m);
  assert.match(STYLE, /\n {2}\.pop\.sized \{\s*width: var\(--pop-w\);/);
  const left = STYLE.match(/--pop-left: calc\(anchor\(--urd-pane left, 0px\) \+ (\d+)px\);/)?.[1];
  const right = STYLE.match(/--pop-right: calc\(anchor\(--urd-pane right, calc\(100vw \/ var\(--urd-zoom-here\)\)\) - var\(--pop-w\) - (\d+)px\);/)?.[1];
  assert.deepEqual([left, right], ['8', '8'], 'the margin placePop keeps');
});

test('the arrows walk a menu\'s rows round, Home and End go to its ends, and another key moves nothing', () => {
  assert.equal(menuStep('ArrowDown', 0, 3), 1);
  assert.equal(menuStep('ArrowDown', 2, 3), 0);
  assert.equal(menuStep('ArrowDown', -1, 3), 0, 'from outside the rows to the first');
  assert.equal(menuStep('ArrowUp', 0, 3), 2);
  assert.equal(menuStep('ArrowUp', -1, 3), 2);
  assert.equal(menuStep('Home', 2, 3), 0);
  assert.equal(menuStep('End', 0, 3), 2);
  assert.equal(menuStep('a', 1, 3), null);
  assert.equal(menuStep('ArrowDown', -1, 0), null);
});

test('one opened by a script has its contents at once, and one opened in another gives the focus back to its control as it closes', () => {
  assert.match(POP, /if \(native\) el\?\.showPopover\(\{ source: at \}\);\n {4}begin\(\);/, 'so a menu beside a menu can focus its first row');
  assert.match(POP, /function begin\(\) \{\n {4}if \(stands\) return;/, 'and the browser\'s own word of it opens nothing twice');
  assert.match(POP, /event\.newState === 'closed' && \(fromNowhere \|\| at\?\.closest\('\.pop'\)\) && el\.contains\(document\.activeElement\)\) at\.focus\(\);/, 'a dropdown in a pop-up as well as a menu beside a menu, and one a key alone opened');
  assert.match(POP, /onbeforetoggle=\{beforeToggle\}/);
  assert.match(POP, /const inside = el\?\.contains\(document\.activeElement\);\n {4}shut\(\);\n {4}if \(inside\) at\?\.focus\(\);/, 'without the browser\'s popover too, for a row chosen and for Escape');
});

test('what stands on the page has the clear edge, and so has every pop-up opened in it; what opens from the admin\'s panels and bars has the faint one', () => {
  const css = readFileSync(new URL('../editor/src/app.css', import.meta.url), 'utf8');
  const window = readFileSync(new URL('../editor/src/lib/kit/Window.svelte', import.meta.url), 'utf8');
  assert.match(css, /:root \{ --urd-float-edge: var\(--urd-wash-3\); \}/);
  assert.match(css, /\.block-menu,\s*\.text-bar \{ --urd-float-edge: var\(--urd-color-edge\); \}/);
  assert.match(STYLE, /\n {2}\.pop \{[^}]*border: 1px solid var\(--urd-float-edge\);/);
  assert.match(STYLE, /\.pop\.over-page \{\s*--urd-float-edge: var\(--urd-color-edge\);/);
  assert.match(window, /\.float-window \{\s*--urd-float-edge: var\(--urd-color-edge\);[^}]*border: 1px solid var\(--urd-float-edge\);/);
});

test('the search\'s open list has a menu\'s faint edge, clear under more contrast, and its corners and shadow', () => {
  const list = readFileSync(new URL('../editor/src/lib/kit/SearchList.svelte', import.meta.url), 'utf8');
  assert.match(list, /\.search-list\.open:not\(\.within\) \{[^}]*border: 1px solid var\(--urd-sunk-edge\);\s*border-radius: var\(--urd-radius-float\);\s*box-shadow: var\(--urd-shadow-menu\);/);
  assert.match(list, /@media \(forced-colors: active\) \{\s*\.search-list\.open:not\(\.within\) \{ border-color: Highlight; \}/, 'and in forced colours the highlight, which shows the focus');
});

test('the views in a bar have the same room over and under them at every screen scale: a border, a whole px to begin on, and a shadow that is even', () => {
  const read = (path) => readFileSync(new URL(`../editor/src/${path}`, import.meta.url), 'utf8');
  const tabs = read('lib/kit/Tabs.svelte');
  assert.match(tabs, /\n {2}\.view \{[^}]*border-block: 3px solid transparent;/);
  assert.match(tabs, /@media \(forced-colors: active\) \{\s*\.view \{ border-block-width: 0; margin-block: 3px; \}/, 'forced colours would draw the border');
  assert.match(tabs, /\n {2}\.tabs\.views \{[^}]*padding-block: 0;[^}]*box-shadow: var\(--urd-shadow-track\);/);
  assert.match(read('app.css'), /\n {2}\.topbar \{[^}]*padding-top: 1px;[^}]*border-bottom: 1px solid/);
  assert.equal(read('lib/admin-themes.js').match(/track: 'inset 0 0 2px rgb\(0 0 0 \/ \d+%\)'/g)?.length, 2, 'in the dark themes and the light ones');
});

/** A press's target in the tree `path`, outermost first, each a class or a tag name; `at` gives one of them. */
function tree(...path) {
  const nodes = path.map((name) => ({ name }));
  nodes.forEach((node, i) => {
    node.contains = (other) => nodes.indexOf(other) >= i;
    node.closest = (selector) => nodes.slice(0, i + 1).reverse().find((n) => selector.split(', ').some((part) => part.replace(/^\.|\[.*/g, '') === n.name)) ?? null;
  });
  return { at: (name) => nodes.find((n) => n.name === name), target: nodes.at(-1) };
}

test('a press in a pop-up is kept from a label around it, and reaches a label of its own', () => {
  const kept = (...path) => { const t = tree(...path); return keptFromLabel(t.target, t.at('pop')); };
  assert.equal(kept('label', 'pop', 'span'), true, 'the words of a pop-up whose control stands in a label');
  assert.equal(kept('label', 'pop', 'button'), false, 'a button in it answers its press');
  assert.equal(kept('pop', 'label', 'svg'), false, 'a field\'s magnifier gives the field the caret');
  assert.equal(kept('label', 'pop', 'label', 'span'), false, 'a switch\'s words turn it');
  assert.equal(kept('pop', 'span'), false, 'and with no label around it nothing is kept');
});

test('Escape closes the innermost pop-up alone, and one that something else has answered closes nothing', () => {
  assert.equal(closesPop({ key: 'Escape', defaultPrevented: false }, null), true);
  assert.equal(closesPop({ key: 'Escape', defaultPrevented: false }, {}), false, 'one open in this one goes first');
  assert.equal(closesPop({ key: 'Escape', defaultPrevented: true }, null), false, 'the tooltip took it');
  assert.equal(closesPop({ key: 'Enter', defaultPrevented: false }, null), false);
  assert.match(POP, /if \(!closesPop\(event, el\?\.querySelector\(native \? '\.pop:popover-open' : '\.pop'\)\)\) return;\s*event\.stopPropagation\(\);/, 'and the key goes no further, to the panel around it');
  assert.match(POP, /if \(native\) return;\s*event\.preventDefault\(\);\s*close\(\);/, 'nor to a dialog around it, which the browser cancels by a key nobody held back');
});

test('Escape goes one view back in a pop-up before it closes, and the key is held back so the browser closes nothing', () => {
  const key = POP.slice(POP.indexOf('const onKey = '), POP.indexOf('close();', POP.indexOf('const onKey = ')));
  const order = ['closesPop(', 'stopPropagation()', 'if (stepBack?.()) {', 'preventDefault();\n        return;', 'if (native) return;'].map((part) => key.indexOf(part));
  assert.ok(order.every((at, i) => at > (order[i - 1] ?? -1)), String(order));
});

test('`open` set from outside opens and closes it as a press does, and a field that takes the caret is drawn before it shows', () => {
  assert.match(POP, /\$effect\(\(\) => \{\n {4}const on = open;\n {4}untrack\(\(\) => \{\n {6}if \(on === stands \|\| !at\) return;/, 'nothing it did itself is done twice');
  assert.match(POP, /if \(on\) el\.showPopover\(\{ source: at \}\);\s*else el\.hidePopover\(\);\s*\}\s*\(on \? begin : shut\)\(\);/);
  assert.match(POP, /if \(event\.newState === 'open' && caret && !open\) \{\s*begin\(\);\s*flushSync\(\);/);
});

test('without the browser\'s popover the field takes the caret too, and one closed from outside gives the focus back to its control', () => {
  assert.match(POP, /if \(caret && !native\) tick\(\)\.then\(\(\) => el\?\.querySelector\('\[autofocus\]'\)\?\.focus\(\)\);/);
  assert.match(POP, /\$effect\.pre\(\(\) => \{\n {4}if \(open \|\| native\) return;\n {4}heldFocus = stands && Boolean\(el\?\.contains\(document\.activeElement\)\);/, 'read before its content goes');
  assert.match(POP, /if \(!on && heldFocus\) at\.focus\(\);/);
});

test('an Escape that closes a list, the colour picker or the section gallery on the canvas goes no further, to the block or the settings under it', () => {
  const engine = (name) => readFileSync(new URL(name, ENGINE_DIR), 'utf8');
  assert.match(engine('dropdown.js'), /if \(event\.key !== 'Escape'\) return;\s*event\.preventDefault\(\);\s*closeDropdowns\(\);/);
  assert.match(engine('color-picker.js'), /if \(event\.key !== 'Escape'\) return;\s*event\.preventDefault\(\);\s*dismiss\(\);/);
  const edit = engine('preview-edit.js');
  assert.match(edit, /if \(event\.key !== 'Escape'\) return;\s*event\.preventDefault\(\);\s*cleanupOutside\(\);/);
  const answered = edit.indexOf("if (event.key === 'Escape' && event.defaultPrevented) return;");
  assert.ok(answered > 0 && answered < edit.indexOf('leaveSheet()'), 'the page\'s own keys leave it');
});

test('Escape with a list open in a question closes the list alone: the question is answered by its dialog, not by the shell', () => {
  const shell = readFileSync(new URL('../editor/src/state/shell.svelte.js', import.meta.url), 'utf8');
  assert.match(shell, /if \(!confirmBox\) return;\s*const onKey = \(e\) => \{ if \(e\.key === 'Escape'\) e\.stopPropagation\(\); \};/);
  const dialog = readFileSync(new URL('../editor/src/shell/ConfirmDialog.svelte', import.meta.url), 'utf8');
  assert.match(dialog, /function onCancel\(e\) \{\s*e\.preventDefault\(\);\s*ed\.answerConfirm\(false\);/);
  assert.match(dialog, /oncancel=\{onCancel\}/);
});

test('a press on a submenu\'s row goes into the menu the mouse opened, and closes one opened by a press', () => {
  assert.equal(goesIn(false, false), true);
  assert.equal(goesIn(true, true), true);
  assert.equal(goesIn(true, false), false);
  const sub = readFileSync(new URL('../editor/src/lib/kit/SubMenu.svelte', import.meta.url), 'utf8');
  assert.match(sub, /async function goIn\(\) \{\s*clearTimeout\(timer\);/, 'and the mouse\'s own timer does nothing after it');
  assert.match(sub, /\{#snippet trigger\(held\)\}[\s\S]*\{\.\.\.held\}\s*onclick=\{press\}/, 'the row names its menu to the browser, so the press is none outside it');
  assert.match(sub, /function press\(event\) \{\s*event\.preventDefault\(\);/, 'which leaves the opening to the row');
});

test('a choice in a dropdown closes its list alone, and the menu around it stays', () => {
  const dropdown = readFileSync(new URL('../editor/src/lib/kit/Dropdown.svelte', import.meta.url), 'utf8');
  assert.match(dropdown, /setContext\('kit-menu', null\);/);
  assert.match(readFileSync(new URL('../editor/src/lib/kit/MenuRow.svelte', import.meta.url), 'utf8'), /if \(!stays\) menu\?\.close\(\);/);
});

test('a drag follows the pointer that pressed, and ends as it is lifted or taken away', () => {
  for (const last of ['pointerup', 'pointercancel']) {
    const el = Object.assign(new EventTarget(), { held: null, setPointerCapture(id) { this.held = id; } });
    const did = [];
    const send = (type, pointerId, x) => el.dispatchEvent(Object.assign(new Event(type), { pointerId, x }));
    followPointer({ currentTarget: el, pointerId: 7 }, (e) => did.push(e.x), () => did.push('end'));
    assert.equal(el.held, 7);
    send('pointermove', 7, 1);
    send('pointermove', 8, 2);
    send(last, 8);
    send('pointermove', 7, 3);
    send(last, 7);
    send('pointermove', 7, 4);
    send(last, 7);
    assert.deepEqual(did, [1, 3, 'end'], last);
  }
  const picker = readFileSync(new URL('../editor/src/lib/kit/ColorPicker.svelte', import.meta.url), 'utf8');
  assert.match(picker, /followPointer\(e, apply\);/, 'the colour field drags by it');
  assert.match(picker, /const mine = \+\+asked;\s*const gathered = \(list\) => \{ if \(mine === asked\) onSite = list; \};/, 'and of the colours in use only the newest answer counts');
});

test('the marked row of the rows found keeps its mark where a row is pinned, follows a row that moves, and is the first with nothing marked', () => {
  const places = [['recent', 'a'], ['found', 'a'], ['found', 'b']];
  assert.equal(markAt(places, null), 0);
  assert.equal(markAt(places, ['found', 'a']), 1, 'the same row in two groups is two places');
  assert.equal(markAt([['pinned', 'c'], ['pinned', 'b'], ['found', 'a']], ['found', 'b']), 1, 'the row went to the pinned ones');
  assert.equal(markAt(places, ['found', 'gone']), 0);
  assert.equal(markAt([], null), 0);
});

test('a second press on the «?» closes its help card, another «?» opens its own, Escape closes the card alone, and the «?» says whether its card is open', async () => {
  /** The height the card asks for, and the place of the «?». */
  let tall = 500;
  let spot = { left: 150, top: 760, bottom: 792 };
  class Part extends StubElement {
    remove() { this.parent.children = this.parent.children.filter((c) => c !== this); }
    removeAttribute(name) { delete this.attributes[name]; }
    contains(other) { return other === this || this.children.some((c) => c instanceof Part && c.contains(other)); }
    get offsetWidth() { return 374; }
    get offsetHeight() { return tall; }
    getClientRects() { return [1]; }
    getBoundingClientRect() { return spot; }
  }
  const heard = {};
  const later = [];
  const page = Object.assign(new Part('html'), { clientWidth: 390, clientHeight: 844 });
  const body = new Part('body');
  const cards = () => body.querySelectorAll('.urd-hint-card').length;
  const restore = holdGlobals({
    document: {
      body, head: new Part('head'), documentElement: page, createElement: (tag) => new Part(tag), getElementById: () => null,
      addEventListener: (type, fn) => { heard[type] = fn; }, removeEventListener: (type) => { delete heard[type]; },
    },
    window: { innerWidth: 590, innerHeight: 1277 }, getComputedStyle: () => ({ getPropertyValue: () => '' }), setTimeout: (fn) => later.push(fn), clearTimeout: (id) => { later[id - 1] = null; },
  });
  /** What waits for the next turn of the browser. */
  const turn = () => { for (const fn of later.splice(0)) fn?.(); };
  try {
    const { toggleHintCard } = await engineImport('hint.js');
    const mark = body.appendChild(new Part('button'));
    const drawing = mark.appendChild(new Part('svg'));
    /** A press as the browser sends it: the pointer goes down on what lies on top, then the button has its click. */
    const press = () => {
      heard.pointerdown?.({ target: drawing });
      toggleHintCard(mark, { title: 'Pages', lines: ['One line.'] });
      turn();
    };
    press();
    assert.equal(cards(), 1);
    const { left, top } = body.querySelector('.urd-hint-card').style;
    assert.deepEqual([left, top], ['8px', '252px'], 'inside the page\'s own window on a phone zoomed out to a wider page');
    assert.deepEqual([mark.getAttribute('aria-expanded'), mark.getAttribute('aria-controls')], ['true', 'urd-hint-card']);
    press();
    assert.equal(cards(), 0, 'the press on the drawing in the «?» is no press outside');
    assert.deepEqual([mark.getAttribute('aria-expanded'), mark.getAttribute('aria-controls')], ['false', null]);
    press();
    const did = [];
    const key = (defaultPrevented) => heard.keydown({ key: 'Escape', defaultPrevented, preventDefault: () => did.push('kept'), stopPropagation: () => did.push('stopped') });
    key(true);
    assert.equal(cards(), 1, 'the tooltip took the key');
    key(false);
    assert.equal(cards(), 0);
    assert.deepEqual(did, ['kept', 'stopped'], 'and the panel under the card never hears it');
    const other = body.appendChild(new Part('button'));
    toggleHintCard(mark, { title: 'Pages' });
    toggleHintCard(other, { title: 'Orders' });
    turn();
    assert.equal(cards(), 1, 'Enter on the next «?» opens its card in place of the first');
    assert.deepEqual([mark.getAttribute('aria-expanded'), other.getAttribute('aria-expanded')], ['false', 'true']);
    toggleHintCard(other, { title: 'Orders' });
    toggleHintCard(mark, { title: 'Pages' });
    toggleHintCard(mark, { title: 'Pages' });
    turn();
    assert.deepEqual([cards(), Object.keys(heard)], [0, []], 'a card closed at once leaves no listener that takes Escape');
    /** Where a card of 828 px stands, and the height it is held to. */
    const placed = (top, height = 44) => {
      tall = 828;
      spot = { left: 150, top, bottom: top + height };
      toggleHintCard(mark, { title: 'Orders' });
      const { style } = body.querySelector('.urd-hint-card');
      toggleHintCard(mark, { title: 'Orders' });
      return [style.top, style.maxHeight];
    };
    assert.deepEqual(placed(600), ['8px', '584px'], 'on a phone it stands over its «?» with 8 px between them, and scrolls');
    assert.deepEqual(placed(100), ['152px', '684px'], 'or under it, where the room is larger');
    assert.deepEqual(placed(-200, 1050), ['8px', undefined], 'a plugin\'s card at a block taller than the window stands in the window');
    page.clientWidth = 1500;
    assert.deepEqual(placed(600), ['8px', undefined], 'a wider window has room beside the card to press, and shows all of it');
  } finally {
    restore();
  }
});

test('the search\'s tabs are walked by Tab and by the left and right arrows, and an arrow with another key stays the field\'s own', () => {
  const press = (key, held = {}) => tabStep({ key, shiftKey: false, ctrlKey: false, altKey: false, metaKey: false, ...held });
  assert.deepEqual([press('Tab'), press('ArrowRight')], [1, 1]);
  assert.deepEqual([press('Tab', { shiftKey: true }), press('ArrowLeft')], [-1, -1]);
  for (const held of ['shiftKey', 'ctrlKey', 'altKey', 'metaKey']) assert.deepEqual([press('ArrowLeft', { [held]: true }), press('ArrowRight', { [held]: true })], [0, 0], held);
  assert.deepEqual([press('ArrowDown'), press('a')], [0, 0]);
});

test('a menu opens on the row in use, else the first, and shows the focus line only where a key opened it', async () => {
  const was = globalThis.addEventListener;
  const heard = {};
  globalThis.addEventListener = (name, fn) => { heard[name] = fn; };
  const { enterMenu } = await import('../editor/src/lib/menu-walk.js?heard').finally(() => { globalThis.addEventListener = was; });
  const list = { closest: () => null };
  const row = (inUse) => ({ closest: (what) => (what === '.pop' ? null : list), hasAttribute: () => inUse, focus(how) { this.how = how; } });
  const opened = (...rows) => {
    list.querySelectorAll = () => rows;
    enterMenu(list);
    return rows.map((r) => r.how);
  };
  const [line, quiet] = [{ preventScroll: true }, { preventScroll: true, focusVisible: false }];
  heard.keydown();
  assert.deepEqual(opened(row(false), row(true), row(false)), [undefined, line, undefined]);
  heard.pointerdown();
  assert.deepEqual(opened(row(false), row(true)), [undefined, quiet]);
  assert.deepEqual(opened(row(false), row(false)), [quiet, undefined]);
});

test('the keys of a menu leave a picker that opened from one of its rows alone', () => {
  const [own, picker] = [{}, {}];
  const focused = [];
  const list = { closest: () => own };
  const row = (name, pop) => ({ closest: (what) => (what === '.pop' ? pop : list), matches: () => false, focus: () => focused.push(name) });
  const [first, cell, last] = [row('first', own), row('cell', picker), row('last', own)];
  list.querySelectorAll = () => [first, cell, last];
  const press = (key, target) => {
    let taken = false;
    walkMenu({ key, target, currentTarget: list, preventDefault: () => { taken = true; } });
    return taken;
  };
  assert.deepEqual(rowsOf(list), [first, last]);
  assert.equal(press('ArrowDown', first), true);
  assert.deepEqual(focused, ['last'], 'past the picker');
  for (const key of ['ArrowDown', 'ArrowUp', 'Home', 'End']) assert.equal(press(key, cell), false, key);
  assert.deepEqual(focused, ['last']);
});

test('the arrows walk the latest changes round, from a saved point\'s three dots too, and leave its menu and its name\'s field their keys', () => {
  const focused = [];
  const list = { contains: (el) => Boolean(el) };
  /** What stands in the list: a row, or something beside a point's row. */
  const part = (name, { row = null, point = null, menu = null, input = false } = {}) => ({
    matches: (what) => what === 'input' && input,
    closest(what) { return what === '[data-step]' ? row ?? (name === 'point' || !(point || menu || input) ? this : null) : what === '[data-point]' ? point : menu; },
    focus: (how) => focused.push([name, how.preventScroll]), scrollIntoView: ({ block }) => focused.at(-1).push(block),
  });
  /** A point's row stands in an element of its own, which has the room round it. */
  const point = { querySelector: () => rows[1], scrollIntoView: ({ block }) => focused.at(-1).push(`${block} by its own element`) };
  const rows = [part('newest'), part('point', { point }), part('oldest')];
  list.querySelectorAll = (what) => (what === '[data-step]' ? rows : []);
  const press = (key, target) => {
    let taken = false;
    walkChanges({ key, target, currentTarget: list, preventDefault: () => { taken = true; } });
    return [taken, focused.splice(0).map(([name, still, block]) => [name, still, block].join(' ')).join()];
  };
  const to = (name) => [true, `${name} true nearest`];
  assert.deepEqual(press('ArrowDown', rows[0]), [true, 'point true nearest by its own element'], 'a point comes into sight clear of the fade, as the other rows do');
  assert.deepEqual(press('ArrowDown', rows[2]), to('newest'));
  assert.deepEqual(press('ArrowUp', rows[0]), to('oldest'));
  assert.deepEqual(press('End', rows[0]), to('oldest'));
  assert.deepEqual(press('ArrowDown', part('dots', { point })), to('oldest'), 'on from the point whose dots they are');
  assert.deepEqual(press('ArrowDown', part('rename', { point, menu: {} })), [false, '']);
  assert.deepEqual(press('ArrowDown', part('name', { point, input: true })), [false, '']);
  for (const key of ['Enter', ' ', 'Tab', 'Escape', 'ArrowLeft']) assert.deepEqual(press(key, rows[0]), [false, ''], key);
});

test('Escape in a menu of the top bar or the rail gives the focus back to the button that opened it, before the menu goes', () => {
  const shell = readFileSync(new URL('../editor/src/state/shell.svelte.js', import.meta.url), 'utf8');
  assert.match(shell, /if \(e\.key !== 'Escape' \|\| confirmBox\) return;\s*document\.activeElement\?\.closest\('\.tool-pop, \.rail-menu'\)\?\.parentElement\.querySelector\('\[aria-expanded="true"\]'\)\?\.focus\(\);\s*toolMenu = null;/);
  const undo = readFileSync(new URL('../editor/src/shell/UndoButtons.svelte', import.meta.url), 'utf8');
  assert.match(undo, /if \(shuts\) return;\s*await tick\(\);\s*list\?\.enter\(\);/, 'and a press that opens the latest changes goes into them');
});

test('undo and redo pass the focus between them where the one it stands on has nothing left to do, in every layout\'s bar', async () => {
  const { undoFocus } = await import('../editor/src/lib/focus-home.js');
  const was = [globalThis.MutationObserver, globalThis.document];
  let told;
  let gone = false;
  globalThis.MutationObserver = class { constructor(run) { told = run; } observe(el, what) { this.what = what; assert.deepEqual(what.attributeFilter, ['disabled']); } disconnect() { gone = true; } };
  try {
    let focused = 0;
    const end = undoFocus({ querySelector: (what) => (what === '[data-undo-part]:enabled' ? { focus: () => { focused += 1; } } : null) });
    const button = (disabled, part = true) => ({ disabled, matches: (what) => part && what === '[data-undo-part]' });
    const press = (target, at = target) => {
      focused = 0;
      globalThis.document = { activeElement: at };
      told([{ target }]);
      return focused;
    };
    assert.equal(press(button(true)), 1);
    assert.equal(press(button(false)), 0, 'one that can still be used keeps it');
    assert.equal(press(button(true), button(false)), 0, 'focus that stands elsewhere stays there');
    assert.equal(press(button(true, false)), 0, 'another button of the bar');
    end();
    assert.ok(gone);
  } finally {
    [globalThis.MutationObserver, globalThis.document] = was;
  }
  for (const bar of ['UndoButtons', 'TabletBar', 'PhoneBar']) {
    const src = readFileSync(new URL(`../editor/src/shell/${bar}.svelte`, import.meta.url), 'utf8');
    assert.equal((src.match(/\{@attach undoFocus\}/g) ?? []).length, 1, bar);
    assert.equal((src.match(/<IconButton data-undo-part [^>]*icon=\{ICONS\.(?:undo|redo)\}/g) ?? []).length, 2, bar);
  }
});
