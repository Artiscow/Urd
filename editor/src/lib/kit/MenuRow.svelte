<script>
  /* A row of a menu or of a dropdown's list: an icon and words, a quiet line under them (`note`) and what stands at the right (`end`). */
  // `chosen` is bold with a tick, `danger` stands on the removal's red, and `armed` waits for the second press.
  import { ICONS } from '../icons.js';
  let { icon = '', note = '', end = undefined, chosen = false, danger = false, armed = false, expanded = undefined, class: own = '', el = $bindable(null), children, ...rest } = $props();
</script>

<button type="button" bind:this={el} class="kit menu-line {own}" class:chosen class:danger class:armed aria-current={chosen ? 'true' : undefined} aria-expanded={expanded} {...rest}>
  {@html icon}
  <span class="words">{@render children?.()}{#if note}<span class="note">{note}</span>{/if}</span>
  {#if typeof end === 'function'}<span class="end">{@render end()}</span>{:else if end}<span class="end">{end}</span>{/if}
  {#if chosen}{@html ICONS.check}{/if}
</button>

<style>
  .menu-line {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    min-height: var(--urd-control);
    box-sizing: border-box;
    padding: 6px 8px;
    font: inherit;
    font-size: var(--urd-text-body);
    line-height: 1.3;
    text-align: start;
    color: var(--urd-color-text);
    background: transparent;
    border: 0;
    border-radius: var(--urd-radius-control);
    cursor: pointer;
  }

  .menu-line:hover {
    --urd-color-quiet: var(--urd-color-quiet-chosen);
    background: var(--urd-wash-3);
  }

  .words {
    flex: 1;
    min-width: 0;
  }

  .note {
    display: block;
    max-width: 21rem;
    margin-top: 2px;
    font-size: var(--urd-text-small);
    font-weight: 400;
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    white-space: normal;
    color: var(--urd-color-quiet);
  }

  .end {
    flex: none;
    font-size: var(--urd-text-small);
    font-weight: 400;
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    color: var(--urd-color-quiet);
  }

  .menu-line.chosen {
    font-weight: 700;
  }

  .menu-line[aria-expanded='true'] {
    --urd-color-quiet: var(--urd-color-quiet-chosen);
    background: var(--urd-color-chosen);
  }

  .menu-line.danger {
    --urd-line: currentColor;
    --urd-line-in: -4px;
    --urd-color-quiet: currentColor;
    color: var(--urd-color-on-danger);
    background: var(--urd-color-danger);
  }

  .menu-line.danger:hover {
    background: var(--urd-color-danger-hover);
  }

  .menu-line.danger.armed {
    color: var(--urd-color-on-danger-armed);
    background: var(--urd-color-danger-armed);
  }

  .menu-line:disabled,
  .menu-line[aria-disabled='true'] {
    --urd-color-quiet: currentColor;
    color: color-mix(in srgb, var(--urd-color-text) 45%, transparent);
    background: transparent;
    cursor: default;
  }
</style>
