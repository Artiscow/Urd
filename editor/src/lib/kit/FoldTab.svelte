<script>
  /* The slim tab a column at the window's right edge folds to: the whole strip brings the column back. */
  // With `low` it is what a strip under the top bar folds to: a low tab on the bar's edge that drops a little under the pointer.
  import { ICONS } from '../icons.js';
  let { label, low = false, class: own = '', onclick, ...rest } = $props();
</script>

<button type="button" class="kit fold-tab {own}" class:low data-tip={label} aria-label={label} {onclick} {...rest}>{@html low ? ICONS.chevronDown : ICONS.awayLeft}</button>

<style>
  .fold-tab {
    display: grid;
    flex: none;
    place-items: start center;
    width: 26px;
    padding: 14px 0 0;
    line-height: 0;
    color: var(--urd-color-quiet);
    cursor: pointer;
    background: var(--urd-color-surface);
    border: 0;
    border-left: 1px solid var(--urd-wash-2);
  }

  :global([data-admin-touch='on']) .fold-tab {
    width: 44px;
  }

  .fold-tab:hover {
    color: var(--urd-color-text);
  }

  .fold-tab.low {
    place-items: end center;
    width: 30px;
    height: 12px;
    box-sizing: border-box;
    padding: 0;
    overflow: hidden;
    border: 1px solid var(--urd-wash-4);
    border-top: 0;
    border-radius: 0 0 min(var(--urd-radius-control), 6px) min(var(--urd-radius-control), 6px);
    transition: height var(--urd-motion-state) ease, box-shadow var(--urd-motion-state) ease, border-color var(--urd-motion-state) ease;
  }

  .fold-tab.low > :global(svg) {
    margin-bottom: -3px;
  }

  .fold-tab.low:hover {
    height: 20px;
    border: 1px solid var(--urd-float-edge);
    border-top: 0;
    box-shadow: var(--urd-shadow-menu);
  }

  :global([data-admin-touch='on']) .fold-tab.low {
    width: 52px;
    height: 24px;
  }

  @media (prefers-reduced-motion: reduce) {
    .fold-tab.low { transition: none; }
  }
</style>
