<script>
  /* A destination's row of word tabs at its panel's top. */
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { DESTINATIONS } from '../lib/destinations.js';
  import Tabs from '../lib/kit/Tabs.svelte';
  const ed = getContext('urd-editor');

  const tabs = $derived(DESTINATIONS.find((d) => d.id === ed.activeDestination)?.tabs ?? []);

  /** Opens a tab and keeps it as the one its destination opens on. */
  function pick(id) {
    ed.destTabs[ed.activeDestination] = id;
    const pinned = ed.panelPinned;
    ed.activePanel = id;
    ed.panelPinned = pinned;
    ed.loadPanelData();
  }
</script>

{#if tabs.length > 1}
  <Tabs class="dest-tabs" label={ta(`shell.${ed.activeDestination}`)} tabs={tabs.map((id) => [id, ed.PANEL_LABELS[id]])} value={ed.activePanel} onpick={pick} idOf={(id) => `dest-tab-${id}`} controls="dest-panel">
    {#snippet mark(id)}{#if id === 'legal' && ed.legal?.dot === true}<span class="dest-mark" aria-hidden="true"></span><span class="sr-only">{ta('legal.dotLabel')}</span>{/if}{/snippet}
  </Tabs>
{/if}
