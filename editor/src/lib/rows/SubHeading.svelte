<script>
  /* A part inside a fold, in the row kit: a small heading over the rows that belong to it. */
  let { text, title = undefined } = $props();
</script>

<h4 class="row-sub" data-tip={title}>{text}</h4>

<style>
  .row-sub {
    margin: 0.35rem 0 0;
    font-size: var(--urd-text-small);
    font-weight: 600;
    letter-spacing: var(--urd-small-track);
    opacity: 0.65;
    word-spacing: var(--urd-small-word);
  }
</style>
