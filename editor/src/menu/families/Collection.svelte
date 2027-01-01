<script>
  /* The collection block in the element menu: its Content and Design areas, and the settings it writes through the editor handle. */
  import { getContext } from 'svelte';
  import DropdownRow from '../../lib/kit/DropdownRow.svelte';
  import SwitchRow from '../../lib/kit/SwitchRow.svelte';
  import NumberRow from '../../lib/kit/NumberRow.svelte';
  import Fold from '../../lib/kit/Fold.svelte';
  import Setting from '../../lib/kit/Setting.svelte';
  import { ta } from '$engine/i18n.js';
  import { blockSources } from '../../lib/collection-layout.js';
  import { makeGroupHelpers } from '../groups.js';
  const ed = getContext('urd-editor');
  const selectedBlock = $derived(ed.selectedBlock);
  const collectionIds = $derived(ed.collectionIds);
  const collectionsView = $derived(ed.collectionsView);
  /** The collections this block can show: one of products stays only where the block already shows it. */
  const sources = $derived(blockSources(collectionIds, collectionsView, selectedBlock.props.collection));
  const { setBlockProp, setBlockProps } = ed;
  const { groupOf } = makeGroupHelpers(() => selectedBlock.props, setBlockProps);
  let { area } = $props();
</script>

{#if area === 'content'}
  {#snippet collectionSource()}
    <DropdownRow label={ta('blocks.collection')} title={ta('tip.collection.source')} value={selectedBlock.props.collection ?? ''}
      options={[['', ta('common.choose')], ...sources.map((id) => [id, collectionsView[id]?.name ?? id])]}
      onchange={(v) => setBlockProp('collection', v || null)} />
    <Setting key="limit" pin="limit">
      <NumberRow label={ta('lbl.maxCount')} title={ta('tip.collection.limit')} min={0} max={100} value={(selectedBlock.props.limit ?? 6) || null} empty={ta('common.all')} onchange={(v) => setBlockProp('limit', v ?? 0)} />
    </Setting>
    <!-- An archive always stands with the newest year first -->
    {#if selectedBlock.props.view !== 'archive'}
      <Setting key="newestFirst">
        <SwitchRow label={ta('lbl.newestFirst')} title={ta('tip.collection.newestFirst')} checked={selectedBlock.props.newestFirst !== false} onchange={(on) => setBlockProp('newestFirst', on)} />
      </Setting>
    {/if}
  {/snippet}
  <Fold id="collection-source" defaultOpen title={ta('group.source')} value={collectionsView[selectedBlock.props.collection]?.name ?? ta('common.choose')} group={groupOf('collection-source', { limit: 6, newestFirst: true })}>{@render collectionSource()}</Fold>
{:else if area === 'style'}
  <!-- How many lines each entry's title and text show -->
  {#snippet collectionLines()}
    <Setting key="titleLines">
      <NumberRow label={ta('lbl.titleLines')} title={ta('tip.cards.titleLines')} min={0} max={10} value={selectedBlock.props.titleLines || null} empty={ta('common.all')} onchange={(v) => setBlockProp('titleLines', v || null)} />
    </Setting>
    <Setting key="textLines">
      <NumberRow label={ta('lbl.textLines')} title={ta('tip.cards.textLines')} min={0} max={10} value={selectedBlock.props.textLines || null} empty={ta('common.all')} onchange={(v) => setBlockProp('textLines', v || null)} />
    </Setting>
  {/snippet}
  <Fold id="collection-lines" title={ta('group.textLines')} value={`${selectedBlock.props.titleLines || ta('common.all')} · ${selectedBlock.props.textLines || ta('common.all')}`}
    group={groupOf('collection-lines', { titleLines: null, textLines: null })}>{@render collectionLines()}</Fold>
{/if}
