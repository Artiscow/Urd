<script>
  /* One design as its picture with its name under: the one in use framed with a tick, and one hard to read where it stands with the warning mark at its left. */
  // The picture is a file's address, a `drawing` as markup, or the `words` of a choice that draws nothing of its own.
  import { ICONS } from '../icons.js';
  import { ta } from '$engine/i18n.js';
  import { stepLooks } from '../look-choice.js';
  import ChosenTick from './ChosenTick.svelte';
  let { look, on = false, hard = false, onpick, onstep = onpick } = $props();
  /** Whether the picture's file is missing, which the design's own small drawing (`thumb`) stands in for. */
  let broken = $state(false);
  const press = () => { if (!on) onpick(look.id); };
</script>

<button type="button" class="kit look" class:on aria-pressed={on} data-look={look.id} data-tip={look.about || undefined} data-tip-rest aria-description={look.about || undefined}
  onclick={press} onkeydown={(e) => stepLooks(e, onstep)}>
  <span class="look-picture pic">
    {#if look.words}<span class="words"><strong>{look.words[0]}</strong>{#if look.words[1]}<span>{look.words[1]}</span>{/if}</span>
    {:else if look.drawing}{@html look.drawing}
    {:else if look.picture && !broken}<img src={look.picture} alt="" loading="lazy" decoding="async" onerror={() => (broken = true)} />
    {:else if look.thumb}{@html look.thumb()}{/if}
    {#if hard}<span class="hard" role="img" aria-label={ta('lookChoice.hardMark')}>{@html ICONS.warn}</span>{/if}
    {#if on}<ChosenTick />{/if}
  </span>
  {#if look.name}<span class="name">{look.name}</span>{/if}
</button>

<style>
  .look {
    display: grid;
    align-content: start;
    gap: 7px;
    min-width: 0;
    margin: 0;
    padding: 0;
    font: inherit;
    font-size: var(--urd-text-small);
    line-height: 1.25;
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    text-align: center;
    color: var(--urd-color-quiet);
    background: transparent;
    border: 0;
    cursor: pointer;
  }

  .look:hover,
  .look.on {
    color: var(--urd-color-text);
  }

  .look.on {
    font-weight: 600;
  }

  .name {
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .look-picture {
    --pic-edge: 0px;
    display: grid;
    place-items: center;
    width: 100%;
    height: var(--look-h, 58px);
    box-sizing: border-box;
    background: var(--urd-color-fill);
    border-radius: min(var(--urd-radius-control), 8px);
  }

  .look-picture:not(:has(> :global(.chosen-tick)))::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: inherit;
    box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--urd-color-text) 26%, transparent);
  }

  .look-picture > img,
  .look-picture > :global(svg) {
    display: block;
    width: 100%;
    height: 100%;
    min-height: 0;
    border-radius: inherit;
    object-fit: contain;
    color: var(--urd-color-text);
  }

  .look-picture:has(> .words) {
    --urd-color-quiet: var(--urd-color-quiet-field);
    background: var(--urd-color-raised);
  }

  .words {
    display: grid;
    gap: 2px;
    min-width: 0;
    padding: 4px 8px;
    font-weight: 400;
    overflow-wrap: anywhere;
    color: var(--urd-color-quiet);
  }

  .words strong {
    font-size: var(--urd-text-body);
    font-weight: 600;
    letter-spacing: normal;
    color: var(--urd-color-text);
  }

  .hard {
    --urd-icon: 12px;
    position: absolute;
    top: 4px;
    left: 4px;
    z-index: 1;
    display: grid;
    place-items: center;
    width: 18px;
    height: 18px;
    border-radius: min(var(--urd-radius-control), 5px);
    color: var(--urd-color-mark);
    background: var(--urd-color-surface);
  }
</style>
