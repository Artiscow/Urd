<script>
  /* A number with a range in the row kit: the label, the slider and its value, on one line when `inline`; `compact` keeps the label for a screen reader alone. */
  import Slider from './Slider.svelte';
  let { label, title = undefined, value, min, max, step = 1, shown = undefined, oninput = undefined, onchange = undefined, compact = false, inline = false } = $props();
</script>

<div class="row-slider" class:inline data-tip={title}>
  {#if !compact}<span class="row-label">{label}</span>{/if}
  <span class="row-slider-line">
    <Slider {value} {min} {max} {step} {label} {shown} fromMiddle={inline && min < 0}
      oninput={(e) => oninput?.(Number(e.currentTarget.value))}
      onchange={(e) => onchange?.(Number(e.currentTarget.value))} />
    <span class="gridmenu-value" aria-hidden="true">{shown ?? value}</span>
  </span>
</div>

<style>
  .row-slider {
    display: grid;
    gap: 4px;
    font-size: var(--urd-text-body);
  }

  .row-slider-line {
    display: flex;
    align-items: center;
    gap: 0.6rem;
  }

  .row-slider-line .gridmenu-value {
    min-width: 3.2em;
    text-align: right;
  }

  .row-slider.inline {
    grid-template-columns: var(--row-name, 6.4em) minmax(0, 1fr);
    align-items: center;
    gap: 10px;
    min-height: 26px;
  }

  .row-slider.inline .gridmenu-value {
    min-width: 2.9em;
    white-space: nowrap;
  }
</style>
