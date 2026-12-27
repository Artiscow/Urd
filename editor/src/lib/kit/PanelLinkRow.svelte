<script>
  /* A setting that stands in another place: its name at the left, and at the right what it is set to (`value`) and the place the row opens. */
  // `raised` lifts one that stands among cards.
  import Row from './Row.svelte';
  let { label, to, title = undefined, onclick, value = undefined, raised = false } = $props();
</script>

{#snippet where()}{#if value}<span class="set">{@render value()}</span>{' · '}{/if}{to}{/snippet}

<Row {label} {title} value={where} onpress={onclick ?? (() => {})} arrow {raised} />

<style>
  .set {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: flex-end;
    gap: 2px 6px;
  }
</style>
