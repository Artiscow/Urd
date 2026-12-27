<script>
  /* Words to type, the field under the name. `missing` is what an empty field leaves undone, and `error` what is wrong; the rest it is given goes to the field. */
  import Row from './Row.svelte';
  import TextField from './TextField.svelte';
  let { label, title = undefined, value = $bindable(''), missing = '', error = '', ...field } = $props();
  const id = $props.id();
</script>

<Row over {label} {title} labelId="{id}-label" off={field.disabled} {missing} {error} noteId="{id}-note">
  <TextField bind:value aria-labelledby="{id}-label" aria-describedby={missing || error ? `${id}-note` : undefined} missing={Boolean(missing)} invalid={Boolean(error)} {...field} />
</Row>
