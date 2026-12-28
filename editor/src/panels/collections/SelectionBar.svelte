<script>
  /* The bar for the selected entries: the cross that clears them, their count, Duplicate and Delete, each change one undo step. */
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../../lib/icons.js';
  import { hiddenTicks } from '../../lib/collection-bulk.js';
  import IconButton from '../../lib/kit/IconButton.svelte';

  const ed = getContext('urd-editor');
  let { id, ticks, shownIds, onticks } = $props();

  const hidden = $derived(hiddenTicks(ticks, shownIds));

  function duplicate() {
    const copies = ed.duplicateEntries(id, ticks);
    onticks(copies);
  }

  function remove() {
    ed.removeEntries(id, ticks);
    onticks([]);
  }
</script>

<div class="sb">
  <IconButton quiet icon={ICONS.cross} label={ta('tip.collections.clearTicks')} onclick={() => onticks([])} />
  <span class="sb-count" aria-live="polite">
    <span>{ta('collections.ticked', { n: String(ticks.length) })}</span>
    {#if hidden}<span class="sb-hidden">{ta('collections.tickedHidden', { n: String(hidden) })}</span>{/if}
  </span>
  <IconButton icon={ICONS.copy} label={ta('tip.collections.duplicateTicked')} onclick={duplicate} />
  <span class="sb-divider" aria-hidden="true"></span>
  <IconButton icon={ICONS.bin} label={ta('tip.collections.deleteTicked')} danger onclick={remove} />
</div>

<style>
  .sb {
    position: relative;
    display: flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.3rem 0.35rem 0.3rem 0.25rem;
    background: color-mix(in srgb, var(--urd-color-accent) 14%, transparent);
    --urd-color-quiet: var(--urd-color-quiet-chosen);
    border: 1px solid var(--urd-color-accent);
    border-radius: 8px;
  }

  .sb-count {
    display: grid;
    flex: 1;
    min-width: 0;
    font-size: 0.82rem;
    line-height: 1.2;
  }

  .sb-hidden {
    font-size: var(--urd-text-small);
    color: var(--urd-color-quiet);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }

  .sb-divider {
    flex: none;
    width: 1px;
    height: 1.2rem;
    background: var(--urd-wash-5);
  }
</style>
