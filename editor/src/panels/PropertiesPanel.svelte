<script>
  /* The settings of what is selected, a block's, several blocks' or a section's, in every place they stand, under their head (menu/settings-head.js). */
  import { getContext } from 'svelte';
  import { menu } from '../menu/state.svelte.js';
  import ElementMenu from '../menu/ElementMenu.svelte';
  import SetMenu from '../menu/SetMenu.svelte';
  import SectionMenu from '../section/SectionMenu.svelte';
  import EmptyState from '../lib/kit/EmptyState.svelte';
  import { ta } from '$engine/i18n.js';
  const ed = getContext('urd-editor');
</script>

<div class="panel-body settings-panel" data-selection-settings>
  {#if ed.selectedSet}
    <SetMenu />
  {:else if ed.selectedBlock}
    <ElementMenu query={menu.query} />
  {:else if ed.activeSectionId}
    <SectionMenu query={menu.query} />
  {:else}
    <EmptyState text={ta('hint.props.empty')} />
  {/if}
</div>
