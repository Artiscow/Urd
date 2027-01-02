<script>
  /* The gallery block in the element menu: its Content and Design areas and one of its pictures, and the settings it writes through the editor handle. */
  import { getContext } from 'svelte';
  import Button from '../../lib/kit/Button.svelte';
  import ChoiceRow from '../../lib/kit/ChoiceRow.svelte';
  import TextRow from '../../lib/kit/TextRow.svelte';
  import SwitchRow from '../../lib/kit/SwitchRow.svelte';
  import SliderRow from '../../lib/kit/SliderRow.svelte';
  import NumberRow from '../../lib/kit/NumberRow.svelte';
  import ColourRow from '../../lib/kit/ColourRow.svelte';
  import Entries from '../Entries.svelte';
  import Entry from '../Entry.svelte';
  import Fold from '../../lib/kit/Fold.svelte';
  import Setting from '../../lib/kit/Setting.svelte';
  import { GRID_VIEWS, MOSAIC_ROW, POLAROID_TILT, galleryView as blockGalleryView } from '$engine/gallery-model.js';
  import { slugify } from '$engine/imageTools.js';
  import { ta } from '$engine/i18n.js';
  import { ribbonReaches, ribbonReach } from '../options.js';
  import { ICONS } from '../../lib/icons.js';
  import LinkRow from '../../lib/kit/LinkRow.svelte';
  import { linkOf } from '../../lib/link-edit.js';
  import { menu } from '../state.svelte.js';
  import { makeGroupHelpers } from '../groups.js';
  const ed = getContext('urd-editor');

  /** The image editor on one of the gallery's pictures, with its tile's shape and size as the preview draws it (the first tile showing that picture). */
  function editGalleryPicture(i) {
    const tile = ed.iframeEl?.contentDocument?.querySelector(`[data-block-id="${selectedBlock.blockId}"] .urd-gallery-edit[data-index="${i}"]`);
    const w = tile?.offsetWidth ?? 0;
    const h = tile?.offsetHeight ?? 0;
    ed.openPicture({ kind: 'gallery', sectionId: selectedBlock.sectionId, blockId: selectedBlock.blockId, index: i, frameRatio: h ? w / h : 0, frameWidth: w, frameHeight: h });
  }
  const selectedBlock = $derived(ed.selectedBlock);
  const { mutateBlock, compressOrTrim, imageErrorText, setStatus, setBlockProp, setBlockProps, setBlockFrame, addGalleryImages, moveGalleryImage, removeGalleryImage, setGalleryImageField, setGalleryImageLink, themeSwatches, newSeed } = ed;
  const { groupChanged, groupOf } = makeGroupHelpers(() => selectedBlock.props, setBlockProps);
  /** `entry` is the place of the picture drawn alone, with the area `entry`. */
  let { area, entry = null } = $props();

  /** Another picture in this one's place: it keeps its description and its link, and the framing made for the old one goes. */
  async function replacePicture(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const { blockId } = selectedBlock;
    const at = entry;
    const old = selectedBlock.props.images[at]?.src;
    try {
      const img = await compressOrTrim(file, 'gallery');
      // The picture is set only where it was asked for, however long the file took.
      if (selectedBlock?.blockId !== blockId || selectedBlock.props.images[at]?.src !== old) return;
      mutateBlock(`edit:${blockId}:img${at}-src`, (b) => {
        b.props.images[at] = { ...b.props.images[at], src: img.dataUrl, alt: b.props.images[at].alt || slugify(file.name).replaceAll('-', ' '), style: {} };
      });
    } catch (err) {
      setStatus(imageErrorText(err), 'error');
    }
  }
</script>

