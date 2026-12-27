<script>
  /**
   * Glyph and emoji picker: a button showing the chosen glyph that opens a menu of categories, recent glyphs first (the engine's glyphs.js).
   */
  import { lingering, menuMotion } from './motion.svelte.js';
  import { nativeAnchoring, anchorName, namePane } from '$engine/anchored.js';
  import { compressToWebp } from '$engine/imageTools.js';
  import { GLYPH_CATEGORIES, readRecentGlyphs, saveRecentGlyph, readRecentIcons, saveRecentIcon } from '$engine/glyphs.js';
  import { ICON_CATEGORIES, ICON_LIBRARY, iconSvg } from '$engine/icons.js';
  import { ta } from '$engine/i18n.js';
  import { matchAny } from '$engine/search-langs.js';
  import { searchLangs } from './search-langs.svelte.js';
  import { cellWalker } from './cell-walk.js';
  import { tick } from 'svelte';
  import { pictureEditorState } from '../state/picture-editor.svelte.js';
  import { ICONS } from './icons.js';
  import { zoomOf } from './chrome-zoom.js';

  let { value = '★', icon = null, image = null, label = ta('gp.pickGlyph'), onpick, onicon, onimage, iconsOnly = false, onremove = undefined, removeLabel = undefined, blank = undefined } = $props();

  const native = nativeAnchoring();
  const anchor = anchorName('urd-gp');
  const popId = anchor.slice(2);

  let recent = $state([]);
  let recentIcons = $state([]);
  let rootEl = $state(null);
  let popEl = $state(null);
  let fileEl = $state(null);
  let open = $state(false);
  /** The picker stays drawn while the closing pop-up fades out (app.css). */
  const drawn = lingering(() => open);
  let pos = $state({ top: 0, left: 0 });
  let query = $state('');
  let searchEl = $state(null);
  /** The search field takes the focus as the picker opens, so a word can be typed at once. */
  const takeFocus = (el) => { el.focus({ preventScroll: true }); };
  /** The arrows walk the cells from the search field and Enter takes the marked one (cell-walk.js). */
  const walker = cellWalker(() => [...(searchEl?.closest('.gp-pop')?.querySelectorAll('.gp-grid .gp-cell') ?? [])]);

  /** The hits of a typed search: the icons by their id and name, the glyphs by their category's name or the glyph itself, in any language (search-langs.js). */
  const hits = $derived.by(() => {
    const q = query.trim();
    if (!q) return null;
    searchLangs.need(q);
    void searchLangs.ready;
    const icons = onicon ? ICON_CATEGORIES.flatMap(([, ids]) => ids).filter((id) => matchAny(`${id} ${ta(ICON_LIBRARY[id].labelKey)}`, q)) : [];
    const glyphs = iconsOnly ? [] : GLYPH_CATEGORIES.flatMap(([name, list]) => (matchAny(ta(name), q) ? list.split(' ') : list.split(' ').filter((g) => g === q)));
    return { icons, glyphs };
  });

  // A typed search marks its first hit, so Enter takes the cell the eye sees; an emptied field marks none.
  $effect(() => {
    const shown = hits;
    tick().then(() => (shown ? walker.markFirst() : walker.mark(null)));
  });

  /** The popover's toggle event drives the open state in the anchored branch. */
  function readRecents() {
    recent = readRecentGlyphs();
    recentIcons = onicon ? readRecentIcons().filter((id) => ICON_LIBRARY[id]) : [];
  }

  function onToggle(e) {
    open = e.newState === 'open';
    namePane(rootEl, open);
    if (open) { readRecents(); query = ''; }
  }

  function closePicker() {
    if (native) popEl?.hidePopover();
    open = false;
  }

  function openPicker() {
    readRecents();
    query = '';
    const r = rootEl.getBoundingClientRect();
    // Placed on screen, the card's own size zoomed with the chrome, and set in its own px.
    const z = zoomOf(rootEl);
    const W = 292 * z;
    const H = 380 * z;
    const left = Math.max(8, Math.min(r.right - W, window.innerWidth - W - 8));
    const top = r.bottom + H + 8 > window.innerHeight ? Math.max(8, r.top - H - 8) : r.bottom + 6;
    pos = { top: top / z, left: left / z };
    open = true;
  }

  function pick(glyph) {
    saveRecentGlyph(glyph);
    onpick?.(glyph);
    closePicker();
  }

  function pickIcon(id) {
    saveRecentIcon(id);
    onicon?.(id);
    closePicker();
  }

  async function uploadOwn(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      // The image editor opens on a still picture of the file (also from an animated one) to frame it as a square; «Done» hands back the icon baked at 256 px.
      const img = await compressToWebp(file, undefined, { still: true });
      const deliver = onimage;
      pictureEditorState.openPicture({ kind: 'glyph', source: { src: img.dataUrl }, onbaked: (dataUrl) => deliver?.(dataUrl) });
    } catch (error) {
      console.warn('Urd: the icon could not be read', error);
    }
    closePicker();
  }

  // Both branches close on a window blur, since a click in the preview never reaches this document.
  // The JS branch also closes on a click outside or Escape.
  $effect(() => {
    if (!open) return;
    const onBlur = () => closePicker();
    window.addEventListener('blur', onBlur);
    if (native) return () => window.removeEventListener('blur', onBlur);
    const onDown = (e) => {
      if (rootEl && !rootEl.contains(e.target)) open = false;
    };
    const onKey = (e) => {
      if (e.key === 'Escape') open = false;
    };
    const onScroll = (e) => {
      if (rootEl && e.target instanceof Node && !rootEl.contains(e.target)) open = false;
    };
    document.addEventListener('pointerdown', onDown, true);
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('scroll', onScroll, true);
    return () => {
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('pointerdown', onDown, true);
      document.removeEventListener('keydown', onKey, true);
      document.removeEventListener('scroll', onScroll, true);
    };
  });
