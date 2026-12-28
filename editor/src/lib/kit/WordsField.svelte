<script>
  /* A sunk field that holds several short values as chips, each with its bin, and takes more where they end: Enter or leaving the field adds what is typed. */
  import { ICONS } from '../icons.js';
  import IconButton from './IconButton.svelte';
  let { values = [], label, placeholder = '', removeLabel, onadd, onremove, ...rest } = $props();

  /** Gives out what is typed and empties the field. */
  function add(field) {
    const words = field.value.trim();
    field.value = '';
    if (words) onadd(words);
  }

  function onKey(event) {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    add(event.currentTarget);
  }
</script>

<div class="kit words-field field-frame" role="group" aria-label={label}>
  {#each values as value, i (i)}
    <span class="held">{value}<IconButton small danger icon={ICONS.bin} label={removeLabel} onclick={() => onremove(i)} /></span>
  {/each}
  <input type="text" aria-label={label} {placeholder} {...rest} onkeydown={onKey} onchange={(event) => add(event.currentTarget)} />
</div>

<style>
  .words-field {
    --urd-color-quiet: var(--urd-color-quiet-field);
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    min-width: 0;
    min-height: var(--urd-control);
    box-sizing: border-box;
    padding: 3px;
    font-size: var(--urd-text-body);
    color: var(--urd-color-text);
    background: var(--urd-color-well);
    border: 1px solid var(--urd-color-edge);
    border-radius: min(var(--urd-radius-control) + min(var(--urd-radius-control), 3px), 15px);
    box-shadow: var(--urd-shadow-sunk);
  }

  .held {
    --urd-color-quiet: var(--urd-color-quiet-field);
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: var(--urd-part);
    box-sizing: border-box;
    padding-left: 9px;
    overflow-wrap: anywhere;
    background: var(--urd-color-raised);
    border-radius: var(--urd-radius-control);
    box-shadow: var(--urd-shadow-raised);
  }

  .words-field input {
    flex: 1 1 6rem;
    min-width: 6rem;
    height: var(--urd-part);
    box-sizing: border-box;
    padding: 0 6px;
    font: inherit;
    color: inherit;
    background: transparent;
    border: 0;
  }
</style>
