/**
 * What the admin shows on a fresh load (editor/src/lib/panels-start.js): the stored choice normalised, and the panel each choice starts with.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PANELS_PREFS, panelsPrefOf, startPanel, PANELS_START_DEFAULT } from '../editor/src/lib/panels-start.js';

const PANELS = ['pages', 'sections', 'blocks', 'theme', 'site'];

test('the choices are the panel last open, none and always the same, the first the default; anything else, the folded column of the retired layouts among it, is the default', () => {
  assert.deepEqual(PANELS_PREFS, ['remember', 'reset', 'fixed']);
  for (const raw of [null, '', 'folded', 'nonsense']) assert.equal(panelsPrefOf(raw), 'remember');
  for (const p of PANELS_PREFS) assert.equal(panelsPrefOf(p), p);
});

test('each choice starts with its panel, and an id that names no panel opens none or the default', () => {
  assert.equal(startPanel({ pref: 'remember', panels: PANELS, stored: 'theme', start: null }), 'theme');
  assert.equal(startPanel({ pref: 'remember', panels: PANELS, stored: 'drafts', start: null }), null, 'a panel that is gone opens none');
  assert.equal(startPanel({ pref: 'reset', panels: PANELS, stored: 'theme', start: 'site' }), null);
  assert.equal(startPanel({ pref: 'fixed', panels: PANELS, stored: null, start: 'site' }), 'site');
  assert.equal(startPanel({ pref: 'fixed', panels: PANELS, stored: null, start: 'update' }), PANELS_START_DEFAULT, 'a start panel that is gone opens Pages');
});
