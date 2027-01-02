<script>
  /* A row of a menu or of a dropdown's list: an icon and words, a quiet line under them (`note`), and its shortcut (`keys`) or `end` at the right. */
  // `chosen` is bold with a tick, at the left in a menu with `ticks`, `danger` stands on the removal's red, `armed` waits for the second press.

  // `reason` says why it rests, and `href` opens a new tab.
  import { getContext } from 'svelte';
  import { spacedKeys } from '$engine/tip.js';
  import { ICONS } from '../icons.js';
  let { icon = '', note = '', keys = '', reason = '', end = undefined, chosen = false, danger = false, armed = false, expanded = undefined, stays = false, href = undefined, onclick = undefined, class: own = '', el = $bindable(null), children,
    /* In a list of changes: the one the site stands on, as an `aria-current` word, and one taken back. */
    current = undefined, undone = false,
    /* Whether it keeps room at its left for a tick, as its menu does. */
    ticks = undefined, ...rest } = $props();
  const menu = getContext('kit-menu');
  const roomy = $derived(ticks ?? menu?.ticks);

  /** A press on a row of a menu closes the menu, unless the row `stays` or cannot be used. */
  function press(event) {
    if (reason) return;
    onclick?.(event);
    if (!stays) menu?.close();
  }
</script>

{#snippet inner()}
  {#if roomy}<span class="tick-room">{#if chosen}{@html ICONS.check}{/if}</span>{/if}
  {@html icon}
  <span class="line">
    <span class="words">{@render children?.()}{#if note}<span class="note">{note}</span>{/if}{#if reason}<span class="note reason">{reason}</span>{/if}</span>
    {#if keys}<kbd class="end keys">{spacedKeys(keys)}</kbd>{:else if typeof end === 'function'}<span class="end">{@render end()}</span>{:else if end}<span class="end">{end}</span>{/if}
  </span>
  {#if chosen && !roomy}{@html ICONS.check}{/if}
{/snippet}

{#if href}
  <a {href} target="_blank" rel="noopener" bind:this={el} class="kit menu-line {own}" onclick={press} {...rest}>{@render inner()}</a>
{:else}
  <button type="button" bind:this={el} class="kit menu-line {own}" class:chosen class:ticked={chosen && roomy} class:current class:undone class:danger class:armed aria-current={current ?? (chosen ? 'true' : undefined)} aria-expanded={expanded} aria-disabled={reason ? 'true' : undefined} onclick={press} {...rest}>{@render inner()}</button>
{/if}

<style>
  .menu-line {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    min-height: var(--urd-control);
    box-sizing: border-box;
    padding: 6px 8px;
    font: inherit;
    font-size: var(--urd-text-body);
    line-height: 1.3;
    text-align: start;
    text-decoration: none;
    color: var(--urd-color-text);
    background: transparent;
    border: 0;
    border-radius: var(--urd-radius-control);
    cursor: pointer;
  }

  .menu-line:hover {
    --urd-color-quiet: var(--urd-color-quiet-chosen);
    background: var(--urd-wash-3);
  }

  .tick-room {
    flex: none;
    display: grid;
    width: 16px;
  }

  .line {
    display: flex;
    align-items: center;
    gap: 8px;
    flex: 1;
    min-width: 0;
  }

  .words {
    flex: 1;
    min-width: 0;
  }

  .words,
  .keys {
    align-self: baseline;
  }

  .note {
    display: block;
    max-width: 21rem;
    margin-top: 2px;
    font-size: var(--urd-text-small);
    font-weight: 400;
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    white-space: normal;
    color: var(--urd-color-quiet);
  }

  .end {
    flex: none;
    display: grid;
    font-size: var(--urd-text-small);
    font-weight: 400;
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    color: var(--urd-color-quiet);
  }

  .menu-line:is(.chosen, .current) {
    font-weight: 700;
  }

  .menu-line.undone {
    color: var(--urd-color-quiet);
  }

  .menu-line:is(.current, .ticked, [aria-expanded='true']) {
    --urd-color-quiet: var(--urd-color-quiet-chosen);
    background: var(--urd-color-chosen);
  }

  .menu-line.danger {
    --urd-line: currentColor;
    --urd-line-in: -4px;
    --urd-color-quiet: currentColor;
    color: var(--urd-color-on-danger);
    background: var(--urd-color-danger);
  }

  .menu-line.danger:hover {
    background: var(--urd-color-danger-hover);
  }

  .menu-line.danger.armed {
    font-weight: 700;
    color: var(--urd-color-on-danger-armed);
    background: var(--urd-color-danger-armed);
  }

  .menu-line:disabled,
  .menu-line[aria-disabled='true'] {
    --urd-color-quiet: currentColor;
    color: color-mix(in srgb, var(--urd-color-text) 45%, transparent);
    background: transparent;
    cursor: default;
  }

  /* A row with its reason stands with its icon and its name on the first line */
  .menu-line:has(.reason) {
    align-items: flex-start;
  }

  .menu-line .note.reason {
    color: var(--urd-color-mark);
  }
</style>
