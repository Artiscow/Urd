/**
 * The search's index of the panels' folds (editor/src/lib/search-index.js): what scripts/search-index.mjs reads from the panels, and a value for each fold.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import './_svelte-loader.mjs';
import { engineImport } from './_engine.mjs';
import { allFolds, moduleText } from '../scripts/search-index.mjs';

const { SEARCH_FOLDS } = await import('../editor/src/lib/search-index.js');
const { FOLD_VALUES } = await import('../editor/src/lib/fold-values.js');

test('the index is what the panels draw: run node scripts/search-index.mjs after a fold or a row changes', () => {
  assert.equal(readFileSync(new URL('../editor/src/lib/search-index.js', import.meta.url), 'utf8'), moduleText(allFolds()));
  assert.ok(SEARCH_FOLDS.length >= 30);
});

test('every fold the search finds has its value worked out where the fold draws it too; a group that always stands shows its rows and has none', () => {
  const names = { theme: 'ThemePanel', nav: 'NavPanel', site: 'SitePanel', footer: 'FooterPanel', phone: 'PhonePanel', legal: 'LegalPanel', access: 'AccessPanel' };
  let flat = 0;
  for (const f of SEARCH_FOLDS) {
    const src = readFileSync(new URL(`../editor/src/panels/${names[f.panel]}.svelte`, import.meta.url), 'utf8');
    if (new RegExp(`<Group (?:bare )?id="${f.fold}"`).test(src)) {
      flat += 1;
      continue;
    }
    assert.equal(typeof FOLD_VALUES[f.panel]?.[f.fold], 'function', `${f.panel}/${f.fold}`);
    if (['site', 'footer', 'phone'].includes(f.panel) && f.fold !== 'presets') {
      assert.match(src, new RegExp(`FOLD_VALUES\\.${f.panel}(?:\\.${f.fold}|\\['${f.fold}'\\])\\(ed\\)`), `${f.panel}/${f.fold} draws the shared value`);
    }
  }
  assert.equal(flat, SEARCH_FOLDS.filter((f) => f.panel === 'theme').length, 'the Theme panel stands open in groups');
});

test('the rows that stand in what «All colours» opens are found in its group', () => {
  assert.deepEqual(SEARCH_FOLDS.find((f) => f.panel === 'theme' && f.fold === 'colours').rows, ['lbl.accentTextAuto']);
});

test('the phone\'s folds hold only their own rows, and an icon button\'s name is no row', () => {
  const bar = SEARCH_FOLDS.find((f) => f.panel === 'phone' && f.fold === 'nav-phone-bar');
  assert.ok(!bar.rows.includes('lbl.mobileMenu'), 'the menu\'s rows stand in the menu\'s fold');
  assert.ok(SEARCH_FOLDS.every((f) => f.rows.every((key) => !/^(?:tip|format|hint)\./.test(key))));
});

test('a row whose name waits for a value, as «On the map: {lat}, {lon}», is not in the index', async () => {
  const en = (await engineImport('locales/admin/en-GB.js')).default.strings;
  assert.ok(SEARCH_FOLDS.every((f) => f.rows.every((key) => en[key])), 'every row has its words');
  const waiting = SEARCH_FOLDS.flatMap((f) => f.rows).filter((key) => /\{\w+\}/.test(en[key] ?? ''));
  assert.deepEqual(waiting, []);
});

test('a fold a panel draws only under a condition is found only while it is drawn: each {#if} around a fold has its condition in the search', () => {
  const search = readFileSync(new URL('../editor/src/state/search.svelte.js', import.meta.url), 'utf8');
  const when = search.slice(search.indexOf('const FOLD_WHEN = {'), search.indexOf('};', search.indexOf('const FOLD_WHEN = {')));
  const files = { theme: 'ThemePanel', nav: 'NavPanel', footer: 'FooterPanel', phone: 'PhonePanel', site: 'SitePanel', legal: 'LegalPanel', access: 'AccessPanel' };
  const conditional = Object.entries(files).flatMap(([panel, name]) => {
    const src = readFileSync(new URL(`../editor/src/panels/${name}.svelte`, import.meta.url), 'utf8');
    return [...src.matchAll(/\{#if [^}]*\}\s*<Fold id="([\w-]+)"/g)].map((m) => `${panel}:${m[1]}`);
  });
  // Access draws its fold in the last branch of its states.
  conditional.push('access:how');
  assert.ok(conditional.length >= 3);
  for (const key of conditional) assert.ok(when.includes(`'${key}':`), `${key} has its condition`);
  assert.doesNotMatch(search, /fold === 'shop'/, 'the shop\'s fold, drawn whether the shop is on or not, is found either way');
});