{#if area === 'content'}
  {#snippet galleryImages()}
    <Entries label={ta('group.images')} onmove={moveGalleryImage} files={{ accept: 'image/*', multiple: true, onchange: addGalleryImages }} addLabel={ta('ui.addImages')} addTip={ta('tip.gallery.addImages')} />
    <!-- What a press on a picture does: the lightbox, as on the image block -->
    <Setting key="lightbox">
      <SwitchRow label={ta('lbl.lightbox')} title={ta('tip.lightbox')} checked={selectedBlock.props.lightbox !== false} onchange={(on) => setBlockProp('lightbox', on)} />
    </Setting>
  {/snippet}
  <Fold id="gallery-images" defaultOpen title={ta('group.images')} value={ta('menu.imageCount', { n: selectedBlock.props.images?.length ?? 0 })}
    group={groupOf('gallery-images', { lightbox: true })}>{@render galleryImages()}</Fold>
{:else if area === 'style'}
  {@const gview = blockGalleryView(selectedBlock.props.view)}
  <!-- The chosen design's own settings under the design row, then the corners every design has -->
  {#snippet galleryLook()}
    {#if gview === 'ribbon'}
      <Setting key="width">
        <ChoiceRow label={ta('lbl.ribbonWidth')} value={ribbonReach(selectedBlock.props.width)} options={ribbonReaches()} onchange={(v) => setBlockProp('width', v)} />
      </Setting>
      <!-- The band: one row, or a second one running the other way -->
      <Setting key="rows">
        <ChoiceRow label={ta('lbl.ribbonRows')} value={String(selectedBlock.props.rows ?? 1)}
          options={[['1', ta('opt.ribbonRows.one')], ['2', ta('opt.ribbonRows.two')]]}
          onchange={(v) => setBlockProp('rows', Number(v))} />
      </Setting>
      <Setting key="direction">
        <ChoiceRow label={ta('lbl.ribbonDirection')} value={selectedBlock.props.direction ?? 'left'}
          options={[['left', ta('opt.ribbonDir.left')], ['right', ta('opt.ribbonDir.right')]]}
          onchange={(v) => setBlockProp('direction', v)} />
      </Setting>
      <Setting key="speed">
        <SliderRow label={ta('lbl.ribbonSpeed')} title={ta('tip.ribbon.speed')} value={selectedBlock.props.speed ?? 60} min={10} max={300} step={5}
          oninput={(v) => setBlockProp('speed', v)} />
      </Setting>
      <!-- The band fills the block's box, so its height is the frame's -->
      <SliderRow label={ta('lbl.ribbonHeight')} title={ta('tip.ribbon.bandHeight')} value={selectedBlock.frame.h} min={60} max={800} step={10}
        unit="px" oninput={(v) => setBlockFrame('h', v)} />
    {/if}
    <!-- The three views that are grids of tiles share the columns -->
    {#if GRID_VIEWS.includes(gview)}
      <Setting key="columns" pin="columns">
        <NumberRow label={ta('lbl.columns')} title={ta('tip.gallery.columns')} value={selectedBlock.props.columns ?? 3} min={1} max={6} onchange={(v) => setBlockProp('columns', v)} />
      </Setting>
    {/if}
    {#if gview === 'ribbon' || GRID_VIEWS.includes(gview)}
      <Setting key="gap">
        <SliderRow label={ta('lbl.imageGap')} title={ta('tip.gallery.gap')} value={selectedBlock.props.gap ?? 12} min={0} max={32} step={2}
          unit="px" oninput={(v) => setBlockProp('gap', v)} />
      </Setting>
    {/if}
    {#if gview === 'ribbon'}
      <Setting key="pauseOnHover">
        <SwitchRow label={ta('lbl.ribbonPause')} title={ta('tip.ribbon.pause')} checked={selectedBlock.props.pauseOnHover !== false} onchange={(on) => setBlockProp('pauseOnHover', on)} />
      </Setting>
      <Setting key="pause">
        <ChoiceRow label={ta('lbl.bandPause')} title={ta('tip.ribbon.pauseMode')} value={selectedBlock.props.pause ?? 'button'}
          options={[['button', ta('opt.bandPause.button')], ['touch', ta('opt.bandPause.touch')]]}
          onchange={(v) => setBlockProp('pause', v)} />
      </Setting>
      <Setting key="fade">
        <SwitchRow label={ta('lbl.ribbonFade')} title={ta('tip.ribbon.fade')} checked={selectedBlock.props.fade !== false} onchange={(on) => setBlockProp('fade', on)} />
      </Setting>
    {/if}
    {#if gview === 'mosaic'}
      <Setting key="rowHeight">
        <SliderRow label={ta('lbl.galleryRowHeight')} title={ta('tip.gallery.rowHeight')} value={selectedBlock.props.rowHeight ?? MOSAIC_ROW.dflt} min={MOSAIC_ROW.min} max={MOSAIC_ROW.max} step={10}
          unit="px" oninput={(v) => setBlockProp('rowHeight', v)} />
      </Setting>
      <Button icon={ICONS.shuffle} data-tip={ta('tip.gallery.shuffleMosaic')} onclick={() => setBlockProp('seed', newSeed())}>{ta('ui.shufflePhotos')}</Button>
    {/if}
    {#if gview === 'polaroid'}
      <Setting key="tilt">
        <SliderRow label={ta('lbl.polaroidTilt')} title={ta('tip.gallery.tilt')} value={selectedBlock.props.tilt ?? POLAROID_TILT.dflt} min={POLAROID_TILT.min} max={POLAROID_TILT.max} step={1}
          unit="°" oninput={(v) => setBlockProp('tilt', v)} />
      </Setting>
      <!-- A new lean only where the cards lean at all -->
      {#if (selectedBlock.props.tilt ?? POLAROID_TILT.dflt) > 0}
        <Button icon={ICONS.shuffle} data-tip={ta('tip.gallery.shuffleTilt')} onclick={() => setBlockProp('seed', newSeed())}>{ta('ui.shufflePhotos')}</Button>
      {/if}
      <Setting key="frameColor" source="theme">
        <ColourRow label={ta('lbl.frameColor')} title={ta('tip.gallery.frameColor')} value={selectedBlock.props.frameColor || '#ffffff'} tokens={themeSwatches()} allowClear
          onchange={(hex) => setBlockProp('frameColor', hex ?? '')} />
      </Setting>
      <Setting key="captions">
        <SwitchRow label={ta('lbl.galleryCaptions')} title={ta('tip.gallery.captions')} checked={selectedBlock.props.captions === true} onchange={(on) => setBlockProp('captions', on)} />
      </Setting>
    {/if}
    {#if gview === 'slides'}
      <Setting key="interval">
        <NumberRow label={ta('lbl.secondsPerImage')} title={ta('tip.gallery.interval')} value={selectedBlock.props.interval ?? 5} min={2} max={60} unit="s" onchange={(v) => setBlockProp('interval', v)} />
      </Setting>
    {/if}
    <Setting key="radius">
      <ChoiceRow label={ta('group.corners')} title={ta('tip.gallery.radius')} value={selectedBlock.props.radius ?? ''}
        options={[['', ta('common.none')], ['sm', ta('opt.size.sm')], ['md', ta('opt.radius.md')]]}
        onchange={(v) => setBlockProp('radius', v || null)} />
    </Setting>
  {/snippet}
  {@const lookDefaults = { columns: 3, gap: 12, interval: 5, width: 'canvas', rows: undefined, direction: undefined, speed: undefined, pauseOnHover: undefined, pause: undefined, fade: undefined, rowHeight: undefined, tilt: undefined, frameColor: undefined, captions: undefined, radius: 'md' }}
  {@const lookN = groupChanged(lookDefaults)}
  <!-- The carousel has only the corners; a grid with its columns pinned keeps the gap and the corners -->
  <Fold id="gallery-look" title={ta('group.appearance')} value={lookN ? ta('menu.changed', { n: lookN }) : ta('menu.standard')}
    rows={gview === 'carousel' ? 1 : undefined} group={groupOf('gallery-look', lookDefaults)}>{@render galleryLook()}</Fold>
{:else if area === 'entry'}
  {@const img = selectedBlock.props.images[entry]}
  <Entry onremove={removeGalleryImage}>
    <img class="picture" src={img.src} alt="" />
    <TextRow label={ta('lbl.altText')} title={ta('tip.gallery.alt')} value={img.alt ?? ''} placeholder={ta('ph.altShows')} missing={img.alt ? '' : ta('menu.noAlt')}
      onchange={(e) => setGalleryImageField(entry, 'alt', e.target.value)} />
    <LinkRow label={ta('lbl.link')} value={linkOf(img)} placeholder={ta('link.type')} onchange={(link) => setGalleryImageLink(entry, link)} />
    <div class="acts">
      <Button icon={ICONS.pencil} data-tip={ta('tip.image.openEditor')} onclick={() => editGalleryPicture(entry)}>{ta('canvas.bar.editImage')}</Button>
      <Button files={{ accept: 'image/*', onchange: replacePicture }}>{ta('ui.replaceImage')}</Button>
    </div>
  </Entry>
{/if}

<style>
  .picture {
    display: block;
    width: calc(100% - 16px);
    max-height: 200px;
    margin: 0 8px;
    object-fit: cover;
    border-radius: min(var(--urd-radius-control), 8px);
  }

  .acts {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    padding: 2px 8px;
  }
</style>
