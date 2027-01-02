/**
 * The head of a selection's settings: its name, the line that says what a change reaches, and the way back while its phone settings or a part stand open.
 */
import { tick } from 'svelte';
import { ta } from '$engine/i18n.js';
import { isHeading, shownHtml } from '../lib/whole-text.js';
import { isEntry } from './entries.js';
import { menu, phoneOpen, partOpen, sectionPhoneOpen, setPhoneOpen, showTabs } from './state.svelte.js';

/** The kinds of shape that have a name of their own. */
const SHAPES = ['line', 'arrow', 'circle', 'rect', 'triangle'];

/** What a block is called in its scope line: a shape by its kind, a text of headings alone as a heading, and a plugin's as a block. */
export function scopeKind(block, ed) {
  if (block.type === 'shape' && SHAPES.includes(block.props?.kind)) return block.props.kind;
  if (block.type === 'text' && isHeading(shownHtml(block, ed.viewMode))) return 'heading';
  return ed.blockLabel(block.type) === block.type ? 'block' : block.type;
}

/** What a block is called in the head: a shape by its kind, a heading as one, a plugin's block by the plugin's name for it, any other by its type's name. */
export function settingsName(block, ed) {
  const kind = scopeKind(block, ed);
  if (block.type === 'shape' && kind !== 'shape') return ta(`shape.${kind}`);
  if (kind === 'heading') return ta('blocks.heading');
  return ed.pluginBlocks.find((b) => b.type === block.type)?.label ?? ed.blockLabel(block.type);
}

/** The way back from the phone's settings, which ends on the row they were opened from. */
async function leavePhone() {
  menu.phoneFor = null;
  menu.query = '';
  await tick();
  globalThis.document?.querySelector('.emenu-root.whole .phone-row button')?.focus({ preventScroll: true });
}

/** The way back from a part or an entry, which ends on its row, or on the heading of the group its row is folded away in. */
async function leavePart() {
  const { id } = menu.partFor;
  showTabs();
  await tick();
  const row = globalThis.document?.querySelector(`.emenu-root.whole [data-part="${CSS.escape(id)}"] .press`);
  (row?.closest('details:not([open])')?.querySelector('summary') ?? row)?.focus({ preventScroll: true });
}

/** The head over several blocks: how many they are and where, or the way back from their phone settings. */
function setHead(ed) {
  const { section, blocks } = ed.selectedSet;
  const name = ta('canvas.selectedCount', { n: blocks.length });
  if (setPhoneOpen()) return { name: ta('settings.phone.name', { name }), detail: ta('scope.phoneLine', { what: ta('scope.of.set') }), back: { name, go: leavePhone } };
  return { name, detail: ta('set.in', { section: ta('diff.section', { n: ed.sections.findIndex((s) => s.id === section.id) + 1 }) }) };
}

/** What a section is called in the head: by its place on the page, as its bar and the lists of sections name it. */
export function sectionName(ed) {
  // Read again after every change, every undo and every page loaded: the sections themselves are not reactive.
  void [ed.pageId, ed.edits, ed.restores];
  const at = ed.sections.findIndex((s) => s.id === ed.activeSectionId);
  return at < 0 ? ta('lbl.section') : ta('link.section', { n: at + 1 });
}

/** The head of a section's settings, or of its phone settings. */
function sectionHead(ed) {
  const name = sectionName(ed);
  const what = ta('scope.of.section');
  if (!sectionPhoneOpen(ed.activeSectionId)) return { name, detail: ta('scope.line', { what }) };
  return { name: ta('settings.phone.name', { name }), detail: ta('scope.phoneLine', { what }), back: { name, go: leavePhone } };
}

/**
 * The head of the settings that stand open, with the name of a picker that covers them (`menu.covered`) and the way back from it.
 * @returns {{ name: string, detail: string, note?: string, back?: { name: string, go: () => void } }}
 */
export function settingsHead(ed) {
  const head = headOf(ed);
  return menu.covered ? { name: menu.covered.name, detail: '', back: { name: head.name, go: menu.covered.go } } : head;
}

/** The head of a block's settings, its phone settings', a part's or a section's, several blocks', or the settings' own name with nothing selected. */
function headOf(ed) {
  if (ed.selectedSet) return setHead(ed);
  const block = ed.selectedBlock;
  if (!block) return ed.activeSectionId ? sectionHead(ed) : { name: ta('panel.properties'), detail: '' };
  const name = settingsName(block, ed);
  const part = partOpen(block);
  // An entry goes by its own name, and on a phone its second line says that the desktop has it too.
  if (isEntry(part?.id)) {
    return { name: part.name, detail: ta('scope.line', { what: ta(part.scope) }), note: ed.phoneLayout ? ta('phone.shared') : '', back: { name, go: leavePart } };
  }
  if (part) return { name: ta(part.name), detail: ta('scope.line', { what: ta(part.scope) }), back: { name, go: leavePart } };
  const what = ta(`scope.of.${scopeKind(block, ed)}`);
  if (!phoneOpen(block)) return { name, detail: ta('scope.line', { what }) };
  return {
    name: ta('settings.phone.name', { name }), detail: ta('scope.phoneLine', { what }),
    back: { name, go: leavePhone },
  };
}
