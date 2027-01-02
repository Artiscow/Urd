<script>
  /* The form block's Content area and one of its fields in the element menu. */
  import { getContext } from 'svelte';
  import DropdownRow from '../../lib/kit/DropdownRow.svelte';
  import TextRow from '../../lib/kit/TextRow.svelte';
  import Fold from '../../lib/kit/Fold.svelte';
  import Setting from '../../lib/kit/Setting.svelte';
  import { ta } from '$engine/i18n.js';
  import ChoiceRow from '../../lib/kit/ChoiceRow.svelte';
  import SwitchRow from '../../lib/kit/SwitchRow.svelte';
  import Entries from '../Entries.svelte';
  import Entry from '../Entry.svelte';
  import { FIELD_KINDS, fieldKind } from '../entries.js';
  import { makeGroupHelpers } from '../groups.js';
  import { OPTION_TYPES, changedField, optionsFrom, optionsText } from '../form-fields.js';
  import { pinnedNow } from '../pinned.js';
  const ed = getContext('urd-editor');
  const selectedBlock = $derived(ed.selectedBlock);
  const { mutateBlock, setBlockProp, setBlockProps } = ed;
  const { groupOf } = makeGroupHelpers(() => selectedBlock.props, setBlockProps);
  /** A fold counts the settings it holds now: one of a single setting is that setting alone. */
  const pinned = pinnedNow();
  /** `entry` is the place of the field drawn alone, with the area `entry`. */
  let { area, entry = null } = $props();
  const mode = $derived((selectedBlock.props.mode ?? 'mailto') === 'endpoint' ? 'endpoint' : 'mailto');
  const modeOptions = () => [['mailto', ta('form.modeMailto')], ['endpoint', ta('form.modeEndpoint')]];

  /* The form's Content: send mode, recipient or endpoint, the fields with short random ids, and the texts; options only for the types that use them. */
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
  /** Moves a field from one place to another, as the list's drag and keys do. */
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
    <Entries label={ta('form.fields')} onmove={moveFormField} onadd={addFormField} addLabel={ta('form.addField')} />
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
{:else if area === 'entry'}
  {@const field = selectedBlock.props.fields[entry]}
  <Entry onremove={removeFormField}>
    <TextRow label={ta('lbl.linkLabel')} value={field.label ?? ''} placeholder={ta('form.fieldFallback')}
      onchange={(e) => setFormField(entry, { label: e.target.value.trim() || ta('form.fieldFallback') })} />
    <DropdownRow label={ta('form.kind')} value={FIELD_KINDS.includes(field.type) ? field.type : 'text'} options={FIELD_KINDS.map((kind) => [kind, fieldKind(kind)])} onchange={(v) => setFormField(entry, { type: v })} />
    {#if OPTION_TYPES.has(field.type)}
      <TextRow label={ta('form.optionsPh')} lines={Math.max(2, (field.options ?? []).length)} value={optionsText(field.options)}
        onchange={(e) => setFormField(entry, { options: optionsFrom(e.target.value) })} />
    {/if}
    <SwitchRow label={ta('form.required')} title={ta('tip.form.required')} checked={field.required === true} onchange={(on) => setFormField(entry, { required: on })} />
  </Entry>
{/if}
