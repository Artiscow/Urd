/**
 * What several selected blocks can do on phones, each act as the change it makes, and null where it would change nothing.
 */
import { phoneLayerChanges } from '$engine/layer-order.js';
import { phoneAlignCells, phoneGroup, phoneUngroupAll } from '$engine/phone-moves.js';
import { phoneParts, phoneSetupOf } from '$engine/phone-order.js';
import { phoneOwn } from './phone-own.js';

const SIDES = ['left', 'middle', 'right'];

/** The pinned blocks of a set put in front of the section's other pinned blocks, or behind them. */
function layers(section, ids, dir) {
  const changes = phoneLayerChanges(phoneParts(section.blocks, phoneSetupOf(section)).order, ids, dir);
  return changes.size ? { layers: Object.fromEntries(changes) } : null;
}

/**
 * @param {object} section The draft's section
 * @param {string[]} ids The set's blocks
 * @returns {{ group: object|null, ungroup: object|null, align: Record<string, object|null>, aligns: boolean, sides: string[], side: string, front: object|null, back: object|null }}
 *   `sides` are the places in the row the set can have, and `side` the one it has, '' where its blocks stand apart or across the whole row
 */
export function setOnPhones(section, ids) {
  const setup = phoneSetupOf(section);
  const { blocks } = section;
  const moves = (of, side) => phoneAlignCells(blocks, setup, of, side);
  const align = Object.fromEntries(SIDES.map((side) => [side, moves(ids, side)]));
  /** Where a block stands in its row, '' between two places; the edges are asked first, since a wide block has no middle. */
  const placeOf = (id) => ['left', 'right', 'middle'].find((side) => !moves([id], side)) ?? '';
  // A block that can go to neither edge fills its row, is pinned or is hidden, and has no say.
  const stand = ids.filter((id) => moves([id], 'left') || moves([id], 'right')).map(placeOf);
  const aligns = stand.length > 0;
  const side = stand.every((place) => place === stand[0]) ? stand[0] ?? '' : '';
  const sides = aligns ? SIDES.filter((place) => place === side || align[place]) : SIDES;
  return {
    group: phoneGroup(blocks, setup, ids), ungroup: phoneUngroupAll(blocks, setup, ids),
    align, aligns, sides, side,
    front: layers(section, ids, 1), back: layers(section, ids, -1),
  };
}

/** Whether any block of a set has something of its own for the phone, or the owner has grouped one there. */
export function ownOnPhones({ section, blocks }, ed) {
  const { stacks } = phoneSetupOf(section);
  return blocks.some((b) => stacks.some((stack) => stack.includes(b.id)) || phoneOwn(ed.blockView(section, b), ed).length > 0);
}
