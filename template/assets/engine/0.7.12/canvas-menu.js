/** The canvas's menu, one at a time, with a menu beside it (the APG menu pattern): a right click's and a ⋮'s; the editor can draw it (CanvasBar.svelte). */
import { ta } from './i18n.js';
import { adminIcon } from './admin-icons.js';
import { spacedKeys } from './tip.js';
import { barButton, phoneBars, touchLayout } from './canvas-bar.js';

const post = (msg) => window.parent?.postMessage(msg, location.origin);

/** The menu on the page, the ⋮ that opened it as showContextMenu takes it, and `sub`, the menu beside it: its card, its row, and whether a rest opened it. */
let contextMenu = null;

/** The menu the editor shows for the phone view: its block or section, each row's action by its place, and the ⋮ that opened it as showContextMenu takes it. */
let phoneMenu = null;

/** Whether the editor shows the phone view's menu now. */
export const phoneMenuOpen = () => Boolean(phoneMenu);

function closeContextMenu(returnFocus = true) {
  if (phoneMenu) {
    phoneMenu = null;
    post({ type: 'urd-ctx-close' });
  }
  if (!contextMenu) return;
  const { el, menu, sub, cleanup } = contextMenu;
  contextMenu = null;
  cleanup();
  if (sub) fadeAway(sub.card);
  fadeAway(menu);
  if (returnFocus) focusOn(el);
}

/** The focus on the block, section or site menu a menu was opened on. */
function focusOn(el) {
  if (!el?.isConnected) return;
  if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
}

/** Fades a card out and takes it off the page; where nothing moves it goes at once. */
function fadeAway(card) {
  card.inert = true;
  card.classList.add('urd-ctx-gone');
  const fades = card.getAnimations?.() ?? [];
  if (fades.length) Promise.allSettled(fades.map((fade) => fade.finished)).then(() => card.remove());
  else card.remove();
}

/**
 * The rows `build` gives, in order: `item(words, keys, run, {disabled, danger, arm, back})`, `sep()`, `sub(words, build)` and `coming(words, version)`.
 * @param {(add: {item: Function, sep: Function, sub: Function, coming: Function}) => void} build
 * @returns {object[]}
 */
function rowsFrom(build) {
  const rows = [];
  build({
    item: (text, key, run, { disabled = false, danger = false, arm = '', back = false } = {}) => rows.push({ text, key: key || '', run, disabled, danger, arm, back }),
    sep: () => rows.push({ sep: true }),
    sub: (text, inner) => rows.push({ text, rows: rowsFrom(inner) }),
    coming: (text, version) => rows.push({ text, coming: version }),
  });
  return rows;
}

/** The rows as the editor is told them, each action by its place in `runs`, which takes it. */
const toldRows = (rows, runs) => rows.map(({ run, back, rows: inner, ...row }) => ({
  ...row,
  ...(inner && { rows: toldRows(inner, runs) }),
  ...(run && { run: runs.push({ run, back }) - 1 }),
}));

/** The phone view's menu: its rows to the editor, at the point it was opened at, or under the editor's ⋮ where that opened it; a rest leaves the focus where it is. */
function showPhoneMenu(el, x, y, label, rows, from) {
  const runs = [];
  const told = toldRows(rows, runs);
  phoneMenu = { el, runs, from };
  post({ type: 'urd-ctx-menu', label, rows: told, at: { x, y }, editor: from?.editor || false, rest: Boolean(from?.rest) });
  if (phoneMenuWired) return;
  // A scroll of the page, a press elsewhere on it and Escape close the editor's menu, as they close the page's own.
  phoneMenuWired = true;
  window.addEventListener('scroll', () => { if (phoneMenu) closeContextMenu(false); }, { passive: true, capture: true });
  document.addEventListener('pointerdown', (event) => {
    if (phoneMenu && !(event.target instanceof Node && phoneMenu.from?.button?.contains(event.target))) closeContextMenu(false);
  }, true);
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || !phoneMenu) return;
    event.preventDefault();
    event.stopPropagation();
    closeContextMenu(false);
  }, true);
}

/** Whether the page's own ways to close the editor's menu are set. */
let phoneMenuWired = false;

/** A menu a rest opened, pressed on its ⋮: it stays, with the focus on its first row, and the block or section it belongs to is selected. */
function holdPhoneMenu() {
  if (!phoneMenu?.from?.rest) return;
  phoneMenu.from.rest = false;
  phoneMenu.from.select?.();
  post({ type: 'urd-ctx-hold' });
}

/** A row of the phone view's menu chosen in the editor (urd-ctx-run): its action runs, and the menu is gone. */
export function runPhoneMenu(index) {
  const el = phoneMenu?.el;
  const row = phoneMenu?.runs[index];
  phoneMenu = null;
  if (row?.back) focusOn(el);
  row?.run();
}

