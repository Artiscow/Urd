/**
 * Where the floating element menu stands: beside its block, right, left or below, never over it where the window allows, or where the owner dragged it.
 */

/** The menu's box at a place, kept inside the window: `min` is the left edge the admin's panels leave free. */
export function clampPlace(place, size, view, min = 8, margin = 8) {
  const maxLeft = Math.max(min, view.w - size.w - margin);
  const maxTop = Math.max(margin, view.h - size.h - margin);
  return {
    left: Math.min(Math.max(min, place.left), maxLeft),
    top: Math.min(Math.max(margin, place.top), maxTop),
  };
}

/** How much of the block the menu would cover at a place, in px squared. */
function overlap(place, size, block) {
  const w = Math.min(place.left + size.w, block.right) - Math.max(place.left, block.left);
  const h = Math.min(place.top + size.h, block.bottom) - Math.max(place.top, block.top);
  return w > 0 && h > 0 ? w * h : 0;
}

/**
 * The first of right, left and below beside the block that covers none of `cover` when clamped, else the one covering least; `first` 'left' starts at the left.
 * @param {{left: number, top: number, right: number, bottom: number}} block The block in window px
 * @param {{w: number, h: number}} size The menu's box
 * @param {{w: number, h: number}} view The window
 * @param {{min?: number, gap?: number, margin?: number, first?: 'right'|'left', cover?: {left: number, top: number, right: number, bottom: number}}} opts
 * @returns {{left: number, top: number, side: 'right'|'left'|'below'}}
 */
export function placeBesideBlock(block, size, view, { min = 8, gap = 12, margin = 8, first = 'right', cover = block } = {}) {
  const right = ['right', { left: block.right + gap, top: block.top }];
  const left = ['left', { left: block.left - gap - size.w, top: block.top }];
  const candidates = [
    ...(first === 'left' ? [left, right] : [right, left]),
    ['below', { left: block.left, top: block.bottom + gap }],
  ].map(([side, raw]) => {
    const place = clampPlace(raw, size, view, min, margin);
    return { side, ...place, covers: overlap(place, size, cover) };
  });
  const best = candidates.find((c) => c.covers === 0) ?? candidates.reduce((a, b) => (b.covers < a.covers ? b : a));
  return { left: best.left, top: best.top, side: best.side };
}

/** Whether a box at a place covers any of `block`. */
export const coversBlock = (place, size, block) => overlap(place, size, block) > 0;

/**
 * Where a section's settings stand by its bar: under it, level with its right end, else beside it where the window ends too soon.
 * @param {{left: number, top: number, right: number, bottom: number}} bar The bar in window px
 * @param {{w: number, h: number}} size
 * @param {{w: number, h: number}} view
 * @param {number} [min] The left edge the admin's panels leave free
 * @returns {{left: number, top: number}}
 */
export function placeByBar(bar, size, view, min = 8, gap = 6) {
  const under = clampPlace({ left: bar.right - size.w, top: bar.bottom + gap }, size, view, min);
  if (under.top >= bar.bottom) return under;
  const { left, top } = placeBesideBlock(bar, size, view, { min });
  return { left, top };
}

/**
 * Where a picker stands beside the settings it was opened from (lib/kit/BesidePicker.svelte): on a side with room, level with its control, in the window.
 * @param {{left: number, top: number, right: number, bottom: number}} pane The settings' box
 * @param {{top: number, bottom: number}} at The control's box
 * @param {{w: number, h: number}} size
 * @param {{w: number, h: number}} view
 * @param {{cover?: {left: number, top: number, right: number, bottom: number}|null, gap?: number, margin?: number}} [opts] cover: what is selected, kept in sight where a side can
 * @returns {{left: number, top: number, side: 'left'|'right'|'over'}} 'over' where neither side has room
 */
export function placeBesidePane(pane, at, size, view, { cover = null, gap = 4, margin = 8 } = {}) {
  const top = clampPlace({ left: 0, top: (at.top + at.bottom - size.h) / 2 }, size, view, margin, margin).top;
  const sides = [
    { side: 'left', left: pane.left - gap - size.w, room: pane.left },
    { side: 'right', left: pane.right + gap, room: view.w - pane.right },
  ].filter(({ left }) => left >= margin && left + size.w <= view.w - margin)
    .map((place) => ({ ...place, covers: cover ? overlap({ left: place.left, top }, size, cover) : 0 }));
  const [best] = sides.sort((a, b) => a.covers - b.covers || b.room - a.room);
  if (best) return { left: best.left, top, side: best.side };
  return { ...clampPlace({ left: pane.left, top }, size, view, margin, margin), side: 'over' };
}

/**
 * Where the text bar stands while a text is written: beside the canvas on the roomier side, level with the block, else above or below it; always in the stage.
 * @param {{left: number, top: number, right: number, bottom: number}} block The text's block in window px, its own bar above it included
 * @param {{w: number, h: number}} size The bar's box
 * @param {{left: number, right: number}} canvas The canvas as drawn in the stage
 * @param {{left: number, top: number, right: number, bottom: number}} stage The stage around the canvas
 * @param {{gap?: number, margin?: number}} [opts]
 * @returns {{left: number, top: number, side: 'left'|'right'|'above'|'below'}}
 */
