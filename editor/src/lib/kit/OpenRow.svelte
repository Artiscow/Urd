<script>
  /* A setting that says its value at the right, and opens in its own place: a press puts its control where the row stood. */
  import { getContext, tick } from 'svelte';
  import { rowMotion } from '../motion.svelte.js';
  import { FOCUSABLE } from '../focus-home.js';
  import Row from './Row.svelte';
  /** `strong` marks a value of the setting's own, and `open` draws it open from the start. */
  let { label, value, strong = false, title = undefined, open = false, children } = $props();
  const scope = getContext('menu-capabilities');
  let pressed = $state(false);
  // A copy that draws every capability, as the search's, draws the control too.
  const shown = $derived(open || pressed || Boolean(scope?.forced('open-row')));
  let bodyEl = $state(null);
  async function press() {
    pressed = true;
    await tick();
    bodyEl?.querySelector(FOCUSABLE)?.focus({ preventScroll: true });
  }
</script>

{#if shown}
  <div class="opened" bind:this={bodyEl} in:rowMotion>{@render children()}</div>
{:else}
  <Row {label} {title} {value} {strong} wayBack={false} expanded={false} onpress={press} arrow />
{/if}

<style>
  .opened {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 6px;
    min-width: 0;
  }
</style>
