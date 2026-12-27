<script>
  /* A raised card to press: its name in bold with a quiet line under it (`detail`), its picture before them (`lead`), and what stands at its right (`end`). */
  // `chosen` stands on the fill of what is chosen, with a tick at the right.
  import { ICONS } from '../icons.js';
  let { name, detail = '', lead = undefined, end = undefined, chosen = undefined, class: own = '', el = $bindable(null), ...rest } = $props();
</script>

<button type="button" bind:this={el} class="kit card {own}" aria-pressed={chosen} {...rest}>
  {@render lead?.()}
  <span class="words"><span class="name">{name}</span>{#if detail}<span class="detail">{detail}</span>{/if}</span>
  {@render end?.()}
  {#if chosen}{@html ICONS.check}{/if}
</button>

<style>
  .card {
    --urd-color-quiet: var(--urd-color-quiet-field);
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    min-height: var(--urd-row);
    box-sizing: border-box;
    padding: 8px 10px;
    font: inherit;
    font-size: var(--urd-text-body);
    line-height: 1.3;
    text-align: start;
    color: var(--urd-color-text);
    background: var(--urd-color-raised);
    border: 1px solid transparent;
    border-radius: var(--urd-radius-control);
    box-shadow: var(--urd-shadow-raised);
    cursor: pointer;
  }

  .card:hover {
    --urd-color-quiet: var(--urd-color-quiet-chosen);
    background: var(--urd-color-raised-hover);
  }

  .card[aria-pressed='true'] {
    --urd-color-quiet: var(--urd-color-quiet-chosen);
    background: var(--urd-color-chosen);
  }

  .words {
    flex: 1;
    min-width: 0;
    display: grid;
    gap: 2px;
  }

  .name {
    font-weight: 600;
  }

  .detail {
    font-size: var(--urd-text-small);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    color: var(--urd-color-quiet);
  }

  .card:disabled,
  .card[aria-disabled='true'] {
    --urd-color-quiet: currentColor;
    color: color-mix(in srgb, var(--urd-color-text) 45%, transparent);
    background: var(--urd-wash-1);
    box-shadow: none;
    cursor: default;
  }
</style>