/** The editor closed the phone view's menu without a choice (urd-ctx-closed); closed by a key, the focus goes back to its block or section. */
export function phoneMenuClosed(focus = false) {
  const el = phoneMenu?.el;
  phoneMenu = null;
  if (focus) focusOn(el);
}

/** The rows of a card that take the focus. */
const rowsIn = (card) => [...card.querySelectorAll('[role="menuitem"]')];

/** The arrows walk a card's rows and wrap, Home and End jump; whether the key did any of it. */
function walked(card, event) {
  const list = rowsIn(card);
  const i = list.indexOf(document.activeElement);
  const to = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: -1 }[event.key];
  if (to === undefined) return false;
  event.preventDefault();
  list[(to + list.length) % list.length]?.focus();
  return true;
}

/** One row: its words, its keys or its arrow at the right; a deletion has the bin first, and a row that comes later its version. */
function drawRow(row) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = `urd-ctx-item${row.danger ? ' urd-ctx-danger' : ''}${row.coming ? ' urd-ctx-coming' : ''}`;
  b.setAttribute('role', 'menuitem');
  b.tabIndex = -1;
  if (row.danger) b.insertAdjacentHTML('beforeend', adminIcon('bin'));
  const span = document.createElement('span');
  span.textContent = row.text;
  b.appendChild(span);
  if (row.key || row.coming) {
    const end = document.createElement(row.coming ? 'small' : 'kbd');
    end.textContent = row.coming || spacedKeys(row.key);
    b.appendChild(end);
  }
  if (row.disabled || row.coming) b.setAttribute('aria-disabled', 'true');
  if (row.rows) {
    b.setAttribute('aria-haspopup', 'menu');
    b.setAttribute('aria-expanded', 'false');
    b.insertAdjacentHTML('beforeend', adminIcon('chevronRight'));
    opensBeside(b, row);
    return b;
  }
  let armed = false;
  b.addEventListener('click', () => {
    if (row.disabled || row.coming) return;
    if (row.arm && !armed) {
      armed = true;
      b.classList.add('urd-ctx-armed');
      span.textContent = row.arm;
      return;
    }
    closeContextMenu(row.back);
    row.run();
  });
  return b;
}

/** A menu's card with its rows. */
function drawCard(label, rows) {
  const card = document.createElement('div');
  card.className = 'urd-ctx';
  card.setAttribute('role', 'menu');
  card.setAttribute('aria-label', label);
  for (const row of rows) {
    if (!row.sep) {
      card.appendChild(drawRow(row));
      continue;
    }
    const line = document.createElement('div');
    line.className = 'urd-ctx-sep';
    line.setAttribute('role', 'separator');
    card.appendChild(line);
  }
  // A press in the menu is none on the page, so the block or section it belongs to stays selected.
  card.addEventListener('pointerdown', (event) => event.stopPropagation());
  // Measured and placed by its top left corner once it is in the page.
  card.style.left = '0px';
  card.style.top = '0px';
  return card;
}

const clampIn = (at, size, room) => Math.max(4, Math.min(at, room - size - 4));

const put = (card, left, top) => {
  card.style.left = `${left}px`;
  card.style.top = `${top}px`;
};

/** Stands the menu at its point, or up from it, over the ⋮ that opened it, where the room below is short; always inside the window. */
function placeMenu(card, x, y, button) {
  const { width, height } = card.getBoundingClientRect();
  const over = (button ? button.getBoundingClientRect().top - 4 : y) - height;
  const top = y + height > window.innerHeight - 4 && over >= 4 ? over : y;
  put(card, clampIn(x, width, window.innerWidth), clampIn(top, height, window.innerHeight));
}

/** Stands a menu beside the one it belongs to, its first row level with the row that opened it: to the right, else the left, else under or over that row. */
function placeBeside(card, menu, row) {
  const own = card.getBoundingClientRect();
  const from = menu.getBoundingClientRect();
  const at = row.getBoundingClientRect();
  const gap = 5 * (own.width / card.offsetWidth || 1);
  const level = at.top - (card.firstElementChild.getBoundingClientRect().top - own.top);
  const fits = (left) => left >= 4 && left + own.width <= window.innerWidth - 4;
  const left = [from.right + gap, from.left - gap - own.width].find(fits);
  if (left !== undefined) {
    put(card, left, clampIn(level, own.height, window.innerHeight));
    return;
  }
  const under = at.bottom + gap;
  const top = under + own.height > window.innerHeight - 4 ? at.top - gap - own.height : under;
  put(card, clampIn(from.right, own.width, window.innerWidth), clampIn(top, own.height, window.innerHeight));
}

