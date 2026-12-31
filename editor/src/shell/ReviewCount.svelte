<script>
  /* How many sections need a look on the phone, on a view's button or row; nothing while none does. */
  import { getContext } from 'svelte';
  const ed = getContext('urd-editor');
</script>

{#if ed.attentionCount > 0}<span class="seg-count" aria-hidden="true"><span>{ed.attentionCount}</span></span><span class="sr-only">{ed.reviewWords}</span>{/if}
