<script>
  /* A count or an exact size in the row kit: the label on the left and the number to type or step on the right. */
  import NumberField from '../kit/NumberField.svelte';
  let { label, title = undefined, ...field } = $props();
</script>

<div class="ctl-row row-number" data-tip={title}>
  <span class="row-label">{label}</span>
  <NumberField {label} {...field} />
</div>

<style>
  .row-number {
    font-size: var(--urd-text-body);
  }
</style>
