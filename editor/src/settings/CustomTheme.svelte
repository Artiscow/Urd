<script>
  /* «Custom»'s five colours (ADR-0038 decision 2), each a colour row, and under them the row «Contrast», which says how many parts are hard to see. */
  // Opened it shows each part in its own colours, what is hard to see first, with a button that changes one colour just enough.
  import { ta } from '$engine/i18n.js';
  import { rowMotion } from '../lib/motion.svelte.js';
  import Button from '../lib/kit/Button.svelte';
  import ColourRow from '../lib/kit/ColourRow.svelte';
  import SubHeading from '../lib/kit/SubHeading.svelte';
  import { ICONS } from '../lib/icons.js';
  import { FIVE, customRows, easierColour } from '../lib/admin-themes.js';

  let { five, tokens, more = false, nameId = undefined, onchange, onadjust } = $props();

  /** How long the colours rest before another is looked for. */
  const REST_MS = 150;
  const rows = $derived(customRows(tokens, { more }).map((p) => ({ ...p, figure: `${(Math.floor(p.ratio * 10) / 10).toFixed(1)}:1` })));
  const hard = $derived(rows.filter((p) => p.hard));
  const groups = $derived([['hard', hard], ['easy', rows.filter((p) => !p.hard)]].filter(([, of]) => of.length));
  const uid = $props.id();
  let open = $state(false);
  let rowEl = $state(null);
  const someHard = $derived(hard.length > 0);
  /** The colour the button offers, looked for only while the list is open: at once at first, then once the colours have rested. */
  let easier = $state.raw(null);
  let atOnce = true;

  $effect(() => {
    if (!open || !someHard) {
      [easier, atOnce] = [null, true];
      return;
    }
    const [colours, opts] = [[...five], { more }];
    const timer = setTimeout(() => (easier = easierColour(colours, opts)), atOnce ? 0 : REST_MS);
    atOnce = false;
    return () => clearTimeout(timer);
  });

  /** Sets the colour the button shows. The button goes, so the focus lands on the row «Contrast». */
  function adjust() {
    onadjust(easier.index, easier.hex);
    rowEl.focus();
  }
</script>

<div class="ct" role="group" aria-labelledby={nameId}>
  {#each FIVE as colour, i (colour)}
    <ColourRow label={ta(`customColour.${colour}`)} value={five[i]} newSets={false} opaque onchange={(hex) => onchange(i, hex)} />
  {/each}
  <div class="ct-contrast">
    <button type="button" class="ct-row" bind:this={rowEl} aria-expanded={open} aria-controls={open ? `ct-list-${uid}` : undefined} data-tip={ta('customPair.heading')} onclick={() => (open = !open)}>
      <span class="ct-title">{ta('customPair.row')}</span>
      <span class="ct-state" class:some={hard.length > 0}>{hard.length ? ta(`customPair.someHard${hard.length === 1 ? '.one' : ''}`, { n: hard.length }) : ta('customPair.allEasy')}</span>
      <span class="ct-caret" aria-hidden="true">{@html ICONS.caret}</span>
    </button>
    {#if open}
      <div class="ct-list" id="ct-list-{uid}" transition:rowMotion>
        {#each groups as [group, of] (group)}
          <SubHeading text={ta(`customPair.${group}`)} />
          <ul aria-label={ta(`customPair.${group}`)}>
            {#each of as p (p.row)}
              <li class="ct-part">
                <span class="ct-sample" aria-hidden="true" style:color={p.fg} style:background={p.bg}>{#if /^(?:edge|focus)/.test(p.row)}<span class="ct-box" class:thin={p.row.startsWith('edge')}></span>{:else}Aa{/if}</span>
                <span class="ct-name">{ta(`customPair.${p.row}`)}</span>
                <span class="ct-figure">{p.figure}</span>
              </li>
            {/each}
          </ul>
          {#if group === 'hard' && easier}
            <Button kind="outlined" class="ct-adjust" onclick={adjust}>{#snippet lead()}<span class="ct-swatch" aria-hidden="true" style:background={easier.hex}></span>{/snippet}{ta(`customAdjust.${FIVE[easier.index]}`)}</Button>
          {/if}
        {/each}
      </div>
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
    margin-left: auto;
    color: var(--urd-color-quiet);
  }

  .ct-state.some {
    color: var(--urd-color-text);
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

  .ct-list {
    display: grid;
  }

  .ct-list ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  /* A part: a sample in its own two colours, its name, and the figure at the end */
  .ct-part {
    display: flex;
    align-items: center;
    gap: 10px;
    min-height: 32px;
    padding: 0 8px;
    font-size: var(--urd-text-body);
  }

  .ct-sample {
    display: inline-grid;
    place-items: center;
    flex: none;
    width: 36px;
    height: 22px;
    border-radius: min(var(--urd-radius-control), 5px);
    box-shadow: 0 0 0 1px color-mix(in srgb, var(--urd-color-text) 26%, transparent);
    font-size: var(--urd-text-small);
    font-weight: 600;
    line-height: 1;
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }

  /* An edge as it is drawn, and the focus line twice as thick */
  .ct-box {
    box-sizing: border-box;
    width: 20px;
    height: 12px;
    border: 2px solid;
    border-radius: 3px;
  }

  .ct-box.thin {
    border-width: 1px;
  }

  .ct-name {
    min-width: 0;
  }

  .ct-figure {
    margin-left: auto;
    font-size: var(--urd-text-small);
    font-variant-numeric: tabular-nums;
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    color: var(--urd-color-quiet);
  }

  .ct-list > :global(.ct-adjust) {
    margin: 6px 8px 8px;
  }

  .ct-swatch {
    flex: none;
    width: 16px;
    height: 16px;
    border-radius: min(var(--urd-radius-control), 4px);
    box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--urd-color-text) 26%, transparent);
  }

  /* A sample and a swatch keep their own colours in forced colours, since they are what is drawn */
  @media (forced-colors: active) {
    .ct-sample,
    .ct-swatch {
      forced-color-adjust: none;
    }
  }
</style>
