<script>
  /* A switch for what is on or off, sunk while it is off. Whatever else it is given goes to the box itself. */
  let { checked = $bindable(false), class: own = '', el = $bindable(null), ...rest } = $props();
</script>

<input type="checkbox" role="switch" bind:this={el} bind:checked class="kit switch {own}" {...rest} />

<style>
  /* Round, and square where «Corners» is None */
  .switch {
    appearance: none;
    flex: none;
    position: relative;
    width: 34px;
    height: 20px;
    margin: 0;
    box-sizing: border-box;
    border: 1px solid var(--urd-color-edge);
    border-radius: calc(var(--urd-radius-control) * 2);
    background: var(--urd-color-well);
    box-shadow: var(--urd-shadow-sunk);
    cursor: pointer;
    transition: background var(--urd-motion-state) ease, border-color var(--urd-motion-state) ease;
  }

  .switch::after {
    content: '';
    position: absolute;
    top: 2px;
    left: 2px;
    width: 14px;
    height: 14px;
    border-radius: inherit;
    background: var(--urd-color-quiet);
    transition: transform var(--urd-motion-state) ease, background var(--urd-motion-state) ease;
  }

  .switch:checked {
    border-color: var(--urd-color-accent);
    background: var(--urd-color-accent);
    box-shadow: none;
  }

  .switch:checked::after {
    background: var(--urd-color-accent-text);
    transform: translateX(14px);
  }

  .switch:disabled,
  .switch:disabled:checked {
    border-color: var(--urd-wash-3);
    background: var(--urd-wash-2);
    box-shadow: none;
    cursor: default;
  }

  .switch:disabled::after,
  .switch:disabled:checked::after {
    background: color-mix(in srgb, var(--urd-color-text) 45%, transparent);
  }

  @media (forced-colors: active) {
    .switch:disabled { border-color: GrayText !important; }
    .switch:disabled::after { background: GrayText !important; }
  }

  @media (pointer: coarse) {
    .switch::before { content: ''; position: absolute; inset: calc((18px - 44px) / 2) calc((32px - 44px) / 2); }
  }
</style>
