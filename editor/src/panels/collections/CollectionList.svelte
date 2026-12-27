<script>
  /* The site's collections as rows, each with its name, its kind and its count, the open one marked; and the form that makes a new collection under them. */
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import DropdownRow from '../../lib/kit/DropdownRow.svelte';
  import TextRow from '../../lib/kit/TextRow.svelte';
  import SubHeading from '../../lib/kit/SubHeading.svelte';
  import ErrorLine from '../../lib/rows/ErrorLine.svelte';
  import { adminIcon } from '$engine/admin-icons.js';

  const ed = getContext('urd-editor');
  let { selected = null, onselect } = $props();

  const NEXT_ICON = adminIcon('chevronRight');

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
    <button type="button" class="cl-collection" class:selected={selected === id} data-collection-id={id} data-tip={ta('tip.collections.pick')}
      aria-current={selected === id ? 'true' : undefined} onclick={() => onselect?.(id)}>
      <span class="cl-collection-words">
        <span class="cl-collection-name">{view?.name ?? id}</span>
        <span class="cl-collection-meta">{kindLabel(view?.kind)} · {ta('collections.entryCount', { n: view?.entries.length ?? 0 })}</span>
      </span>
      <span class="cl-next" aria-hidden="true">{@html NEXT_ICON}</span>
    </button>
  {/each}
</div>
{#if !ed.collectionsUnavailable}
  {#if ed.collectionIds.length}<hr class="gridmenu-divider" />{/if}
  <SubHeading text={ta('ui.newCollection')} />
  <TextRow label={ta('lbl.newCollectionName')} title={ta('tip.collections.newName')} data-new-collection value={ed.newCollectionName} oninput={(e) => (ed.newCollectionName = e.target.value)} placeholder={ta('ph.collections.name')}
    onkeydown={(e) => e.key === 'Enter' && create()} />
  <DropdownRow label={ta('common.type')} title={ta('tip.collections.kind')} value={ed.newCollectionKind} options={KINDS} onchange={(v) => (ed.newCollectionKind = v)} />
  <button class="ghost action" onclick={create} disabled={!ed.newCollectionName.trim()}>{ta('ui.createCollection')}</button>
{/if}

<style>
  .cl-collections {
    display: grid;
    gap: 0.4rem;
  }

  .cl-collection {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    padding: 0.6rem 0.7rem;
    font: inherit;
    color: inherit;
    text-align: left;
    cursor: pointer;
    background: color-mix(in srgb, currentColor 3%, transparent);
    --urd-color-quiet: var(--urd-color-quiet-field);
    border: 1px solid color-mix(in srgb, currentColor 12%, transparent);
    border-radius: 8px;
  }

  .cl-collection:hover {
    border-color: color-mix(in srgb, currentColor 28%, transparent);
  }

  /* The open collection: a faint accent surface and border, never a line at the edge */
  .cl-collection.selected {
    border-color: var(--urd-color-accent);
    background: color-mix(in srgb, var(--urd-color-accent) 14%, transparent);
    --urd-color-quiet: var(--urd-color-quiet-chosen);
  }

  .cl-collection-words {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 0.15rem;
    min-width: 0;
  }

  .cl-collection-name {
    overflow: hidden;
    font-size: 0.9rem;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  .cl-collection-meta {
    font-size: var(--urd-text-small);
    color: var(--urd-color-quiet);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }

  .cl-next {
    display: inline-flex;
    opacity: 0.6;
  }
</style>
