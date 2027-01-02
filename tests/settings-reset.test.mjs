/**
 * «Restore defaults» and «Reset group» (editor/src/state/settings.svelte.js, ADR-0030): each sets its rows back in one step and is taken back in one, over the reload a changed language asks for.
 * And the settings as they stand in the editor: every row at its default with nothing stored, and the choices of an earlier version left where they lie.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import './_svelte-loader.mjs';

const storage = (map) => ({ getItem: (k) => (map.has(k) ? map.get(k) : null), setItem: (k, v) => map.set(k, String(v)), removeItem: (k) => map.delete(k) });
/** Keys an earlier version of Urd wrote, which nothing reads. */
const EARLIER = [['urd-admin-menu-width', 'tabs'], ['urd-add-capability', 'chips'], ['urd-folds', 'one'], ['urd-block-toolbar', 'full'], ['urd-add-block-menu', 'slim'], ['urd-settings-place', 'sheet'], ['urd-collections-layout', 'table']];
const local = new Map(EARLIER);
const session = new Map();
globalThis.localStorage = storage(local);
globalThis.sessionStorage = storage(session);
globalThis.window = globalThis;
globalThis.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });

const { rowsToReset, holdsOwn } = await import('../editor/src/lib/settings-model.js');
const { pressReset } = await import('../editor/src/lib/reset-twice.js');
const { EVERY_GROUP, settingsContext, resetSettings, undoReset, canUndo, forgetReset } = await import('../editor/src/state/settings.svelte.js');

/** An editor that holds one value per field, with the setters the rows write through, and `reloads` counting the admin's loads. */
function editor() {
  const ed = {
    adminTheme: 'grey', adminScheme: 'system', selectionColour: 'blue', adminCorners: 'medium', pressFeel: 'ripple', canvasCover: 'circle', phoneView: 'outline', adminTextSize: 100, adminDensity: 'comfortable', moreContrast: 'system', smallTabs: 'grey',
    panelHover: 'rest', selectionPlace: 'card', searchPlace: 'middle', panelsPref: 'remember', panelsStart: 'pages', layoutChoice: 'window', dragMark: 'slot', textTools: 'strip', textEditor: 'solid', spellcheckPref: 'on', blocksFirst: 'suggested', gridLook: 'lines', gapLook: 'measures', guideColour: 'quiet', guideStrength: 'medium', snapColour: 'auto', adminLangChoice: 'auto', reloads: 0,
  };
  const setter = (field) => (v) => { ed[field] = v; };
  Object.defineProperty(ed, 'adminTextSizeChosen', { configurable: true, get: () => ed.adminTextSize });
  return Object.assign(ed, {
    setSelectionColour: setter('selectionColour'), setPressFeel: setter('pressFeel'), setCanvasCover: setter('canvasCover'), setPanelHover: setter('panelHover'), setTextTools: setter('textTools'), setTextEditor: setter('textEditor'), setSelectionPlace: setter('selectionPlace'), setSearchPlace: setter('searchPlace'), setPanelsPref: setter('panelsPref'), setPanelsStart: setter('panelsStart'),
    setDragMark: setter('dragMark'), setSpellcheck: setter('spellcheckPref'), setBlocksFirst: setter('blocksFirst'), setGridLook: setter('gridLook'), setGapLook: setter('gapLook'), setGuideColour: setter('guideColour'), setGuideStrength: setter('guideStrength'), setSnapColour: setter('snapColour'),
    setAdminLang: (v) => { ed.adminLangChoice = v; ed.reloads += 1; },
  });
}
const valuesOf = (c, scope = null) => Object.fromEntries(rowsToReset(scope).map((row) => [row.id, row.get(c)]));

test('«Restore defaults» sets every row of «You» back in one step, and «Undo» gives every value back', () => {
  const ed = editor();
  const c = settingsContext(ed);
  Object.assign(ed, { adminTheme: 'ember', adminTextSize: 120, searchPlace: 'left', dragMark: 'line', blocksFirst: 'off', snapColour: 'cyan' });
  const before = valuesOf(c);
  assert.equal(canUndo(EVERY_GROUP, c), false, 'nothing to take back yet');
  resetSettings(EVERY_GROUP, c);
  for (const row of rowsToReset()) assert.equal(row.get(c), row.standard, row.id);
  assert.equal(ed.reloads, 0, 'the language was the default already');
  assert.ok(canUndo(EVERY_GROUP, c) && !canUndo('editing', c));
  undoReset(c);
  assert.deepEqual(valuesOf(c), before);
  assert.equal(canUndo(EVERY_GROUP, c), false, 'one step, taken back once');
});

