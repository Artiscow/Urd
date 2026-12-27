<script>
  /* A small quiet heading over the rows that belong together inside a group. */
  let { text, title = undefined } = $props();
</script>

<h4 class="kit row-sub" data-tip={title}>{text}</h4>

<style>
  .row-sub {
    margin: 0;
    padding: 6px 8px 0;
    font-size: var(--urd-text-small);
    font-weight: 600;
    line-height: 1.4;
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    color: var(--urd-color-quiet);
  }
</style>
