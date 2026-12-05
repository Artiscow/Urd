/**
 * A component's parts for the tests that read the admin's styles: its markup without scripts, styles and comments, and the text of its <style> blocks.
 * A scanner walks the file once in document order, so a block is taken out whole however its tags are written, never by a regex replace.
 */

/** Where the next opening of `<tag` stands at or after `from`, the name ending there; -1 when there is none. */
function openingAt(lower, tag, from) {
  for (let at = lower.indexOf(`<${tag}`, from); at >= 0; at = lower.indexOf(`<${tag}`, at + 1)) {
    const next = lower[at + tag.length + 1];
    if (next === undefined || next === '>' || next === '/' || /\s/.test(next)) return at;
  }
  return -1;
}

/** The blocks of a file in document order: a <script> or <style> element from its opening to the end of its closing tag, and a comment; one left open runs to the end. */
function blocksOf(text) {
  const lower = text.toLowerCase();
  const blocks = [];
  let at = 0;
  for (;;) {
    const found = [['script', openingAt(lower, 'script', at)], ['style', openingAt(lower, 'style', at)], ['comment', lower.indexOf('<!--', at)]]
      .filter(([, start]) => start >= 0)
      .sort((a, b) => a[1] - b[1])[0];
    if (!found) return blocks;
    const [kind, start] = found;
    let inner;
    let innerEnd;
    let end;
    if (kind === 'comment') {
      inner = start + 4;
      innerEnd = lower.indexOf('-->', inner);
      end = innerEnd < 0 ? text.length : innerEnd + 3;
    } else {
      const open = lower.indexOf('>', start);
      inner = open < 0 ? text.length : open + 1;
      const close = openingAt(lower, `/${kind}`, inner);
      innerEnd = close;
      const closeEnd = close < 0 ? -1 : lower.indexOf('>', close);
      end = closeEnd < 0 ? text.length : closeEnd + 1;
    }
    if (innerEnd < 0) innerEnd = text.length;
    blocks.push({ kind, start, inner, innerEnd, end });
    at = end;
  }
}

/** The markup of a component, its <script> and <style> elements and its comments taken out. */
export function markupOf(text) {
  let out = '';
  let at = 0;
  for (const block of blocksOf(text)) {
    out += text.slice(at, block.start);
    at = block.end;
  }
  return out + text.slice(at);
}

/** The text inside a component's <style> elements, joined; empty when it has none. */
export function styleOf(text) {
  return blocksOf(text).filter((b) => b.kind === 'style').map((b) => text.slice(b.inner, b.innerEnd)).join('\n');
}

/** A stylesheet's text with its comments taken out; one left open runs to the end. */
export function withoutCssComments(css) {
  let out = '';
  let at = 0;
  for (let start = css.indexOf('/*'); start >= 0; start = css.indexOf('/*', at)) {
    out += css.slice(at, start);
    const end = css.indexOf('*/', start + 2);
    at = end < 0 ? css.length : end + 2;
  }
  return out + css.slice(at);
}

/** A string escaped whole for use inside a RegExp. */
export function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
