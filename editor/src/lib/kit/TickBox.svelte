<script>
  /* A tick box where a list ticks its rows; `some` draws the dash of a box over rows of which some are ticked. */
  let { checked = $bindable(false), some = false, class: own = '', el = $bindable(null), ...rest } = $props();
</script>

<input type="checkbox" bind:this={el} bind:checked indeterminate={some} class="kit tick-box {own}" {...rest} />

<style>
  .tick-box {
    appearance: none;
    flex: none;
    position: relative;
    width: 18px;
    height: 18px;
    margin: 0;
    box-sizing: border-box;
    border: 1px solid var(--urd-color-edge);
    border-radius: min(var(--urd-radius-control), 4px);
    background: var(--urd-color-well);
    cursor: pointer;
    transition: background var(--urd-motion-state) ease, border-color var(--urd-motion-state) ease;
  }

  /* The mark lies over the whole box and is drawn in its middle: the icon set's tick, its frame moved to the tick's own middle, or a dash */
  .tick-box::after {
    content: '';
    position: absolute;
    inset: 0;
    background: var(--urd-color-accent-text);
    mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='-1 -0.75 18 18' fill='none' stroke='%23000' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M3.5 8.5l3 3 6-6.5'/%3E%3C/svg%3E") center / 100% 100% no-repeat;
    transform: scale(0);
    transition: transform var(--urd-motion-state) ease;
  }

  .tick-box:is(:checked, :indeterminate) {
    border-color: var(--urd-color-accent);
    background: var(--urd-color-accent);
  }

  .tick-box:is(:checked, :indeterminate)::after {
    transform: none;
  }

  .tick-box:indeterminate::after {
    mask: linear-gradient(currentColor 0 0) center / 8px 2px no-repeat;
  }

  .tick-box:disabled,
  .tick-box:disabled:is(:checked, :indeterminate) {
    border-color: var(--urd-wash-3);
    background: var(--urd-wash-2);
    cursor: default;
  }

  .tick-box:disabled::after {
    background: color-mix(in srgb, var(--urd-color-text) 45%, transparent);
  }

  @media (forced-colors: active) {
    .tick-box::after { background: CanvasText; }
    .tick-box:disabled { border-color: GrayText !important; }
    .tick-box:disabled::after { background: GrayText; }
  }

  @media (pointer: coarse) {
    .tick-box::before { content: ''; position: absolute; inset: calc((16px - 44px) / 2); }
  }
</style>
