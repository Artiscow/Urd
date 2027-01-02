<script>
  /* A choice between a few values in a sunk track, [value, words, tip?, name?] each, the chosen one raised on the accent; `mark` stands after a part's words. */
  // `fill` spans the row, `wrap` lets the parts wrap, four of them two and two, and `vertical` stands them under each other.

  // `onpoint` is told the value under the mouse or the keyboard's focus, and null as it leaves the track, with `mouse` or `keys` after it.
  let { label, value, options, onchange, fill = false, wrap = false, vertical = false, disabled = false, mark = undefined, onpoint = undefined } = $props();
  const key = (v) => `${v ?? ''}`;
  const pairs = $derived(wrap && !vertical && options.length === 4 ? [options.slice(0, 2), options.slice(2)] : null);
</script>

{#snippet part([v, words, tip, name])}
  {@const on = key(v) === key(value)}
  <button type="button" class:on aria-pressed={on} {disabled} data-tip={tip ?? ''} aria-label={name}
    onpointerenter={(e) => { if (e.pointerType === 'mouse') onpoint?.(v, 'mouse'); }} onfocus={(e) => { if (e.currentTarget.matches(':focus-visible')) onpoint?.(v, 'keys'); }} onclick={() => { if (!on) onchange(v); }}>{words}{@render mark?.(v)}</button>
{/snippet}

<div class="kit choice-seg" class:fill class:wrap class:vertical class:off={disabled} role="group" aria-label={label}
  onpointerleave={() => onpoint?.(null, 'mouse')} onfocusout={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) onpoint?.(null, 'keys'); }}>
  {#if pairs}
    {#each pairs as pair, i (i)}<div class="pair">{#each pair as option (key(option[0]))}{@render part(option)}{/each}</div>{/each}
  {:else}
    {#each options as option (key(option[0]))}{@render part(option)}{/each}
  {/if}
</div>

<style>
  /* The parts share the row evenly, none narrower than its word: an even grid, or even parts that wrap */
  .choice-seg {
    --urd-color-quiet: var(--urd-color-quiet-field);
    display: inline-grid;
    grid-auto-columns: 1fr;
    grid-auto-flow: column;
    gap: 2px;
    flex: none;
    isolation: isolate;
    box-sizing: border-box;
    padding: 3px;
    background: var(--urd-color-well);
    border: 1px solid var(--urd-sunk-edge);
    border-radius: calc(var(--urd-radius-control) + min(var(--urd-radius-control), 3px));
    box-shadow: var(--urd-shadow-sunk);
  }

  .choice-seg.fill {
    display: grid;
    flex: 1;
  }

  .choice-seg:is(.wrap, .vertical) {
    display: flex;
    flex-wrap: wrap;
    border-radius: min(var(--urd-radius-control) + min(var(--urd-radius-control), 3px), 15px);
  }

  .choice-seg.vertical {
    flex-flow: column nowrap;
  }

  /* Two parts that move to the next line together, and part only where the row is too narrow for both */
  .pair {
    display: flex;
    flex-wrap: wrap;
    flex: 1 1 0;
    gap: 2px;
    min-width: fit-content;
  }

  .choice-seg button {
    position: relative;
    min-height: var(--urd-part);
    padding: 0 10px;
    font: inherit;
    font-size: var(--urd-text-body);
    font-weight: 600;
    line-height: 1.3;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    color: var(--urd-color-quiet);
    background: transparent;
    border: 0;
    border-radius: var(--urd-radius-control);
    cursor: pointer;
    transition: color var(--urd-motion-state) ease, background var(--urd-motion-state) ease;
  }

  /* On touch the track is 44 px high, as a field is, and each part's target reaches over the room round it */
  :global([data-admin-touch='on']) .choice-seg,
  :global([data-admin-touch='on']) .choice-seg .pair {
    row-gap: 8px;
  }

  :global([data-admin-touch='on']) .choice-seg button {
    min-height: 36px;
  }

  :global([data-admin-touch='on']) .choice-seg button::after {
    content: '';
    position: absolute;
    inset: -4px -1px;
  }

  .choice-seg.wrap button {
    flex: 1 1 0;
    min-width: max-content;
  }

  /* Parts that fill the row's width keep the slack round their words, so more of them fit on one line */
  .choice-seg.fill.wrap button {
    padding: 0 5px;
  }

  .choice-seg button:hover:not(.on) {
    color: var(--urd-color-text);
    background: var(--urd-wash-2);
  }

  /* The chosen button's pill is a layer under every button's words, which a new choice slides across (lib/seg-slide.js) */
  .choice-seg button.on {
    --urd-line: currentColor;
    --urd-line-in: -4px;
    font-weight: 700;
    color: var(--urd-color-accent-text);
  }

  .choice-seg button.on::before {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -1;
    border-radius: inherit;
    background: var(--urd-color-accent);
    box-shadow: var(--urd-shadow-raised);
  }

  .choice-seg button:disabled {
    color: color-mix(in srgb, var(--urd-color-text) 45%, transparent);
    background: transparent;
    cursor: default;
  }

  .choice-seg.off {
    background: var(--urd-wash-1);
    border-color: var(--urd-wash-3);
    box-shadow: none;
  }

  .choice-seg button.on:disabled::before {
    background: var(--urd-wash-3);
    box-shadow: none;
  }
</style>
