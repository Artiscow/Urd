<script>
  /* Words to type, the field under the name. `missing` is what an empty field leaves undone, and `error` what is wrong. The rest it is given goes to the field. */
  // `note` stands quietly at the name's right. `need` says why the site needs the field filled in, behind a dot by the name.
  import Row from './Row.svelte';
  import TextField from './TextField.svelte';
  let { label, title = undefined, value = '', missing = '', need = '', error = '', note = '', ...field } = $props();
  const id = $props.id();
</script>

<Row over {label} {title} labelId="{id}-label" off={field.disabled} {missing} {need} {error} value={note} noteId="{id}-note">
  <TextField {value} aria-labelledby="{id}-label" aria-describedby={missing || error ? `${id}-note` : undefined} missing={Boolean(missing || need)} invalid={Boolean(error)} {...field} />
</Row>
