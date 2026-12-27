<script>
  /* «Custom»'s five colours (ADR-0038 decision 2), each a colour row, and under them the row «Contrast», which says how the pairs stand and opens on each of them. */
  import { ta } from '$engine/i18n.js';
  import { rowMotion } from '../lib/motion.svelte.js';
  import ColourRow from '../lib/rows/ColourRow.svelte';
  import { ICONS } from '../lib/icons.js';
  import { tokenPairs, weakestStatus } from '../lib/admin-themes.js';

  let { five, tokens, more = false, nameId = undefined, onchange } = $props();

  const NAMES = ['customColour.bg', 'customColour.panel', 'customColour.text', 'customColour.accent', 'customColour.onAccent'];
  const PAIRS = ['customPair.text', 'customPair.quiet', 'customPair.edge', 'customPair.accent', 'customPair.onAccent', 'customPair.focus'];
  /* The first six pairs are shown as they are; the status colours stand as one, by the weakest of them. */
  const all = $derived(tokenPairs(tokens, { more }));
  const pairs = $derived([...all.slice(0, 6).map((p, i) => ({ ...p, name: ta(PAIRS[i]) })), { ...weakestStatus(all), name: ta('customPair.status') }]
    .map((p) => ({ ...p, passes: p.ratio >= p.min, figure: `${(Math.floor(p.ratio * 10) / 10).toFixed(1)}:1` })));
  const failing = $derived(pairs.filter((p) => !p.passes).length);
  const uid = $props.id();
  let open = $state(false);
</script>

<div class="ct" role="group" aria-labelledby={nameId}>
  {#each NAMES as key, i (key)}
    <ColourRow label={ta(key)} value={five[i]} ownsRow={false} newSets={false} opaque onchange={(hex) => onchange(i, hex)} />
  {/each}
  <div class="ct-contrast">
    <button type="button" class="ct-row" aria-expanded={open} aria-controls={open ? `ct-pairs-${uid}` : undefined} data-tip={ta('customPair.heading')} onclick={() => (open = !open)}>
      <span class="ct-title">{ta('customPair.row')}</span>
      <span class="ct-state" class:fails={failing > 0}>
        <span class="ct-mark" aria-hidden="true">{@html failing ? ICONS.warn : ICONS.check}</span>
        {failing ? ta(`customPair.failing${failing === 1 ? '.one' : ''}`, { n: failing }) : ta('customPair.allPass')}
      </span>
      <span class="ct-caret" aria-hidden="true">{@html ICONS.caret}</span>
    </button>
    {#if open}
      <ul class="ct-pairs" id="ct-pairs-{uid}" aria-label={ta('customPair.heading')} transition:rowMotion>
        {#each pairs as p, i (i)}
          <li class="ct-pair" class:fails={!p.passes}>
            <span class="ct-mark" aria-hidden="true">{@html p.passes ? ICONS.check : ICONS.warn}</span>
            <span class="ct-name">{p.name}</span>
            <span class="ct-figure">{p.figure}</span>
            <span class="ct-word">{ta(p.passes ? 'customPair.passes' : 'customPair.fails')}</span>
          </li>
        {/each}
      </ul>
    {/if}
  </div>
</div>

<style>
  .ct {
    display: grid;
    gap: 0.35rem;
    width: 100%;
  }

  /* The row «Contrast», under a hairline: its name, how the pairs stand and the caret, turned while it is open */
  .ct-contrast {
    margin-top: 0.3rem;
    padding-top: 0.3rem;
    border-top: 1px solid var(--urd-wash-2);
  }

  .ct-row {
    display: flex;
    box-sizing: border-box;
    align-items: center;
    gap: 0.4rem;
    width: calc(100% + 1rem);
    min-height: var(--urd-row);
    margin-inline: -0.5rem;
    padding: 0 0.5rem;
    font: inherit;
    font-size: var(--urd-text-body);
    color: var(--urd-color-text);
    text-align: left;
    background: transparent;
    border: 0;
    border-radius: var(--urd-radius-control);
  }

  .ct-row:hover {
    background: var(--urd-color-fill-hover);
    --urd-color-quiet: var(--urd-color-quiet-field);
  }

  .ct-row[aria-expanded='true'] {
    background: var(--urd-color-chosen);
    --urd-color-quiet: var(--urd-color-quiet-chosen);
  }

  .ct-state {
    display: inline-flex;
    align-items: center;
    gap: 0.3rem;
    margin-left: auto;
    color: var(--urd-color-quiet);
  }

  .ct-state.fails {
    color: var(--urd-color-text);
  }

  .ct-state.fails .ct-mark {
    color: var(--urd-color-error);
  }

  .ct-caret {
    display: inline-flex;
    color: var(--urd-color-quiet);
    transform: rotate(-90deg);
    transition: transform var(--urd-motion-state) ease;
  }

  .ct-row[aria-expanded='true'] .ct-caret {
    transform: none;
  }

  @media (prefers-reduced-motion: reduce) {
    .ct-caret {
      transition: none;
    }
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
    --urd-color-quiet: var(--urd-color-quiet-field);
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

  .ct-figure {
    font-variant-numeric: tabular-nums;
    font-weight: 600;
  }
</style>
