<script>
  import Segments from './kit/Segments.svelte';
  /**
   * A segment of buttons for a few named values (ADR-0009); many or long options stack under the label, and `fill` spans the row.
   * @type {{ label: string, title?: string, value: string, options: Array<[string, string, string?]>, onchange: (value: string) => void, stack?: boolean, rows?: boolean, fill?: boolean, mark?: import('svelte').Snippet<[string]> }}
   */
  let { label, title = undefined, value, options, onchange, stack = false, rows = false, fill = false, mark = undefined } = $props();
  const lengths = $derived(options.map(([, text]) => `${text}`.length));
  /** The letters a line of the label has beside the parts and a reset button in a side panel, each part as wide as the longest. */
  const beside = $derived(30 - options.length * (Math.max(0, ...lengths) * 1.25 + 3));
  /** The label stands above when the options are many or long, or when it would need more than two lines beside them. */
  const stacked = $derived(!fill && (stack || rows || options.length > 4 || lengths.reduce((n, l) => n + l, 0) > 14 || label.length > beside * 2));
  /** Options too long to share a row stand under each other instead of wrapping two and one. */
  const vertical = $derived(!fill && (rows || (stacked && Math.max(0, ...lengths) > 18)));
</script>

<div class="choice" class:stacked class:fill data-tip={title}>
  {#if !fill}<span class="choice-label">{label}</span>{/if}
  <Segments {label} {value} {options} {onchange} {mark} {fill} {vertical} wrap={stacked} />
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
    color: var(--urd-color-quiet);
    word-spacing: var(--urd-small-word);
  }

  .choice.fill {
    flex: 1;
  }
</style>
