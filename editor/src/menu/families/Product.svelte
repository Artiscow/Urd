<script>
  /* The product block in the element menu: its Content and Design areas, and the settings it writes through the editor handle. */
  import { getContext } from 'svelte';
  import Button from '../../lib/kit/Button.svelte';
  import DropdownRow from '../../lib/kit/DropdownRow.svelte';
  import TextRow from '../../lib/kit/TextRow.svelte';
  import NumberRow from '../../lib/kit/NumberRow.svelte';
  import Fold from '../../lib/kit/Fold.svelte';
  import { pinnedNow } from '../pinned.js';
  import Setting from '../../lib/kit/Setting.svelte';
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../../lib/icons.js';
  import { makeGroupHelpers } from '../groups.js';
  import ShopLinks from '../ShopLinks.svelte';
  const ed = getContext('urd-editor');
  /** A fold counts the settings it holds now: one whose every setting stands in Pinned is left out, and one of a single setting is that setting alone. */
  const pinned = pinnedNow();
  const selectedBlock = $derived(ed.selectedBlock);
  const collectionIds = $derived(ed.collectionIds);
  const collectionsView = $derived(ed.collectionsView);
  const { setBlockProp, setBlockProps, addCollectionEntry, createCatalogForBlock } = ed;
  const { groupOf } = makeGroupHelpers(() => selectedBlock.props, setBlockProps);
  let { area } = $props();
</script>

{#if area === 'content'}
  {#snippet productCatalog()}
    <DropdownRow label={ta('blocks.collection')} title={ta('tip.product.source')} value={selectedBlock.props.collection ?? ''}
      options={[['', ta('common.choose')], ...collectionIds.filter((id) => collectionsView[id]?.kind === 'products').map((id) => [id, collectionsView[id]?.name ?? id])]}
      onchange={(v) => setBlockProp('collection', v || null)} />
    {#if selectedBlock.props.collection && collectionsView[selectedBlock.props.collection]?.kind === 'products'}
      <!-- The two actions stacked, each on one line across the column -->
      <span class="menu-stack">
        <Button icon={ICONS.plus} data-tip={ta('tip.product.addProduct')} onclick={() => addCollectionEntry(selectedBlock.props.collection)}>{ta('ui.addProduct')}</Button>
        <Button data-tip={ta('tip.product.editCatalog')} onclick={() => ed.openCollection(selectedBlock.props.collection)}>{ta('ui.editCatalog')}</Button>
      </span>
    {:else if !ed.collectionsUnavailable && !collectionIds.some((id) => collectionsView[id]?.kind === 'products')}
      <Button icon={ICONS.plus} data-tip={ta('tip.product.createCatalog')} onclick={createCatalogForBlock}>{ta('ui.createCatalog')}</Button>
    {/if}
    <Setting key="limit">
      <NumberRow label={ta('lbl.maxCount')} title={ta('tip.collection.limit')} min={0} max={100} value={selectedBlock.props.limit || null} empty={ta('common.all')} onchange={(v) => setBlockProp('limit', v ?? 0)} />
    </Setting>
  {/snippet}
  {#snippet productShop()}
    <ShopLinks from="product" />
    <Setting key="currency">
      <TextRow label={ta('lbl.currency')} title={ta('tip.product.currency')} value={selectedBlock.props.currency ?? 'kr'}
        onchange={(e) => setBlockProp('currency', e.target.value)} />
    </Setting>
  {/snippet}
  <Fold id="product-catalog" title={ta('group.catalog')} value={collectionsView[selectedBlock.props.collection]?.name ?? ta('common.choose')} group={groupOf('product-catalog', { limit: 0 })}>{@render productCatalog()}</Fold>
  <!-- The shop's own settings in its panel, and the word the prices are written with here -->
  <Fold id="product-shop" title={ta('group.siteShop')} value={selectedBlock.props.currency ?? 'kr'} group={groupOf('product-shop', { currency: 'kr' })}>{@render productShop()}</Fold>
{:else if area === 'style'}
  {#snippet productGrid()}
    <Setting key="columns" pin="columns">
      <NumberRow label={ta('lbl.columns')} title={ta('tip.product.columns')} min={0} max={6} value={selectedBlock.props.columns || null} empty={ta('common.auto')} onchange={(v) => setBlockProp('columns', v ?? 0)} />
    </Setting>
  {/snippet}
  <Fold id="product-grid" defaultOpen title={ta('group.grid')} value={selectedBlock.props.columns ? String(selectedBlock.props.columns) : ta('common.auto')}
    rows={pinned.left('columns')} group={groupOf('product-grid', { columns: 0 })}>{@render productGrid()}</Fold>
  <!-- How many lines each card's title and text show -->
  {#snippet productLines()}
    <Setting key="titleLines">
      <NumberRow label={ta('lbl.titleLines')} title={ta('tip.cards.titleLines')} min={0} max={10} value={selectedBlock.props.titleLines || null} empty={ta('common.all')} onchange={(v) => setBlockProp('titleLines', v || null)} />
    </Setting>
    <Setting key="textLines">
      <NumberRow label={ta('lbl.textLines')} title={ta('tip.cards.textLines')} min={0} max={10} value={selectedBlock.props.textLines || null} empty={ta('common.all')} onchange={(v) => setBlockProp('textLines', v || null)} />
    </Setting>
  {/snippet}
  <Fold id="product-lines" title={ta('group.textLines')} value={`${selectedBlock.props.titleLines || ta('common.all')} · ${selectedBlock.props.textLines || ta('common.all')}`}
    group={groupOf('product-lines', { titleLines: null, textLines: null })}>{@render productLines()}</Fold>
{/if}
