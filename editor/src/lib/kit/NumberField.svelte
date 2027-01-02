<script>
  /* A sunk field for a number to type or step, a `letter` or an `icon` before it and its unit after it; an arrow held down keeps stepping. */
  // `flat` lies without a frame in a bar of tools, a minus and a plus on either side of the number.

  // `strong` has the word for a number left out in the text's colour, as «Mixed», where one that only says what stands else is quiet.

  // `scale` shows the number in another unit than `onchange` gets, `field` names the input, and `onstep` takes a step over, for several numbers at once.
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../icons.js';
  import { typedNumber } from '../typed-number.js';

  let { value, min = -Infinity, max = Infinity, step = 1, scale = 1, decimals = 0, unit = '', letter = '', icon = '', empty = undefined, strong = false, label = '', title = undefined, disabled = false, wide = false, flat = false, field = undefined, class: own = '', onchange = undefined, oninput = undefined, onstep = undefined, onenter = undefined } = $props();

  let typing = $state(null);

  /** Whether the number is left out, which `empty` allows: the word the field shows then, as «All». Emptied, it gives `onchange` null. */
  const none = $derived(empty !== undefined && (value ?? '') === '');
  /** The number an empty field shows, as the theme's, which its unit follows; null where it shows a word. */
  const emptyNumber = $derived(/^[+-]?\d+([.,]\d+)?$/.test(empty ?? '') ? typedNumber(empty) : null);
  /** Where the arrows start: at the number, and for one left out at the number the empty field shows, else at nothing. */
  const from = $derived(Number(none ? emptyNumber : value) || 0);
  const round = (v) => Math.round(v * 10 ** decimals) / 10 ** decimals;
  /** The value as the field shows it, in its display unit. */
  const shown = $derived(none ? '' : String(round((Number(value) || 0) * scale)));

  /** The most characters the field holds, its unit's among them, so that every number is read whole. */
  const chars = $derived(Math.max(Math.max(...[min, max].map((n) => (Number.isFinite(n) ? `${round(n * scale)}`.length : 0))) + (decimals ? decimals + 1 : 0) + unit.length + (letter || icon ? 2 : 0), empty?.length ?? 0));
  /** A flat field is as wide as what it shows. */
  const flatChars = $derived(none && !typing ? empty.length + 1 : Math.max(2, (typing ?? shown).length));

  /** A value in the display unit, held within the bounds, out in the value's own unit; says whether it was a new one. */
  function emit(display) {
    const clamped = Math.min(max * scale, Math.max(min * scale, display));
    const next = round(clamped) / scale;
    if (next === value) return false;
    onchange?.(next);
    return true;
  }

  function stepBy(times) {
    if (onstep) onstep(times);
    else emit(round(from * scale) + times * step);
  }

  /** Keeps what was typed; says whether it gave a new value. */
  function commitTyped() {
    if (typing === null) return false;
    const words = typing;
    const n = typedNumber(words);
    typing = null;
    if (n !== null) return emit(n);
    if (empty === undefined || words.trim() || none) return false;
    onchange?.(null);
    return true;
  }

  function onKey(event) {
    if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      commitTyped();
      stepBy((event.key === 'ArrowUp' ? 1 : -1) * (event.shiftKey ? 10 : 1));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      // `onenter` is told whether Enter gave a new value.
      const changed = commitTyped();
      onenter?.(changed);
    }
  }

  /** A held arrow: one step at once, then a step every tenth of a second after a short wait. */
  let repeatTimer = 0;
  function hold(event, times) {
    if (event.button !== 0) return;
    event.preventDefault();
    commitTyped();
    stepBy(times);
    const again = () => {
      stepBy(times);
      repeatTimer = setTimeout(again, 90);
    };
    repeatTimer = setTimeout(again, 380);
  }
  const release = () => clearTimeout(repeatTimer);
  $effect(() => release);
</script>

