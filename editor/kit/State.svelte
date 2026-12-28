<script>
  /* One state of a piece: its name over the piece itself, on a panel's ground. `value` is what the piece starts from; it gets the value and what sets it. */
  // `wide` gives a piece that can grow the room for it.
  import { untrack } from 'svelte';
  let { name, wide = false, value: first = undefined, children } = $props();
  let value = $state.raw(untrack(() => first));
</script>

<div class="state" class:wide data-state={name}>
  <h4>{name}</h4>
  <div class="state-ground panel-body">{@render children(value, (next) => (value = next))}</div>
</div>

<style>
  .state {
    max-width: 368px;
  }

  .state.wide {
    grid-column: 1 / -1;
    max-width: 440px;
  }

  h4 {
    margin: 0 0 6px;
    font-size: var(--urd-text-small);
    font-weight: 600;
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    color: var(--urd-color-quiet-field);
  }

  .state-ground {
    padding: 14px;
    background: var(--urd-color-surface);
    border-radius: var(--urd-radius-float);
  }
</style>
