/**
 * The canvas's colour picker, with theme, saved and recent colours and an eyedropper; onpick gets #rrggbb or #rrggbbaa as each colour is picked.
 */
// ta() is called as the picker opens, never at module level (ADR-0012).
import { ta } from './i18n.js';
import { nativeAnchoring, anchorName } from './anchored.js';
import { adminIcon } from './admin-icons.js';

let panel = null;
let teardown = null;

const RECENT_KEY = 'urd-recent-colors';
const SAVED_KEY = 'urd-saved-colors';
/** The theme's colours and their names, the names read as the picker opens (ADR-0012: never at module level). */
const THEME_TOKENS = [['text', 'lbl.textColor'], ['accent', 'setup.accentPick'], ['bg', 'lbl.background'], ['surface', 'color.surface']];
/** The close button carries a drawn cross, never a character. */
const CROSS_SVG = adminIcon('close');
/** The bin every deletion draws. */
const BIN_SVG = adminIcon('bin');

export function closeColorPicker() {
  teardown?.();
  if (panel?.popover && panel.matches(':popover-open')) panel.hidePopover();
  panel?.remove();
  panel = null;
  teardown = null;
}

const el2 = (tag, className, textContent) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (textContent != null) node.textContent = textContent;
  return node;
};

const hexToRgb = (hex) => {
  // A short hex (#f00, #f008) is its digits doubled.
  const full = String(hex).trim().replace(/^#?([0-9a-f]{3,4})$/i, (_, short) => short.replace(/./g, '$&$&'));
  const m = /^#?([0-9a-f]{6})([0-9a-f]{2})?$/i.exec(full);
  if (!m) return null;
  const n = parseInt(m[1], 16);
  const alpha = m[2] ? parseInt(m[2], 16) / 255 : 1;
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255, alpha];
};

const rgbToHex = (r, g, b) => '#' + [r, g, b].map((x) => Math.round(x).toString(16).padStart(2, '0')).join('');

/** A computed `rgb(r, g, b)` / `rgba(...)` string as #rrggbb; anything else gives null. */
const computedHex = (value) => {
  const m = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/.exec(String(value ?? ''));
  return m ? rgbToHex(Number(m[1]), Number(m[2]), Number(m[3])) : null;
};

function rgbToHsv(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let hue = 0;
  if (d) {
    if (max === r) hue = ((g - b) / d) % 6;
    else if (max === g) hue = (b - r) / d + 2;
    else hue = (r - g) / d + 4;
    hue *= 60;
    if (hue < 0) hue += 360;
  }
  return [hue, max ? d / max : 0, max];
}

function hsvToRgb(hue, sat, val) {
  const c = val * sat;
  const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
  const m = val - c;
  const [r, g, b] = hue < 60 ? [c, x, 0] : hue < 120 ? [x, c, 0]
    : hue < 180 ? [0, c, x] : hue < 240 ? [0, x, c]
    : hue < 300 ? [x, 0, c] : [c, 0, x];
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
}

const readStore = (key) => {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) ?? '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

/** A list kept in this browser; without storage it holds for this opening only. */
const keep = (key, list) => {
  try { localStorage.setItem(key, JSON.stringify(list)); } catch { /* blocked or full */ }
};

