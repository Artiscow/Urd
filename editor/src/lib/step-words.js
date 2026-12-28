/** A step of the session in words, as the steps' list, undo and redo name it. */
import { ta } from '$engine/i18n.js';
import { ICONS } from './icons.js';
import { stepKind } from './history-model.js';

/**
 * A step's kind of change with its drawing, and the page it was made on where it was made on one.
 * @param {{key: string, typed?: boolean, pageId?: string}} step
 * @param {Array<{id: string, title?: string}>} [pages]
 */
export function stepWords(step, pages = []) {
  const kind = stepKind(step.key, { typed: step.typed });
  const page = kind.onPage ? pages.find((p) => p.id === step.pageId)?.title : null;
  return { text: ta(kind.labelKey), page, icon: ICONS[kind.icon] ?? ICONS.pencil };
}

/** The names of undo and redo, each with the step it takes. */
export const undoWords = (steps) => (steps.undo.length ? ta('tip.undoStep', { step: stepWords(steps.undo[0]).text }) : ta('tip.undoNone'));
export const redoWords = (steps) => (steps.redo.length ? ta('tip.redoStep', { step: stepWords(steps.redo[0]).text }) : ta('tip.redoNone'));
