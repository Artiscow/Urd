/** The admin's phone and tablet layout on the canvas (urd-admin-layout): the room an open sheet takes, the selection kept in sight over it, and a tap on the page. */

/** How far above the sheet the selection stands, in px on screen. */
const OVER_SHEET = 20;
/** How far a finger may move, in px, before a press is a scroll or a drag. */
const TAP_WITHIN = 10;

/** The page's room under an open sheet, in page px, and whether the sheet holds the selection's settings. */
let covered = 0;
let settings = false;

/** Sets the editor's layout: whether it is the phone's or the tablet's (`touch`), the phone's alone, and what an open sheet covers. Returns whether it changed. */
export function setAdminLayout(msg) {
  const body = document.body;
  const layout = { 'urd-admin-touch': msg.touch === true, 'urd-admin-phone': msg.phone === true };
  const changed = Object.entries(layout).some(([name, on]) => body.classList.contains(name) !== on);
  for (const [name, on] of Object.entries(layout)) body.classList.toggle(name, on);
  covered = msg.touch === true && msg.covered > 0 ? msg.covered : 0;
  settings = covered > 0 && msg.settings === true;
  body.classList.toggle('urd-under-sheet', covered > 0);
  body.style.setProperty('--urd-sheet-room', `${covered}px`);
  return changed;
}

/**
 * How far the page scrolls to bring a box above the sheet, its bar in sight; 0 where it already stands clear.
 * @param {{top: number, bottom: number}} box The selection and the bar over it, on screen
 * @param {{head: number, foot: number}} room The room's edges: the menu's foot and the sheet's top
 * @returns {number}
 */
export function scrollClear({ top, bottom }, { head, foot }) {
  if (top < head) return Math.round(top - head);
  return bottom > foot ? Math.round(Math.min(bottom - foot, top - head)) : 0;
}

/** Scrolls the selected block, or the section at work, above the sheet that holds its settings. */
export function keepClear() {
  if (!settings) return;
  requestAnimationFrame(() => {
    const el = document.querySelector('.urd-block.urd-selected') ?? document.querySelector('.urd-section-active');
    if (settings && el) bringClear([el]);
  });
}

/** Scrolls the elements, as one box, clear of the menu, of an open sheet and of `foot` px at the page's foot; returns false where they stand clear. */
export function bringClear(els, foot = 0) {
  const css = getComputedStyle(document.documentElement);
  const scale = Number.parseFloat(css.getPropertyValue('--urd-chrome-scale')) || 1;
  const nav = Number.parseFloat(css.getPropertyValue('--urd-nav-h-base')) || Number.parseFloat(css.getPropertyValue('--urd-nav-h')) || 0;
  const boxes = els.flatMap((el) => [el, el.querySelector(':scope > .urd-edit-toolbar')]).map((el) => el?.getBoundingClientRect()).filter((box) => box?.height);
  if (!boxes.length) return false;
  const by = scrollClear(
    { top: Math.min(...boxes.map((box) => box.top)), bottom: Math.max(...boxes.map((box) => box.bottom)) },
    { head: nav + 8 * scale, foot: window.innerHeight - Math.max(covered, foot) - OVER_SHEET * scale },
  );
  // No further than the page reaches: a scroll that moves nothing has no end to wait for.
  const reach = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
  const to = Math.min(Math.max(0, window.scrollY + by), reach);
  if (Math.abs(to - window.scrollY) < 1) return false;
  window.scrollTo({ top: to, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  return true;
}

/** Runs `tap` as a press ends where it began; a scroll, a drag and a press held for the right-click menu run nothing. */
export function onTap(event, tap) {
  const { clientX, clientY, pointerId } = event;
  const ends = ['pointerup', 'pointercancel', 'contextmenu'];
  const end = (ev) => {
    if (ev.type !== 'contextmenu' && ev.pointerId !== pointerId) return;
    for (const type of ends) document.removeEventListener(type, end, true);
    if (ev.type === 'pointerup' && Math.hypot(ev.clientX - clientX, ev.clientY - clientY) <= TAP_WITHIN) tap();
  };
  for (const type of ends) document.addEventListener(type, end, true);
}
