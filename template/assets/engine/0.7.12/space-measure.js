/** The heights a section's blocks have for a visitor on the desktop, told to the editor as they change, for the space round them (section-space.js). */
import { contentHeight, drawnWidth, drawsAtContent, visitorHeights, EDITOR_ONLY } from './render.js';
import { drawnBlock, followsContent } from './push-model.js';

/** How long the sizes stand still before they are told again, in ms, so a drag is measured once. */
const QUIET_MS = 60;

/** A block's height as a visitor sees it with every question folded, or null for its frame's: content that fills or fits in it, or still loads. */
function seenHeight(el, block, follows) {
  if (follows) return drawsAtContent(el) ? visitorHeights(el).resting : null;
  if (block.type === 'image') return null;
  const h = el.querySelector(EDITOR_ONLY) ? visitorHeights(el).natural : Math.round(contentHeight(el));
  return h > block.frames.desktop.h ? h : null;
}

/**
 * The section as the desktop view draws it, an opened question and the editor's own parts left out.
 * @param {HTMLElement} host The section element
 * @param {object} section
 * @returns {import('./section-space.js').Drawn|null} null in the phone view, and for a section that shows its phone layout
 */
export function drawnSection(host, section) {
  const canvas = host.querySelector(':scope > .urd-canvas');
  if (!canvas || host.classList.contains('urd-handoff') || document.body.classList.contains('urd-mobile')) return null;
  const across = canvas.clientWidth;
  const blocks = {};
  for (const el of canvas.querySelectorAll(':scope > .urd-block')) {
    const stored = section.blocks.find((b) => b.id === el.dataset.blockId);
    if (!stored?.frames?.desktop) continue;
    const block = el._urdPhone ? drawnBlock(stored, el._urdPhone.narrow) : stored;
    const follows = followsContent(block);
    blocks[stored.id] = { w: drawnWidth(el, canvas, stored.frames.desktop, across), h: seenHeight(el, block, follows), follows };
  }
  return { height: Math.round(Number.parseFloat(getComputedStyle(host).minHeight) || 0), blocks };
}

/**
 * Follows one section at a time, and tells its measure at once and each time it changes.
 * @param {(sectionId: string, drawn: import('./section-space.js').Drawn) => void} tell
 */
export function spaceMeasure(tell) {
  let followed = null;
  let told;
  let quiet = 0;
  let at = null;
  const measure = () => {
    if (!followed || !at?.host.isConnected) return;
    const drawn = drawnSection(at.host, at.section);
    // What the desktop view told stands while the phone layout shows.
    if (!drawn) return;
    const words = JSON.stringify(drawn);
    if (words === told) return;
    told = words;
    tell(followed, drawn);
  };
  let sizes = null;
  const changed = () => {
    clearTimeout(quiet);
    if (told === undefined) measure();
    else quiet = setTimeout(measure, QUIET_MS);
  };
  return {
    /** The section to follow, or none. */
    follow(sectionId) {
      followed = typeof sectionId === 'string' ? sectionId : null;
      told = undefined;
      sizes?.disconnect();
      clearTimeout(quiet);
    },
    /** A section drawn, or already standing: measured where it is the one followed. */
    drawn(host, section) {
      if (!followed || section?.id !== followed) return;
      at = { host, section };
      sizes ??= new ResizeObserver(changed);
      sizes.disconnect();
      for (const el of [host, ...host.querySelectorAll('.urd-block')]) sizes.observe(el);
    },
  };
}
