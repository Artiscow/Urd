/**
 * The head of a selection's settings: its name, the line that says what a change reaches, and the way back while its phone settings stand open.
 */
import { tick } from 'svelte';
import { ta } from '$engine/i18n.js';
import { menu, phoneOpen } from './state.svelte.js';

/** The kinds of shape that have a name of their own. */
const SHAPES = ['line', 'arrow', 'circle', 'rect', 'triangle'];

/** What a block is called in its scope line: a shape by its kind, a core block by its type, and one the admin has no name for, a plugin's, as a block. */
export function scopeKind(block, ed) {
  if (block.type === 'shape' && SHAPES.includes(block.props?.kind)) return block.props.kind;
  return ed.blockLabel(block.type) === block.type ? 'block' : block.type;
}

/** What a block is called in the head: a shape by its kind, a plugin's block by the plugin's name for it, any other by its type's name. */
export function settingsName(block, ed) {
  const kind = scopeKind(block, ed);
  if (block.type === 'shape' && kind !== 'shape') return ta(`shape.${kind}`);
  return ed.pluginBlocks.find((b) => b.type === block.type)?.label ?? ed.blockLabel(block.type);
}

/** The way back from the phone's settings, which ends on the row they were opened from. */
async function leavePhone() {
  menu.phoneFor = null;
  menu.query = '';
  await tick();
  globalThis.document?.querySelector('.emenu-root.whole .phone-row button')?.focus({ preventScroll: true });
}

/**
 * The head of the settings that stand open: a block's, its phone settings', the section's, or the settings' own name with nothing selected.
 * @returns {{ name: string, detail: string, back?: { name: string, go: () => void } }}
 */
export function settingsHead(ed) {
  const block = ed.selectedBlock;
  if (!block) return ed.activeSectionId ? { name: ta('lbl.section'), detail: ta('scope.line', { what: ta('scope.of.section') }) } : { name: ta('panel.properties'), detail: '' };
  const name = settingsName(block, ed);
  const what = ta(`scope.of.${scopeKind(block, ed)}`);
  if (!phoneOpen(block)) return { name, detail: ta('scope.line', { what }) };
  return {
    name: ta('settings.phone.name', { name }), detail: ta('scope.phoneLine', { what }),
    back: { name, go: leavePhone },
  };
}
