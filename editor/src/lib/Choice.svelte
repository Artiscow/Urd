<script>
  /**
   * A segment of buttons for a few named values (ADR-0009); many or long options stack under the label, and `fill` spans the row.
   * @type {{ label: string, title?: string, value: string, options: Array<[string, string, string?]>, onchange: (value: string) => void, stack?: boolean, rows?: boolean, fill?: boolean, mark?: import('svelte').Snippet<[string]> }}
   */
  let { label, title = undefined, value, options, onchange, stack = false, rows = false, fill = false, mark = undefined } = $props();
  const lengths = $derived(options.map(([, text]) => `${text}`.length));
  const stacked = $derived(!fill && (stack || rows || options.length > 4 || lengths.reduce((n, l) => n + l, 0) > 14));
  /** Options too long to share a row stand under each other instead of wrapping two and one. */
  const vertical = $derived(!fill && (rows || (stacked && Math.max(0, ...lengths) > 18)));
  const key = (v) => `${v ?? ''}`;
</script>

<div class="choice" class:stacked class:vertical class:fill data-tip={title}>
  {#if !fill}<span class="choice-label">{label}</span>{/if}
  <div class="choice-seg" role="group" aria-label={label}>
    {#each options as [v, text, tip] (key(v))}
      <button type="button" class:on={key(v) === key(value)} aria-pressed={key(v) === key(value)} data-tip={tip ?? ''} onclick={() => onchange(v)}>{text}{#if mark}{@render mark(v)}{/if}</button>
    {/each}
  </div>
</div>

<style>
  .choice {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.6rem;
    font-size: var(--urd-text-body);
  }

  .choice.stacked {
    flex-direction: column;
    align-items: stretch;
    gap: 5px;
  }

  .choice.stacked .choice-label {
    font-size: var(--urd-text-small);
    font-weight: 600;
    letter-spacing: var(--urd-small-track);
    opacity: 0.6;
    word-spacing: var(--urd-small-word);
  }

  /* The parts share the row evenly, none narrower than its word: an even grid in a row of its own, even parts where it fills, wrapping where it stacks */
  .choice-seg {
    display: inline-grid;
    grid-auto-columns: 1fr;
    grid-auto-flow: column;
    flex: 0 0 auto;
    isolation: isolate;
    border: 1px solid var(--urd-color-edge);
    border-radius: var(--urd-radius-control);
    overflow: hidden;
  }

  .choice.fill {
    display: flex;
    flex: 1;
  }

  .choice.fill .choice-seg {
    display: grid;
    flex: 1;
  }

  .choice.stacked .choice-seg button {
    flex: 1 1 0;
    min-width: max-content;
  }

  .choice.stacked .choice-seg {
    display: flex;
    flex-wrap: wrap;
    border-radius: min(var(--urd-radius-control), 12px);
  }

  .choice-seg button {
    position: relative;
    border: 0;
    background: transparent;
    color: inherit;
    font: 600 var(--urd-text-small) var(--urd-font-ui);
    padding: 5px 11px;
    cursor: pointer;
    white-space: nowrap;
    transition: color var(--urd-motion-state) ease, background var(--urd-motion-state) ease, transform 0.05s ease;
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    font-variant-numeric: tabular-nums;
  }

  .choice.vertical .choice-seg {
    display: flex;
    flex-direction: column;
    flex-wrap: nowrap;
  }

  /* The chosen button's pill is a layer under every button's words, which a new choice slides across (lib/seg-slide.js) */
  .choice-seg button.on {
    color: var(--urd-color-accent-text);
  }

  .choice-seg button.on::before {
    content: '';
    position: absolute;
    inset: 0;
    z-index: -1;
    border-radius: inherit;
    background: var(--urd-color-accent);
  }

  .choice-seg button:focus-visible {
    --urd-ring-offset: -2px;
    --urd-ring-shadow: var(--urd-ring-in);
  }
</style>
