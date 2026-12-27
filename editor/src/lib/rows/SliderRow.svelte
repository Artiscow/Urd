<script>
  /* A number with a range in the row kit: the label, the slider and its number, on one line when `inline`; `compact` keeps the label for a screen reader. */
  import Slider from '../kit/Slider.svelte';
  let { label, title = undefined, compact = false, inline = false, ...slider } = $props();
</script>

<div class="row-slider" class:inline data-tip={title}>
  {#if !compact}<span class="row-label">{label}</span>{/if}
  <Slider {label} fromMiddle={inline && slider.min < 0} {...slider} />
</div>

<style>
  .row-slider {
    display: grid;
    gap: 2px;
    font-size: var(--urd-text-body);
  }

  .row-slider.inline {
    grid-template-columns: var(--row-name, 6.4em) minmax(0, 1fr);
    align-items: center;
    gap: 10px;
  }
</style>
