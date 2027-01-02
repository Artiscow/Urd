<script>
  /* A count or an exact size: the name at the left, and at the right the number to type or step. */
  // Where a number left out has a word of its own (`empty`), as «All», one that is set has the way back to it, outside a setting that has its own.
  import { historyState } from '../../state/history.svelte.js';
  import NumberField from './NumberField.svelte';
  import Row from './Row.svelte';
  let { label, title = undefined, aside = undefined, ...field } = $props();
  const back = $derived(field.empty && !field.disabled && (field.value ?? '') !== '' ? () => historyState.asOwnStep(() => field.onchange(null)) : undefined);
</script>

<Row {label} {title} {aside} off={field.disabled} {back}><NumberField class="in-row" {label} {...field} /></Row>

<style>
  /* The fields of rows under each other are of one width */
  :global(.step-field.in-row) {
    min-width: 98px;
  }
</style>
