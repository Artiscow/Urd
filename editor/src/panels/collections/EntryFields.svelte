<script>
  /* One entry's fields in every layout of the Collections panel; `data-field` marks the fields a click on a card in the preview asks to focus. */
  import { getContext, tick } from 'svelte';
  import { drawPicture } from '$engine/picture.js';
  import { ta } from '$engine/i18n.js';
  import DatePicker from '../../lib/DatePicker.svelte';
  import LinkField from '../../lib/LinkField.svelte';
  import RichLine from '../../lib/RichLine.svelte';
  import { linkOf } from '../../lib/link-edit.js';
  import { sameColorName } from '../../lib/collection-layout.js';
  import { ICONS } from '../../lib/icons.js';
  import SwitchRow from '../../lib/rows/SwitchRow.svelte';
  import IconButton from '../../lib/rows/IconButton.svelte';
  import { collectionActions } from './actions.js';
  import SizePresets from './SizePresets.svelte';

  const ed = getContext('urd-editor');
  let { id, entry, kind } = $props();
  const act = collectionActions(ed);
  let root = $state(null);

  /** The entry as it stands now in its collection. */
  const current = () => ed.collectionsView[id]?.entries.find((e) => e.id === entry.id) ?? entry;

  /** The image editor on the entry's picture. */
  function editPicture() {
    ed.openPicture({ kind: 'entry', collection: id, entryId: entry.id });
  }

  /** A first picture for the entry, through the same checks as every upload, and then the editor on it. */
  async function addPicture(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const img = await ed.compressOrTrim(file, 'entry');
      act.setEntryField(id, entry.id, 'image', img.dataUrl);
      editPicture();
    } catch (err) {
      ed.setStatus(ed.imageErrorText(err), 'error');
    }
  }

  /** The thumbnail drawn as the page draws the picture: its fit, focus point, zoom, turn, look, adjustments and overlay, in its button's frame. */
  function drawThumb(img, style) {
    const draw = (s) => drawPicture(img.closest('.entry-image-edit') ?? img.parentElement, img, s ?? {});
    draw(style);
    return { update: draw };
  }

  /** The least or the most the buyer may order; an empty field leaves it open, and the other limit follows so the most is never under the least. */
  function setLimit(which, raw) {
    const q = { ...(current().quantity ?? {}) };
    const n = Math.trunc(Number(raw));
    if (raw === '' || !Number.isFinite(n)) delete q[which];
    else q[which] = Math.min(99, Math.max(1, n));
    if (q.min != null && q.max != null && q.min > q.max) {
      if (which === 'min') q.max = q.min;
      else q.min = q.max;
    }
    act.setEntryField(id, entry.id, 'quantity', q);
  }

  /** A new colour, its name field focused with the seed words selected, so typing names it. */
  function addColor() {
    act.addEntryColor(id, entry.id);
    tick().then(() => {
      const field = root?.querySelector('.entry-color input');
      field?.focus();
      field?.select();
    });
  }
</script>

