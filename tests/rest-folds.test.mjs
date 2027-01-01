/**
 * What opens on a rest: a destination on the rail (shell/Rail.svelte) over the page after a mouse's short rest, kept while the pointer is on the rail or the panel.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const editorFile = (path) => readFileSync(new URL(`../editor/src/${path}`, import.meta.url), 'utf8');

test('a mouse resting on a destination lays its panel over the page, a press pins it, and the pointer leaving both closes what is not pinned', () => {
  const rail = editorFile('shell/Rail.svelte');
  assert.match(rail, /<nav class="rail"[^>]*onpointerleave=\{ed\.restOff\}>/);
  assert.match(rail, /onpointerenter=\{\(e\) => ed\.restOnDestination\(dest\.id, e\)\} onclick=\{\(\) => ed\.pressDestination\(dest\.id\)\}/);
  const app = editorFile('App.svelte');
  assert.match(app, /<aside class="panel[^"]*"[^>]*class:over=\{!ed\.panelPinned\}[^>]*onpointerenter=\{ed\.restKeep\} onpointerleave=\{ed\.restOff\}/);
  const shell = editorFile('state/shell.svelte.js');
  assert.match(shell, /function restOnDestination\(dest, event\) \{\s*if \(event\?\.pointerType !== 'mouse' \|\| panelHover === 'off' \|\| panelPinned \|\| settingsOpen\) return;/, 'a mouse alone, never a tap, and never over a pinned panel or the open Urd settings');
  assert.match(shell, /function restOff\(event\) \{\s*if \(event\?\.pointerType !== 'mouse' \|\| panelPinned\) return;/);
  assert.match(shell, /function pressDestination\(dest\) \{\s*if \(activeDestination === dest && panelPinned && !selectionSettings\.settingsInPanel\) closePanel\(\);\s*else openDestination\(dest, \{ pin: true \}\);/);
});
