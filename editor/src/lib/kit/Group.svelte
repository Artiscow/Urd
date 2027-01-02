<script>
  /* A group of settings that always stands: its name over its rows, flat, with «Reset group» at its right while something in it holds a value of its own. */
  import { getContext } from 'svelte';
  import GroupHead from './GroupHead.svelte';
  /** `id` names the group for the search and the bar's tools. */
  let { id, title, reset = null, children } = $props();
  const head = getContext('menu-head');
  const headOwner = Symbol('group');
  // In a small window of this group the window's own head has its name and its way back.
  $effect(() => {
    if (head?.only !== `fold:${id}`) return;
    head.offer(headOwner, reset);
    return () => head.withdraw(headOwner);
  });
</script>

<div class="flat-group" role="group" aria-label={title} data-fold={id}>
  <GroupHead name={title} {reset} />
  <div class="rows">{@render children()}</div>
</div>

<style>
  .rows {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 6px;
    padding-top: 6px;
  }
</style>
