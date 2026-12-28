<script>
  /* A raised tile to press, among others in a grid: its icon at 20 px over its name, which wraps whole. A `chosen` one has the accent's frame and a tick. */
  // `lead` draws a sample in the icon's place, `chosen` is left out where a press adds, and `files`, as { accept, multiple, onchange }, picks a file.
  import ChosenTick from './ChosenTick.svelte';
  let { icon = '', lead = undefined, chosen = undefined, files = undefined, class: own = '', children, ...rest } = $props();
</script>

{#snippet inner()}{@render lead?.()}{@html icon}{#if children}<span class="name">{@render children()}</span>{/if}{/snippet}

{#if files}
  <label class="kit icontile {own}" {...rest}>{@render inner()}<input type="file" title="" {...files} /></label>
{:else}
  <button type="button" class="kit icontile {own}" class:pic={chosen} aria-pressed={chosen} {...rest}>{@render inner()}{#if chosen}<ChosenTick />{/if}</button>
{/if}

<style>
  .icontile {
    --urd-color-quiet: var(--urd-color-quiet-field);
    --urd-icon: 20px;
    --urd-icon-line: 1.2;
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-width: 0;
    min-height: 58px;
    box-sizing: border-box;
    padding: 7px 2px;
    font: inherit;
    font-size: var(--urd-text-small);
    font-weight: 600;
    line-height: 1.25;
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    text-align: center;
    color: var(--urd-color-text);
    background: var(--urd-color-raised);
    border: 1px solid transparent;
    border-radius: min(var(--urd-radius-control) * 1.3, 12px);
    box-shadow: var(--urd-shadow-raised);
    cursor: pointer;
  }

  .icontile:hover {
    --urd-color-quiet: var(--urd-color-quiet-chosen);
    background: var(--urd-color-raised-hover);
  }

  .name {
    max-width: 100%;
    overflow-wrap: anywhere;
    hyphens: auto;
    hyphenate-limit-chars: 9;
  }

  /* The field that takes the file lies unseen over the whole tile, so a file can be dropped on it too */
  .icontile > input {
    position: absolute;
    inset: 0;
    width: 100%;
    opacity: 0;
    cursor: pointer;
  }

  .icontile > input::file-selector-button {
    cursor: pointer;
  }

  .icontile:has(> input:focus-visible) {
    outline: 2px solid var(--urd-color-focus);
    outline-offset: -2px;
  }

  .icontile:disabled {
    color: color-mix(in srgb, var(--urd-color-text) 45%, transparent);
    background: var(--urd-wash-1);
    box-shadow: none;
    cursor: default;
  }
</style>
