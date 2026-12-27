<script>
  /* What is on or off: the name at the left and the switch at the right, the whole row pressed. A switch goes back by a press, so the row holds no way back. */
  import Row from './Row.svelte';
  import Switch from './Switch.svelte';
  let { label, title = undefined, checked, onchange, disabled = false, lead = undefined, field = undefined } = $props();
</script>

<Row as="label" class="row-switch" {label} {title} {lead} off={disabled} wayBack={false}>
  <Switch {checked} {disabled} data-field={field} onchange={(e) => onchange(e.currentTarget.checked)} />
</Row>

<style>
  :global(.row-switch:not(.off)) {
    cursor: pointer;
  }

  /* The keyboard's focus frames the row, and beside a pin the switch alone */
  :global(.row-switch:has(input:focus-visible)) {
    outline: 2px solid var(--urd-color-focus);
    outline-offset: -2px;
  }

  :global(.row-switch input:focus-visible) {
    outline: none !important;
  }

  :global(.pin-line:has(> .menu-pin) > .row-switch:has(input:focus-visible)) {
    outline: none;
  }

  :global(.pin-line:has(> .menu-pin) > .row-switch input:focus-visible) {
    outline: 2px solid var(--urd-color-focus) !important;
  }
</style>
