/**
 * The help chip (ADR-0008): the set's «?» in the preview, which opens a help card until a click outside or Escape.
 * Plugins import it from /assets/urd/hint.js.
 */

// ta() is called as a chip is attached, after its caller awaited adminLocaleReady, never at module level (ADR-0012).
import { ta } from './i18n.js';
import { adminIcon } from './admin-icons.js';

let openCard = null;
/** The «?» the open card belongs to. */
let openAt = null;
let teardown = null;

/* The chip shows while the pointer is over its block, left of and above the rotate handle, and counter-scales and counter-rotates like the block chrome. */
const HINT_CSS = `
.urd-hint-chip {
  position: absolute; top: -32px; z-index: 1001;
  right: calc(18px * var(--urd-chrome-scale, 1));
  transform: rotate(calc(-1 * var(--urd-block-rot, 0deg))) scale(var(--urd-chrome-scale, 1));
  transform-origin: bottom right;
  width: 32px; height: 32px;
  display: inline-flex; align-items: center; justify-content: center;
  padding: 0; border-radius: 50%;
  /* A transparent border is an invisible bridge down to the block edge, so hover survives the trip up */
  border: 6px solid transparent;
  background: color-mix(in srgb, var(--urd-admin-accent, #5f6a75) 80%, black);
  background-clip: padding-box;
  color: #fff; cursor: pointer;
  /* The keyboard's focus is a line on the disk's own edge, inside the bridge */
  --urd-line: currentColor; --urd-line-in: -8px;
  opacity: 0; pointer-events: none; transition: opacity 0.15s;
}
.urd-hint-chip .urd-i { width: var(--urd-icon, 16px); height: var(--urd-icon, 16px); }
.urd-block:hover .urd-hint-chip,
.urd-hint-chip:focus-visible {
  opacity: 0.92; pointer-events: auto;
}
/* On a block's bar the chip is the bar's last tool, after the tools, so a bar wider than its block never stands over it: it takes the bar's look, size and colours as the tools do, and shows with the bar. A section's bar holds it the same way. */
.urd-edit-toolbar .urd-bar-body > .urd-hint-chip,
.urd-section-toolbar > .urd-hint-chip {
  position: static; inset: auto; transform: none; width: auto;
  opacity: 1; pointer-events: auto;
}
.urd-section-toolbar > .urd-hint-chip { --urd-line-in: -2px; }
.urd-hint-card {
  position: fixed; z-index: 100003;
  /* Help text at 16 px on lines of 1.5, about 60 characters wide (ADR-0038 decision 5) */
  box-sizing: border-box; width: min(30em + 30px, calc((100vw - 16px) / var(--urd-chrome-scale, 1)));
  max-height: calc((100vh - 16px) / var(--urd-chrome-scale, 1)); overflow-y: auto; overscroll-behavior: contain;
  /* The admin's size at any zoom of the preview, from the corner the script places it by */
  transform: scale(var(--urd-chrome-scale, 1));
  transform-origin: top left;
  display: grid; gap: 10px;
  padding: 14px; border-radius: var(--urd-admin-radius-float, 12px);
  background: var(--urd-admin-surface, #151a23);
  color: var(--urd-admin-text, #e8eaf0);
  border: 1px solid var(--urd-admin-edge, #7d8186);
  box-shadow: var(--urd-admin-shadow-menu, 0 8px 24px rgb(0 0 0 / 40%));
  font: 16px/1.5 var(--urd-font-ui, var(--urd-chrome-font, -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif));
}
.urd-hint-card > * { margin: 0; }
.urd-hint-card > strong { font-weight: 600; }
.urd-hint-card > ul { display: grid; gap: 6px; padding-left: 20px; }
body.urd-chrome-off .urd-hint-chip,
body.urd-chrome-off .urd-hint-card { display: none !important; }
`;

function injectCss() {
  if (document.getElementById('urd-hint-css')) return;
  const style = document.createElement('style');
  style.id = 'urd-hint-css';
  style.textContent = HINT_CSS;
  document.head.appendChild(style);
}

export function closeHint() {
  teardown?.();
  openCard?.remove();
  openCard = null;
  openAt = null;
  teardown = null;
}

/**
 * Opens the help card under an anchor, or above where the room below is short, closing any card already open; the admin's «?» buttons use it too.
 * @param {HTMLElement} anchor The element the card is placed by
 * @param {{title: string, lines?: string[]}} help
 * @returns {HTMLDivElement} the card
 */
