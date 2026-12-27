<script>
  /* Word tabs in a sunk track, [id, words, tip?] each, the open one bold on the fill of what is chosen; `mark` draws what stands after a tab's words. */
  // `small` tabs swap the rows under them inside a window or a setting: they wrap, and take the accent when «Small tabs» says so.
  import { tick } from 'svelte';
  import { tabStep } from '../destinations.js';
  let { tabs, value, label, onpick, small = false, idOf = undefined, controls = undefined, mark = undefined, class: own = '' } = $props();
  let rowEl = $state(null);

  /** The row is one Tab stop: the arrow keys, Home and End move along it and open the tab they reach. */
  async function onKey(event) {
    const to = tabStep(tabs.map(([id]) => id), value, event.key);
    if (!to) return;
    event.preventDefault();
    onpick(to);
    await tick();
    rowEl?.querySelector(`[data-tab="${to}"]`)?.focus();
  }
</script>

<div class="kit tabs {own}" class:small role="tablist" aria-label={label} bind:this={rowEl}>
  {#each tabs as [id, words, tip] (id)}
    {@const on = id === value}
    <button type="button" role="tab" class:on data-tab={id} id={idOf?.(id)} aria-controls={controls} aria-selected={on} tabindex={on ? 0 : -1} data-tip={tip ?? ''}
      onclick={() => onpick(id)} onkeydown={onKey}>{words}{@render mark?.(id)}</button>
  {/each}
</div>

<style>
  .tabs {
    --urd-color-quiet: var(--urd-color-quiet-field);
    display: flex;
    gap: 2px;
    box-sizing: border-box;
    padding: 3px;
    background: var(--urd-color-well);
    border: 1px solid var(--urd-color-edge);
    border-radius: calc(var(--urd-radius-control) + min(var(--urd-radius-control), 3px));
    box-shadow: var(--urd-shadow-sunk);
  }

  .tabs button {
    flex: 1 1 0;
    min-width: max-content;
    min-height: max(30px, var(--urd-part));
    padding: 0 8px;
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

  .tabs.small {
    flex-wrap: wrap;
    border-radius: min(var(--urd-radius-control) + min(var(--urd-radius-control), 3px), 15px);
  }

  .tabs.small button {
    padding: 0 4px;
  }

  :global(:root[data-admin-small-tabs='accent']) .tabs.small button.on {
    --urd-line: currentColor;
    --urd-line-in: -4px;
    --urd-color-quiet: currentColor;
    color: var(--urd-color-accent-text);
    background: var(--urd-color-accent);
    box-shadow: var(--urd-shadow-raised);
  }
</style>
