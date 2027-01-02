/** The script that draws the design canvas's boards (scripts/boards.mjs): which boards a «Drawing:» line names, on a canvas made up here. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { backlogFiles, boardsOf, lookOf, named, namesIn, spread, stepsNamed } from '../scripts/boards.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const board = (title, page = 'a') => ({ title, page, w: 100, h: 100 });
const boards = boardsOf({
  pages: [{ id: 'a', name: 'The look' }, { id: 'b', name: 'The windows' }],
  boards: {
    'Sheet1.dc.html': board('S1 · The sheet: type and rows'),
    'Read3.dc.html': board('R3 · Rows that grow · redrawn 4 May'),
    'R10_dark.dc.html': board('R10 · Raised to press, dark: R10b'),
    'R10_light.dc.html': board('R10 · Raised to press, light: R10b'),
    'FT1_2.dc.html': board("FT1a · The footer&#x27;s columns"),
    'PG0b_3.dc.html': board('PG0b.3 · A page, its four tabs'),
    'T5a_2.dc.html': board('T5a.2 · A strip'),
    'T5c_2.dc.html': board('T5c.2 · A level menu'),
    'SetShared.dc.html': board('ALL · What every block shares', 'b'),
    'Calls.dc.html': board('Round 8 · The calls of the search', 'b'),
    'Dec1Bar.dc.html': board('The shell · The top bar', 'b'),
    'FieldTop.dc.html': board('Field check · The top bar · read 5 May', 'b'),
    'Look1.dc.html': board('The look · What is on this page'),
  },
});
const files = (found) => found.map((b) => b.file);
const find = (name, textOf) => files(named(boards, name, textOf));

test('a code finds its board by the title, the file, a longer code it was drawn again under, or a word of the title', () => {
  assert.deepEqual(find('S1'), ['Sheet1']);
  assert.deepEqual(find('FT1.2'), ['FT1_2']);
  assert.deepEqual(find('PG0b3'), ['PG0b_3']);
  assert.deepEqual(find('PG0b'), ['PG0b_3']);
  assert.deepEqual(find('PG0b4'), ['PG0b_3']);
  assert.deepEqual(find('R10b'), ['R10_dark', 'R10_light']);
  assert.deepEqual(find('The calls of the search'), ['Calls']);
});

test('a code no title has is looked for in the drawings, but never on the boards that name every other, nor inside a longer code', () => {
  const textOf = (b) => ({ Calls: 'The table SE2 has', Dec1Bar: 'SE2 was decided', Sheet1: 'SE21 stands here' })[b.file] ?? '';
  assert.deepEqual(find('SE2', textOf), ['Calls']);
  assert.deepEqual(find('SE3', textOf), []);
});

test('a sheet is found by its own heading where its title words it otherwise, and a field check never is', () => {
  const sheets = boardsOf({ pages: [], boards: { 'DecidedTable.dc.html': board('Decided · 3 The table'), 'FieldTable.dc.html': board('Field check · The table') } });
  assert.deepEqual(named(sheets, 'The table and many entries', () => 'The table and many entries: what goes in').map((b) => b.file), ['DecidedTable']);
});

test('a board has its page\'s name, and its title in plain letters', () => {
  assert.equal(named(boards, 'ALL')[0].page, 'The windows');
  assert.equal(named(boards, 'FT1a')[0].title, "FT1a · The footer's columns");
});

test('a code a title has only among the words of its redrawing does not find that board', () => {
  const redrawn = boardsOf({ pages: [], boards: { 'One.dc.html': board('K1 · A list · redrawn for K9') } });
  assert.deepEqual(named(redrawn, 'K9'), []);
});

test('a range is every code between its ends, by the one number or letter they differ in', () => {
  assert.deepEqual(spread('E1 to E4'), ['E1', 'E2', 'E3', 'E4']);
  assert.deepEqual(spread('E9 to E11'), ['E9', 'E10', 'E11']);
  assert.deepEqual(spread('US1a to US3a'), ['US1a', 'US2a', 'US3a']);
  assert.deepEqual(spread('BG6.1 to BG6.3'), ['BG6.1', 'BG6.2', 'BG6.3']);
  assert.deepEqual(spread('MN1.2 to MN3.2'), ['MN1.2', 'MN2.2', 'MN3.2']);
  assert.deepEqual(spread('PG0b1 to PG0b3'), ['PG0b1', 'PG0b2', 'PG0b3']);
  assert.deepEqual(spread('T5a.2 to T5c.2'), ['T5a.2', 'T5b.2', 'T5c.2']);
});

test('what is not a range is itself, and a range whose ends differ in more than one place, or run backwards, is told as unreadable', () => {
  assert.deepEqual(spread('S1'), ['S1']);
  assert.deepEqual(spread('From page to page'), ['From page to page']);
  for (const words of ['E1 to F4', 'E1a to E3b', 'E1 to E3b', 'E4 to E1']) assert.equal(spread(words), null, words);
});

test('a «Drawing:» line gives its codes, ranges and families, and each board named by its title', () => {
  const line = 'Drawing: page «The look», S1 (the sheet), CP1.4b.3 and T5a.2 to T5c.2; page «The windows», ALL, with the sheet «The calls of the search»; the rule in [RULES](RULES.md#R9).';
  assert.deepEqual(namesIn(line, boards).names, ['Calls', 'S1', 'CP1.4b.3', 'T5a.2 to T5c.2', 'ALL']);
});

test('the admin\'s own words in a line name no board, nor does a page\'s name or a field check, but a sheet nobody finds is told', () => {
  assert.deepEqual(namesIn('Drawing: page «The look», the row «Raised» and «A strip», and «The top bar».', boards).names, ['T5a_2', 'Dec1Bar']);
  assert.deepEqual(namesIn('Drawing: with the sheet «The calls of the bar».', boards).names, ['The calls of the bar']);
});

test('what a line names on another canvas is kept apart, whether it stands before that canvas\'s name or after it', () => {
  const { names, elsewhere } = namesIn('Drawing: S1; the page «Urd admin, one way each», 2c, «Fold» in both heads. Q1a and Q2b on the canvas «Urd admin, choices from the check» show it; R3; «Urd admin, choices from the check», K5e.', boards);
  assert.deepEqual(names, ['1way:2c', 'S1', 'R3']);
  assert.deepEqual(elsewhere, ['Q1a', 'Q2b', 'K5e']);
});

test('an open step is found by the beginning of its name or by its line, with its own «Drawing:» line and never the next step\'s', () => {
  const backlog = ['- [x] The rows. DELIVERED', '  - [ ] **The rows**, the second level', '    Exists today: a kit.', '    Drawing: page «The look», S1.', '  - [ ] The test', '    Needs: none.', '  - [ ] The menus', '    Drawing: R3.', '  - [ ] The rows of a table: more', '  - [ ] The menus: again'].join('\n');
  const found = (words) => stepsNamed([{ file: 'BACKLOG.md', text: backlog }], words).map(({ line, drawing }) => [line, drawing]);
  assert.deepEqual(found('the rows'), [[2, 'Drawing: page «The look», S1.']], 'the whole name comes before a longer one');
  assert.deepEqual(found('The test'), [[5, '']]);
  assert.deepEqual(found('The menus'), [[7, 'Drawing: R3.'], [10, '']], 'a name two steps share gives both');
  assert.deepEqual(found('BACKLOG.md:10'), [[10, '']]);
  assert.deepEqual(found('10'), [], 'a line number alone names no file');
  assert.deepEqual(found('The panels'), []);
});

test('a step is found in a stage\'s own file as in BACKLOG, and its file and line name it where two files share a name', () => {
  const files = [{ file: 'BACKLOG.md', text: '- [ ] The test' }, { file: 'backlog/v0.7/0.7.43.2.md', text: '# Editing\n\n- [ ] The rows\n  Drawing: R3.' }, { file: 'backlog/v0.7/0.7.43.7.md', text: '- [ ] The rows again: more\n- [ ] The test' }];
  const found = (words) => stepsNamed(files, words).map(({ file, line, drawing }) => [file, line, drawing]);
  assert.deepEqual(found('The rows'), [['backlog/v0.7/0.7.43.2.md', 3, 'Drawing: R3.']], 'the whole name in one file comes before a longer one in another');
  assert.deepEqual(found('The test').map(([file, line]) => `${file}:${line}`), ['BACKLOG.md:1', 'backlog/v0.7/0.7.43.7.md:2']);
  assert.deepEqual(found('0.7.43.7.md:2'), [['backlog/v0.7/0.7.43.7.md', 2, '']]);
});

test('the steps are read from BACKLOG, every stage\'s file and the later phases\' files, and from no other', () => {
  const root = mkdtempSync(join(tmpdir(), 'urd-boards-test-'));
  try {
    for (const phase of ['v0.7', 'v0.8']) mkdirSync(join(root, 'docs/backlog', phase), { recursive: true });
    const files = ['BACKLOG.md', 'backlog/v0.7/0.7.43.md', 'backlog/v0.8/DS.md', 'backlog/after-v1.0.md', 'backlog/v0.9.md', 'backlog/v1.1-shop.md'];
    for (const file of [...files, 'backlog/delivered-0.7.md', 'backlog/MOVES.md', 'backlog/0.7.43-admin-redesign.md', 'backlog/v0.8/notes.txt']) writeFileSync(join(root, 'docs', file), `- [ ] A step of ${file}`);
    assert.deepEqual(backlogFiles(root), files.map((file) => ({ file, text: `- [ ] A step of ${file}` })));
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
  assert.ok(backlogFiles(ROOT).length > 1, 'the stages have files of their own');
});

test('the UI kit\'s page is drawn dark, unless the look asked for names a scheme', () => {
  assert.equal(lookOf([]), 'scheme=dark');
  assert.equal(lookOf(['density=compact']), 'density=compact&scheme=dark');
  assert.equal(lookOf(['scheme=light&density=compact']), 'scheme=light&density=compact');
});

test('a machine without a copy of the canvas is told so, and the file that says where a copy lies is never in git', () => {
  const dir = mkdtempSync(join(tmpdir(), 'urd-boards-test-'));
  try {
    mkdirSync(join(dir, 'scripts'));
    for (const file of ['boards.mjs', 'browser.mjs']) copyFileSync(join(ROOT, 'scripts', file), join(dir, 'scripts', file));
    const { status, stderr } = spawnSync(process.execPath, [join(dir, 'scripts/boards.mjs'), 'S1'], { encoding: 'utf8' });
    assert.equal(status, 1);
    assert.match(stderr, /no copy of the design canvas/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
  assert.match(readFileSync(join(ROOT, '.gitignore'), 'utf8'), /^scripts\/boards\.local\.json$/m);
  if (existsSync(join(ROOT, '.git'))) assert.equal(execFileSync('git', ['ls-files', 'scripts/boards.local.json'], { cwd: ROOT, encoding: 'utf8' }), '');
});