/** Closes the menu beside the menu; the focus it held, or `back`, goes to its row. */
function closeSub(back = false) {
  const sub = contextMenu?.sub;
  if (!sub) return;
  contextMenu.sub = null;
  const held = sub.card.contains(document.activeElement);
  sub.owner.setAttribute('aria-expanded', 'false');
  fadeAway(sub.card);
  if (held || back) sub.owner.focus({ preventScroll: true });
}

/** Opens a row's menu beside the menu, in place of any other; pressed or by the arrow key it takes the focus, by a resting mouse it does not. */
function openSub(owner, row, byMouse) {
  if (contextMenu.sub?.owner !== owner) {
    closeSub();
    const card = drawCard(row.text, row.rows);
    card.classList.add('urd-ctx-sub');
    card.addEventListener('keydown', (event) => {
      event.stopPropagation();
      if (walked(card, event) || !['ArrowLeft', 'Escape', 'Tab'].includes(event.key)) return;
      event.preventDefault();
      if (event.key === 'Tab') closeContextMenu();
      else closeSub(true);
    });
    contextMenu.holds(card);
    card.addEventListener('pointerenter', (event) => { if (event.pointerType === 'mouse') clearTimeout(subTimer); });
    card.addEventListener('pointerleave', (event) => { if (event.pointerType === 'mouse') leaveSub(); });
    owner.setAttribute('aria-expanded', 'true');
    contextMenu.sub = { card, owner };
    document.body.appendChild(card);
    placeBeside(card, contextMenu.menu, owner);
  }
  contextMenu.sub.byMouse = byMouse;
  if (!byMouse) rowsIn(contextMenu.sub.card)[0]?.focus({ preventScroll: true });
}

let subTimer = 0;

/** The mouse has left a row with a menu, or that menu: one a resting mouse opened closes a moment after, unless it holds the focus. */
function leaveSub() {
  clearTimeout(subTimer);
  subTimer = setTimeout(() => {
    if (contextMenu?.sub?.byMouse && !contextMenu.sub.card.contains(document.activeElement)) closeSub();
  }, 250);
}

/** Wires a row to the menu it opens beside: a press, the arrow to the right, or the mouse's rest. */
function opensBeside(owner, row) {
  const goIn = () => {
    clearTimeout(subTimer);
    holdMenu();
    openSub(owner, row, false);
  };
  owner.addEventListener('click', () => {
    if (contextMenu.sub?.owner === owner && !contextMenu.sub.byMouse) closeSub(true);
    else goIn();
  });
  owner.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowRight') return;
    event.preventDefault();
    goIn();
  });
  owner.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'mouse') return;
    clearTimeout(subTimer);
    if (contextMenu?.sub?.owner !== owner) subTimer = setTimeout(() => { if (owner.isConnected && contextMenu) openSub(owner, row, true); }, 120);
  });
  owner.addEventListener('pointerleave', (event) => { if (event.pointerType === 'mouse') leaveSub(); });
}

/** A menu a rest opened, held by a press: it stays, and the block or section it belongs to is selected. */
function holdMenu() {
  if (!contextMenu?.from?.rest) return;
  contextMenu.from.rest = false;
  contextMenu.from.select?.();
}

