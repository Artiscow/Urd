<script>
  /* The parts of a block that stand side by side in Design, between two thin rules; where each folds they stand as the other groups do. */
  import { getContext } from 'svelte';
  const scope = getContext('menu-capabilities');
  const onlyPanel = getContext('menu-only');
  let { children } = $props();
  const folds = $derived(Boolean(onlyPanel?.only || scope?.forced('parts')));
</script>

{#if folds}{@render children()}{:else}<div class="parts">{@render children()}</div>{/if}

<style>
  .parts {
    padding-block: 4px;
    border-block: 1px solid var(--urd-wash-2);
  }
</style>
