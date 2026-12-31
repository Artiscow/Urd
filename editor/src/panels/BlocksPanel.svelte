<script>
  /* The Blocks panel: the palette of block types, the calendar designs, the images and galleries added with pictures, the plugin blocks and the saved templates. */
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { makeId } from '$engine/sections/presets.js';
  import { searchItemsAny } from '$engine/search-langs.js';
  import { searchLangs } from '../lib/search-langs.svelte.js';
  import { calDesignGroups } from '$engine/calendar-designs.js';
  import { ADDED_KEY, PALETTE_KINDS, addedKinds, firstKinds, noteKind, paletteGroupsFor } from '$engine/block-palette.js';
  import Button from '../lib/kit/Button.svelte';
  import Tile from '../lib/kit/Tile.svelte';
  import Fold from '../lib/kit/Fold.svelte';
  import MenuSearch from '../menu/MenuSearch.svelte';
  import SubHeading from '../lib/kit/SubHeading.svelte';
  import EmptyState from '../lib/kit/EmptyState.svelte';
  const ed = getContext('urd-editor');
  const activePanel = $derived(ed.activePanel);
  const bridge = $derived(ed.bridge);
  const iframeEl = $derived(ed.iframeEl);
  const pluginBlocks = $derived(ed.pluginBlocks);
  const templateIds = $derived(ed.templateIds);
  const templateStores = $derived(ed.templateStores);
  const viewMode = $derived(ed.viewMode);
  const { addCalendarDesign, buildBlock, compressMany, imageForBlock, reportUpload, requestPlacement, setStatus } = ed;

  /** The kinds added in this browser, from here and, by the storage they share, from the canvas's own menu. */
  let added = $state.raw(addedKinds());
  const first = $derived(firstKinds(ed.blocksFirst, added, ed.shopBlocksOn()));

  /** Counts an addition of one of the palette's kinds. */
  function noteAdded(kind) {
    noteKind(kind);
    added = addedKinds();
  }

  function addBlock(kind) {
    if (Object.hasOwn(PALETTE_KINDS, kind)) noteAdded(kind);
    requestPlacement(buildBlock(kind));
  }

  /** Adds a block whose Content panel is the field contract, a plugin's or a core block's, with its defaults. */
  function addPluginBlock(entry, extraProps = {}) {
    // Plain objects, which can be cloned and posted.
    const raw = $state.snapshot(entry);
    requestPlacement({
      id: makeId('blk'),
      type: raw.type,
      version: raw.version ?? 1,
      decor: false,
      props: { ...(raw.defaults ?? {}), ...$state.snapshot(extraProps) },
      animation: null,
      frames: { desktop: { x: 25, y: 40, w: 50, h: 260, z: 1, rot: 0 }, mobile: null },
    });
  }

  /* The block search in the panel, a flat hit list over the labels the panel shows. */
  let blockSearch = $state('');
  // The hits in every language: a typed query loads the other languages once, and the list runs again when they are in.
  const blockHits = $derived.by(() => {
    searchLangs.need(blockSearch);
    void searchLangs.ready;
    return searchItemsAny(panelBlockItems(), blockSearch, (item) => item.label);
  });

  function panelBlockItems() {
    // The palette's kinds in its order, the image and the gallery from pictures, then the calendar's views and designs.
    const items = [];
    for (const group of paletteGroupsFor(ed.shopBlocksOn())) {
      for (const kind of group.kinds) {
        const def = PALETTE_KINDS[kind];
        const label = ta(def.labelKey);
        if (def.files === 'one') items.push({ label, act: 'image' });
        else if (def.files === 'many') items.push({ label, act: 'galleryImages' });
        else if (def.action === 'designs') items.push({ label, act: 'designs' });
        else items.push({ label, act: 'block', kind });
      }
    }
    items.push(
      { label: `${ta('blocks.calendar')}: ${ta('calendar.viewCards')}`, act: 'block', kind: 'calendar-cards' },
      { label: `${ta('blocks.calendar')}: ${ta('calendar.viewMonth')}`, act: 'block', kind: 'calendar-month' },
      { label: `${ta('blocks.calendar')}: ${ta('calendar.viewNext')}`, act: 'block', kind: 'calendar-next' },
      { label: `${ta('blocks.calendar')}: ${ta('calendar.viewAgenda')}`, act: 'block', kind: 'calendar-agenda' },
      ...calDesignGroups().flatMap((group) => group.designs).filter((d) => d.id !== 'plain')
        .map((d) => ({ label: `${ta('blocks.calendar')}: ${ta(d.labelKey)}`, act: 'calendarDesign', design: d.id })),
    );
    for (const id of templateIds) {
      const tpl = templateStores[id]?.data?.mal;
      if (tpl?.kind === 'blocks') items.push({ label: tpl.name, act: 'template', id });
    }
    for (const entry of pluginBlocks) {
      if (entry.variants?.length) {
        for (const variant of entry.variants) {
          items.push({ label: `${entry.label}: ${variant.label}`, act: 'plugin', entry, props: variant.props });
        }
      } else {
        items.push({ label: entry.label, act: 'plugin', entry });
      }
    }
    return items;
  }

  function runPanelItem(item) {
    if (item.act === 'block') addBlock(item.kind);
    else if (item.act === 'calendarDesign') addCalendarDesign(item.design);
    else if (item.act === 'plugin') addPluginBlock(item.entry, item.props ?? {});
    else if (item.act === 'template') bridge?.sendInsertTemplate(item.id);
    else if (item.act === 'designs') ed.designPicker = { mode: 'add' };
  }

  /** + Image: compress to webp and put in the draft as a data URL.
   *  On publish it is materialized to a file in media/. */
  async function addImage(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const img = await imageForBlock(file);
    if (!img) return;
    noteAdded('image');

    // 30 % of the section wide, as tall as the image's aspect ratio makes it at the preview's width.
    const height = Math.round((img.height / img.width) * 0.3 * (iframeEl?.clientWidth ?? 1280));
    requestPlacement({
      id: makeId('blk'),
      type: 'image',
      version: 1,
      props: { src: img.src, alt: img.alt, fit: 'cover', radius: 'md', href: null },
      animation: null,
      frames: { desktop: { x: 4, y: 8, w: 30, h: Math.max(40, height), z: 1, rot: 0 }, mobile: null },
    });
    setStatus('');
  }

  /** "Gallery with images" in the palette: build the block pre-filled. */
  async function addGalleryBlock(event) {
    const files = [...(event.target.files ?? [])];
    event.target.value = '';
    if (!files.length) return;
    setStatus(ta('status.compressingImages'), 'busy');
    const { images, failed, unsafe } = await compressMany(files, 'gallery');
    if (!images.length) {
      reportUpload(0, failed, unsafe);
      return;
    }
    noteAdded('gallery-images');
    const block = buildBlock('gallery');
    block.props.images = images;
    requestPlacement(block);
    reportUpload(images.length, failed, unsafe);
  }
