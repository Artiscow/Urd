/**
 * The Urd settings at work: what their rows read and write through, and «Restore defaults» and «Reset group» with the one step that takes each back.
 */
import { flushSync } from 'svelte';
import { ta } from '$engine/i18n.js';
import { matchAny } from '$engine/search-langs.js';
import { chosenValue, rowsToReset } from '../lib/settings-model.js';
import { searchLangs } from '../lib/search-langs.svelte.js';

/** What «Restore defaults» sets back: every group of «You». */
export const EVERY_GROUP = 'you';

/** Where the step is kept over the reload a changed language asks for, in this tab alone. */
const STEP_KEY = 'urd-settings-undo';

/** The last reset that can be taken back, as { scope, before, after }, a value per row. */
let step = $state.raw(keptStep());

function keptStep() {
  try {
    const kept = JSON.parse(sessionStorage.getItem(STEP_KEY) ?? 'null');
    sessionStorage.removeItem(STEP_KEY);
    return kept?.scope && kept.before && kept.after ? kept : null;
  } catch {
    return null;
  }
}

/**
 * The context the rows read and write through (lib/settings-model.js): the editor, the words and the search.
 * @param {object} ed The editor's state (the `urd-editor` context)
 */
export function settingsContext(ed) {
  return {
    ed,
    ta,
    get match() {
      return searchLangs.ready ? matchAny : null;
    },
  };
}

const rowsOf = (scope) => rowsToReset(scope === EVERY_GROUP ? null : scope);

/** Writes a value per row; one that loads the admin again comes last, once the others are stored, and the step is kept for it. */
function write(scope, values, c) {
  const rows = rowsOf(scope);
  for (const row of rows) if (!row.reloads) row.set(c, values[row.id]);
  const last = rows.find((row) => row.reloads && chosenValue(row, c) !== values[row.id]);
  if (!last) return;
  flushSync();
  try {
    if (step) sessionStorage.setItem(STEP_KEY, JSON.stringify(step));
  } catch {
    // Storage refused: the reset stands, with no way back after the reload.
  }
  last.set(c, values[last.id]);
}

/** Sets every row of a group, or of «You», to its default, and keeps the values before it; with all at their defaults it does nothing. */
export function resetSettings(scope, c) {
  const rows = rowsOf(scope);
  if (rows.every((row) => chosenValue(row, c) === row.standard)) return;
  const after = Object.fromEntries(rows.map((row) => [row.id, row.standard]));
  step = { scope, before: Object.fromEntries(rows.map((row) => [row.id, chosenValue(row, c)])), after };
  write(scope, after, c);
}

/** Whether the last reset was this one and still stands as it left the rows. */
export const canUndo = (scope, c) => step?.scope === scope && rowsOf(scope).every((row) => chosenValue(row, c) === step.after[row.id]);

/** Takes the last reset back, every row to its value before it. */
export function undoReset(c) {
  if (!step) return;
  const { scope, before } = step;
  step = null;
  write(scope, before, c);
}

/** The step goes as the settings close. */
export function forgetReset() {
  step = null;
}
