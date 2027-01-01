<script>
  /* Word tabs in a sunk track, [id, words, tip?] each, the open one bold on the fill of what is chosen; `mark` draws what stands after a tab's words. */
  // A row too narrow for its words wraps. `small` tabs swap the rows under them inside a window or a setting, and take the accent when «Small tabs» says so.
  import { tick } from 'svelte';
  import { ICONS } from '../icons.js';
  import { tabStep } from '../destinations.js';
  let { tabs, value, label, onpick, small = false, idOf = undefined, controls = undefined, mark = undefined, views = false, menus = [], menu = undefined, opened = null, onrest = undefined, off = [], class: own = '' } = $props();
  let rowEl = $state(null);
  /** With no tab open the first one is the Tab stop, and the arrows start from it. */
  const noneOpen = $derived(!tabs.some(([id]) => id === value));

  /** The row is one Tab stop: the arrow keys, Home and End move along it and open the tab they reach. */
  async function onKey(event) {
    const to = tabStep(tabs.map(([id]) => id), noneOpen ? tabs[0]?.[0] : value, event.key);
    if (!to) return;
    event.preventDefault();
    onpick(to);
    await tick();
    rowEl?.querySelector(`[data-tab="${to}"]`)?.focus();
  }
</script>

{#if views}
<!-- What a bar shows in place of one another, each a button of its own. Only the buttons are `.kit`, so a menu under one keeps its own look -->
<div class="tabs views {own}" role="group" aria-label={label}>
  {#each tabs as [id, words, tip] (id)}
    {@const on = id === value}
    {@const opens = menus.includes(id)}
    <!-- `menu` draws what opens under a view named in `menus`, `opened` is the open one, and `onrest` hears the pointer come and go -->
    <!-- svelte-ignore a11y_no_static_element_interactions -->
    <span class="view" onpointerenter={opens ? (e) => onrest?.(id, true, e) : undefined} onpointerleave={opens ? (e) => onrest?.(id, false, e) : undefined}>
      <button type="button" class="kit" class:on aria-pressed={on} aria-expanded={opens && on ? opened === id : undefined} disabled={off.includes(id)} data-tip={tip ?? ''}
        onclick={() => onpick(id)}>{words}{@render mark?.(id)}{#if opens}{@html ICONS.chevronDown}{/if}</button>
      {#if opens && opened === id}{@render menu?.(id)}{/if}
    </span>
  {/each}
</div>
{:else}
<div class="kit tabs {own}" class:small role="tablist" aria-label={label} bind:this={rowEl}>
  {#each tabs as [id, words, tip], i (id)}
    {@const on = id === value}
    <button type="button" role="tab" class:on data-tab={id} id={idOf?.(id)} aria-controls={controls} aria-selected={on} tabindex={on || (i === 0 && noneOpen) ? 0 : -1} data-tip={tip ?? ''}
      onclick={() => onpick(id)} onkeydown={onKey}>{words}{@render mark?.(id)}</button>
  {/each}
</div>
{/if}

<style>
  .tabs {
    --urd-color-quiet: var(--urd-color-quiet-field);
    display: flex;
    flex-wrap: wrap;
    gap: 2px;
    box-sizing: border-box;
    padding: 3px;
    background: var(--urd-color-well);
    border: 1px solid var(--urd-sunk-edge);
    border-radius: min(var(--urd-radius-control) + min(var(--urd-radius-control), 3px), 15px);
    box-shadow: var(--urd-shadow-sunk);
  }

  .tabs button {
    flex: 1 1 0;
    min-width: max-content;
    min-height: max(30px, var(--urd-part));
    padding: 0 4px;
    font: inherit;
    font-size: var(--urd-text-body);
    font-weight: 600;
    line-height: 1.3;
    color: var(--urd-color-quiet);
    background: transparent;
    border: 0;
    border-radius: var(--urd-radius-control);
    cursor: pointer;
  }

  .tabs button:hover {
    color: var(--urd-color-text);
    background: var(--urd-wash-2);
  }

  .tabs button.on {
    --urd-color-quiet: var(--urd-color-quiet-chosen);
    font-weight: 700;
    color: var(--urd-color-text);
    background: var(--urd-color-chosen);
  }

  .tabs.views {
    display: inline-flex;
    flex: none;
    flex-wrap: nowrap;
    height: var(--urd-control);
    padding-block: 0;
    box-shadow: var(--urd-shadow-track);
  }

  /* In a row each part is as high as the parts of any other choice there */
  :global(.row) .tabs.views {
    height: auto;
  }

  :global(.row) .tabs.views button {
    min-height: var(--urd-part);
  }

  /* The room over and under a part is a border, which is as many whole pixels on both sides at every screen scale */
  .view {
    position: relative;
    display: flex;
    border-block: 3px solid transparent;
  }

  /* Forced colours draw every border, so the room is a margin there */
  @media (forced-colors: active) {
    .view { border-block-width: 0; margin-block: 3px; }
  }

  .views button {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 0;
    padding: 0 10px;
  }

  .views button:has(> :global(svg)) {
    padding-right: 6px;
  }

  .views button:disabled {
    color: color-mix(in srgb, var(--urd-color-text) 45%, transparent);
    background: transparent;
    cursor: default;
  }

  :global(:root[data-admin-small-tabs='accent']) .tabs.small button.on,
  :global(:root[data-admin-small-tabs='accent']) .tabs.views button.on {
    --urd-line: currentColor;
    --urd-line-in: -4px;
    --urd-color-quiet: currentColor;
    color: var(--urd-color-accent-text);
    background: var(--urd-color-accent);
    box-shadow: var(--urd-shadow-raised);
  }
</style>
