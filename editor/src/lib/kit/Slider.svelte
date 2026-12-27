<script>
  /* A slider with its number in a field beside it, typed or stepped; the track is filled up to the value, or out from its middle with `fromMiddle`. */
  // `by` is the arrows' step where it is another than the drag's; `oninput` gets each value on the way, and `onchange` the one let go at.
  import NumberField from './NumberField.svelte';
  let { value, min, max, step = 1, by = step, scale = 1, unit = '', label = undefined, fromMiddle = false, disabled = false, oninput = undefined, onchange = undefined } = $props();
  /** The decimals a number needs that is stepped by `n`. */
  const digits = (n) => `${Number(n.toFixed(4))}`.split('.')[1]?.length ?? 0;
  const decimals = $derived(Math.max(digits(step * scale), digits(by * scale)));
  /** Where the knob stands, followed through a drag whose value is set only when it is let go. */
  let at = $derived(Number(value) || 0);
  /** The track's fill, as the share of it the value stands at. */
  const fill = $derived.by(() => {
    const share = max > min ? ((at - min) / (max - min)) * 100 : 0;
    const from = fromMiddle ? Math.min(50, share) : 0, to = fromMiddle ? Math.max(50, share) : share;
    return `linear-gradient(to right, var(--slider-rest) 0 ${from}%, var(--slider-fill) ${from}% ${to}%, var(--slider-rest) ${to}% 100%)`;
  });

  function slide(event) {
    at = Number(event.currentTarget.value);
    oninput?.(at);
  }

  function typed(next) {
    at = next;
    oninput?.(next);
    onchange?.(next);
  }
</script>

<span class="kit slider-line">
  <input type="range" {min} {max} {step} value={at} aria-label={label} aria-valuetext={`${Number((at * scale).toFixed(decimals))} ${unit}`.trim()} {disabled} class="slider" class:two-way={fromMiddle} style:--fill={fill}
    oninput={slide} onchange={(e) => onchange?.(Number(e.currentTarget.value))} />
  <NumberField value={at} {min} {max} step={by * scale} {scale} {decimals} {unit} label={label ?? ''} {disabled} onchange={typed} />
</span>

<style>
  .slider-line {
    display: flex;
    align-items: center;
    gap: 12px;
    flex: 1;
    min-width: 0;
  }

  .slider {
    --slider-fill: var(--urd-color-accent);
    --slider-knob: var(--urd-color-text);
    --slider-rest: color-mix(in srgb, currentColor 30%, transparent);
    appearance: none;
    flex: 1;
    width: 100%;
    min-width: 0;
    height: var(--urd-control);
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
    background: var(--slider-knob);
    border: 0;
    border-radius: 50%;
    transition: box-shadow var(--urd-motion-state) ease;
  }

  .slider::-moz-range-thumb {
    width: 16px;
    height: 16px;
    background: var(--slider-knob);
    border: 0;
    border-radius: 50%;
    transition: box-shadow var(--urd-motion-state) ease;
  }

  /* A halo round the knob under the pointer, wider while it is dragged */
  .slider:hover:not(:disabled)::-webkit-slider-thumb { box-shadow: 0 0 0 5px var(--urd-wash-4); }
  .slider:hover:not(:disabled)::-moz-range-thumb { box-shadow: 0 0 0 5px var(--urd-wash-4); }
  .slider:active:not(:disabled)::-webkit-slider-thumb { box-shadow: 0 0 0 8px var(--urd-wash-4); }
  .slider:active:not(:disabled)::-moz-range-thumb { box-shadow: 0 0 0 8px var(--urd-wash-4); }

  /* The keyboard's focus: the knob grows and takes the focus line's colour, which neither the pointer nor a drag makes it do */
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

  .slider:disabled {
    --slider-fill: var(--slider-rest);
    --slider-knob: color-mix(in srgb, var(--urd-color-text) 45%, var(--urd-color-surface));
    cursor: default;
  }

  /* In forced colours the track and the knob are drawn in the system's own colours, the knob in its highlight while it has focus */
  @media (forced-colors: active) {
    .slider {
      --slider-fill: CanvasText;
      --slider-knob: CanvasText;
      --slider-rest: GrayText;
      --urd-color-focus: Highlight;
      --urd-color-surface: Canvas;
      forced-color-adjust: none;
    }

    .slider:disabled {
      --slider-knob: GrayText;
    }
  }
</style>
