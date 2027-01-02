<script>
  /* More than three choices, or long ones: the name, and the dropdown under it, or at its right with `inline`; `stay` keeps the list open. */
  import Dropdown from './Dropdown.svelte';
  import Row from './Row.svelte';
  let { label, title = undefined, value, options, onchange, disabled = false, inline = false, stay = false, need = '', aside = undefined, other = '' } = $props();
  const id = $props.id();
</script>

<Row over={!inline} {label} {title} labelId="{id}-label" off={disabled} {need} {aside}>
  <Dropdown {value} {options} {onchange} {disabled} {stay} {other} fit={inline} labelledby="{id}-label" />
</Row>
