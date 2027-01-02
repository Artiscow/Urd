<script>
  /* A part of a block: a row in Design, and its settings in the whole place while it is open (menu/parts.js). In the search and a bar tool's small window it folds. */
  import { getContext, setContext, tick, untrack } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../lib/icons.js';
  import { pressThenHome } from '../lib/focus-home.js';
  import { controlOf } from '../lib/setting-row.js';
  import { historyState } from '../state/history.svelte.js';
  import Button from '../lib/kit/Button.svelte';
  import Fold from '../lib/kit/Fold.svelte';
  import Row from '../lib/kit/Row.svelte';
  import { capability } from './capabilities.js';
  import { isAdded, keepCapability, dropCapability, addedFrom } from './capabilities.svelte.js';
  import { partsOf } from './parts.js';
  import { menu, openPart, partOpen } from './state.svelte.js';
  const ed = getContext('urd-editor');
  const scope = getContext('menu-capabilities');
  const onlyPanel = getContext('menu-only');
  /** `group` holds the part's standards and its way back (menu/groups.js), and with `added` the part is a capability, drawn once the block has it. */
  let { id, value, group = null, added = false, children } = $props();
  const block = $derived(ed.selectedBlock);
  const name = $derived(ta(partsOf(block).find((part) => part.id === id)?.name ?? ''));
  const cap = $derived(added ? capability(id) : null);
  const inUse = $derived(Boolean(cap && block && cap.inUse(block, ed)));
  const shown = $derived(!cap || inUse || isAdded(block.blockId, id) || Boolean(scope?.forced(id)));
  const folds = $derived(Boolean(onlyPanel?.only || scope?.forced(id)));
  const open = $derived(!folds && partOpen(block)?.id === id);
  setContext('menu-group', {
    own: (key) => Boolean(group?.own?.(key)),
    resetKey: (key) => group?.resetKey?.(key),
  });
  // A capability in use stays on its block for the session, so a reset does not take the part away with the focus in it.
  $effect(() => {
    if (inUse) untrack(() => keepCapability(block.blockId, id));
  });
  let bodyEl = $state(null);
  // Opened from the admin, the part takes the focus to its first setting; opened from the page, the focus stays there.
  $effect(() => {
    if (bodyEl && untrack(() => menu.partFor?.focus)) controlOf(bodyEl)?.focus({ preventScroll: true });
  });

  /** Takes the part off the block, one undo step, and the focus to where it is added again. */
  async function remove() {
    const taken = block;
    const home = bodyEl?.closest('.block-menu, .panel, .sheet') ?? document;
    historyState.asOwnStep(() => cap.clear(ed, taken));
    dropCapability(taken.blockId, id);
    menu.partFor = null;
    await tick();
    addedFrom(home, id, 'style')?.focus();
  }
</script>

{#if shown && folds}
  <Fold {id} title={name} {value} {group}>{@render children()}</Fold>
{:else if shown && open}
  <div class="part" role="group" aria-label={name} data-fold={id} bind:this={bodyEl}>
    {@render children()}
    {#if cap || group?.reset}
      <div class="foot">
        {#if cap}<Button kind="danger" icon={ICONS.bin} data-tip={ta('cap.remove', { name })} onclick={remove}>{ta('ui.remove')}</Button>{/if}
        {#if group?.reset}<Button kind="outlined" icon={ICONS.reset} onclick={() => pressThenHome(() => historyState.asOwnStep(group.reset), () => bodyEl && controlOf(bodyEl))}>{ta('menu.reset')}</Button>{/if}
      </div>
    {/if}
  </div>
{:else if shown}
  <Row arrow label={name} {value} strong={Boolean(group?.reset)} data-part={id} onpress={() => openPart(block.blockId, id, { focus: true })} />
{/if}

<style>
  .part {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 8px;
  }

  .foot {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    padding: 8px 8px 0;
  }
</style>
