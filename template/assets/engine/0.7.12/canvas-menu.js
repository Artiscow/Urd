/** The canvas's menu, one at a time: a right click's and a bar's ⋮'s (the APG menu pattern); beside the phone the editor draws it (CanvasBar.svelte). */
import { ta } from './i18n.js';
import { adminIcon } from './admin-icons.js';
import { barButton, phoneBars, touchLayout } from './canvas-bar.js';

const post = (msg) => window.parent?.postMessage(msg, location.origin);

/** The menu on the page, with the ⋮ that opened it as showContextMenu takes it. */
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
  const { el, menu, cleanup } = contextMenu;
  contextMenu = null;
  cleanup();
  menu.remove();
  if (returnFocus && el.isConnected) {
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
    el.focus({ preventScroll: true });
  }
}

/** The phone view's menu: its rows to the editor, at the point it was opened at, or under the editor's ⋮ where that opened it; a rest leaves the focus where it is. */
function showPhoneMenu(el, x, y, label, build, from) {
  const rows = [];
  const runs = [];
  const item = (text, key, run, opts = {}) => {
    const row = { text, key: key || '', run: runs.length, disabled: Boolean(opts.disabled), danger: Boolean(opts.danger), arm: opts.arm ?? '', first: false };
    rows.push(row);
    runs.push(run);
    // The callers mark the first row as the page's menu does (urd-ctx-first): the row Enter would take.
    return { classList: { add: (name) => { if (name === 'urd-ctx-first') row.first = true; } } };
  };
  const sep = () => rows.push({ sep: true });
  build(item, sep);
  phoneMenu = { el, runs, from };
  post({ type: 'urd-ctx-menu', label, rows, at: { x, y }, editor: from?.editor || false, rest: Boolean(from?.rest) });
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
  const run = phoneMenu?.runs[index];
  phoneMenu = null;
  run?.();
}

/** The editor closed the phone view's menu without a choice (urd-ctx-closed); closed by a key, the focus goes back to its block or section. */
export function phoneMenuClosed(focus = false) {
  const el = phoneMenu?.el;
  phoneMenu = null;
  if (!focus || !el?.isConnected) return;
  if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
}

/** Shows a menu at (x, y) for `el`, filled by `build(item, sep)`; an item's `arm` asks for a second press, and `from` is the ⋮ that opened it (moreButton). */
export function showContextMenu(el, x, y, label, build, from = null) {
  if (phoneBars()) {
    showPhoneMenu(el, x, y, label, build, from);
    return;
  }
  closeContextMenu(false);
  const menu = document.createElement('div');
  menu.className = 'urd-ctx';
  menu.setAttribute('role', 'menu');
  menu.setAttribute('aria-label', label);
  const item = (text, key, run, opts = {}) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = `urd-ctx-item${opts.danger ? ' urd-ctx-danger' : ''}`;
    b.setAttribute('role', 'menuitem');
    b.tabIndex = -1;
    // A deletion draws the bin before its words, on the removal's red every deletion stands on (preview.css).
    if (opts.danger) b.insertAdjacentHTML('beforeend', adminIcon('bin'));
    const span = document.createElement('span');
    span.textContent = text;
    b.appendChild(span);
    if (key) {
      const kbd = document.createElement('kbd');
      kbd.textContent = key;
      b.appendChild(kbd);
    }
    if (opts.disabled) b.setAttribute('aria-disabled', 'true');
    let armed = false;
    b.addEventListener('click', () => {
      if (opts.disabled) return;
      if (opts.arm && !armed) {
        armed = true;
        b.classList.add('urd-ctx-armed');
        span.textContent = opts.arm;
        return;
      }
      closeContextMenu(false);
      run();
    });
    menu.appendChild(b);
    return b;
  };
  const sep = () => {
    const d = document.createElement('div');
    d.className = 'urd-ctx-sep';
    d.setAttribute('role', 'separator');
    menu.appendChild(d);
  };
  build(item, sep);

  // Keyboard inside the menu: the arrows walk the items and wrap, Home and End jump, Escape closes.
  const items = () => [...menu.querySelectorAll('[role="menuitem"]')];
  const focusAt = (i) => { const list = items(); list[(i + list.length) % list.length]?.focus(); };
  menu.addEventListener('keydown', (event) => {
    const list = items();
    const i = list.indexOf(document.activeElement);
    if (event.key === 'ArrowDown') { event.preventDefault(); focusAt(i + 1); }
    else if (event.key === 'ArrowUp') { event.preventDefault(); focusAt(i - 1); }
    else if (event.key === 'Home') { event.preventDefault(); focusAt(0); }
    else if (event.key === 'End') { event.preventDefault(); focusAt(-1); }
    else if (event.key === 'Escape' || event.key === 'Tab') { event.preventDefault(); closeContextMenu(); }
    event.stopPropagation();
  });
  // A press outside, a scroll, a blur or a resize closes the menu, from the frame after it opens.
  const outside = (event) => { if (!menu.contains(event.target) && !from?.button.contains(event.target)) closeContextMenu(false); };
  // A menu a rest opened holds no focus, so Escape anywhere on the page closes it, before the page's own keys see the press.
  const onEscape = (event) => {
    if (event.key !== 'Escape' || !contextMenu?.from?.rest || contextMenu.menu !== menu) return;
    event.preventDefault();
    event.stopPropagation();
    closeContextMenu(false);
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
  menu.addEventListener('pointerenter', (event) => {
    if (event.pointerType !== 'mouse') return;
    hover.menu = true;
    stay();
  });
  menu.addEventListener('pointerleave', (event) => {
    if (event.pointerType !== 'mouse') return;
    hover.menu = false;
    leaveSoon();
  });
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
    if (!wired) return;
    document.removeEventListener('pointerdown', outside, true);
    document.removeEventListener('keydown', onEscape, true);
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('blur', onScroll);
    window.removeEventListener('resize', onScroll);
  };
  // Measured once in the page as drawn, at the chrome's scale, then kept inside the window.
  menu.style.left = '0px';
  menu.style.top = '0px';
  document.body.appendChild(menu);
  const { width: w, height: h } = menu.getBoundingClientRect();
  menu.style.left = `${Math.max(4, Math.min(x, window.innerWidth - w - 4))}px`;
  menu.style.top = `${Math.max(4, Math.min(y, window.innerHeight - h - 4))}px`;
  contextMenu = { el, menu, cleanup, from, hover, stay, leaveSoon };
  if (!from?.rest) focusAt(0);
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
        const { menu } = contextMenu;
        contextMenu.from.rest = false;
        contextMenu.from.select?.();
        menu.querySelector('[role="menuitem"]')?.focus();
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
