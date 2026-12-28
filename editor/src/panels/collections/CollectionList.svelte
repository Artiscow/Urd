<script>
  /* The site's collections as rows, each with its name, its kind and its count, the open one marked; and the form that makes a new collection under them. */
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../../lib/icons.js';
  import Button from '../../lib/kit/Button.svelte';
  import DropdownRow from '../../lib/kit/DropdownRow.svelte';
  import Row from '../../lib/kit/Row.svelte';
  import TextRow from '../../lib/kit/TextRow.svelte';
  import SubHeading from '../../lib/kit/SubHeading.svelte';
  import ErrorLine from '../../lib/kit/ErrorLine.svelte';

  const ed = getContext('urd-editor');
  let { selected = null, onselect } = $props();

  const KINDS = $derived([
    ['news', ta('collectionKind.news')],
    ['notices', ta('collectionKind.notices')],
    ['publications', ta('collectionKind.publications')],
    ['products', ta('collectionKind.products')],
    ['custom', ta('collectionKind.custom')],
  ]);

  /** A kind's name; a kind the panel does not know is shown as it is stored. */
  const kindLabel = (kind) => KINDS.find(([k]) => k === kind)?.[1] ?? kind ?? '';

  /** A new collection opens at once (its open request), so its first entry is one press away. */
  const create = () => ed.addCollection();
</script>

{#if ed.collectionsUnavailable}
  <ErrorLine text={ta('collections.unreadable')} />
{/if}
<div class="cl-collections">
  {#each ed.collectionIds as id (id)}
    {@const view = ed.collectionsView[id]}
    <Row raised arrow class="cl-collection" label={view?.name ?? id} hint="{kindLabel(view?.kind)} · {ta('collections.entryCount', { n: view?.entries.length ?? 0 })}"
      title={ta('tip.collections.pick')} data-collection-id={id} press={{ 'aria-current': selected === id ? 'true' : undefined }} onpress={() => onselect?.(id)} />
  {/each}
</div>
{#if !ed.collectionsUnavailable}
  {#if ed.collectionIds.length}<hr class="gridmenu-divider" />{/if}
  <SubHeading text={ta('ui.newCollection')} />
  <TextRow label={ta('lbl.newCollectionName')} title={ta('tip.collections.newName')} data-new-collection value={ed.newCollectionName} oninput={(e) => (ed.newCollectionName = e.target.value)} placeholder={ta('ph.collections.name')}
    onkeydown={(e) => e.key === 'Enter' && create()} />
  <DropdownRow label={ta('common.type')} title={ta('tip.collections.kind')} value={ed.newCollectionKind} options={KINDS} onchange={(v) => (ed.newCollectionKind = v)} />
  <Button icon={ICONS.plus} onclick={create} disabled={!ed.newCollectionName.trim()}>{ta('ui.createCollection')}</Button>
{/if}

<style>
  .cl-collections {
    display: grid;
    gap: 0.4rem;
  }
</style>