{#snippet holdSwitch()}
  <!-- How «Add to basket» waits for the required choices: greyed and unpressable until they are made, or (off) asking for them when pressed -->
  <div class="entry-require entry-require-sub">
    <SwitchRow label={ta('lbl.disableUntilChosen')} title={ta('tip.entry.disableUntilChosen')} checked={entry.disableUntilChosen === true}
      onchange={(on) => act.setEntryField(id, entry.id, 'disableUntilChosen', on || '')} />
  </div>
{/snippet}

<div class="entry-body coll-entry" data-entry-id={entry.id} bind:this={root}>
  <div class="entry-title-field"><span aria-hidden="true">{ta('lbl.title')}</span>
    <RichLine value={entry.title} label={ta('lbl.title')} field="title" empty={ta('ui.untitled')} onchange={(html) => act.setEntryField(id, entry.id, 'title', html)} /></div>
  {#if kind !== 'products'}
    <div class="entry-fields">
      <span class="nav-body-label">{ta('lbl.date')}</span>
      <DatePicker value={entry.date ?? ''} title={ta('tip.entry.date')} onchange={(v) => act.setEntryField(id, entry.id, 'date', v)} />
    </div>
  {/if}
  <textarea rows="4" placeholder={ta('ph.collections.text')} data-tip={ta('lbl.text')} aria-label={ta('lbl.text')} data-field="text"
    value={entry.text ?? ''}
    onchange={(e) => act.setEntryField(id, entry.id, 'text', e.target.value)}></textarea>
  {#if kind !== 'products'}
    <LinkField scope="site" label={ta('lbl.link')} value={linkOf(entry)} placeholder={ta('ph.collections.href')}
      onchange={(link) => act.setEntryLink(id, entry.id, link)} />
  {/if}
  <!-- The picture large enough to tell what it shows, drawn as the page draws it; it opens the image editor, and so does the button beside it -->
  <div class="entry-image" class:empty={!entry.image}>
    {#if entry.image}
      <button type="button" class="entry-image-edit pic" data-tip={ta('tip.entry.editPicture')} aria-label={ta('tip.entry.editPicture')} onclick={editPicture}>
        <img class="entry-image-thumb" src={entry.image} alt="" use:drawThumb={entry.imageStyle} /></button>
      <span class="entry-image-actions">
        <button type="button" class="ghost" data-tip={ta('tip.entry.editPicture')} onclick={editPicture}>{ta('ui.editPicture')}</button>
      </span>
    {:else}
      <span class="entry-image-actions">
        <label class="ghost filepick" data-tip={ta('tip.entry.image')}>{ta('ui.addImage')}
          <input type="file" accept="image/*" onchange={addPicture} /></label>
      </span>
    {/if}
  </div>
  {#if entry.image}
    <!-- The picture's alt text, the same the image editor on the canvas shows -->
    <label data-tip={ta('tip.image.alt')} class="field-stack">{ta('lbl.altText')}
      <input value={entry.imageAlt ?? ''} placeholder={ta('ph.altText')}
        onchange={(e) => act.setEntryField(id, entry.id, 'imageAlt', e.target.value.trim())} /></label>
  {/if}
  {#if kind === 'products'}
    <!-- The product fields (the shop) on one grid, the names in a column of their own: price, member price and badge, then the sizes and the colours -->
    <div class="entry-fields">
      <span class="nav-body-label" data-tip={ta('tip.entry.price')}>{ta('lbl.price')}</span>
      <input type="number" min="0" step="0.01" value={entry.price ?? ''} data-field="price" data-tip={ta('tip.entry.price')} aria-label={ta('tip.entry.price')}
        onchange={(e) => act.setEntryField(id, entry.id, 'price', e.target.value === '' ? '' : Number(e.target.value))} />
      <span class="nav-body-label" data-tip={ta('tip.entry.memberPrice')}>{ta('lbl.memberPrice')}</span>
      <input type="number" min="0" step="0.01" value={entry.memberPrice ?? ''} data-tip={ta('tip.entry.memberPrice')} aria-label={ta('tip.entry.memberPrice')}
        onchange={(e) => act.setEntryField(id, entry.id, 'memberPrice', e.target.value === '' ? '' : Number(e.target.value))} />
      <span class="nav-body-label" data-tip={ta('tip.entry.badge')}>{ta('lbl.productBadge')}</span>
      <input value={entry.badge ?? ''} data-field="badge" data-tip={ta('tip.entry.badge')} aria-label={ta('tip.entry.badge')}
        onchange={(e) => act.setEntryField(id, entry.id, 'badge', e.target.value)} />
    </div>
    <!-- The sizes as chips, each read whole and taken away on its own, and a field that adds one or several divided by commas -->
    <SizePresets {id} {entry} label={ta('lbl.sizes')} tip={ta('tip.entry.sizes')} />
    {#if entry.sizes?.length}
      <!-- This product's buyer must choose a size before «Add to basket» -->
      <div class="entry-require">
        <SwitchRow label={ta('lbl.requireSize')} title={ta('tip.entry.requireSize')} checked={entry.requireSize === true}
          onchange={(on) => act.setEntryField(id, entry.id, 'requireSize', on || '')} />
      </div>
      {#if entry.requireSize === true}{@render holdSwitch()}{/if}
    {/if}
    <div class="field-frame entry-chips">
      {#each entry.sizes ?? [] as size, si (si)}
        <span class="entry-chip">{size}<button type="button" class="entry-chip-x danger" data-tip={ta('tip.entry.removeSize')} aria-label={ta('tip.entry.removeSize')}
          onclick={() => act.removeEntrySize(id, entry.id, si)}>{@html ICONS.bin}</button></span>
      {/each}
      <input class="entry-chip-add" placeholder={ta('ph.addSize')} data-tip={ta('tip.entry.sizes')} aria-label={ta('tip.entry.sizes')} data-field="sizes"
        onkeydown={(e) => { if (e.key === 'Enter') { e.preventDefault(); act.addEntrySizes(id, entry.id, e.currentTarget.value); e.currentTarget.value = ''; } }}
        onchange={(e) => { act.addEntrySizes(id, entry.id, e.currentTarget.value); e.currentTarget.value = ''; }} />
    </div>
    <!-- The colours: the switch and «+ Colour» first, then the colours, a new one at the top; each with its name, its picture and its removal -->
    <span class="nav-body-label entry-part" data-tip={ta('tip.entry.colors')}>{ta('lbl.colors')}</span>
    {#if entry.colors?.some((c) => c?.name)}
      <!-- This product's buyer must choose a colour before «Add to basket» -->
      <div class="entry-require">
        <SwitchRow label={ta('lbl.requireColor')} title={ta('tip.entry.requireColor')} checked={entry.requireColor === true}
          onchange={(on) => act.setEntryField(id, entry.id, 'requireColor', on || '')} />
      </div>
      <!-- The one grey-out switch stands under the first requirement that is on: here when the size asks for nothing -->
      {#if entry.requireColor === true && !(entry.sizes?.length && entry.requireSize === true)}{@render holdSwitch()}{/if}
    {/if}
    <button class="ghost action entry-add-color" data-tip={ta('tip.entry.colors')} data-field="colors" onclick={addColor}>{ta('ui.addColor')}</button>
    {#each entry.colors ?? [] as color, ci (ci)}
      {@const twice = sameColorName(entry.colors, ci)}
      <!-- A name another colour has too is marked: the page keeps the two apart, but a buyer reads the same words and the order names the colour by them -->
      <span class="entry-color" class:twice>
        <input value={color.name} placeholder={ta('ph.colorName')} data-tip={twice ? ta('tip.entry.colorTwice') : ta('tip.entry.colors')} aria-label={twice ? ta('tip.entry.colorTwice') : ta('tip.entry.colors')}
          aria-invalid={twice || undefined}
          onchange={(e) => act.setEntryColor(id, entry.id, ci, 'name', e.target.value)} />
        {#if twice}<span class="entry-color-warn" data-tip={ta('tip.entry.colorTwice')} role="img" aria-label={ta('tip.entry.colorTwice')}>{@html ICONS.warn}</span>{/if}
        <label data-tip={color.image ? ta('ui.changeImage') : ta('tip.entry.colorImage')} class="icon-btn ghost filepick entry-color-pick" aria-label={color.image ? ta('ui.changeImage') : ta('ui.addImage')}>
          {#if color.image}<img class="entry-color-thumb" src={color.image} alt="" />{:else}{@html ICONS.image}{/if}
          <input type="file" accept="image/*" onchange={(e) => act.setEntryColorImage(id, entry.id, ci, e)} />
        </label>
        <IconButton icon={ICONS.bin} danger label={ta('tip.entry.removeColor')} onclick={() => act.removeEntryColor(id, entry.id, ci)} />
      </span>
    {/each}
    <!-- The quantity the buyer types: off unless turned on; its least and most stand only while it is on, and each may stay empty -->
    <span class="nav-body-label entry-part" data-tip={ta('tip.entry.quantity')}>{ta('lbl.quantity')}</span>
    <div class="entry-require">
      <SwitchRow label={ta('lbl.buyerQuantity')} title={ta('tip.entry.quantity')} field="quantity" checked={Boolean(entry.quantity)}
        onchange={(on) => act.setEntryField(id, entry.id, 'quantity', on ? {} : '')} />
    </div>
    {#if entry.quantity}
      <div class="entry-fields entry-qty">
        <span class="nav-body-label" data-tip={ta('tip.entry.qtyMin')}>{ta('lbl.qtyMin')}</span>
        <input type="number" min="1" max="99" step="1" value={entry.quantity.min ?? ''} placeholder={ta('ph.qtyNoMin')} data-tip={ta('tip.entry.qtyMin')} aria-label={ta('tip.entry.qtyMin')}
          onchange={(e) => setLimit('min', e.target.value)} />
        <span class="nav-body-label" data-tip={ta('tip.entry.qtyMax')}>{ta('lbl.qtyMax')}</span>
        <input type="number" min="1" max="99" step="1" value={entry.quantity.max ?? ''} placeholder={ta('ph.qtyNoMax')} data-tip={ta('tip.entry.qtyMax')} aria-label={ta('tip.entry.qtyMax')}
          onchange={(e) => setLimit('max', e.target.value)} />
      </div>
    {/if}
  {/if}
</div>

<style>
  /* The thumbnail's frame, which clips the picture as the page's frame does (picture.js draws the zoom and the turn inside it) */
  .entry-image-edit {
    display: block;
    width: 7rem;
    aspect-ratio: 4 / 3;
    padding: 0;
    overflow: hidden;
    cursor: pointer;
    background: none;
    border: 1px solid var(--urd-wash-3);
    border-radius: 6px;
  }

  .entry-qty {
    padding-left: 0.9rem;
  }
</style>
