/**
 * The admin's drawn tooltip (ADR-0038 decision 6) for the admin and the canvas's chrome: a control's `data-tip`, in place of the browser's title text.
 */

const FIRST_MS = 500;
const NEXT_MS = 100;
/** How long the next tooltip stays quick after one closes, so a pointer crossing the gap between two tools keeps the short wait. */
const WARM_MS = 400;
const GAP = 6;

const TIP_CSS = `
.urd-tip {
  position: fixed; inset: auto; z-index: 2147483000; margin: 0; overflow: visible;
  box-sizing: border-box; width: max-content; max-width: 40ch; padding: 6px 10px;
  transform: scale(var(--urd-chrome-scale, 1)); transform-origin: top left;
  border: 1px solid var(--urd-admin-edge, #7d8186); border-radius: min(var(--urd-admin-radius-control, 7px), 8px);
  background: var(--urd-admin-raised, #2c2e31); color: var(--urd-admin-text, #e8e8e8);
  box-shadow: var(--urd-admin-shadow-menu, 0 8px 24px rgb(0 0 0 / 40%));
  font: 14px/1.3 var(--urd-font-ui, var(--urd-chrome-font, -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif));
  font-variant-numeric: tabular-nums; overflow-wrap: break-word; white-space: pre-line;
}
.urd-tip-keys {
  font-family: var(--urd-font-mono, ui-monospace, SFMono-Regular, Menlo, Consolas, monospace); font-size: 12px;
  color: var(--urd-admin-quiet-field, #b4b6b8); white-space: nowrap;
}
.urd-tip-keys.after { margin-left: 6px; }
.urd-tip[hidden] { display: none; }
`;

/** Whether the browser has the Popover API, which lifts the tooltip above an open dialog. */
const hasPopover = () => typeof HTMLElement !== 'undefined' && 'showPopover' in HTMLElement.prototype;

/** A shortcut: a key by its name, and the keys pressed with it after a «+» each. */
const KEYS = '(?:Ctrl|Shift|Alt|Esc|Enter|Del|F\\d{1,2})(?:\\+[^\\s()]+)*';
const LAST = new RegExp(`^([\\s\\S]*\\S)\\s*\\((${KEYS})\\)$`);
const ALONE = new RegExp(`^()(${KEYS})$`);

/** A shortcut's keys with a space between them, a «+» that is itself the key kept. */
export const spacedKeys = (keys) => keys.replace(/\+(?=.)/g, ' ');

/**
 * A tooltip's words, and the shortcut that stands last in brackets or alone, its keys with a space between them.
 * @param {string} text
 * @returns {{words: string, keys: string}}
 */
export function tipParts(text) {
  const [, words, keys] = LAST.exec(text) ?? ALONE.exec(text) ?? [null, text, ''];
  return { words, keys: spacedKeys(keys) };
}

/**
 * Whether a point stands in the gap between a control and its tooltip, where their spans meet, so the pointer can cross to the tooltip.
 * @param {{left: number, right: number, top: number, bottom: number}} holder The control's box
 * @param {{left: number, right: number, top: number, bottom: number}} tip The tooltip's box
 * @param {number} x
 * @param {number} y
 * @returns {boolean}
 */
export function inGap(holder, tip, x, y) {
  const left = Math.max(holder.left, tip.left);
  const right = Math.min(holder.right, tip.right);
  const top = Math.min(holder.bottom, tip.bottom);
  const bottom = Math.max(holder.top, tip.top);
  return left < right && x >= left && x <= right && y >= top - 1 && y <= bottom + 1;
}

/**
 * Installs the tooltip on a document, once; a control names its tooltip in `data-tip`.
 * @param {Document} [doc]
 * @param {{shows?: (holder: Element, target: Element, x: number, y: number) => boolean}} [opts] Whether a holder's tooltip shows for the pointer there
 * @returns {{hide: () => void}}
 */
