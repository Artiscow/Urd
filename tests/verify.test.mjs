/**
 * The quick round (scripts/verify.mjs --quick) builds the editor for every engine module the editor bundles, as the Verification section of AGENTS.md says, and runs the UI kit page's test for a change to any file of the page.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const ROOT = new URL('../', import.meta.url);
const ENGINE = JSON.parse(readFileSync(new URL('template/urd.json', ROOT), 'utf8')).engine;

/** Whether the quick round would build for a change to one engine module. */
function builds(module) {
  const path = `template/assets/engine/${ENGINE}/${module}`;
  const run = spawnSync(process.execPath, ['scripts/verify.mjs', '--list', '--paths', path], { cwd: fileURLToPath(ROOT), encoding: 'utf8' });
  const answer = run.stdout.match(/^build (yes|no)/m);
  assert.ok(answer, `${module}: ${run.stdout}${run.stderr}`);
  return answer[1] === 'yes';
}

test('the quick round builds for an engine module the editor imports, and for one it reaches only through another', () => {
  assert.equal(builds('gallery-model.js'), true, 'imported by the editor');
  assert.equal(builds('osm.js'), true, 'reached through another engine module');
  assert.equal(builds('locales/site/nb.js'), true, 'reached through i18n.js');
});

test('the quick round does not build for an engine module the bundle leaves out', () => {
  assert.equal(builds('render.js'), false);
});

test('the quick round runs the UI kit page\'s test for each file of the page', () => {
  for (const name of readdirSync(new URL('editor/kit/', ROOT))) {
    const run = spawnSync(process.execPath, ['scripts/verify.mjs', '--list', '--paths', `editor/kit/${name}`], { cwd: fileURLToPath(ROOT), encoding: 'utf8' });
    assert.match(run.stdout, /tests\/kit-page\.test\.mjs/, `${name}: ${run.stdout}${run.stderr}`);
  }
});
