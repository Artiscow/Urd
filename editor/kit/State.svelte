<script>
  /* One state of a piece: its name over the piece itself, on a panel's ground. `value` is what the piece starts from; it gets the value and what sets it. */
  // `wide` gives a piece that can grow the room for it, and `bare` a piece on a ground of its own the whole column.
  import { untrack } from 'svelte';
  let { name, wide = false, bare = false, value: first = undefined, children } = $props();
  let value = $state.raw(untrack(() => first));
</script>

<div class="state" class:wide class:bare data-state={name}>
  <h4>{name}</h4>
  <div class:state-ground={!bare} class:panel-body={!bare}>{@render children(value, (next) => (value = next))}</div>
</div>

<style>
  .state {
    max-width: 368px;
  }

  .state.wide {
    grid-column: 1 / -1;
    max-width: 440px;
  }

  .state.bare {
    grid-column: 1 / -1;
    max-width: 760px;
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
