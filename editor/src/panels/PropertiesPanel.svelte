<script>
  /* The settings of what is selected, a block's or a section's, with their search over them, in every place they stand; the head over them names what they are of. */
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
</script>

<div class="panel-body" data-selection-settings>
  {#if selectedBlock}
    <MenuSearch get={() => menu.query} set={(v) => (menu.query = v)} />
    <ElementMenu query={menu.query} />
  {:else if activeSectionId}
    <MenuSearch get={() => menu.query} set={(v) => (menu.query = v)} />
    <SectionMenu query={menu.query} />
  {:else}
    <EmptyState text={ta('hint.props.empty')} />
  {/if}
</div>