</script>

<svelte:window onstorage={(e) => { if (e.key === ADDED_KEY) added = addedKinds(); }} />

{#snippet tile(kind)}
  {@const def = PALETTE_KINDS[kind]}
  {#if def.files}
    <Tile icon={def.picture} files={{ accept: 'image/*', multiple: def.files === 'many', onchange: def.files === 'many' ? addGalleryBlock : addImage }} data-tip={ta(def.tipKey)}>{ta(def.labelKey)}</Tile>
  {:else if def.action === 'designs'}
    <Tile icon={def.picture} data-tip={ta(def.tipKey)} onclick={() => (ed.designPicker = { mode: 'add' })}>{ta(def.labelKey)}</Tile>
  {:else}
    <Tile icon={def.picture} data-tip={def.tipKey ? ta(def.tipKey) : undefined} onclick={() => addBlock(kind)}>{ta(def.labelKey)}</Tile>
  {/if}
{/snippet}

<div class="panel-body" class:locked={viewMode === 'mobile'}
  data-tip={viewMode === 'mobile' ? ta('tip.blocks.mobileLocked') : undefined}>
  <MenuSearch get={() => blockSearch} set={(v) => (blockSearch = v)} menu={false} label={ta('canvas.searchBlocks')} />
  {#if blockSearch.trim()}
    <!-- An active search shows a flat, ranked hit list instead of the groups. -->
    {#each blockHits as item (item.label)}
      {#if item.act === 'image'}
        <Button files={{ accept: 'image/*', onchange: addImage }} data-tip={ta('tip.webpAuto')}>{item.label}</Button>
      {:else if item.act === 'galleryImages'}
        <Button files={{ accept: 'image/*', multiple: true, onchange: addGalleryBlock }} data-tip={ta('tip.blocks.galleryImages')}>{item.label}</Button>
      {:else}
        <Button onclick={() => runPanelItem(item)}>{item.label}</Button>
      {/if}
    {:else}
      <EmptyState text={ta('canvas.searchEmpty')} />
    {/each}
  {:else}
  {#if first}
    <SubHeading text={ta(first.headingKey)} />
    <div class="tile-grid cols-3">{#each first.kinds as kind (kind)}{@render tile(kind)}{/each}</div>
  {/if}
  <!-- The palette's groups in the order the canvas's «+ New block» shares (block-palette.js), a picture and a name per entry; the shop's group while the shop is on -->
  {#each paletteGroupsFor(ed.shopBlocksOn()) as group (group.id)}
    <SubHeading text={ta(group.labelKey)} />
    <div class="tile-grid cols-3">
      {#each group.kinds as kind (kind)}
        {@render tile(kind)}
      {/each}
    </div>
  {/each}
  {#if templateIds.some((id) => templateStores[id]?.data?.mal?.kind === 'blocks')}
    {@const blockGroupTemplates = templateIds.filter((id) => templateStores[id]?.data?.mal?.kind === 'blocks')}
    <Fold id="templates" surface="blocks" title={ta('canvas.tabMyTemplates')} value={String(blockGroupTemplates.length)}>
      {#each blockGroupTemplates as id (id)}
        <Button data-tip={ta('canvas.insertGroup')} onclick={() => bridge?.sendInsertTemplate(id)}>{templateStores[id].data.mal.name}</Button>
      {/each}
    </Fold>
  {/if}
  {#if pluginBlocks.length}
    <Fold id="plugins" surface="blocks" title={ta('panel.plugins')} value={String(pluginBlocks.length)}>
      {#each pluginBlocks as entry (entry.type)}
        {#if entry.variants?.length}
          <Fold id={`plugin:${entry.type}`} surface="blocks" title={entry.label} value={String(entry.variants.length)}>
            {#each entry.variants as variant (variant.label)}
              <Button data-tip={ta('tip.blocks.fromPlugin', { plugin: entry.plugin })} onclick={() => addPluginBlock(entry, variant.props)}>{variant.label}</Button>
            {/each}
          </Fold>
        {:else}
          <Button data-tip={ta('tip.blocks.fromPlugin', { plugin: entry.plugin })} onclick={() => addPluginBlock(entry)}>{entry.label}</Button>
        {/if}
      {/each}
    </Fold>
  {/if}
  {/if}
</div>
