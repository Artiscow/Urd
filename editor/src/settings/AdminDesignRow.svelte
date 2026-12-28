<script>
  /* The admin design's line (ADR-0030): the design that stands, or that it is changed with the parts that differ, the way back to it, and «Undo» after a choice. */
  import { ta, adminLang } from '$engine/i18n.js';
  import { ADMIN_DESIGNS } from '../lib/admin-designs.js';
  import { ICONS } from '../lib/icons.js';
  import { applyDesign, canUndo, undoDesign, partLabel, inWindowOrder } from '../state/admin-design.svelte.js';
  import Button from '../lib/kit/Button.svelte';

  let { c } = $props();
  const designs = $derived(c.designs);
  const standing = $derived(designs.state.design);
  const changed = $derived(designs.state.changed);
  const name = $derived(ta(ADMIN_DESIGNS.find((d) => d.id === standing)?.labelKey ?? ''));
  const undoable = $derived(canUndo(designs.values));

  /** The parts that differ, in the window's order, joined as the admin language joins a list. */
  function joined(ids) {
    const names = inWindowOrder(ids).map(partLabel);
    try {
      return new Intl.ListFormat(adminLang(), { type: 'conjunction' }).format(names);
    } catch {
      return names.join(', ');
    }
  }
</script>

<div class="ad">
  <span class="ad-words">
    <span class="ad-name">{changed.length ? ta('adminDesign.changed', { name }) : name}</span>
    {#if changed.length}<span class="ad-diff">{ta('adminDesign.differs', { parts: joined(changed) })}</span>{/if}
  </span>
  {#if changed.length}
    <Button icon={ICONS.reset} data-tip={ta('tip.adminDesign.back', { name })} onclick={() => applyDesign(standing, c)}>{ta('adminDesign.back', { name })}</Button>
  {/if}
  {#if undoable}
    <Button icon={ICONS.undo} data-tip={ta('tip.adminDesign.undo')} onclick={() => undoDesign(c)}>{ta('ui.undo')}</Button>
  {/if}
</div>

<style>
  .ad {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.4rem 0.6rem;
  }

  .ad-words {
    display: grid;
    flex: 1 1 12rem;
    gap: 0.1rem;
    min-width: 0;
  }

  .ad-name {
    font-size: 0.85rem;
    font-weight: 600;
  }

  .ad-diff {
    font-size: var(--urd-text-small);
    color: var(--urd-color-quiet);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }
</style>