export function openHintCard(anchor, { title, lines = [] }) {
  injectCss();
  closeHint();
  const card = document.createElement('div');
  card.className = 'urd-hint-card';
  card.id = 'urd-hint-card';
  card.setAttribute('role', 'status');
  const head = document.createElement('strong');
  head.textContent = title;
  card.appendChild(head);
  // One line stands as a paragraph, and several as a list.
  const several = lines.length > 1;
  const list = several ? card.appendChild(document.createElement('ul')) : card;
  for (const line of lines) {
    const words = document.createElement(several ? 'li' : 'p');
    words.textContent = line;
    list.appendChild(words);
  }
  document.body.appendChild(card);
  openCard = card;
  openAt = anchor;
  anchor.setAttribute('aria-expanded', 'true');
  anchor.setAttribute('aria-controls', card.id);

  // A chip on a bar the page does not show (the phone view's, which the editor draws) places the card by its block.
  const shown = anchor.getClientRects().length > 0;
  const rect = (shown ? anchor : anchor.closest('.urd-block') ?? anchor).getBoundingClientRect();
  // The drawn size, set by the counter-scale: offsetWidth and offsetHeight never see a transform.
  const scale = Number.parseFloat(
    getComputedStyle(document.documentElement).getPropertyValue('--urd-chrome-scale'),
  ) || 1;
  // The page's own window: on a phone zoomed out to fit a wide page, innerWidth and innerHeight are larger.
  const { clientWidth, clientHeight } = document.documentElement;
  const w = card.offsetWidth * scale;
  const h = card.offsetHeight * scale;
  card.style.left = `${Math.max(8, Math.min(rect.left, clientWidth - w - 8))}px`;
  // Preferably below the anchor; otherwise above, always inside the viewport.
  let top = rect.bottom + 8;
  if (top + h > clientHeight - 8) {
    top = Math.max(8, rect.top - h - 8);
  }
  // As wide as a phone's window, it has nothing beside it to press: it takes the larger room over or under its «?», and scrolls there.
  const over = rect.top - 16;
  const under = clientHeight - rect.bottom - 16;
  const room = Math.max(over, under);
  if (shown && clientWidth - w < 24 && h > room && room > 120 * scale) {
    card.style.maxHeight = `${room / scale}px`;
    top = under >= over ? rect.bottom + 8 : 8;
  }
  card.style.top = `${top}px`;

  const onDown = (ev) => {
    if (!card.contains(ev.target) && !anchor.contains(ev.target)) closeHint();
  };
  // Escape closes the card alone, so what stands under it stays open.
  const onKey = (ev) => {
    if (ev.key !== 'Escape' || ev.defaultPrevented) return;
    ev.preventDefault();
    ev.stopPropagation();
    closeHint();
  };
  const timer = setTimeout(() => {
    document.addEventListener('pointerdown', onDown, true);
    document.addEventListener('keydown', onKey, true);
  }, 0);
  teardown = () => {
    clearTimeout(timer);
    anchor.setAttribute('aria-expanded', 'false');
    anchor.removeAttribute('aria-controls');
    document.removeEventListener('pointerdown', onDown, true);
    document.removeEventListener('keydown', onKey, true);
  };
  return card;
}

/**
 * A press on a chip: closes the chip's own card where it is open, else opens it in place of any other.
 * @param {HTMLElement} anchor
 * @param {{title: string, lines?: string[]}} help
 */
export function toggleHintCard(anchor, help) {
  if (openCard && openAt === anchor) closeHint();
  else openHintCard(anchor, help);
}

/**
 * @param {HTMLElement} host The element the chip is added to (should have position: relative/absolute)
 * @param {{title: string, lines?: string[]}} help
 * @returns {HTMLButtonElement} the chip (for custom positioning when needed)
 */
export function attachHint(host, { title, lines = [] }) {
  injectCss();
  const chip = document.createElement('button');
  chip.type = 'button';
  chip.className = 'urd-hint-chip';
  chip.innerHTML = adminIcon('help');
  chip.dataset.tip = ta('hint.how', { title });
  chip.setAttribute('aria-label', chip.dataset.tip);
  chip.setAttribute('aria-expanded', 'false');

  chip.addEventListener('click', (event) => {
    event.stopPropagation();
    toggleHintCard(chip, { title, lines });
  });

  // A block with a bar has the chip as the bar's last tool; enhanceBlock in preview-edit.js takes in a chip drawn before the bar.
  const bar = host.querySelector(':scope > .urd-edit-toolbar > .urd-bar-body');
  (bar ?? host).appendChild(chip);
  return chip;
}
