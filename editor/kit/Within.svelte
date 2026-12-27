<script>
  /* A place in the admin that a piece reads where it is drawn: `is` names each context the place gives, and holds its value. */
  import { setContext, untrack } from 'svelte';
  let { is, children } = $props();
  untrack(() => { for (const [key, value] of Object.entries(is)) setContext(key, value); });
</script>

{@render children()}
