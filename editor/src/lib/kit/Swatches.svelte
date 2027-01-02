<script>
  /* A colour chosen from a few ready ones side by side, the one in use framed with a tick, and «Custom» for any other, which opens the picker. */
  // `word` stands quietly over them, and `sunk` sets them on a ground of their own, where two rows stand under each other.
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../icons.js';
  import { historyState } from '../../state/history.svelte.js';
  import Button from './Button.svelte';
  import ChosenTick from './ChosenTick.svelte';
  import ColorPicker from './ColorPicker.svelte';
  /** @type {{ label: string, value: string, swatches: Array<{ colour: string, name: string }>, word?: string, sunk?: boolean, onchange: (colour: string) => void }} */
  let { label, value, swatches, word = '', sunk = false, onchange } = $props();
  const same = (colour) => colour.toLowerCase() === `${value}`.toLowerCase();
  const own = $derived(!swatches.some((swatch) => same(swatch.colour)));
</script>

<div class="kit swatches" class:sunk role="group" aria-label={label}>
  {#if word}<span class="word" aria-hidden="true">{word}</span>{/if}
  <span class="ready">
    {#each swatches as { colour, name } (colour)}
      <button type="button" class="swatch pic" aria-pressed={same(colour)} data-tip={name} aria-label={name} style:background={colour} onclick={() => { if (!same(colour)) historyState.asOwnStep(() => onchange(colour)); }}>{#if same(colour)}<ChosenTick small />{/if}</button>
    {/each}
  </span>
  <ColorPicker {value} {label} opaque {onchange}>
    {#snippet trigger({ press, colour })}
      <Button small class="any" kind="outlined" pressed={own} icon={own ? '' : ICONS.plus} {...press}>
        {#if own}<span class="held" style:background={colour}></span>{/if}{ta('cp.tab.custom')}
      </Button>
    {/snippet}
  </ColorPicker>
</div>

<style>
  .swatches {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px 4px;
    min-height: 36px;
  }

  .swatches:has(> .word) {
    row-gap: 6px;
  }

  /* The ground is as wide as the row the colours stand in */
  .swatches.sunk {
    --urd-color-quiet: var(--urd-color-quiet-field);
    margin-inline: -8px;
    padding: 4px 8px;
    background: var(--urd-color-well);
    border-radius: min(var(--urd-radius-control), 8px);
  }

  .word {
    flex: 1 0 100%;
    font-size: var(--urd-text-small);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    color: var(--urd-color-quiet);
  }

  .ready {
    display: flex;
    flex-wrap: wrap;
    gap: 7px 4px;
  }

  .swatch {
    width: 24px;
    height: 24px;
    padding: 0;
    border: 0;
    border-radius: min(var(--urd-radius-control), 6px);
    cursor: pointer;
  }

  /* Larger for a finger, the six and the button still on one line */
  :global(:root[data-admin-touch='on']) .swatch {
    width: 34px;
    height: 34px;
  }

  .swatch:not(:has(> :global(.chosen-tick))) {
    box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--urd-color-text) 26%, transparent);
  }

  /* Narrow enough to stand beside six colours in the panel */
  .swatches :global(.any) {
    gap: 5px;
    padding-inline: 7px;
  }

  /* The colour of the owner's own, in the button that opens the picker */
  .held {
    display: inline-block;
    width: 14px;
    height: 14px;
    margin-inline: 0 6px;
    vertical-align: -2px;
    border-radius: min(var(--urd-radius-control), 4px);
  }

  /* A swatch keeps its own colour in forced colours, since it is what is chosen */
  @media (forced-colors: active) {
    .swatch,
    .held {
      forced-color-adjust: none;
    }
  }
</style>
