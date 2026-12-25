/**
 * CodeQL's JavaScript scan on this machine, before a push: the checks and the ignored paths of .github/workflows/codeql.yml.
 * Run from the repo root:
 *
 *     node scripts/codeql.mjs
 *
 * It takes a minute or two and ends with 0 when nothing is left to fix, 1 with alerts, and 2 when the scan was not made or not whole.
 *
 * To install the tool: take the codeql-bundle for your system from https://github.com/github/codeql-action/releases (for Linux on x64
 * there is a smaller one for JavaScript alone), and unpack it into ~/.local/share, which gives ~/.local/share/codeql/codeql.
 * A `codeql` on the PATH is used first, and CODEQL names one that stands elsewhere.
 * GitHub's scan follows the releases, so take a newer bundle where the version this script prints is behind.
 * The workflows are scanned on GitHub alone.
 */
import { mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { homedir, tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import process from 'node:process';

const ROOT = new URL('../', import.meta.url);

/**
 * Alerts judged harmless and closed on GitHub: the rule, the end of the file's path, and words of the line it stands on, so another alert in the same file is still told.
 */
export const JUDGED = [
  // The sanitizer's own parse, into an inert document that runs nothing.
  { rule: 'js/xss', file: '/sanitize.js', line: "new DOMParser().parseFromString(String(html ?? ''), 'text/html')" },
];

/** The scan's settings as the workflow gives them: the block under `config: |`, its indent taken off. */
export function configOf(workflow) {
  const lines = workflow.split('\n');
  const at = lines.findIndex((l) => l.trim() === 'config: |');
  if (at < 0) return '';
  const depth = (l) => l.length - l.trimStart().length;
  const block = [];
  for (const l of lines.slice(at + 1)) {
    if (l.trim() && depth(l) <= depth(lines[at])) break;
    block.push(l);
  }
  const indent = Math.min(...block.filter((l) => l.trim()).map(depth));
  return `${block.map((l) => l.slice(indent)).join('\n').trimEnd()}\n`;
}

/**
 * The alerts of a SARIF answer.
 * @param {{runs: Array<object>}} sarif
 * @returns {Array<{rule: string, file: string, line: number, words: string}>}
 */
export function alertsOf(sarif) {
  return sarif.runs.flatMap((run) => run.results ?? []).map((result) => {
    const place = result.locations?.[0]?.physicalLocation;
    return {
      rule: result.ruleId,
      file: decodeURI(place?.artifactLocation?.uri ?? ''),
      line: place?.region?.startLine ?? 0,
      words: result.message?.text ?? '',
    };
  });
}

/**
 * The alerts parted into those to fix and those judged, with the judged entries no alert answers to any more.
 * @param {ReturnType<typeof alertsOf>} alerts
 * @param {(file: string, line: number) => string} lineAt The words of a line in a file
 * @param {typeof JUDGED} [judged]
 */
export function weigh(alerts, lineAt, judged = JUDGED) {
  const met = new Set();
  const left = alerts.filter((alert) => {
    const known = judged.find((j) => j.rule === alert.rule && `/${alert.file}`.endsWith(j.file) && lineAt(alert.file, alert.line).includes(j.line));
    if (known) met.add(known);
    return !known;
  });
  return { left, met: [...met], gone: judged.filter((j) => !met.has(j)) };
}

/** What the scan did not read, one line each: CodeQL passes over a file it cannot parse and still ends as if all went well. */
export function unreadOf(sarif) {
  if (!sarif.runs?.length) return ['The answer holds no scan.'];
  return sarif.runs.flatMap((run) => run.invocations ?? []).flatMap((made) => [
    ...(made.executionSuccessful === false ? ['The scan did not run to its end.'] : []),
    ...(made.toolExecutionNotifications ?? []).filter((n) => n.level === 'error').map((n) => {
      const file = n.locations?.[0]?.physicalLocation?.artifactLocation?.uri;
      return `${file ? `${decodeURI(file)}: ` : ''}${n.message?.text ?? n.descriptor?.id ?? 'an error with no words'}`;
    }),
  ]);
}

/**
 * What a scan's answer comes to: the lines to print and the code to end with.
 * @param {{runs: Array<object>}} sarif
 * @param {(file: string, line: number) => string} lineAt
 * @param {typeof JUDGED} [judged]
 * @returns {{lines: string[], code: 0|1|2}}
 */
export function report(sarif, lineAt, judged = JUDGED) {
  const unread = unreadOf(sarif);
  const { left, met, gone } = weigh(alertsOf(sarif), lineAt, judged);
  const oneLine = (words) => words.replace(/\s+/g, ' ');
  return {
    lines: [
      ...left.map((a) => `${a.file}:${a.line}  ${a.rule}\n    ${oneLine(a.words)}`),
      ...unread.map((words) => `Not scanned: ${oneLine(words)}`),
      ...(unread.length ? [] : gone.map((j) => `No alert answers to the judged ${j.rule} in ${j.file.slice(1)} any more: take it out of JUDGED.`)),
      `${left.length} alert(s) to fix, ${met.length} judged harmless${unread.length ? ', and the scan is not whole' : ''}.`,
    ],
    code: unread.length ? 2 : left.length ? 1 : 0,
  };
}

/** The version of the tool at a path; empty where none answers there. */
const versionOf = (path) => {
  const run = spawnSync(path, ['version', '--format=terse'], { encoding: 'utf8' });
  return run.status === 0 ? run.stdout.trim() : '';
};

function main() {
  const named = process.env.CODEQL;
  const tool = (named ? [named] : ['codeql', join(homedir(), '.local/share/codeql/codeql')]).find(versionOf);
  if (!tool) {
    console.log(named
      ? `CODEQL names «${named}», where no CodeQL answers, so nothing was scanned.`
      : 'CodeQL is not installed, so nothing was scanned. The head of scripts/codeql.mjs says how to install it.');
    return 2;
  }
  console.log(`CodeQL ${versionOf(tool)}`);
  const work = mkdtempSync(join(tmpdir(), 'urd-codeql-'));
  try {
    const config = join(work, 'config.yml');
    writeFileSync(config, configOf(readFileSync(new URL('.github/workflows/codeql.yml', ROOT), 'utf8')));
    const database = join(work, 'database');
    const answer = join(work, 'answer.sarif');
    // Two cores are left for the rest of the machine.
    const steps = [
      ['database', 'create', database, '--language=javascript-typescript', '--source-root', fileURLToPath(ROOT), '--codescanning-config', config, '--threads=-2'],
      ['database', 'analyze', database, '--format=sarif-latest', '--output', answer, '--threads=-2'],
    ];
    for (const args of steps) {
      const run = spawnSync(tool, args, { encoding: 'utf8', maxBuffer: 1 << 28 });
      if (run.status !== 0) {
        console.log(`The scan stopped at «${args.slice(0, 2).join(' ')}»:\n${`${run.stdout}${run.stderr}`.trim().split('\n').slice(-20).join('\n')}`);
        return 2;
      }
    }
    const lineAt = (file, line) => readFileSync(new URL(file, ROOT), 'utf8').split('\n')[line - 1] ?? '';
    const { lines, code } = report(JSON.parse(readFileSync(answer, 'utf8')), lineAt);
    console.log(lines.join('\n'));
    return code;
  } finally {
    rmSync(work, { recursive: true, force: true });
  }
}

if (process.argv[1] && realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    process.exitCode = main();
  } catch (error) {
    console.log(`The scan could not be made: ${error.message}`);
    process.exitCode = 2;
  }
}
