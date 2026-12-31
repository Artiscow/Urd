<script>
  /* The raised heading row of a fold, the summary of the <details> it stands in: its name in bold and its value, on the fill of what is chosen while open. */
  // The arrow stands last at the right, or before the name with `arrow="start"`, where the right end holds something else (`end`).
  import { ICONS } from '../icons.js';
  // With `below` the value stands whole on a line of its own under the name.
  let { value = undefined, below = false, arrow = 'end', end = undefined, class: own = '', el = $bindable(null), children, ...rest } = $props();
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<summary bind:this={el} class="kit fold-row {own}" class:first={arrow === 'start'} class:below={below && value} {...rest}>
  <span class="name" class:alone={!value} class:shares={end}>{@render children?.()}</span>
  {#if value}<span class="value" class:drawn={typeof value === 'function'}><span class="words">{#if typeof value === 'function'}{@render value()}{:else}{value}{/if}</span></span>{/if}
  {@render end?.()}
  <span class="turn" aria-hidden="true">{@html ICONS.chevronRight}</span>
</summary>

<style>
  .fold-row {
    --urd-color-quiet: var(--urd-color-quiet-field);
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: var(--urd-row);
    box-sizing: border-box;
    padding: var(--urd-row-pad) 8px var(--urd-row-pad) 12px;
    font-size: var(--urd-text-body);
    line-height: 1.3;
    list-style: none;
    background: var(--urd-color-raised);
    border: 1px solid transparent;
    border-radius: var(--urd-radius-control);
    box-shadow: var(--urd-shadow-raised);
    cursor: pointer;
    user-select: none;
  }

  .fold-row::-webkit-details-marker { display: none; }

  .fold-row:hover {
    --urd-color-quiet: var(--urd-color-quiet-chosen);
    background: var(--urd-color-raised-hover);
  }

  :global(details[open]) > .fold-row {
    --urd-color-quiet: var(--urd-color-quiet-chosen);
    background: var(--urd-color-chosen);
  }

  .name {
    flex: none;
    max-width: calc(100% - 24px);
    font-weight: 600;
  }

  .name.alone {
    flex-grow: 1;
  }

  /* A name that shares its line with what stands at the right breaks its words */
  .name.alone.shares {
    flex: 1 1 0;
    min-width: 0;
    overflow-wrap: break-word;
  }

  /* Beside a reset that widens for its second press, the name stays on its line */
  .one-line .name.alone.shares {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  /* The value has the room the name leaves: cut with an ellipsis, and on a line out of sight where not even four letters fit */
  .value {
    flex: 1 1 0;
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    min-width: 0;
    height: 1lh;
    margin-left: auto;
    overflow: hidden;
    font-size: var(--urd-text-small);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    color: var(--urd-color-quiet);
  }

  .value::before {
    content: '';
    height: 1lh;
  }

  .words {
    flex: 1 1 4em;
    min-width: 0;
    max-width: max-content;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  /* A drawn value, as a chip, stands whole in the head */
  .value.drawn {
    height: auto;
    overflow: visible;
  }

  .value.drawn::before {
    content: none;
  }

  .drawn .words {
    display: flex;
    justify-content: flex-end;
    max-width: none;
    overflow: visible;
  }

  .fold-row.below {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 2px 8px;
  }

  .below .name {
    max-width: none;
  }

  .below .value {
    grid-row: 2;
    justify-content: flex-start;
    height: auto;
    margin: 0;
    font-size: var(--urd-text-body);
    letter-spacing: normal;
    word-spacing: normal;
  }

  .below .value::before {
    content: none;
  }

  .below .words {
    flex: 1;
    max-width: none;
    white-space: normal;
  }

  .below .turn {
    grid-area: 1 / 2 / span 2;
  }

  .turn {
    flex: none;
    display: grid;
    color: var(--urd-color-quiet);
    transition: transform var(--urd-motion-state) ease;
  }

  .fold-row.first {
    padding-inline: 8px 12px;
  }

  .first .turn {
    order: -1;
  }

  :global(details[open]) > .fold-row .turn {
    transform: rotate(90deg);
  }
</style>
