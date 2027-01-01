<script>
  /* The form block's Content and Design areas in the element menu. */
  import { getContext } from 'svelte';
  import Dropdown from '../../lib/kit/Dropdown.svelte';
  import TextRow from '../../lib/kit/TextRow.svelte';
  import Fold from '../../lib/kit/Fold.svelte';
  import Setting from '../../lib/kit/Setting.svelte';
  import { ta } from '$engine/i18n.js';
  import ChoiceRow from '../../lib/kit/ChoiceRow.svelte';
  import SwitchRow from '../../lib/kit/SwitchRow.svelte';
  import ListEditor from '../../lib/kit/ListEditor.svelte';
  import TextField from '../../lib/kit/TextField.svelte';
  import { makeGroupHelpers } from '../groups.js';
  import { OPTION_TYPES, changedField, optionsFrom, optionsText } from '../form-fields.js';
  import { pinnedNow } from '../pinned.js';
  const ed = getContext('urd-editor');
  const selectedBlock = $derived(ed.selectedBlock);
  const { mutateBlock, setBlockProp, setBlockProps } = ed;
  const { groupOf } = makeGroupHelpers(() => selectedBlock.props, setBlockProps);
  /** A fold counts the settings it holds now: one of a single setting is that setting alone. */
  const pinned = pinnedNow();
  let { area } = $props();
  const mode = $derived((selectedBlock.props.mode ?? 'mailto') === 'endpoint' ? 'endpoint' : 'mailto');
  const modeOptions = () => [['mailto', ta('form.modeMailto')], ['endpoint', ta('form.modeEndpoint')]];

  /* The form's Content: send mode, recipient or endpoint, the fields with short random ids, and the texts; options only for the types that use them. */
  const FORM_FIELD_TYPES = ['text', 'email', 'tel', 'textarea', 'select', 'checkbox', 'radio', 'date'];
  const formFieldId = () => {
    const bytes = crypto.getRandomValues(new Uint8Array(3));
    return 'f' + [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
  };
  function setFormField(i, patch) {
    mutateBlock(`edit:${selectedBlock.blockId}:field${i}`, (b) => {
      b.props.fields[i] = changedField(b.props.fields[i], patch, () => [1, 2].map((n) => ta('form.newOption', { n })));
    });
  }
  function addFormField() {
    mutateBlock('form-field', (b) => {
      b.props.fields ??= []; b.props.fields.push({ id: formFieldId(), label: ta('form.newField'), type: 'text', required: false });
    });
  }
  function removeFormField(i) {
    mutateBlock('form-field', (b) => { b.props.fields.splice(i, 1); });
  }
  /** Moves a field from one place to another, as the list editor's drag and keys do. */
  function moveFormField(from, to) {
    mutateBlock('form-field', (b) => { b.props.fields.splice(to, 0, ...b.props.fields.splice(from, 1)); });
  }

</script>

{#if area === 'content'}
  {#snippet formSending()}
    <Setting key="mode" pin="sendMode">
      <ChoiceRow tabs label={ta('form.mode')} title={ta('form.modeTitle')} value={mode} options={modeOptions()} onchange={(v) => setBlockProp('mode', v)} />
    </Setting>
    {#if mode === 'endpoint'}
      <TextRow label={ta('form.endpoint')} title={ta('form.endpointNote')} value={selectedBlock.props.endpoint ?? ''} placeholder={ta('form.endpointPh')}
        onchange={(e) => setBlockProp('endpoint', e.target.value.trim())} />
    {:else}
      <TextRow label={ta('form.recipient')} title={ta('tip.form.recipient')} value={selectedBlock.props.recipient ?? ''} placeholder={ta('form.recipientPh')}
        onchange={(e) => setBlockProp('recipient', e.target.value.trim())} />
      <TextRow label={ta('form.subject')} title={ta('tip.form.subject')} value={selectedBlock.props.subject ?? ''} placeholder={ta('form.subjectPh')}
        onchange={(e) => setBlockProp('subject', e.target.value.trim())} />
    {/if}
  {/snippet}
  {#snippet formFields()}
    <!-- Each field as its name and its kind, whether it must be filled in, and the choices of a list -->
    <ListEditor items={selectedBlock.props.fields ?? []} label={ta('form.fields')} key={(field, i) => field.id ?? i}
      card={(field) => ({ name: field.label ?? '', detail: ta(`form.type${(field.type ?? 'text')[0].toUpperCase()}${(field.type ?? 'text').slice(1)}`) })}
      onmove={moveFormField} onremove={removeFormField} onadd={addFormField} addLabel={ta('form.addField')}>
      {#snippet row(field, i)}
        <span class="named">
          <TextField value={field.label} placeholder={ta('form.fieldNamePh')} aria-label={ta('form.fieldNamePh')}
            onchange={(e) => setFormField(i, { label: e.target.value.trim() || ta('form.fieldFallback') })} />
          <Dropdown value={field.type ?? 'text'}
            options={FORM_FIELD_TYPES.map((t) => [t, ta(`form.type${t[0].toUpperCase()}${t.slice(1)}`)])}
            onchange={(v) => setFormField(i, { type: v })} />
        </span>
        <SwitchRow label={ta('form.required')} title={ta('tip.form.required')} checked={field.required === true} onchange={(on) => setFormField(i, { required: on })} />
        {#if OPTION_TYPES.has(field.type)}
          <TextField lines={Math.max(2, (field.options ?? []).length)} value={optionsText(field.options)} placeholder={ta('form.optionsPh')} aria-label={ta('form.optionsPh')}
            onchange={(e) => setFormField(i, { options: optionsFrom(e.target.value) })} />
        {/if}
      {/snippet}
    </ListEditor>
  {/snippet}
  {#snippet formReceipt()}
    <TextRow label={ta('lbl.buttonText')} title={ta('tip.form.buttonText')} value={selectedBlock.props.submitLabel ?? ''} placeholder={ta('form.sendDefault')}
      onchange={(e) => setBlockProp('submitLabel', e.target.value.trim() || ta('form.sendDefault'))} />
    <!-- The receipt text shows after an endpoint send only; mailto mode says that the mail program has the message -->
    {#if mode === 'endpoint'}
      <TextRow label={ta('form.receipt')} title={ta('tip.form.receipt')} value={selectedBlock.props.successText ?? ''} placeholder={ta('form.thanksDefault')}
        onchange={(e) => setBlockProp('successText', e.target.value.trim() || ta('form.thanksDefault'))} />
    {/if}
  {/snippet}
  <Fold id="form-sending" title={ta('group.sending')} value={mode === 'endpoint' ? (selectedBlock.props.endpoint || ta('form.modeEndpoint')) : (selectedBlock.props.recipient || ta('form.modeMailto'))} rows={pinned.left('sendMode') + (mode === 'endpoint' ? 1 : 2)} group={groupOf('form-sending', { mode: 'mailto' })}>{@render formSending()}</Fold>
  <Fold id="form-fields" title={ta('form.fields')} value={String(selectedBlock.props.fields?.length ?? 0)}>{@render formFields()}</Fold>
  <!-- The receipt only after a send to an address of the site's own; with an email the button's words stand alone -->
  <Fold id="form-receipt" title={ta('group.buttonReceipt')} value={selectedBlock.props.submitLabel || ta('form.sendDefault')} rows={mode === 'endpoint' ? 2 : 1}>{@render formReceipt()}</Fold>
{/if}

<style>
  /* A field's name with its kind beside it */
  .named {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 7.5rem);
    gap: 6px;
  }
</style>
