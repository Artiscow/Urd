<script>
  /* What is wrong and how to put it right, under the field that names it by `id` (aria-describedby); read out at once, or at a pause with `polite`. */
  // With an `action` it stands in a frame of its own colour, the button at its foot. `tone` is an error, a warning (`warn`) or a note without a mark.
  import { ICONS } from '../icons.js';
  import Button from './Button.svelte';
  let { text = '', tone = 'error', id = undefined, polite = false, action = undefined, onaction = undefined, children = undefined } = $props();
  const role = $derived(tone === 'error' && !polite ? 'alert' : 'status');
</script>

<div class="kit error-line {tone}" class:framed={action}>
  <p {id} {role}>{#if tone !== 'note'}{@html ICONS.warn}{/if}<span>{#if children}{@render children()}{:else}{text}{/if}</span></p>
  {#if action}<Button onclick={onaction}>{action}</Button>{/if}
</div>

<style>
  .error-line {
    display: grid;
    justify-items: end;
    gap: 10px;
    font-size: var(--urd-text-body);
    line-height: 1.4;
    color: var(--urd-color-error);
  }

  .error-line.warn {
    color: var(--urd-color-mark);
  }

  .error-line.note {
    color: var(--urd-color-quiet);
  }

  .error-line.framed {
    padding: 12px 10px;
    border: 1px solid currentColor;
    border-radius: var(--urd-radius-control);
  }

  p {
    justify-self: stretch;
    display: flex;
    align-items: flex-start;
    gap: 6px;
    margin: 0;
  }

  p > :global(svg) {
    margin-top: 2px;
  }

  p > span {
    min-width: 0;
  }
</style>