{#snippet arrow(times, icon, name)}
  <button type="button" tabindex="-1" {disabled} data-tip={name} aria-label={name}
    onpointerdown={(e) => hold(e, times)} onpointerup={release} onpointerleave={release} onpointercancel={release}>{@html icon}</button>
{/snippet}

<span class="kit step-field field-frame {own}" class:wide class:flat class:strong={none && strong} class:off={disabled} style:--chars={flat ? flatChars : chars}>
  {#if flat}{@render arrow(-1, ICONS.minus, ta('ui.decrease'))}{/if}
  {#if letter || icon}<span class="letter" aria-hidden="true">{#if icon}{@html icon}{:else}{letter}{/if}</span>{/if}
  <input type="text" inputmode="decimal" value={typing ?? shown} placeholder={empty} aria-label={label} data-tip={title ?? label} data-field={field} {disabled}
    oninput={(e) => { typing = e.target.value; oninput?.(typedNumber(typing)); }} onkeydown={onKey} onblur={commitTyped} />
  {#if unit && (!none || emptyNumber !== null)}<span class="unit" aria-hidden="true">{unit}</span>{/if}
  {#if flat}
    {@render arrow(1, ICONS.plus, ta('ui.increase'))}
  {:else}
    <span class="arrows">
      {@render arrow(1, ICONS.chevronUp, ta('ui.increase'))}
      {@render arrow(-1, ICONS.chevronDown, ta('ui.decrease'))}
    </span>
  {/if}
</span>

<style>
  .step-field {
    --urd-color-quiet: var(--urd-color-quiet-field);
    --arrows: 22px;
    flex: none;
    display: inline-flex;
    align-items: center;
    width: max(78px, calc(var(--arrows) + 14px + var(--chars) * 1ch));
    height: var(--urd-control);
    box-sizing: border-box;
    padding-left: 8px;
    font-size: var(--urd-text-body);
    color: var(--urd-color-text);
    background: var(--urd-color-well);
    border: 1px solid var(--urd-sunk-edge);
    border-radius: var(--urd-radius-control);
    box-shadow: var(--urd-shadow-sunk);
  }

  .step-field.wide {
    display: flex;
    flex: 1 1 0;
    width: 100%;
    min-width: 0;
  }

  .letter,
  .unit {
    flex: none;
    font-size: var(--urd-text-small);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    color: var(--urd-color-quiet);
  }

  .letter {
    display: grid;
  }

  .unit {
    padding-left: 3px;
  }

  .step-field input {
    flex: 1;
    width: 100%;
    min-width: 0;
    height: 100%;
    padding: 0;
    font: inherit;
    font-variant-numeric: tabular-nums;
    text-align: right;
    color: inherit;
    background: transparent;
    border: 0;
  }

  .strong input::placeholder {
    color: inherit;
  }

  .arrows {
    flex: none;
    align-self: stretch;
    display: grid;
    grid-template-rows: minmax(0, 1fr) minmax(0, 1fr);
    width: var(--arrows);
  }

  /* The two arrows stand close round the field's middle, each answering over its half of the height */
  .arrows button {
    display: flex;
    justify-content: center;
    min-width: 0;
    padding: 0;
    color: var(--urd-color-quiet);
    background: transparent;
    border: 0;
    cursor: pointer;
  }

  .arrows button:first-child { align-items: flex-end; }
  .arrows button:last-child { align-items: flex-start; }
  .arrows button:first-child :global(svg) { margin-bottom: -3.5px; }
  .arrows button:last-child :global(svg) { margin-top: -3.5px; }

  .arrows button:hover {
    color: var(--urd-color-text);
  }

  .step-field.off {
    --urd-color-quiet: currentColor;
    color: color-mix(in srgb, var(--urd-color-text) 45%, transparent);
    background: var(--urd-wash-1);
    border-color: var(--urd-wash-3);
    box-shadow: none;
  }

  .off .arrows button {
    color: inherit;
    cursor: default;
  }

  /* In a bar of tools: the number and its unit between a minus and a plus, its frame seen under the pointer and while it is typed in */
  .step-field.flat {
    --urd-color-quiet: color-mix(in srgb, var(--urd-color-text) 65%, transparent);
    justify-content: center;
    width: auto;
    height: 30px;
    padding: 0;
    font-weight: 600;
    background: transparent;
    border-color: transparent;
    border-radius: min(var(--urd-radius-control), 6px);
    box-shadow: none;
  }

  .step-field.flat:hover {
    background: var(--urd-wash-1);
  }

  .step-field.flat input {
    flex: none;
    width: calc(var(--chars) * 1ch);
    font-weight: inherit;
    text-align: center;
  }

  .step-field.flat .unit {
    padding: 0 0 0 .5ch;
    font: inherit;
    color: inherit;
  }

  .step-field.flat > button {
    display: grid;
    place-content: center;
    width: 20px;
    height: 100%;
    padding: 0;
    color: var(--urd-color-quiet);
    background: transparent;
    border: 0;
    border-radius: inherit;
    cursor: pointer;
  }

  .step-field.flat > button:hover {
    color: var(--urd-color-text);
    background: var(--urd-wash-2);
  }

  :global([data-admin-touch='on']) .step-field {
    --arrows: 32px;
    min-width: 96px;
  }

  :global([data-admin-touch='on']) .step-field.flat {
    height: 44px;
  }

  :global([data-admin-touch='on']) .step-field.flat > button {
    width: 44px;
  }
</style>
