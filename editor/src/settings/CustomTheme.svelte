<script>
  /* «Custom»'s five colours (ADR-0038 decision 2), each a colour row, and the contrast of each pair under them with its figure, a mark and a word. */
  import { ta } from '$engine/i18n.js';
  import ColourRow from '../lib/rows/ColourRow.svelte';
  import { ICONS } from '../lib/icons.js';
  import { tokenPairs, weakestStatus } from '../lib/admin-themes.js';

  let { five, tokens, more = false, nameId = undefined, onchange } = $props();

  const NAMES = ['customColour.bg', 'customColour.panel', 'customColour.text', 'customColour.accent', 'customColour.onAccent'];
  const PAIRS = ['customPair.text', 'customPair.quiet', 'customPair.edge', 'customPair.accent', 'customPair.onAccent'];
  /* The first five pairs are the ones the five colours set; the status colours stand as one, by the weakest of them. */
  const all = $derived(tokenPairs(tokens, { more }));
  const pairs = $derived([...all.slice(0, 5).map((p, i) => ({ ...p, name: ta(PAIRS[i]) })), { ...weakestStatus(all), name: ta('customPair.status') }]
    .map((p) => ({ ...p, passes: p.ratio >= p.min, figure: `${(Math.floor(p.ratio * 10) / 10).toFixed(1)}:1` })));
</script>

<div class="ct" role="group" aria-labelledby={nameId}>
  {#each NAMES as key, i (key)}
    <ColourRow label={ta(key)} value={five[i]} ownsRow={false} newSets={false} opaque onchange={(hex) => onchange(i, hex)} />
  {/each}
  <ul class="ct-pairs" aria-label={ta('customPair.heading')}>
    {#each pairs as p, i (i)}
      <li class="ct-pair" class:fails={!p.passes}>
        <span class="ct-mark" aria-hidden="true">{@html p.passes ? ICONS.check : ICONS.warn}</span>
        <span class="ct-name">{p.name}</span>
        <span class="ct-figure">{p.figure}</span>
        <span class="ct-word">{ta(p.passes ? 'customPair.passes' : 'customPair.fails')}</span>
      </li>
    {/each}
  </ul>
</div>

<style>
  .ct {
    display: grid;
    gap: 0.35rem;
    width: 100%;
  }

  /* The pairs: one chip each in the text's colour, its mark in a done state's colour where it passes and the error's where it fails */
  .ct-pairs {
    display: flex;
    flex-wrap: wrap;
    gap: 0.35rem;
    margin: 0.3rem 0 0;
    padding: 0;
    list-style: none;
  }

  .ct-pair {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    min-height: 24px;
    padding: 0 0.55rem;
    border-radius: 999px;
    font-size: var(--urd-text-small);
    color: var(--urd-color-text);
    background: var(--urd-wash-2);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }

  .ct-pair.fails {
    box-shadow: inset 0 0 0 1px var(--urd-color-error);
  }

  .ct-mark {
    display: inline-flex;
    color: var(--urd-color-ok);
  }

  .ct-pair.fails .ct-mark {
    color: var(--urd-color-error);
  }

  .ct-mark :global(svg) {
    width: 12px;
    height: 12px;
  }

  .ct-figure {
    font-variant-numeric: tabular-nums;
    font-weight: 600;
  }
</style>
