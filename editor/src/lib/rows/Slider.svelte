<script>
  /* The range slider the admin draws: a track filled up to the value, or out from its middle with `fromMiddle`, and a round thumb that grows while it has focus. */
  let { value, min, max, step = 1, label = undefined, shown = undefined, fromMiddle = false, oninput = undefined, onchange = undefined } = $props();
  /** Where the thumb stands, followed through a drag whose value is set only when it is let go. */
  let at = $derived(Number(value));
  /** The track's fill, as the share of it the value stands at. */
  const fill = $derived.by(() => {
    const share = max > min ? ((at - min) / (max - min)) * 100 : 0;
    const from = fromMiddle ? Math.min(50, share) : 0, to = fromMiddle ? Math.max(50, share) : share;
    return `linear-gradient(to right, var(--slider-rest) 0 ${from}%, var(--slider-fill) ${from}% ${to}%, var(--slider-rest) ${to}% 100%)`;
  });
</script>

<input type="range" {min} {max} {step} {value} aria-label={label} aria-valuetext={shown} class="slider" class:two-way={fromMiddle} style:--fill={fill}
  oninput={(e) => { at = Number(e.currentTarget.value); oninput?.(e); }} {onchange} />

<style>
  .slider {
    --slider-fill: var(--urd-color-accent);
    --slider-rest: color-mix(in srgb, currentColor 30%, transparent);
    appearance: none;
    flex: 1;
    width: 100%;
    min-width: 0;
    height: 18px;
    margin: 0;
    padding: 0;
    background: transparent;
    border: 0;
    cursor: pointer;
  }

  .slider.two-way {
    background: linear-gradient(color-mix(in srgb, currentColor 55%, transparent), color-mix(in srgb, currentColor 55%, transparent)) center / 1px 12px no-repeat;
  }

  .slider::-webkit-slider-runnable-track {
    height: 4px;
    background: var(--fill);
    border-radius: 2px;
  }

  .slider::-moz-range-track {
    height: 4px;
    background: var(--fill);
    border-radius: 2px;
  }

  .slider::-webkit-slider-thumb {
    appearance: none;
    width: 16px;
    height: 16px;
    margin-top: -6px;
    background: var(--slider-fill);
    border: 0;
    border-radius: 50%;
  }

  .slider::-moz-range-thumb {
    width: 16px;
    height: 16px;
    background: var(--slider-fill);
    border: 0;
    border-radius: 50%;
  }

  /* The keyboard's focus: the thumb grows and takes the focus line's colour, which neither the pointer nor a drag makes it do */
  .slider:focus-visible {
    outline: none !important;
  }

  .slider:focus-visible::-webkit-slider-thumb {
    transform: scale(1.375);
    background: var(--urd-color-focus);
    box-shadow: 0 0 0 1.5px var(--urd-color-surface);
  }

  .slider:focus-visible::-moz-range-thumb {
    transform: scale(1.375);
    background: var(--urd-color-focus);
    box-shadow: 0 0 0 1.5px var(--urd-color-surface);
  }

  /* In forced colours the track and the thumb are drawn in the system's own colours, the thumb in its highlight while it has focus */
  @media (forced-colors: active) {
    .slider {
      --slider-fill: CanvasText;
      --slider-rest: GrayText;
      --urd-color-focus: Highlight;
      --urd-color-surface: Canvas;
      forced-color-adjust: none;
    }
  }
</style>
