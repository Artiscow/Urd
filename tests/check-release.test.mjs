/** The release check's rules on `security` in urd.json: the newest version that holds a security fix, never one newer than the release. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT = fileURLToPath(new URL('../scripts/check-release.mjs', import.meta.url));

/** The check's answer for a template whose urd.json holds `urd`, at the engine 0.7.13. */
function check(urd) {
  const dir = mkdtempSync(join(tmpdir(), 'urd-release-'));
  try {
    mkdirSync(join(dir, 'template/assets/engine/0.7.13'), { recursive: true });
    writeFileSync(join(dir, 'template/urd.json'), JSON.stringify({ engine: '0.7.13', ...urd }));
    const { GITHUB_WORKFLOW_REF, ...env } = process.env;
    return spawnSync(process.execPath, [SCRIPT, 'v0.7.13', '--prerelease'], { cwd: dir, env, encoding: 'utf-8' });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test('a release passes with no security fix named, and with its own or an earlier version named', () => {
  for (const urd of [{}, { security: '0.7.13' }, { security: '0.7.11' }]) assert.equal(check(urd).status, 0, JSON.stringify(urd));
});

test('a security fix newer than the release, or one that is no version, stops it', () => {
  for (const security of ['0.7.14', 'yes', true, null, '']) {
    const { status, stderr } = check({ security });
    assert.equal(status, 1, String(security));
    assert.match(stderr, /urd\.json\.security/);
  }
});
