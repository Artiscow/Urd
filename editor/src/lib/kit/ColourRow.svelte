<script>
  /* A colour: the name at the left, and at the right the colour's own name and a small swatch of it; the row opens the picker under it. */
  // Outside a setting the row's way back is to no colour, where a colour may be left out (`allowClear`).
  import { ta } from '$engine/i18n.js';
  import ColorPicker from './ColorPicker.svelte';
  import { historyState } from '../../state/history.svelte.js';
  import Row from './Row.svelte';
  let { label, title = undefined, value, tokens = [], allowClear = false, none = ta('common.none'), newSets = true, opaque = false, onchange } = $props();
</script>

<ColorPicker {value} {tokens} {label} {newSets} {opaque} {onchange}>
  {#snippet trigger({ press, name, colour })}
    <Row {label} {title} value={colour ? name : none} {press} back={allowClear && value ? () => historyState.asOwnStep(() => onchange('')) : undefined}>
      {#snippet end()}<span class="swatch" class:empty={!colour} style:background={colour}></span>{/snippet}
    </Row>
  {/snippet}
</ColorPicker>

<style>
  .swatch {
    flex: none;
    width: 22px;
    height: 22px;
    border-radius: min(var(--urd-radius-control), 5px);
    box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--urd-color-text) 26%, transparent);
  }

  .swatch.empty {
    box-shadow: inset 0 0 0 1px var(--urd-color-edge);
  }

  /* The swatch keeps its own colour in forced colours, since it is what is drawn */
  @media (forced-colors: active) {
    .swatch {
      forced-color-adjust: none;
    }
  }
</style>