export function openColorPicker(anchor, { value = '#ffffff', onpick } = {}) {
  closeColorPicker();

  const parsed = hexToRgb(value) ?? [255, 255, 255, 1];
  let [h, s, v] = rgbToHsv(parsed[0], parsed[1], parsed[2]);
  let a = parsed[3];
  let lastPicked = null;

  panel = el2('div', 'urd-cp');

  const head = el2('div', 'urd-cp-head');
  head.appendChild(el2('strong', null, ta('lbl.color')));
  const close = el2('button', 'urd-cp-close');
  close.innerHTML = CROSS_SVG;
  close.type = 'button';
  close.dataset.tip = ta('ui.close');
  close.setAttribute('aria-label', close.dataset.tip);
  head.appendChild(close);
  panel.appendChild(head);

  const area = el2('div', 'urd-cp-area');
  const cursor = el2('div', 'urd-cp-cursor');
  area.appendChild(cursor);
  const hue = document.createElement('input');
  hue.type = 'range';
  hue.min = '0';
  hue.max = '360';
  hue.step = '1';
  hue.className = 'urd-cp-hue';

  // Transparency: checkerboard track with a gradient towards the current color.
  const alpha = document.createElement('input');
  alpha.type = 'range';
  alpha.min = '0';
  alpha.max = '100';
  alpha.step = '1';
  alpha.className = 'urd-cp-alpha';
  alpha.dataset.tip = ta('cp.alpha');
  alpha.setAttribute('aria-label', alpha.dataset.tip);

  const fields = el2('div', 'urd-cp-fields');
  const hexInput = document.createElement('input');
  hexInput.className = 'urd-cp-hex';
  hexInput.spellcheck = false;
  const rgbInputs = ['R', 'G', 'B'].map((label) => {
    const input = document.createElement('input');
    input.className = 'urd-cp-number';
    input.inputMode = 'numeric';
    input.dataset.tip = label;
    input.setAttribute('aria-label', input.dataset.tip);
    return input;
  });

  const solidHex = () => rgbToHex(...hsvToRgb(h, s, v));
  const currentColor = () => {
    const hex = solidHex();
    return a >= 0.995 ? hex : hex + Math.round(a * 255).toString(16).padStart(2, '0');
  };

  const paint = () => {
    area.style.backgroundColor = `hsl(${h}, 100%, 50%)`;
    cursor.style.left = `${s * 100}%`;
    cursor.style.top = `${(1 - v) * 100}%`;
    hue.value = String(h);
    alpha.value = String(Math.round(a * 100));
    const hex = solidHex();
    alpha.style.background = `linear-gradient(to right, transparent, ${hex}), `
      + 'repeating-conic-gradient(rgb(255 255 255 / 35%) 0 25%, rgb(0 0 0 / 35%) 0 50%) 0 0 / 10px 10px';
    hexInput.value = currentColor();
    const rgb = hexToRgb(hex);
    rgbInputs.forEach((input, i) => { input.value = String(rgb[i]); });
  };

  const commit = () => {
    const color = currentColor();
    lastPicked = color;
    onpick?.(color);
    paint();
  };

  const setFromHex = (hex) => {
    const rgb = hexToRgb(hex);
    if (!rgb) return false;
    [h, s, v] = rgbToHsv(rgb[0], rgb[1], rgb[2]);
    a = rgb[3];
    return true;
  };

  area.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    event.preventDefault();
    area.setPointerCapture(event.pointerId);
    const apply = (ev) => {
      const r = area.getBoundingClientRect();
      s = Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width));
      v = 1 - Math.min(1, Math.max(0, (ev.clientY - r.top) / r.height));
      commit();
    };
    apply(event);
    const move = (ev) => apply(ev);
    const up = () => {
      area.removeEventListener('pointermove', move);
      area.removeEventListener('pointerup', up);
      area.removeEventListener('pointercancel', up);
    };
    area.addEventListener('pointermove', move);
    area.addEventListener('pointerup', up);
    area.addEventListener('pointercancel', up);
  });
  hue.addEventListener('input', () => { h = Number(hue.value); commit(); });
  alpha.addEventListener('input', () => { a = Number(alpha.value) / 100; commit(); });
  hexInput.addEventListener('change', () => { if (setFromHex(hexInput.value)) commit(); else paint(); });
  for (const input of rgbInputs) {
    input.addEventListener('change', () => {
      const [r, g, b] = rgbInputs.map((x) => Math.min(255, Math.max(0, Number(x.value) || 0)));
      [h, s, v] = rgbToHsv(r, g, b);
      commit();
    });
    // The arrow keys step the number, ten at a time with Shift.
    input.addEventListener('keydown', (event) => {
      const way = { ArrowUp: 1, ArrowDown: -1 }[event.key];
      if (!way) return;
      event.preventDefault();
      input.value = String((Number(input.value) || 0) + way * (event.shiftKey ? 10 : 1));
      input.dispatchEvent(new Event('change'));
    });
  }

  fields.appendChild(hexInput);
  for (const input of rgbInputs) fields.appendChild(input);

  // Eyedropper: pick a color from anywhere on screen (where the API exists).
  if (window.EyeDropper) {
    const eye = el2('button', 'urd-cp-eye');
    eye.type = 'button';
    eye.dataset.tip = ta('cp.eyedropper');
    eye.setAttribute('aria-label', eye.dataset.tip);
    eye.innerHTML = adminIcon('eyedropper');
    eye.addEventListener('click', async () => {
      try {
        const result = await new window.EyeDropper().open();
        if (setFromHex(result.sRGBHex)) commit();
      } catch { /* a cancelled eyedropper is perfectly fine */ }
    });
    fields.appendChild(eye);
  }

  panel.append(area, hue, alpha, fields);

  const swatch = (hex, onclickExtra) => {
    const dot = el2('button', 'urd-cp-token');
    dot.type = 'button';
    dot.dataset.tip = hex;
    dot.setAttribute('aria-label', dot.dataset.tip);
    dot.style.background = hex;
    dot.addEventListener('click', () => {
      if (setFromHex(hex)) commit();
      onclickExtra?.();
    });
    return dot;
  };

  // The theme colours, read through a rendered probe so they follow the current theme and give light-dark()'s concrete side.
  const tokens = el2('div', 'urd-cp-tokens');
  const probe = el2('span');
  probe.style.forcedColorAdjust = 'none';
  document.body.appendChild(probe);
  for (const [token, key] of THEME_TOKENS) {
    const name = ta(key);
    probe.style.color = `var(--urd-color-${token})`;
    const color = getComputedStyle(probe).color;
    const hex = computedHex(color) ?? color;
    if (!hex) continue;
    const dot = swatch(hex);
    dot.dataset.tip = ta('cp.tokenTitleShort', { name });
    dot.setAttribute('aria-label', dot.dataset.tip);
    tokens.appendChild(dot);
  }
  probe.remove();
  if (tokens.children.length) {
    panel.appendChild(el2('div', 'urd-cp-label', ta('cp.themeColors')));
    panel.appendChild(tokens);
  }

  // Saved: the owner's fixed palette, a store shared with the admin color picker.
  // The plus button saves the current colour; the bin on a dot removes it.
  let saved = readStore(SAVED_KEY);
  const savedLabel = el2('div', 'urd-cp-label urd-cp-label-row');
  savedLabel.appendChild(el2('span', null, ta('cp.saved')));
  const addSaved = el2('button', 'urd-cp-add');
  addSaved.type = 'button';
  addSaved.innerHTML = adminIcon('plus');
  addSaved.dataset.tip = ta('cp.saveTitle');
  addSaved.setAttribute('aria-label', addSaved.dataset.tip);
  savedLabel.appendChild(addSaved);
  const savedRow = el2('div', 'urd-cp-tokens');
  const renderSaved = () => {
    savedRow.replaceChildren();
    for (const [at, hex] of saved.slice(0, 12).entries()) {
      const wrap = el2('span', 'urd-cp-saved');
      wrap.appendChild(swatch(hex));
      const del = el2('button', 'urd-cp-del');
      del.innerHTML = BIN_SVG;
      del.type = 'button';
      del.dataset.tip = ta('cp.removeSaved');
      del.setAttribute('aria-label', del.dataset.tip);
      del.addEventListener('click', (event) => {
        saved = saved.filter((c) => c !== hex);
        keep(SAVED_KEY, saved);
        renderSaved();
        // Pressed with a key, the focus goes on to the colour that takes its place, or to the button that saves one.
        if (event.detail === 0) ((savedRow.children[at] ?? savedRow.lastChild)?.firstChild ?? addSaved).focus();
      });
      wrap.appendChild(del);
      savedRow.appendChild(wrap);
    }
  };
  addSaved.addEventListener('click', () => {
    const color = currentColor();
    if (saved.includes(color)) return;
    saved = [color, ...saved].slice(0, 12);
    keep(SAVED_KEY, saved);
    renderSaved();
  });
  renderSaved();
  panel.append(savedLabel, savedRow);

  // Recent: a store shared with the admin color picker.
  const recent = readStore(RECENT_KEY);
  if (recent.length) {
    panel.appendChild(el2('div', 'urd-cp-label', ta('common.recent')));
    const row = el2('div', 'urd-cp-tokens');
    for (const hex of recent.slice(0, 8)) row.appendChild(swatch(hex));
    panel.appendChild(row);
  }

  document.body.appendChild(panel);
  paint();

  const saveRecent = () => {
    if (!lastPicked) return;
    const next = [lastPicked, ...readStore(RECENT_KEY).filter((c) => c !== lastPicked)].slice(0, 8);
    keep(RECENT_KEY, next);
  };
  const dismiss = () => {
    saveRecent();
    closeColorPicker();
  };
  close.addEventListener('click', dismiss);

  // The card's zoom (the chrome scale in preview.css) keeps it at the admin's size; an engine that cannot report the zoom draws it unscaled.
  if (!('currentCSSZoom' in panel)) panel.style.zoom = '1';

  // Placed above the anchor where it fits, else below.
  if (nativeAnchoring()) {
    // Anchored in the top layer: the browser flips it below when it does not fit, and light dismiss closes it.
    const name = anchorName('urd-cp');
    anchor.style.setProperty('anchor-name', name);
    panel.popover = 'auto';
    panel.style.setProperty('position-anchor', name);
    panel.addEventListener('toggle', (event) => {
      if (event.newState === 'closed' && panel === event.target && panel.isConnected) dismiss();
    });
    teardown = () => anchor.style.removeProperty('anchor-name');
    panel.showPopover();
    return;
  }

  // The measuring branch: clamped inside the viewport.
  // The card's zoom multiplies its own coordinates, so they are written in its units.
  const zoom = panel.currentCSSZoom || 1;
  const rect = anchor.getBoundingClientRect();
  const box = panel.getBoundingClientRect();
  const left = Math.max(8, Math.min(rect.left, window.innerWidth - box.width - 8));
  const above = rect.top - box.height - 8;
  panel.style.left = `${left / zoom}px`;
  panel.style.top = `${(above >= 8 ? above : Math.min(rect.bottom + 8, window.innerHeight - box.height - 8)) / zoom}px`;

  const onDown = (event) => {
    if (!panel.contains(event.target)) dismiss();
  };
  const onKey = (event) => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    dismiss();
  };
  setTimeout(() => {
    document.addEventListener('pointerdown', onDown, true);
    document.addEventListener('keydown', onKey, true);
  }, 0);
  teardown = () => {
    document.removeEventListener('pointerdown', onDown, true);
    document.removeEventListener('keydown', onKey, true);
  };
}
