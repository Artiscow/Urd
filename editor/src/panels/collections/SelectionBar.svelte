<script>
  /* The bar for the selected entries: the cross that clears them, their count, Duplicate and Delete, each change one undo step. */
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../../lib/icons.js';
  import { hiddenTicks } from '../../lib/collection-bulk.js';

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
  <button type="button" class="sb-icon" data-tip={ta('tip.collections.clearTicks')} aria-label={ta('tip.collections.clearTicks')} onclick={() => onticks([])}>{@html ICONS.cross}</button>
  <span class="sb-count" aria-live="polite">
    <span>{ta('collections.ticked', { n: String(ticks.length) })}</span>
    {#if hidden}<span class="sb-hidden">{ta('collections.tickedHidden', { n: String(hidden) })}</span>{/if}
  </span>
  <button type="button" class="sb-icon" data-tip={ta('tip.collections.duplicateTicked')} aria-label={ta('tip.collections.duplicateTicked')} onclick={duplicate}>{@html ICONS.copy}</button>
  <span class="sb-divider" aria-hidden="true"></span>
  <button type="button" class="sb-icon sb-danger" data-tip={ta('tip.collections.deleteTicked')} aria-label={ta('tip.collections.deleteTicked')} onclick={remove}>{@html ICONS.bin}</button>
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

  .sb-icon {
    display: inline-grid;
    flex: none;
    place-items: center;
    width: 1.8rem;
    height: 1.8rem;
    padding: 0;
    color: inherit;
    cursor: pointer;
    background: transparent;
    border: 1px solid var(--urd-color-edge);
    border-radius: 6px;
  }

  .sb > .sb-icon:first-child {
    border-color: transparent;
  }

  /* The deletion of the ticked entries, in the admin's bin on the removal's red */
  .sb-danger {
    --urd-line: currentColor;
    --urd-line-in: -4px;
    color: var(--urd-color-on-danger);
    background: var(--urd-color-danger);
    border-color: var(--urd-color-danger-edge);
  }

  .sb-danger:hover {
    background: var(--urd-color-danger-hover);
    border-color: var(--urd-color-danger-edge-hover);
  }

  .sb-divider {
    flex: none;
    width: 1px;
    height: 1.2rem;
    background: var(--urd-wash-5);
  }
</style>
