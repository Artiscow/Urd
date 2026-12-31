<script>
  /* A sunk field to search in, the set's glass at its left; `hint` is the key that reaches it, shown while the field is empty, and a cross empties it. */
  // With `fixed` the key stands there whatever is typed, and there is no cross.
  import { adminIcon } from '$engine/admin-icons.js';
  import { ICONS } from '../icons.js';
  import { ta } from '$engine/i18n.js';
  import IconButton from './IconButton.svelte';
  let { value = $bindable(''), label, placeholder = label, hint = '', fixed = false, 'data-tip': tip = undefined, class: own = '', el = $bindable(null), ...rest } = $props();
</script>

<label class="kit search-field field-frame {own}" class:off={rest.disabled} data-tip={tip}>
  <span class="glass" aria-hidden="true">{@html adminIcon('search')}</span>
  <input type="search" bind:this={el} bind:value aria-label={label} {placeholder} {...rest} />
  {#if hint && (fixed || !value)}<kbd aria-hidden="true">{hint}</kbd>{/if}
  {#if value && !fixed && !rest.disabled}<IconButton quiet class="empties" tabindex="-1" icon={ICONS.cross} label={ta('search.clear')} onclick={() => { value = ''; el?.focus(); }} />{/if}
</label>

<style>
  .search-field {
    --urd-color-quiet: var(--urd-color-quiet-field);
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
    height: var(--urd-control);
    box-sizing: border-box;
    padding: 0 10px;
    color: var(--urd-color-text);
    background: var(--urd-color-well);
    border: 1px solid var(--urd-color-edge);
    border-radius: var(--urd-radius-control);
    box-shadow: var(--urd-shadow-sunk);
  }

  .glass {
    flex: none;
    display: grid;
    color: var(--urd-color-quiet);
  }

  .search-field input {
    flex: 1;
    width: 100%;
    min-width: 0;
    height: 100%;
    padding: 0;
    font: inherit;
    font-size: var(--urd-text-body);
    color: inherit;
    background: transparent;
    border: 0;
    text-overflow: ellipsis;
  }

  .search-field input::-webkit-search-cancel-button {
    display: none;
  }

  /* The cross stands in the field's right end and never makes it higher */
  .search-field > :global(.empties) {
    height: 28px;
    width: 28px;
    margin-inline-end: -8px;
    color: var(--urd-color-quiet);
  }

  .search-field > :global(.empties:hover) {
    color: var(--urd-color-text);
  }

  kbd {
    flex: none;
    font-size: var(--urd-text-small);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    color: var(--urd-color-quiet);
  }

  .search-field.off {
    --urd-color-quiet: currentColor;
    color: color-mix(in srgb, var(--urd-color-text) 45%, transparent);
    background: var(--urd-wash-1);
    border-color: var(--urd-wash-3);
    box-shadow: none;
  }
</style>
