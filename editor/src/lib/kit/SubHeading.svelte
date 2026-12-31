<script>
  /* A small quiet heading over the rows that belong together inside a group, with what stands right after it (`aside`), as a «?». */
  let { text, title = undefined, aside = undefined } = $props();
</script>

<h4 class="kit row-sub" data-tip={title}>{text}{@render aside?.()}</h4>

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
