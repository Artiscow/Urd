<script>
  /* A destination's row of word tabs at its panel's top: one framed control, the open tab filled, its only Tab stop. */
  import { getContext, tick } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { DESTINATIONS, tabStep } from '../lib/destinations.js';
  const ed = getContext('urd-editor');

  const tabs = $derived(DESTINATIONS.find((d) => d.id === ed.activeDestination)?.tabs ?? []);
  let rowEl = $state(null);

  /** Opens a tab and keeps it as the one its destination opens on. */
  function pick(id) {
    ed.destTabs[ed.activeDestination] = id;
    const pinned = ed.panelPinned;
    ed.activePanel = id;
    ed.panelPinned = pinned;
    ed.loadPanelData();
  }

  /** The arrow keys, Home and End move along the row and open the tab they reach. */
  async function onKey(event) {
    const to = tabStep(tabs, ed.activePanel, event.key);
    if (!to) return;
    event.preventDefault();
    pick(to);
    await tick();
    rowEl?.querySelector(`[data-tab="${to}"]`)?.focus();
  }
</script>

{#if tabs.length > 1}
  <div class="dest-tabs" role="tablist" aria-label={ta(`shell.${ed.activeDestination}`)} bind:this={rowEl}>
    {#each tabs as id (id)}
      {@const on = ed.activePanel === id}
      <button type="button" role="tab" class="dest-tab" class:on data-tab={id} id={`dest-tab-${id}`} aria-controls="dest-panel" aria-selected={on} tabindex={on ? 0 : -1}
        onclick={() => pick(id)} onkeydown={onKey}>{ed.PANEL_LABELS[id]}{#if id === 'legal' && ed.legal?.dot === true}<span class="dest-mark" aria-hidden="true"></span><span class="sr-only">{ta('legal.dotLabel')}</span>{/if}</button>
    {/each}
  </div>
{/if}
