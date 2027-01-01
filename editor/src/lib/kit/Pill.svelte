<script>
  /* A mark in words after a name, in an outline, that says what holds for the setting or the group: its `icon`, its words, and its tooltip. */
  let { icon, tip = undefined, children } = $props();
</script>

<span class="kit pill" data-tip={tip}>{@html icon}{@render children()}</span>

<style>
  .pill {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    --urd-icon: 12px;
    padding: 2px 8px;
    font-size: var(--urd-text-small);
    font-weight: 400;
    line-height: 1.3;
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    border: 1px solid var(--urd-color-edge);
    border-radius: 999px;
  }
</style>
