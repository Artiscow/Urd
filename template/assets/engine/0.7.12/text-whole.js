/**
 * A rich text's lines and runs: the elements that are its lines, the words in them, and a style taken off the elements inside or round the words.
 */

/** The block elements of a text: paragraphs, headings, list items, quotes and divisions. */
export const TEXT_BLOCKS = 'p,h1,h2,h3,h4,h5,h6,li,blockquote,div';

/** What a text's words stand in: its text nodes with words in them, or for a text with none its innermost lines. */
export function textRuns(root) {
  const runs = [];
  const walker = root.ownerDocument.createTreeWalker(root, 4);
  while (walker.nextNode()) if (walker.currentNode.data.trim()) runs.push(walker.currentNode);
  return runs.length ? runs : [...root.querySelectorAll(TEXT_BLOCKS)].filter((el) => !el.querySelector(TEXT_BLOCKS));
}

/** The line a run stands in, null for words on no line of their own. */
export function lineOfRun(run, root) {
  const line = (run.nodeType === 1 ? run : run.parentElement)?.closest(TEXT_BLOCKS);
  return line && line !== root && root.contains(line) ? line : null;
}

/** The heading a run stands in, null outside one. */
export function headingOf(run, root) {
  const heading = (run.nodeType === 1 ? run : run.parentElement)?.closest('h1,h2,h3,h4,h5,h6');
  return heading && heading !== root && root.contains(heading) ? heading : null;
}

/** Whether every line of a text is a heading, which the admin then calls a heading. */
export function allHeadings(root) {
  const runs = textRuns(root);
  return runs.length > 0 && runs.every((run) => headingOf(run, root));
}

/** Lifts an element's children into its place and removes it. */
export function unwrap(el) {
  const parent = el.parentNode;
  if (!parent) return;
  while (el.firstChild) parent.insertBefore(el.firstChild, el);
  parent.removeChild(el);
}

/** Takes a style property off every element inside `root`, so the outermost one holds it, and unwraps a span left with no attributes. */
export function stripDescendantProp(root, prop) {
  for (const el of [...root.querySelectorAll('[style]')]) {
    if (!el.style[prop]) continue;
    el.style[prop] = '';
    if (el.getAttribute('style') === '') el.removeAttribute('style');
    if (el.tagName === 'SPAN' && !el.attributes.length) unwrap(el);
  }
}

/**
 * Takes a style property off the elements around `node`, up to its paragraph or `root`; the words beside it keep the value, each on an element of its own.
 */
export function liftStyle(node, prop, root) {
  let around = node.parentElement;
  while (around && around !== root && !around.matches(TEXT_BLOCKS)) {
    const el = around;
    around = el.parentElement;
    const value = el.style[prop];
    if (!value) continue;
    // Down the line to the node, each element gives the value to its other children and lets go of its own.
    for (let at = el; at !== node; at = [...at.children].find((child) => child.contains(node))) {
      for (const child of [...at.childNodes]) {
        if (child.contains(node) || !child.textContent) continue;
        if (child.nodeType === 1) {
          child.style[prop] ||= value;
          continue;
        }
        const span = el.ownerDocument.createElement('span');
        span.style[prop] = value;
        child.replaceWith(span);
        span.append(child);
      }
    }
    el.style[prop] = '';
    if (el.getAttribute('style') === '') el.removeAttribute('style');
    if (el.tagName === 'SPAN' && !el.attributes.length) unwrap(el);
  }
}