</script>

<span class="gp" bind:this={rootEl}>
  <button type="button" class="gp-swatch" data-tip={label} aria-label={label}
    popovertarget={native ? popId : undefined} style={native ? `anchor-name: ${anchor}` : undefined}
    onclick={native ? undefined : () => (open ? (open = false) : openPicker())}>
    {#if image}<img class="gp-own" src={image} alt={ta('gp.ownIcon')} />
    {:else if icon && ICON_LIBRARY[icon]}<span class="gp-svg">{@html iconSvg(icon)}</span>
    {:else if !value && blank}<span class="gp-svg">{@html blank}</span>
    {:else}{value || '★'}{/if}
  </button>
  <!-- The file field stands outside the pop-up: the file dialog takes the window's focus, which closes the picker and takes its contents away before a file is chosen -->
  {#if onimage}
    <input type="file" accept="image/*" hidden bind:this={fileEl} onchange={uploadOwn} />
  {/if}
  {#if onremove}
    <button type="button" class="gp-remove danger" data-tip={removeLabel} aria-label={removeLabel} onclick={() => onremove()}>{@html ICONS.bin}</button>
  {/if}
  {#if native}
    <div class="gp-pop gp-anchored" id={popId} popover="auto" bind:this={popEl}
      style="position-anchor: {anchor}" ontoggle={onToggle}>
      {#if drawn.shown}
        {@render pickerBody()}
      {/if}
    </div>
  {:else if open}
    <div class="gp-pop" style="top: {pos.top}px; left: {pos.left}px" transition:menuMotion>
      {@render pickerBody()}
    </div>
  {/if}
</span>

{#snippet pickerBody()}
      {#if onimage}
        <button type="button" class="gp-upload" onclick={() => fileEl.click()}>{@html ICONS.upload}<span>{ta('gp.upload')}</span></button>
      {/if}
      <input class="gp-search" type="search" placeholder={ta('gp.search')} aria-label={ta('gp.search')} bind:value={query} bind:this={searchEl} onkeydown={(e) => walker.onKey(e)} {@attach takeFocus} />
      {#if hits}
        {#if !hits.icons.length && !hits.glyphs.length}
          <p class="gp-hint">{ta('gp.noHits')}</p>
        {/if}
        <div class="gp-grid">
          {#each hits.icons as id (id)}
            <button type="button" class="gp-cell gp-cell-icon" data-tip={ta(ICON_LIBRARY[id].labelKey)} aria-label={ta(ICON_LIBRARY[id].labelKey)}
              class:active={id === icon} aria-pressed={id === icon}
              onclick={() => pickIcon(id)}><span class="gp-svg">{@html iconSvg(id)}</span></button>
          {/each}
          {#each hits.glyphs as glyph (glyph)}
            <button type="button" class="gp-cell" class:active={glyph === value} aria-pressed={glyph === value} onclick={() => pick(glyph)}>{glyph}</button>
          {/each}
        </div>
      {:else}
      {#if recent.length || recentIcons.length}
        <div class="gp-group">{ta('common.recent')}</div>
        <div class="gp-grid">
          {#each recentIcons as id (id)}
            <button type="button" class="gp-cell gp-cell-icon" data-tip={ta(ICON_LIBRARY[id].labelKey)} aria-label={ta(ICON_LIBRARY[id].labelKey)}
              class:active={id === icon} aria-pressed={id === icon}
              onclick={() => pickIcon(id)}><span class="gp-svg">{@html iconSvg(id)}</span></button>
          {/each}
          {#if !iconsOnly}
            {#each recent as glyph (glyph)}
              <button type="button" class="gp-cell" onclick={() => pick(glyph)}>{glyph}</button>
            {/each}
          {/if}
        </div>
      {/if}
      {#if onicon}
        {#each ICON_CATEGORIES as [name, ids] (name)}
          <div class="gp-group">{ta(name)}</div>
          <div class="gp-grid">
            {#each ids as id (id)}
              <button type="button" class="gp-cell gp-cell-icon" data-tip={ta(ICON_LIBRARY[id].labelKey)} aria-label={ta(ICON_LIBRARY[id].labelKey)}
                class:active={id === icon} aria-pressed={id === icon}
                onclick={() => pickIcon(id)}><span class="gp-svg">{@html iconSvg(id)}</span></button>
            {/each}
          </div>
        {/each}
      {/if}
      {#if !iconsOnly}
        {#each GLYPH_CATEGORIES as [name, glyphs] (name)}
          <div class="gp-group">{ta(name)}</div>
          <div class="gp-grid">
            {#each glyphs.split(' ') as glyph (glyph)}
              <button type="button" class="gp-cell" class:active={glyph === value} aria-pressed={glyph === value}
                onclick={() => pick(glyph)}>{glyph}</button>
            {/each}
          </div>
        {/each}
      {/if}
      {/if}
{/snippet}

<style>
  .gp {
    position: relative;
    display: inline-flex;
  }

  .gp-swatch {
    width: 2.2rem;
    height: 2.2rem;
    padding: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 1.1rem;
    color: var(--urd-color-text);
    border: 1px solid var(--urd-color-edge);
    border-radius: 6px;
    background: var(--urd-wash-2);
    cursor: pointer;
  }

  /* The mark's removal: the bin on the removal's red every removal draws (app.css .icon-btn.danger), small on the button's top right corner */
  .gp-remove {
    --urd-line: currentColor;
    --urd-line-in: -3px;
    position: absolute;
    top: -6px;
    right: -6px;
    z-index: 1;
    width: 18px;
    height: 18px;
    min-height: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0;
    line-height: 1;
    color: var(--urd-color-on-danger);
    background: var(--urd-color-danger);
    border: 1px solid var(--urd-color-danger-edge);
    border-radius: 50%;
    cursor: pointer;
  }

  .gp-remove:hover {
    background: var(--urd-color-danger-hover);
    border-color: var(--urd-color-danger-edge-hover);
  }


  .gp-pop {
    position: fixed;
    z-index: 500;
    width: 292px;
    max-height: 380px;
    overflow-y: auto;
    color: inherit;
    background: var(--urd-color-surface);
    border: 1px solid var(--urd-wash-4);
    border-radius: 10px;
    box-shadow: var(--urd-shadow-menu);
    padding: 8px;
  }

  /* The anchored branch: under the button, right edges aligned, flipped by the browser when it does not fit. */
  @supports (anchor-name: --a) {
    .gp-anchored {
      inset: auto;
      margin: 6px 0 0;
      top: anchor(bottom);
      /* Right edges aligned with the swatch, kept inside the pane it stands in (--urd-pane, named by namePane while open). */
      left: clamp(calc(anchor(--urd-pane left, 0px) + 8px), calc(anchor(right) - 292px), calc(anchor(--urd-pane right, calc(100vw / var(--urd-zoom-here))) - 300px));
    }

    .gp-anchored:not(:popover-open) {
      display: none;
    }

    @supports (position-try-fallbacks: flip-block) {
      .gp-anchored {
        position-try-fallbacks: flip-block;
      }
    }
  }

  .gp-search {
    width: 100%;
    margin-bottom: 6px;
    padding: 6px 9px;
    border: 1px solid var(--urd-wash-4);
    border-radius: 7px;
    background: var(--urd-wash-1);
    color: inherit;
    font: inherit;
    font-size: var(--urd-text-small);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }

  .gp-group {
    font-size: var(--urd-text-small);
    font-weight: 600;
    letter-spacing: var(--urd-small-track);
    color: var(--urd-color-quiet);
    padding: 8px 2px 4px;
    word-spacing: var(--urd-small-word);
  }

  .gp-grid {
    display: grid;
    grid-template-columns: repeat(8, 1fr);
    gap: 2px;
  }

  .gp-cell {
    border: 1px solid transparent;
    border-radius: 6px;
    background: transparent;
    font-size: 17px;
    line-height: 1;
    padding: 5px 0;
    cursor: pointer;
    text-align: center;
    /* Buttons do not inherit the text colour; this keeps glyphs and SVG icons in the menu's text colour. */
    color: var(--urd-color-text);
  }

  .gp-cell:hover {
    background: var(--urd-wash-3);
  }

  .gp-cell.active {
    border-color: var(--urd-color-accent);
    background: color-mix(in srgb, var(--urd-color-accent) 16%, transparent);
  }

  /* Drawn SVG icons from the engine's library: fixed cell size, colored by the text */
  .gp-cell-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 5px 0;
  }

  /* Every drawing fills the same square in the middle of the button, whatever size its own markup names */
  .gp-svg {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 17px;
    height: 17px;
  }

  .gp-svg :global(svg) {
    width: 100%;
    height: 100%;
  }

  .gp-own {
    width: 1.5rem;
    height: 1.5rem;
    object-fit: contain;
    border-radius: 4px;
  }

  /* The own picture's upload, first in the picker: a full-width button in the search field's frame */
  .gp-upload {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    margin-bottom: 6px;
    padding: 7px 9px;
    border: 1px solid var(--urd-color-edge);
    border-radius: 7px;
    background: var(--urd-wash-2);
    color: inherit;
    font: inherit;
    font-size: var(--urd-text-small);
    font-weight: 600;
    cursor: pointer;
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }

  .gp-upload:hover {
    background: var(--urd-wash-4);
    border-color: var(--urd-color-quiet);
  }

  .gp-hint {
    margin: 6px 2px 0;
    font-size: var(--urd-text-small);
    color: var(--urd-color-quiet);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }
</style>
