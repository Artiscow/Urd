<script>
  /* A number with a range: the name over the slider and its number, or on one line with them when `inline`; `compact` keeps the name for a screen reader. */
  // On one line every name has the width `--row-name`, so the sliders of rows under each other start at one edge; `aside` stands after a name over its slider.
  import Row from './Row.svelte';
  import Slider from './Slider.svelte';
  let { label, title = undefined, compact = false, inline = false, aside = undefined, ...slider } = $props();
</script>

{#snippet line()}<Slider {label} fromMiddle={inline && slider.min < 0} {...slider} />{/snippet}

{#if inline || compact}
  <div class="kit row-slider" class:inline={inline && !compact} class:compact class:off={slider.disabled} data-tip={title}>{#if !compact}<span class="row-label">{label}</span>{/if}{@render line()}</div>
{:else}
  <Row over {label} {title} {aside} off={slider.disabled}>{@render line()}</Row>
{/if}

<style>
  .row-slider {
    display: flex;
    align-items: center;
    padding: 2px 8px;
    font-size: var(--urd-text-body);
    line-height: 1.3;
  }

  .row-slider.inline {
    display: grid;
    grid-template-columns: var(--row-name, 6.4em) minmax(0, 1fr);
    gap: 10px;
  }

  /* A slider in another row's line ends at that row's edge */
  .row-slider.compact {
    padding-inline: 0;
  }

  .row-slider.off {
    color: color-mix(in srgb, var(--urd-color-text) 45%, transparent);
  }
</style>
