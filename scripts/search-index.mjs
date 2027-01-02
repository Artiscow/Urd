/**
 * Writes editor/src/lib/search-index.js: every fold of the panels a destination holds, with its name's key and the names of the rows it draws,
 * read from the panels' sources. Run: node scripts/search-index.mjs. tests/search-index.test.mjs holds the module to what this reads.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'editor/src');

/** The panels whose folds the search finds, by the panel id the shell opens them by. */
export const SEARCH_PANELS = {
  theme: 'panels/ThemePanel.svelte',
  nav: 'panels/NavPanel.svelte',
  footer: 'panels/FooterPanel.svelte',
  phone: 'panels/PhonePanel.svelte',
  site: 'panels/SitePanel.svelte',
  legal: 'panels/LegalPanel.svelte',
  access: 'panels/AccessPanel.svelte',
};

const read = (path) => readFileSync(join(SRC, path), 'utf8');

/** Every match of `re` taken out, again until none is left, so no match is formed by what the last removal joined. */
function removeAll(text, re) {
  let before;
  do {
    before = text;
    text = text.replace(re, '');
  } while (text !== before);
  return text;
}

/** The markup after a component's script, its style and comments taken out. */
const markupOf = (src) => removeAll(src.slice(src.lastIndexOf('</script>') + 9), /<style[\s\S]*?<\/style>|<!--[\s\S]*?-->/g);

/** Where a tag that starts at `at` ends, braces kept whole. */
function tagEnd(text, at) {
  let depth = 0;
  for (let i = at; i < text.length; i++) {
    const ch = text[i];
    if (ch === '{') depth++;
    else if (ch === '}') depth--;
    else if (ch === '>' && depth === 0) return i;
  }
  return text.length;
}

/** The row names a stretch of markup draws: each `label={ta('…')}`, in order, an icon button's name or a help text's left out. */
const labelsIn = (text) => [...text.matchAll(/\blabel=\{ta\('([\w.-]+)'\)/g)].map((m) => m[1]).filter((key) => !/^(?:tip|format|hint)\./.test(key));

/** The row names a component draws from a list of its script, `{#each items as item}` with `label={item.label}`: the names the list holds. */
function listLabels(markup, src) {
  return [...markup.matchAll(/\{#each (\w+) as (\w+)/g)]
    .filter(([, , item]) => markup.includes(`label={${item}.label}`))
    .flatMap(([, list]) => {
      const at = src.search(new RegExp(`\\bconst ${list} = `));
      return at < 0 ? [] : [...src.slice(at, src.indexOf(';\n', at)).matchAll(/\blabel: ta\('([\w.-]+)'\)/g)].map((m) => m[1]);
    });
}

/** The panel parts a stretch of markup draws, by their file and the `part` each is drawn with. */
function partsIn(text, imports) {
  const out = [];
  for (const m of text.matchAll(/<([A-Z]\w*)\b/g)) {
    const file = imports.get(m[1]);
    if (!file) continue;
    const part = text.slice(m.index, tagEnd(text, m.index)).match(/\bpart="(\w+)"/)?.[1] ?? null;
    if (!out.some((p) => p.file === file && p.part === part)) out.push({ file, part });
  }
  return out;
}

/** What a part draws for `part`: its `{#if}` blocks that ask for that part, up to their `{:else}` or `{/if}`; the whole of it without a part. */
function partMarkup(markup, part) {
  if (!part) return markup;
  const out = [];
  const asks = new RegExp(`part === '${part}'`);
  for (const m of markup.matchAll(/\{#if\b/g)) {
    const open = markup.indexOf('}', m.index);
    if (!asks.test(markup.slice(m.index, open))) continue;
    let depth = 0;
    let end = markup.length;
    const re = /\{#if\b|\{:else\b|\{\/if\}/g;
    re.lastIndex = open + 1;
    for (let n = re.exec(markup); n; n = re.exec(markup)) {
      if (n[0] === '{#if') depth++;
      else if (n[0] === '{/if}' && depth) depth--;
      else if (!depth) { end = n.index; break; }
    }
    out.push(markup.slice(open + 1, end));
  }
  return out.join('\n');
}

/** The row names a part draws for `part`, and those of the parts it draws in turn, each file once. */
function partLabels(file, part, seen) {
  const key = `${file}:${part}`;
  if (seen.has(key)) return [];
  seen.add(key);
  const src = read(file);
  const markup = partMarkup(markupOf(src), part);
  const rows = [...labelsIn(markup), ...listLabels(markup, src)];
  for (const inner of partsIn(markup, importsOf(src, file))) rows.push(...partLabels(inner.file, inner.part, seen));
  return rows;
}

/** A component's imports of the panels' own parts, name to path under editor/src. */
function importsOf(src, path) {
  const map = new Map();
  for (const m of src.matchAll(/import (\w+) from '(\.{1,2}\/[^']+\.svelte)'/g)) {
    const file = join(dirname(path), m[2]).replaceAll('\\', '/');
    if (file.startsWith('panels/')) map.set(m[1], file);
  }
  return map;
}

/**
 * Every fold and every group that always stands a panel draws, with a fixed id and a name from the dictionaries: its rows' names, its own and those of the parts it draws, each once.
 * @param {string} panel
 * @param {string} path
 * @returns {Array<{ panel: string, fold: string, key: string, rows: string[] }>}
 */
export function foldsOf(panel, path) {
  const src = read(path);
  const markup = markupOf(src);
  const imports = importsOf(src, path);
  const folds = [];
  for (const m of markup.matchAll(/<(Fold|Group)\b/g)) {
    const end = tagEnd(markup, m.index);
    const tag = markup.slice(m.index, end);
    const id = tag.match(/\bid="([\w-]+)"/)?.[1];
    const key = tag.match(/\btitle=\{ta\('([\w.-]+)'\)\}/)?.[1];
    if (!id || !key) continue;
    // The content runs to the tag that closes it, others of its kind inside it counted.
    let depth = 1;
    let at = end + 1;
    const re = new RegExp(`<${m[1]}\\b|</${m[1]}>`, 'g');
    re.lastIndex = at;
    let close = markup.length;
    for (let n = re.exec(markup); n; n = re.exec(markup)) {
      depth += n[0] === `</${m[1]}>` ? -1 : 1;
      if (!depth) { close = n.index; break; }
    }
    const body = markup.slice(at, close);
    const rows = [...labelsIn(body)];
    const seen = new Set();
    for (const { file, part } of partsIn(body, imports)) rows.push(...partLabels(file, part, seen));
    folds.push({ panel, fold: id, key, rows: [...new Set(rows)].filter((k) => k !== key) });
    at = close;
  }
  return folds;
}

/** Every panel's folds, in the panels' order. */
export const allFolds = () => Object.entries(SEARCH_PANELS).flatMap(([panel, path]) => foldsOf(panel, path));

/** The module's text for a list of folds. */
export function moduleText(folds) {
  const lines = folds.map((f) => `  { panel: '${f.panel}', fold: '${f.fold}', key: '${f.key}', rows: [${f.rows.map((r) => `'${r}'`).join(', ')}] },`);
  return `/**
 * The panels' folds the search finds, with their rows' names; written by scripts/search-index.mjs, held to the panels by a test.
 */
export const SEARCH_FOLDS = [
${lines.join('\n')}
];
`;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  writeFileSync(join(SRC, 'lib/search-index.js'), moduleText(allFolds()));
  console.log('wrote editor/src/lib/search-index.js');
}