export function placeTextBar(block, size, canvas, stage, { gap = 12, margin = 8 } = {}) {
  const clampY = (y) => Math.max(stage.top + margin, Math.min(y, stage.bottom - size.h - margin));
  const clampX = (x) => Math.max(stage.left + margin, Math.min(x, stage.right - size.w - margin));
  const roomLeft = canvas.left - stage.left - margin;
  const roomRight = stage.right - canvas.right - margin;
  if (Math.max(roomLeft, roomRight) >= size.w + gap) {
    const right = roomRight > roomLeft;
    return { left: right ? canvas.right + gap : canvas.left - gap - size.w, top: clampY(block.top), side: right ? 'right' : 'left' };
  }
  const above = block.top - gap - size.h;
  if (above >= stage.top + margin) return { left: clampX(block.left), top: above, side: 'above' };
  return { left: clampX(block.left), top: clampY(block.bottom + gap), side: 'below' };
}

/**
 * A box placed as placeTextBar does, clear of the boxes standing there (CanvasBar.svelte): moved down past one beside the canvas, else above or below it.
 * @param {{left: number, top: number, right: number, bottom: number}} block
 * @param {{w: number, h: number}} size
 * @param {{left: number, right: number}} canvas
 * @param {{left: number, top: number, right: number, bottom: number}} stage
 * @param {Array<{left: number, top: number, w: number, h: number}|null>} held The boxes standing, by their corner and size
 * @param {{gap?: number}} [opts] The room kept from a box moved past
 * @returns {{left: number, top: number, side: 'left'|'right'|'above'|'below'}}
 */
export function placeClearOf(block, size, canvas, stage, held, { gap = 6 } = {}) {
  const boxes = held.filter((b) => b && b.w > 0 && b.h > 0);
  const meeting = (place) => boxes.find((b) => place.left < b.left + b.w && b.left < place.left + size.w && place.top < b.top + b.h && b.top < place.top + size.h);
  let box = block;
  let place = placeTextBar(box, size, canvas, stage);
  // Each box can be passed once, the place moving down or out each time.
  for (let i = 0; i < boxes.length; i += 1) {
    const b = meeting(place);
    if (!b) break;
    box = place.side === 'left' || place.side === 'right'
      ? { ...box, top: Math.max(box.top, b.top + b.h + gap) }
      : { ...box, top: Math.min(box.top, b.top), bottom: Math.max(box.bottom, b.top + b.h) };
    place = placeTextBar(box, size, canvas, stage);
  }
  return place;
}

/**
 * Where the Drafts window stands: under the button it stands by, or at the top right; inside the window.
 * @param {{left: number, top: number, right: number, bottom: number}|null} anchor The button's box
 * @param {{w: number, h: number}} size
 * @param {{w: number, h: number}} view
 * @param {number} [gap]
 */
export function placeByButton(anchor, size, view, gap = 6) {
  if (!anchor) return clampPlace({ left: view.w - size.w - 16, top: 64 }, size, view);
  return clampPlace({ left: anchor.left, top: anchor.bottom + gap }, size, view);
}

/**
 * Where a pop-up stands at the control that opens it (lib/kit/PopUp.svelte), where the browser has no anchors: under it, else above, inside its pane.
 * @param {{left: number, top: number, right: number, bottom: number}} at The control's box
 * @param {{w: number, h: number}} size
 * @param {{w: number, h: number}} view
 * @param {{end?: boolean, grows?: boolean, pane?: {left: number, right: number}|null, card?: {left: number, right: number}|null, gap?: number, lead?: number, margin?: number}} [opts] `end` sets the right edges level, `grows` moves it up, `card` is what it stands beside, and `lead` is its own edge above its first row
 */
export function placePop(at, size, view, { end = false, grows = false, pane = null, card = null, gap = 4, lead = 7, margin = 8 } = {}) {
  const lowest = Math.max(margin, view.h - size.h - margin);
  if (card) {
    const right = card.right + gap;
    const left = card.left - gap - size.w;
    const top = Math.max(margin, Math.min(at.top - lead, lowest));
    if (right + size.w <= view.w - margin) return { left: right, top };
    if (left >= margin) return { left, top };
    return { left: Math.max(margin, view.w - size.w - margin), top: Math.max(margin, Math.min(at.bottom + gap, lowest)) };
  }
  const min = Math.max(0, pane?.left ?? 0) + margin;
  const max = Math.min(view.w, pane?.right ?? view.w) - margin - size.w;
  const inPane = Math.max(min, Math.min(end ? at.right - size.w : at.left, max));
  const left = Math.max(margin, Math.min(inPane, view.w - size.w - margin));
  const below = at.bottom + gap;
  const above = at.top - gap - size.h;
  return { left, top: below <= lowest || grows || above < margin ? Math.min(below, lowest) : above };
}
