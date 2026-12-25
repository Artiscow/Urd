/* The one line of rich text a panel field holds (RichLine.svelte): its markup without the ends a browser leaves, and the focus with its words chosen. */

/** The markup without the spaces and the line break an editable line can end or begin with. */
export const trimLine = (html) => String(html ?? '').replace(/^(?:\s|&nbsp;|<br>)+|(?:\s|&nbsp;|<br>)+$/g, '');

/**
 * Focuses a field with its words chosen, so typing replaces them: a plain field's own way, or a selection over an editable line.
 * @param {HTMLElement|null|undefined} el
 */
export function focusWords(el) {
  if (!el) return;
  el.focus();
  if (el.select) el.select();
  else document.getSelection()?.selectAllChildren(el);
}
