<script>
  /* The Settings panel (id properties): the selected block's element menu or the section's settings, with the search over it, where the menu docks. */
  // In the phone and the tablet layout the sheet's head names what the settings are of.
  import { getContext } from 'svelte';
  import { menu } from '../menu/state.svelte.js';
  import ElementMenu from '../menu/ElementMenu.svelte';
  import SectionMenu from '../section/SectionMenu.svelte';
  import MenuSearch from '../menu/MenuSearch.svelte';
  import EmptyState from '../lib/kit/EmptyState.svelte';
  import { ta } from '$engine/i18n.js';
  const ed = getContext('urd-editor');
  const selectedBlock = $derived(ed.selectedBlock);
  const activeSectionId = $derived(ed.activeSectionId);
  const tabbed = $derived(menu.formPref === 'docked-tabs');
</script>

<div class="panel-body">
  {#if selectedBlock}
    {#if tabbed && !ed.touchLayout}
      <div class="emenu-card"><span class="emenu-card-name">{ed.BLOCK_LABELS[selectedBlock.type] ?? selectedBlock.type}</span><span class="emenu-card-kind">{ta('lbl.block')}</span></div>
    {:else if !ed.touchLayout}
      <p class="emenu-title">{ta('blocks.suffix', { label: ed.BLOCK_LABELS[selectedBlock.type] ?? selectedBlock.type })}</p>
    {/if}
    <MenuSearch get={() => menu.propsQuery} set={(v) => (menu.propsQuery = v)} />
    <ElementMenu layout={tabbed ? 'tabs' : 'narrow'} query={menu.propsQuery} />
  {:else if activeSectionId}
    {#if !ed.touchLayout}<p class="emenu-title">{ta('lbl.section')}</p>{/if}
    <MenuSearch get={() => menu.propsQuery} set={(v) => (menu.propsQuery = v)} />
    <SectionMenu wide={false} query={menu.propsQuery} />
  {:else}
    <EmptyState text={ta('hint.props.empty')} />
  {/if}
</div>