export function installTips(doc = document, { shows = () => true } = {}) {
  if (doc.urdTips) return doc.urdTips;
  const style = doc.createElement('style');
  style.id = 'urd-tip-css';
  style.textContent = TIP_CSS;
  doc.head.appendChild(style);
  const tip = doc.createElement('div');
  tip.className = 'urd-tip';
  tip.id = 'urd-tip';
  tip.setAttribute('role', 'tooltip');
  if (hasPopover()) tip.popover = 'manual';
  else tip.hidden = true;
  doc.body.appendChild(tip);

  let shown = null;
  /** The text the tooltip stands with, as its control has it. */
  let said = '';
  let pending = null;
  let timer = 0;
  let warmUntil = 0;
  /** Whether the last way the owner moved was the keyboard, so a field focused by a click shows no tooltip. */
  let byKeys = false;
  const win = doc.defaultView;
  /** The shown control's words, followed while it is shown: a tool that changes its words (the bin's second press) changes its tooltip. */
  const words = new win.MutationObserver(() => {
    const text = shown?.getAttribute('data-tip');
    if (!shown) return;
    if (!text) hide();
    else if (text !== said) {
      write(text);
      place(shown);
    }
  });

  /** The words, then the shortcut in the fixed-width letters. */
  function write(text) {
    said = text;
    const { words: name, keys } = tipParts(text);
    tip.textContent = keys && name ? `${name} ` : name;
    if (!keys) return;
    const mark = doc.createElement('span');
    mark.className = name ? 'urd-tip-keys after' : 'urd-tip-keys';
    mark.textContent = keys;
    tip.appendChild(mark);
  }

  const scale = () => Number.parseFloat(win.getComputedStyle(doc.documentElement).getPropertyValue('--urd-chrome-scale')) || 1;

  /** Stands the tooltip under its control, or above it where the room below is short, inside the window. */
  function place(holder) {
    const r = holder.getBoundingClientRect();
    const s = scale();
    const w = tip.offsetWidth * s;
    const h = tip.offsetHeight * s;
    const left = Math.max(8, Math.min(r.left + r.width / 2 - w / 2, win.innerWidth - w - 8));
    let top = r.bottom + GAP;
    if (top + h > win.innerHeight - 8) top = Math.max(8, r.top - GAP - h);
    tip.style.left = `${left}px`;
    tip.style.top = `${top}px`;
  }

  function show(holder) {
    clearTimeout(timer);
    pending = null;
    const text = holder.getAttribute('data-tip');
    if (!text || !holder.isConnected) return;
    if (shown && shown !== holder) unlink(shown);
    write(text);
    if (hasPopover()) {
      if (tip.matches(':popover-open')) tip.hidePopover();
      tip.showPopover();
    } else tip.hidden = false;
    place(holder);
    shown = holder;
    words.disconnect();
    words.observe(holder, { attributes: true, attributeFilter: ['data-tip'] });
    if (holder.getAttribute('aria-label') !== text) {
      const ids = (holder.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean);
      if (!ids.includes(tip.id)) holder.setAttribute('aria-describedby', [...ids, tip.id].join(' '));
    }
  }

  function unlink(holder) {
    const ids = (holder.getAttribute('aria-describedby') ?? '').split(/\s+/).filter((id) => id && id !== tip.id);
    if (ids.length) holder.setAttribute('aria-describedby', ids.join(' '));
    else holder.removeAttribute('aria-describedby');
  }

  function hide() {
    clearTimeout(timer);
    pending = null;
    if (!shown) return;
    words.disconnect();
    unlink(shown);
    shown = null;
    warmUntil = Date.now() + WARM_MS;
    if (hasPopover()) {
      if (tip.matches(':popover-open')) tip.hidePopover();
    } else tip.hidden = true;
  }

  /** Waits for the pointer's rest on a control, the wait short while another tooltip has just been open. */
  function wait(holder) {
    clearTimeout(timer);
    pending = holder;
    timer = win.setTimeout(() => show(holder), shown || Date.now() < warmUntil ? NEXT_MS : FIRST_MS);
  }

  /** Whether the pointer stands in the gap between the shown control and its tooltip. */
  const crossing = (event) => Boolean(shown) && inGap(shown.getBoundingClientRect(), tip.getBoundingClientRect(), event.clientX, event.clientY);

  doc.addEventListener('pointermove', (event) => {
    if (event.pointerType !== 'mouse') return;
    // A drag shows nothing: the handle under a held button keeps its tooltip to itself.
    if (event.buttons) {
      if (shown || pending) hide();
      return;
    }
    const target = event.target instanceof win.Element ? event.target : null;
    if (target && tip.contains(target)) return;
    if (crossing(event)) return;
    const holder = target?.closest('[data-tip]');
    if (!holder || !shows(holder, target, event.clientX, event.clientY)) {
      if (shown || pending) hide();
      return;
    }
    if (holder === shown) return;
    if (shown) hide();
    wait(holder);
  }, { passive: true });
  tip.addEventListener('pointerleave', (event) => {
    const to = event.relatedTarget instanceof win.Element ? event.relatedTarget : null;
    if (!shown || (to && shown.contains(to)) || crossing(event)) return;
    hide();
  });
  doc.documentElement.addEventListener('pointerleave', hide);
  // A pointer gone into a frame moves in the frame's own document, so the tooltip closes as it goes in.
  doc.addEventListener('pointerout', (event) => {
    if ((shown || pending) && event.relatedTarget instanceof win.HTMLIFrameElement) hide();
  });
  doc.addEventListener('focusin', (event) => {
    const target = event.target instanceof win.Element ? event.target : null;
    const holder = target?.closest('[data-tip]');
    hide();
    // A row walked through with the arrows (`data-tip-rest`) shows its tooltip to the pointer alone.
    if (!holder || !byKeys || holder.hasAttribute('data-tip-rest') || !target.matches(':focus-visible')) return;
    // In a task of its own: a pop-up that closes gives the focus back while no other may open.
    pending = holder;
    timer = win.setTimeout(() => { if (holder.contains(doc.activeElement)) show(holder); });
  }, true);
  doc.addEventListener('focusout', (event) => {
    if (shown && event.target instanceof win.Element && shown.contains(event.target)) hide();
  }, true);
  doc.addEventListener('keydown', (event) => {
    // Escape closes the tooltip alone, so a menu or a dialog under it stays open.
    if (event.key === 'Escape') {
      if (!shown) return;
      hide();
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    // A key moves on or types: the tooltip closes, and the next control focused by the keys shows its own.
    byKeys = true;
    hide();
  }, true);
  doc.addEventListener('pointerdown', (event) => {
    byKeys = false;
    if (!(event.target instanceof win.Element) || !tip.contains(event.target)) hide();
  }, true);
  win.addEventListener('scroll', hide, { capture: true, passive: true });
  win.addEventListener('resize', hide);

  doc.urdTips = { hide };
  return doc.urdTips;
}