test('«Reset group» sets its own group back and no other, and a row changed after it, or closing the settings, ends the way back', () => {
  const ed = editor();
  const c = settingsContext(ed);
  Object.assign(ed, { dragMark: 'line', spellcheckPref: 'off', adminDensity: 'compact' });
  resetSettings('editing', c);
  assert.deepEqual([ed.dragMark, ed.spellcheckPref, ed.adminDensity], ['slot', 'on', 'compact']);
  assert.ok(!holdsOwn('editing', c) && holdsOwn('size', c));
  assert.equal(canUndo('editing', c), true);
  ed.dragMark = 'line';
  assert.equal(canUndo('editing', c), false, 'another choice since');
  ed.dragMark = 'slot';
  forgetReset();
  assert.equal(canUndo('editing', c), false);
});

test('the size chosen is what a reset takes back, where the window draws a smaller one, and with all at the default a reset leaves nothing to undo', () => {
  const ed = editor();
  const c = settingsContext(ed);
  let chosen = 200;
  Object.defineProperties(ed, { adminTextSize: { get: () => Math.min(chosen, 100), set: (v) => { chosen = v; } }, adminTextSizeChosen: { get: () => chosen } });
  assert.ok(holdsOwn('size', c), 'a value of its own, though the window draws the default');
  resetSettings('size', c);
  assert.equal(chosen, 100);
  undoReset(c);
  assert.equal(chosen, 200);
  chosen = 100;
  resetSettings(EVERY_GROUP, c);
  assert.equal(canUndo(EVERY_GROUP, c), false);
});

test('a reset acts at its second press, and «Undo» leaves it asking for two again', () => {
  const ed = editor();
  const c = settingsContext(ed);
  let armed = false;
  const press = () => {
    const next = pressReset({ done: canUndo('editing', c), armed });
    if (next.act === 'undo') undoReset(c);
    if (next.act === 'reset') resetSettings('editing', c);
    armed = next.armed;
  };
  ed.dragMark = 'line';
  const seen = [];
  for (let i = 0; i < 4; i += 1) {
    press();
    seen.push([ed.dragMark, armed]);
  }
  assert.deepEqual(seen, [['line', true], ['slot', false], ['line', false], ['line', true]]);
  const kit = readFileSync(new URL('../editor/src/lib/kit/ResetTwice.svelte', import.meta.url), 'utf-8');
  assert.match(kit, /const next = pressReset\(\{ done, armed \}\);[\s\S]*armed = next\.armed;/, 'the button is read before it acts');
});

test('a language set back loads the admin again after every other row, and the way back is there once it has', async () => {
  const ed = editor();
  const c = settingsContext(ed);
  Object.assign(ed, { adminLangChoice: 'tr', dragMark: 'line' });
  const set = ed.setAdminLang;
  ed.setAdminLang = (v) => { assert.equal(ed.dragMark, 'slot', 'the other rows first'); set(v); };
  resetSettings(EVERY_GROUP, c);
  assert.deepEqual([ed.adminLangChoice, ed.reloads], ['auto', 1]);
  assert.ok(session.has('urd-settings-undo'));
  const loaded = await import('../editor/src/state/settings.svelte.js?reloaded=1');
  assert.equal(session.has('urd-settings-undo'), false, 'read once');
  assert.equal(loaded.canUndo(EVERY_GROUP, c), true);
  ed.setAdminLang = set;
  loaded.undoReset(c);
  assert.deepEqual([ed.adminLangChoice, ed.dragMark, ed.reloads], ['tr', 'line', 2]);
});

test('with an earlier version\'s choices stored, the menu, the bars and the settings stand as for everyone, and what is stored is left', async () => {
  const { menu } = await import('../editor/src/menu/state.svelte.js');
  assert.deepEqual([menu.capAddPref, menu.foldsPref, menu.shortcutsPref], ['folded', 'left', 'search']);
  const { shellState } = await import('../editor/src/state/shell.svelte.js');
  assert.equal(shellState.collectionsForm, 'drill');
  assert.equal(shellState.blocksFirst, 'suggested');
  shellState.setBlocksFirst('off');
  assert.equal(local.get('urd-blocks-first'), 'off');
  shellState.setBlocksFirst('suggested');
  assert.equal(local.has('urd-blocks-first'), false, 'the default is not stored');
  assert.deepEqual(EARLIER.map(([key]) => [key, local.get(key)]), EARLIER);
});