/** Shows a menu at (x, y) for `el`, its rows from `build` (rowsFrom); an item's `arm` asks for a second press, and `from` is the ⋮ that opened it (moreButton). */
export function showContextMenu(el, x, y, label, build, from = null) {
  const rows = rowsFrom(build);
  if (phoneBars()) {
    showPhoneMenu(el, x, y, label, rows, from);
    return;
  }
  closeContextMenu(false);
  const menu = drawCard(label, rows);
  menu.addEventListener('keydown', (event) => {
    if (walked(menu, event)) closeSub();
    else if (event.key === 'Escape' || event.key === 'Tab') {
      event.preventDefault();
      if (event.key === 'Escape' && contextMenu?.sub) closeSub();
      else closeContextMenu();
    }
    event.stopPropagation();
  });
  // Scrolled by itself in a low window, the menu leaves the one beside it behind.
  menu.addEventListener('scroll', () => closeSub(), { passive: true });
  // A press outside, a scroll, a blur or a resize closes the menu, from the frame after it opens.
  const outside = (event) => {
    if (![menu, contextMenu?.sub?.card, from?.button].some((part) => part?.contains(event.target))) closeContextMenu(false);
  };
  // A menu a rest opened holds no focus, so Escape anywhere on the page closes it, before the page's own keys see the press.
  const onEscape = (event) => {
    if (event.key !== 'Escape' || !contextMenu?.from?.rest || contextMenu.menu !== menu) return;
    event.preventDefault();
    event.stopPropagation();
    if (contextMenu.sub) closeSub(contextMenu.sub.card.contains(document.activeElement));
    else closeContextMenu(false);
  };
  // Opened by a rest: the mouse on the ⋮ or on the menu keeps it, and a moment after it has left both, the menu closes.
  const hover = { button: Boolean(from?.rest), menu: false };
  let leaveTimer = 0;
  const stay = () => clearTimeout(leaveTimer);
  const leaveSoon = () => {
    clearTimeout(leaveTimer);
    leaveTimer = setTimeout(() => {
      if (contextMenu?.menu === menu && contextMenu.from?.rest && !hover.button && !hover.menu) closeContextMenu(false);
    }, 280);
  };
  /** The mouse on a card of the menu's keeps the menu. */
  const holds = (card) => {
    card.addEventListener('pointerenter', (event) => {
      if (event.pointerType !== 'mouse') return;
      hover.menu = true;
      stay();
    });
    card.addEventListener('pointerleave', (event) => {
      if (event.pointerType !== 'mouse') return;
      hover.menu = false;
      leaveSoon();
    });
  };
  holds(menu);
  const onScroll = () => closeContextMenu(false);
  // In the phone and the tablet layout the sheet closes as the menu opens, which moves the page under it: a scroll by hand begins with a press outside the menu.
  const byScroll = !touchLayout();
  let wired = false;
  const frame = requestAnimationFrame(() => {
    wired = true;
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('keydown', onEscape, true);
    if (byScroll) window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('blur', onScroll);
    window.addEventListener('resize', onScroll);
  });
  const cleanup = () => {
    cancelAnimationFrame(frame);
    clearTimeout(leaveTimer);
    clearTimeout(subTimer);
    if (!wired) return;
    document.removeEventListener('pointerdown', outside, true);
    document.removeEventListener('keydown', onEscape, true);
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('blur', onScroll);
    window.removeEventListener('resize', onScroll);
  };
  document.body.appendChild(menu);
  placeMenu(menu, x, y, from?.button);
  contextMenu = { el, menu, sub: null, cleanup, from, hover, holds, stay, leaveSoon };
  if (!from?.rest) rowsIn(menu)[0]?.focus();
}

/** The ⋮ of the shorter bars, or its word: the right-click menu under it, opened by a resting mouse without the focus or by a press with it; no tooltip. */
export function moreButton(open, words = '') {
  let restTimer = 0;
  const press = () => {
    clearTimeout(restTimer);
    // In the phone view the menu stands in the editor (showPhoneMenu): a press holds a menu a rest opened, and closes one it opened.
    if (phoneMenu?.from?.button === btn) {
      if (phoneMenu.from.rest) holdPhoneMenu();
      else closeContextMenu(false);
      return;
    }
    if (contextMenu?.from?.button === btn) {
      if (contextMenu.from.rest) {
        holdMenu();
        rowsIn(contextMenu.menu)[0]?.focus();
      } else closeContextMenu();
      return;
    }
    const r = btn.getBoundingClientRect();
    open(r.left, r.bottom + 4, { button: btn, rest: false });
  };
  const btn = barButton(words
    ? { words, run: press, className: 'urd-bar-word', own: true }
    : { icon: adminIcon('more'), label: ta('canvas.bar.more'), tip: '', run: press, className: 'urd-edit-more', cap: ta('canvas.cap.more'), own: true });
  btn.setAttribute('aria-haspopup', 'menu');
  // The ⋮ of a bar the editor draws in the phone view opens the menu from there, by a press or a rest, under that bar's ⋮ (pressPhoneBar).
  btn._urdMenu = (rest, bar = 'block') => {
    if (phoneMenu?.from?.button !== btn) open(0, 0, { button: btn, rest, editor: bar });
    else if (!rest) holdPhoneMenu();
  };
  btn.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'mouse' || event.buttons) return;
    if (phoneMenu?.from?.button === btn) {
      post({ type: 'urd-ctx-hover', over: true });
      return;
    }
    if (contextMenu?.from?.button === btn) {
      contextMenu.hover.button = true;
      contextMenu.stay();
      return;
    }
    clearTimeout(restTimer);
    restTimer = setTimeout(() => {
      if (!btn.isConnected || contextMenu?.from?.button === btn || phoneMenu?.from?.button === btn) return;
      const r = btn.getBoundingClientRect();
      open(r.left, r.bottom + 4, { button: btn, rest: true });
    }, 180);
  });
  btn.addEventListener('pointerleave', (event) => {
    if (event.pointerType !== 'mouse') return;
    clearTimeout(restTimer);
    if (phoneMenu?.from?.button === btn) post({ type: 'urd-ctx-hover', over: false });
    if (contextMenu?.from?.button !== btn) return;
    contextMenu.hover.button = false;
    contextMenu.leaveSoon();
  });
  return btn;
}
