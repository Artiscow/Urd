/** The words of a selected block as its settings show and write them, the desktop's or the phone's own (ADR-0033). */
import { PHONE_WORDS } from '$engine/push-model.js';

/**
 * Whether words typed in a block's settings are the phone's own: in the Phone view, and on a phone only for a block that has words of the phone's own.
 * @param {{ type: string, phoneWords?: boolean }} block
 * @param {string} name The prop that holds the words
 * @param {{ viewMode: string, phoneLayout: boolean }} where `phoneLayout`: the admin itself is laid out for a phone
 * @returns {boolean}
 */
export const typedForPhone = (block, name, { viewMode, phoneLayout }) =>
  viewMode === 'mobile' && Boolean(PHONE_WORDS[block.type]?.includes(name)) && (!phoneLayout || Boolean(block.phoneWords));

/**
 * The words a view shows: on the phone its own where it has them, else the desktop's.
 * @param {{ props: object, phoneProps?: object }} block
 * @param {string} name
 * @param {string} viewMode
 * @returns {string}
 */
export const wordsShown = (block, name, viewMode) => (viewMode === 'mobile' ? block.phoneProps?.[name] : undefined) ?? block.props[name] ?? '';
