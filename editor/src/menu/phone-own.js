/**
 * What a block has of its own for the phone, as the «Phone» row says it and the phone's settings give it a way back.
 */
import { phoneSetupOf } from '$engine/phone-order.js';
import { hasPhonePlace, phoneStackOf } from '$engine/phone-moves.js';

/** Whether a place of the block's own counts: not in a custom order, nor for a block inside a stack, which reads where its stack's first block puts it. */
export const placeCounts = (setup, stack, blockId) => Boolean(setup) && !setup.list && (!stack || stack[0] === blockId);

/** The side of another block a block is put on in the phone's order, `before` or `after`, or '' where it follows the section's rule. */
export function ownPlaceSide(section, blockId) {
  const block = section?.blocks.find((b) => b.id === blockId);
  if (!block) return '';
  const setup = phoneSetupOf(section);
  if (!placeCounts(setup, phoneStackOf(section.blocks, setup, blockId), blockId) || !hasPhonePlace(block, section.blocks, setup)) return '';
  return typeof block.phonePlace.before === 'string' ? 'before' : 'after';
}

/** What a block hidden on phones has there still: its switches, and the design it draws wherever it is narrow. */
const HIDDEN = ['hide', 'only', 'design'];
/** A block pinned to a row of the phone's grid has neither width, height nor order of its own beside it. */
const flows = (block) => block.mobileRow == null;

/** Each part of the phone's settings, in their order there, and whether the block holds a value of its own for it. */
const PARTS = [
  ['hide', (block, ed) => Boolean(block.hideMobile) !== Boolean(ed.blockStarts(block.type, 'hideMobile'))],
  ['only', (block) => Boolean(block.hideDesktop)],
  ['design', (block) => block.props?.phoneDesign != null || block.props?.phoneView != null],
  ['size', (block) => block.phoneSize !== undefined],
  ['place', (block) => block.mobileRow != null],
  ['words', (block) => Boolean(block.phoneWords)],
  ['width', (block) => flows(block) && Boolean(block.phoneCells)],
  ['height', (block) => flows(block) && block.phoneHeight != null],
  ['order', (block, ed) => flows(block) && Boolean(ownPlaceSide(ed.sections.find((s) => s.id === block.sectionId), block.blockId))],
  ['sticky', (block) => block.sticky?.phone === true && (block.sticky.mode ?? 'scroll') === 'scroll'],
  ['motion', (block, ed) => block.entranceMobile === false && Boolean(ed.isEntrance(block.animation))],
];

/**
 * The parts of the phone's settings a block holds values of its own for, in their order; none where the phone is as the desktop.
 * @param {object} block The selected block (state/page.svelte.js)
 * @param {{ blockStarts: Function, isEntrance: Function, sections: object[] }} ed
 * @returns {string[]}
 */
export function phoneOwn(block, ed) {
  return PARTS.filter(([id, own]) => (!block.hideMobile || HIDDEN.includes(id)) && own(block, ed)).map(([id]) => id);
}
