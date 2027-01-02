<script>
  /* Rows a group folds away behind «+ N more»: a press shows them in its place, and they stand for the session. */
  import { getContext, tick } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { folds } from '../folds.svelte.js';
  import { ICONS } from '../icons.js';
  import { rowMotion } from '../motion.svelte.js';
  import { FOCUSABLE } from '../focus-home.js';
  import Link from './Link.svelte';
  /** `id` names the rows for the session, `count` is how many they are, `own` shows them while one holds a value of its own, and `folded` stands while they are away. */
  let { id, count, own = false, children, folded = undefined } = $props();
  const scope = getContext('menu-capabilities');
  const onlyPanel = getContext('menu-only');
  // A copy that draws every capability, as the search's, and a bar tool's small window draw these rows too.
  const shown = $derived(own || Boolean(onlyPanel?.only) || folds.isOpen('extra', id) || Boolean(scope?.forced('extra')));
  let rowsEl = $state(null);
  async function open() {
    folds.set('extra', id, true);
    await tick();
    rowsEl?.querySelector(FOCUSABLE)?.focus({ preventScroll: true });
  }
  // Rows once shown stay, also where the value of their own is taken back.
  $effect(() => {
    if (own) folds.set('extra', id, true);
  });
</script>

{#if shown}
  <div class="extra-rows" bind:this={rowsEl} transition:rowMotion>{@render children()}</div>
{:else}
  <div class="kit more"><Link plain icon={ICONS.plus} aria-expanded="false" onclick={open}>{ta('ui.moreRows', { n: count })}</Link></div>
  {@render folded?.()}
{/if}

<style>
  .extra-rows {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 6px;
    min-width: 0;
  }

  .more {
    padding-inline: 8px;
  }
</style>
