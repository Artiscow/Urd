<script>
  /* A saved point in the list of changes: a press goes back to it, and its three dots give it another name or delete it. */
  import { getContext, tick } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../lib/icons.js';
  import IconButton from '../lib/kit/IconButton.svelte';
  import Menu from '../lib/kit/Menu.svelte';
  import MenuRow from '../lib/kit/MenuRow.svelte';
  import RemoveRow from '../lib/kit/RemoveRow.svelte';
  import PointName from './PointName.svelte';
  /** `walked` is what the list gives a row its arrow keys go to. */
  let { point, end, walked = {}, ondelete } = $props();
  const ed = getContext('urd-editor');
  let naming = $state(false);
  let el = $state(null);

  /** The field gives way to the row, which takes the focus unless a press went elsewhere. */
  async function named(name = '', away = false) {
    if (name.trim() && !(await ed.renamePoint(point.id, name)) && !away) return;
    naming = false;
    if (away) return;
    await tick();
    el?.focus();
  }
</script>

{#if naming}
  <div class="point-naming">{@html ICONS.bookmark}<PointName value={point.name} own={point.id} onkeep={named} onclose={(away) => named('', away)} /></div>
{:else}
  <div class="point-row">
    <div class="point-press"><MenuRow bind:el icon={ICONS.bookmark} {end} {...walked} onclick={() => ed.goToPoint(point.id)}><span class="point-words">{point.name}</span></MenuRow></div>
    <Menu end width={200} label={ta('points.more', { name: point.name })}>
      {#snippet trigger(press)}<IconButton {...press} quiet small tip={false} icon={ICONS.kebab} label={ta('points.more', { name: point.name })} />{/snippet}
      <MenuRow icon={ICONS.pencil} onclick={() => (naming = true)}>{ta('ui.rename')}</MenuRow>
      <RemoveRow label={ta('points.delete')} sure={ta('points.deleteSure')} onremove={() => ondelete(point)} />
    </Menu>
  </div>
{/if}

<style>
  .point-row,
  .point-naming {
    display: flex;
    align-items: center;
  }

  .point-row {
    padding-inline-end: 4px;
  }

  .point-press {
    flex: 1;
    min-width: 0;
  }

  /* A long name takes a second line */
  .point-words {
    white-space: normal;
    overflow-wrap: anywhere;
  }

  /* The mark stands where it does on the row */
  .point-naming {
    gap: 8px;
    align-items: flex-start;
    padding-block: 1px;
    padding-inline-start: 8px;
  }

  .point-naming > :global(svg) {
    flex: none;
    margin-top: calc((var(--urd-control) - 1em) / 2);
  }
</style>
