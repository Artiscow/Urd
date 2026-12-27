<script>
  /* A count or an exact size: the name at the left, and at the right the number to type or step. */
  import NumberField from './NumberField.svelte';
  import Row from './Row.svelte';
  let { label, title = undefined, ...field } = $props();
</script>

<Row {label} {title} off={field.disabled}><NumberField class="in-row" {label} {...field} /></Row>

<style>
  /* The fields of rows under each other are of one width */
  :global(.step-field.in-row) {
    min-width: 98px;
  }
</style>
