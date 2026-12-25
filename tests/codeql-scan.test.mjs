/**
 * The local CodeQL scan (scripts/codeql.mjs): its settings come from the workflow, every alert but the judged is told, and a scan that is not whole never passes.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { alertsOf, configOf, JUDGED, report, weigh } from '../scripts/codeql.mjs';

const ROOT = new URL('../', import.meta.url);
const ENGINE = JSON.parse(readFileSync(new URL('template/urd.json', ROOT), 'utf8')).engine;

/** An alert in the shape CodeQL's SARIF gives it. */
const result = (ruleId, uri, startLine, text = 'Words.') => ({
  ruleId, message: { text }, locations: [{ physicalLocation: { artifactLocation: { uri }, region: { startLine } } }],
});

test('the local scan takes its ignored paths from the workflow, which picks no queries of its own', () => {
  const workflow = readFileSync(new URL('.github/workflows/codeql.yml', ROOT), 'utf8');
  assert.equal(configOf(workflow), 'paths-ignore:\n  - template/admin/assets\n');
  assert.doesNotMatch(workflow, /^\s*(?:-\s*)?(?:queries|packs|config-file):/m, 'the script runs the standard queries: a choice of others belongs in it too');
  assert.equal(configOf('a:\n  config: |\n    x:\n      - y\n\n  b: 1\n'), 'x:\n  - y\n', 'the block ends where the indent does');
  assert.equal(configOf('a: 1\n'), '');
});

test('every alert of every run is read, with its rule, its place and its words', () => {
  const sarif = { runs: [{ results: [result('js/a', 'tests/a%20b.mjs', 3)] }, {}, { results: [result('js/b', 'x.js', 7, 'More.')] }] };
  assert.deepEqual(alertsOf(sarif), [
    { rule: 'js/a', file: 'tests/a b.mjs', line: 3, words: 'Words.' },
    { rule: 'js/b', file: 'x.js', line: 7, words: 'More.' },
  ]);
});

test('a judged alert is known by its rule, its file and its line\'s words, and another in the same file is told', () => {
  const judged = [{ rule: 'js/xss', file: '/sanitize.js', line: 'parse(html)' }];
  const lines = { 4: 'const doc = parse(html);', 9: 'node.innerHTML = html;' };
  const at = (rule, file, line) => ({ rule, file, line, words: '' });
  const weighed = (alert) => weigh([alert], (file, line) => lines[line], judged);
  assert.deepEqual(weighed(at('js/xss', 'engine/1.0/sanitize.js', 4)), { left: [], met: judged, gone: [] });
  for (const alert of [at('js/xss', 'engine/1.0/sanitize.js', 9), at('js/other', 'engine/1.0/sanitize.js', 4), at('js/xss', 'engine/1.0/my-sanitize.js', 4)]) {
    assert.deepEqual(weighed(alert), { left: [alert], met: [], gone: judged });
  }
});

test('a clean scan ends with 0, an alert with 1, and an alert without a place is told too', () => {
  const lines = () => '';
  assert.deepEqual(report({ runs: [{ results: [] }] }, lines, []), { lines: ['0 alert(s) to fix, 0 judged harmless.'], code: 0 });
  const found = report({ runs: [{ results: [result('js/a', 'x.js', 3, 'Two\nlines.'), { ruleId: 'js/b' }] }] }, lines, []);
  assert.deepEqual(found, { lines: ['x.js:3  js/a\n    Two lines.', ':0  js/b\n    ', '2 alert(s) to fix, 0 judged harmless.'], code: 1 });
  const gone = report({ runs: [{ results: [] }] }, lines, [{ rule: 'js/a', file: '/x.js', line: 'y' }]);
  assert.match(gone.lines[0], /^No alert answers to the judged js\/a in x\.js/);
  assert.equal(gone.code, 0);
});

test('a scan that is not whole ends with 2, whatever it found', () => {
  const lines = () => '';
  const skipped = { invocations: [{ executionSuccessful: true, toolExecutionNotifications: [
    { level: 'none', message: { text: 'Fine.' } },
    { level: 'error', message: { text: 'A parse error.' }, locations: [{ physicalLocation: { artifactLocation: { uri: 'broken.js' } } }] },
  ] }] };
  assert.deepEqual(report({ runs: [{ ...skipped, results: [] }] }, lines, []), {
    lines: ['Not scanned: broken.js: A parse error.', '0 alert(s) to fix, 0 judged harmless, and the scan is not whole.'], code: 2,
  });
  assert.equal(report({ runs: [{ ...skipped, results: [result('js/a', 'x.js', 3)] }] }, lines, []).code, 2);
  assert.equal(report({ runs: [{ invocations: [{ executionSuccessful: false }], results: [] }] }, lines, []).code, 2);
  assert.equal(report({ runs: [] }, lines, []).code, 2);
});

test('each judged alert\'s line stands in the engine', () => {
  for (const { file, line } of JUDGED) {
    assert.ok(readFileSync(new URL(`template/assets/engine/${ENGINE}${file}`, ROOT), 'utf8').includes(line), `${file}: ${line}`);
  }
});
