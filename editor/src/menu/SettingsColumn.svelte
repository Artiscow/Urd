<script>
  /* The settings of what is selected beside the page: a column at the right that folds to a slim tab, or at the left in the open panel's place (`atLeft`). */
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { dockMotion } from '../lib/motion.svelte.js';
  import { settingsHead } from './settings-head.js';
  import { menu, partOpen } from './state.svelte.js';
  import CapabilityAdd from './CapabilityAdd.svelte';
  import PropertiesPanel from '../panels/PropertiesPanel.svelte';
  import FoldTab from '../lib/kit/FoldTab.svelte';
  import PanelHead from '../lib/kit/PanelHead.svelte';
  const ed = getContext('urd-editor');
  let { atLeft = false } = $props();
  const still = $derived(Boolean(ed.looking));
</script>

{#snippet tools()}
  {#if ed.selectedBlock && !ed.selectedSet && !menu.query.trim() && !partOpen(ed.selectedBlock)}<CapabilityAdd />{/if}
{/snippet}

{#snippet settings()}
  <aside class="panel panel-still settings-place" class:hidden={!ed.chromeVisible} inert={still} aria-label={ta('panel.properties')} tabindex="-1">
    <PanelHead {...settingsHead(ed)} side={atLeft ? 'left' : 'right'} {tools} onfold={ed.foldAway} />
    <PropertiesPanel />
  </aside>
{/snippet}

{#if atLeft}
  {@render settings()}
{:else if ed.settingsFolded}
  {#if ed.chromeVisible}<FoldTab class="settings-tab" label={ta('menu.showSettings')} inert={still} onclick={ed.unfold} />{/if}
{:else}
  <div class="settings-dock" transition:dockMotion>{@render settings()}</div>
{/if}

<style>
  /* The column keeps its width while it slides, so its rows never wrap on the way */
  .settings-dock {
    flex: none;
    display: flex;
    overflow: hidden;
  }
</style>
