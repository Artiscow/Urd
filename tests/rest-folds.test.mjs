/**
 * What opens on a press and what on a rest: the Urd settings window's sections (settings/SettingsDialog.svelte) by a press alone,
 * and a destination on the rail (shell/Rail.svelte) over the page after a mouse's short rest, kept while the pointer is on the rail or the panel.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const editorFile = (path) => readFileSync(new URL(`../editor/src/${path}`, import.meta.url), 'utf8');

test('the settings window\'s sections open at a press and fold at the next press on them alone: no rest, scroll or other press folds them', () => {
  const dialog = editorFile('settings/SettingsDialog.svelte');
  assert.doesNotMatch(dialog, /onpointerenter|onpointerleave|restOn|rested/, 'nothing opens on a rest');
  assert.match(dialog, /function jump\(id, folds = true\) \{\s*if \(folds && opened\.includes\(id\)\) \{\s*opened = opened\.filter\(\(open\) => open !== id\);\s*return;\s*\}\s*if \(folds\) opened = \[\.\.\.opened, id\];/, 'a press opens its entry beside the others, and the next press on it folds it');
  assert.match(dialog, /\{@const open = lists && opened\.includes\(group\.id\)\}/);
  assert.equal((dialog.match(/opened = /g) ?? []).length, 3, 'only the press and the kept list set them');
  assert.match(dialog, /\.st-nav-list \{[^}]*overflow-y: auto;[^}]*scrollbar-gutter: stable;/, 'the entries keep their width as sections open and fold');
});

test('a mouse resting on a destination lays its panel over the page, a press pins it, and the pointer leaving both closes what is not pinned', () => {
  const rail = editorFile('shell/Rail.svelte');
  assert.match(rail, /<nav class="rail"[^>]*onpointerleave=\{ed\.restOff\}>/);
  assert.match(rail, /onpointerenter=\{\(e\) => ed\.restOnDestination\(dest\.id, e\)\} onclick=\{\(\) => ed\.pressDestination\(dest\.id\)\}/);
  const app = editorFile('App.svelte');
  assert.match(app, /<aside class="panel[^"]*"[^>]*class:over=\{!ed\.panelPinned\}[^>]*onpointerenter=\{ed\.restKeep\} onpointerleave=\{ed\.restOff\}/);
  const shell = editorFile('state/shell.svelte.js');
  assert.match(shell, /function restOnDestination\(dest, event\) \{\s*if \(event\?\.pointerType !== 'mouse' \|\| panelHover === 'off' \|\| panelPinned\) return;/, 'a mouse alone, never a tap, and never over a pinned panel');
  assert.match(shell, /function restOff\(event\) \{\s*if \(event\?\.pointerType !== 'mouse' \|\| panelPinned\) return;/);
  assert.match(shell, /function pressDestination\(dest\) \{\s*if \(activeDestination === dest && panelPinned\) closePanel\(\);\s*else openDestination\(dest, \{ pin: true \}\);/);
});
