<script>
  /* The slim tab a column at the window's right edge folds to: the whole strip brings the column back. */
  import { ICONS } from '../icons.js';
  let { label, class: own = '', onclick, ...rest } = $props();
</script>

<button type="button" class="kit fold-tab {own}" data-tip={label} aria-label={label} {onclick} {...rest}>{@html ICONS.awayLeft}</button>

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
</style>
