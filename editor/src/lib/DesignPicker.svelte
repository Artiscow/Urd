<script>
  /**
   * The design picker: every design of a choice with its picture by family, the marked one drawn live in a preview.
   * `onpick(id)` applies and `onclose` leaves.
   */
  import { ta } from '$engine/i18n.js';
  import { fadingDialog, dialogOut } from './motion.svelte.js';
  import ChosenTick from './ChosenTick.svelte';
  import { matchAny } from '$engine/search-langs.js';
  import { searchLangs } from './search-langs.svelte.js';
  import { keepScroll } from './scroll-place.js';
  import { adminIcon } from '$engine/admin-icons.js';

  let { source, site = null, page = null, plugins = [], collections = null, place = null, onpick, onclose } = $props();
  /** Where the list was left for this kind of design (lib/scroll-place.js). */
  const listPlace = $derived(place ? `picker:${place}` : null);

  let query = $state('');
  let view = $state('');
  let chosen = $state(source.initial);
  /** The design under the mouse, shown in the marked one's place while it rests there. */
  let hovered = $state(null);
  let hoverTimer = 0;
  /** The design the preview and the description show: the one under the mouse, else the marked one. */
  const shown = $derived(hovered ?? chosen);
  let broken = $state(new Set());
  let iframeEl = $state(null);
  let paneW = $state(0);
  let previewReady = $state(false);
  let previewH = $state(600);
  let searchEl = $state(null);
  let dialogEl = $state(null);
  // A press that both starts and ends on the dialog outside its card leaves the picker; a drag out of the card does not.
  let downOnBackdrop = false;

  // A design is found by its words in any language (search-langs.js); a typed query loads the other languages once, and the list runs again when they are in.
  const matches = (d) => (!source.filters || !view || source.filters.match(d, view)) && (!query.trim() || matchAny(source.searchText(d), query));
  $effect(() => searchLangs.need(query));
  const families = $derived.by(() => {
    void searchLangs.ready;
    return source.families().map((f) => ({ ...f, designs: f.designs.filter(matches) })).filter((f) => f.designs.length);
  });
  const count = $derived(families.reduce((n, f) => n + f.designs.length, 0));
  const chosenDef = $derived(source.def(chosen));
  const shownDef = $derived(source.def(shown));
  const scale = $derived(paneW ? Math.min(1, paneW / source.previewWidth) : 0.4);

  // A native modal dialog over the whole editor, with Escape as its cancel.
  $effect(() => {
    if (dialogEl && !dialogEl.open) dialogEl.showModal();
    searchEl?.focus();
  });

  const post = (msg) => iframeEl?.contentWindow?.postMessage(msg, location.origin);

  /** The preview's height follows the drawn block's bottom, read whenever the block changes size. */
  /** The element the preview is measured by and watched for: the drawn block, or what the source points at (the footer). */
  const drawn = (doc) => (doc ? (source.findEl ? source.findEl(doc) : doc.querySelector(`.urd-block[data-block-id="${source.blockId}"]`)) : null);

  function measure() {
    const doc = iframeEl?.contentDocument;
    const block = drawn(doc);
    if (!block) return;
    const bottom = Math.max(block.getBoundingClientRect().bottom, source.extraBottom?.(doc) ?? 0) + (doc.defaultView?.scrollY ?? 0);
    // A block keeps a little of its page under it; a source that shows what ends the page (the footer) asks for none (`room`).
    const next = Math.max(160, Math.ceil(bottom + (source.room ?? 24)));
    if (next !== previewH) previewH = next;
  }

  let watcher = null;
  let watched = null;
  /** Watches the drawn block's size with the preview window's own observer: each draw's new block, or a lasting element (`stays`) afresh at each draw. */
  function watchPreview() {
    watcher?.disconnect();
    watcher = null;
    if (source.stays) watched = null;
    const win = iframeEl?.contentWindow;
    if (!win?.ResizeObserver) return;
    let tries = 0;
    const find = () => {
      const block = drawn(win.document);
      if (block && block !== watched) {
        watched = block;
        watcher = new win.ResizeObserver(measure);
        watcher.observe(block);
        measure();
        source.afterDraw?.(win, block, (el) => {
          watcher?.observe(el);
          measure();
        });
      } else if (tries++ < 300) {
        win.requestAnimationFrame(find);
      }
    };
    find();
  }

  function sendPreview() {
    // A source whose design is the site's (the footer) sends the site anew with the choice.
    if (source.siteVaries && site) post({ type: 'urd-site', site: source.previewSite(site, shown) });
    post({ type: 'urd-preview-full', pageId: 'design-picker', page: source.previewPage(shown, page, site) });
    watchPreview();
  }

  /** The preview's handshake, from this picker's own iframe alone (the editor's bridge hears only its own). */
  function onMessage(event) {
    if (event.origin !== location.origin || event.source !== iframeEl?.contentWindow) return;
    if (event.data?.type !== 'urd-ready') return;
    // The preview shows the design alone, without the site's bars unless the source shows them, and the page in it never scrolls.
    const doc = iframeEl?.contentDocument;
    if (doc && !doc.getElementById('design-picker-style')) {
      const style = doc.createElement('style');
      style.id = 'design-picker-style';
      style.textContent = `.urd-nav, #urd-announce, .urd-nav-announce${source.showsToTop ? '' : ', .urd-totop'}${source.showsFooter ? '' : ', #urd-footer'} { display: none !important; } html { overflow: hidden !important; scrollbar-gutter: auto !important; }`;
      doc.head.appendChild(style);
    }
    if (site) post({ type: 'urd-site', site: source.previewSite(site, shown) });
    if (plugins.length) post({ type: 'urd-plugins', enabled: plugins });
    if (collections) post({ type: 'urd-collections', collections });
    post({ type: 'urd-viewport', mode: source.viewport });
    post({ type: 'urd-chrome', visible: false });
    // The effect below sends the page once the preview is ready, and again at every choice.
    previewReady = true;
  }

  $effect(() => {
    shown;
    if (previewReady) sendPreview();
  });

  /** The design the mouse is on its way to show. */
  let hoverNext = null;

  /** A mouse moving over a design shows it after a moment; a touch or a pen leaves the preview to the press. */
  function hoverSoon(id, event) {
    if (event && event.pointerType !== 'mouse') return;
    if (id === hoverNext) return;
    hoverNext = id;
    clearTimeout(hoverTimer);
    hoverTimer = setTimeout(() => (hovered = id), id === null ? 60 : 140);
  }

  $effect(() => () => clearTimeout(hoverTimer));

  /** The keys take the preview back from the mouse: what they mark is what is shown, until the mouse moves again. */
  function dropHover() {
    clearTimeout(hoverTimer);
    hoverNext = null;
    hovered = null;
  }

  /** The arrow keys move the mark and the focus between tiles as they stand on screen, Home and End to the ends; Enter on the marked tile applies it. */
  function tileKeys(event, id) {
    if (event.key === 'Enter' && id === chosen) {
      event.preventDefault();
      pick(id);
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') dropHover();
    const keys = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'];
    if (!keys.includes(event.key)) return;
    const tiles = [...(dialogEl?.querySelectorAll('.dp-tile') ?? [])];
    const here = tiles.indexOf(event.currentTarget);
    if (here < 0) return;
    let next = null;
    if (event.key === 'ArrowLeft') next = tiles[here - 1];
    else if (event.key === 'ArrowRight') next = tiles[here + 1];
    else if (event.key === 'Home') next = tiles[0];
    else if (event.key === 'End') next = tiles.at(-1);
    else {
      const from = event.currentTarget.getBoundingClientRect();
      const down = event.key === 'ArrowDown';
      const middle = (r) => r.left + r.width / 2;
      // The nearest row in the direction pressed, then the tile in it nearest the middle of this one.
      const rows = tiles.map((t) => [t, t.getBoundingClientRect()]).filter(([, r]) => (down ? r.top > from.bottom - 2 : r.bottom < from.top + 2));
      if (rows.length) {
        const rowTop = down ? Math.min(...rows.map(([, r]) => r.top)) : Math.max(...rows.map(([, r]) => r.top));
        const row = rows.filter(([, r]) => Math.abs(r.top - rowTop) < 4);
        next = row.reduce((best, cur) => (Math.abs(middle(cur[1]) - middle(from)) < Math.abs(middle(best[1]) - middle(from)) ? cur : best))[0];
      }
    }
    event.preventDefault();
    if (!next) return;
    next.focus();
    next.scrollIntoView({ block: 'nearest' });
    dropHover();
    chosen = next.dataset.id;
  }

  /** From the search field the down arrow goes to the marked tile, or the first one. */
  function searchKeys(event) {
    if (event.key !== 'ArrowDown') return;
    const tile = dialogEl?.querySelector('.dp-tile.on') ?? dialogEl?.querySelector('.dp-tile');
    if (!tile) return;
    event.preventDefault();
    tile.focus();
    dropHover();
    chosen = tile.dataset.id;
  }

  $effect(() => () => watcher?.disconnect());

  // What had the focus when the picker opened: the page's frame, or a control in a panel or the element menu.
  const opener = document.activeElement;

  /** The focus back on what had it when the picker opened, so the keys go on working there. */
  function giveBack() {
    if (opener instanceof HTMLElement && opener.isConnected && opener !== document.body) opener.focus({ preventScroll: true });
  }

  /** The design taken, applied once the dialog has closed. */
  let picked = null;

  /** The dialog closing (Escape, its ×, a press outside its card, a design taken, or a close the browser forces) leaves the picker, applying a taken design. */
  function onClosed() {
    giveBack();
    if (picked !== null) onpick?.(picked);
    else onclose?.();
  }

  /** A design taken: the dialog closes first, since nothing outside a modal dialog can take the focus, and the choice is applied as it has closed. */
  function pick(id) {
    if (picked !== null) return;
    picked = id;
    dialogEl?.close();
  }

  function pictureFailed(id) {
    broken = new Set([...broken, id]);
  }
</script>

<svelte:window onmessage={onMessage} />

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<dialog class="dp-overlay dx dx-large" bind:this={dialogEl} use:fadingDialog out:dialogOut|global aria-label={source.label} onclose={onClosed}
  onpointerdown={(e) => (downOnBackdrop = e.target === e.currentTarget)}
  onclick={(e) => downOnBackdrop && e.target === e.currentTarget && dialogEl.close()}>
  <div class="dp-card" class:nofilters={!source.filters}>
    <div class="dp-head">
      <h2>{source.title}</h2>
      <input class="dp-search" type="search" bind:this={searchEl} bind:value={query} placeholder={source.searchLabel} aria-label={source.searchLabel} onkeydown={searchKeys} />
      <span class="dp-count">{source.countText(count)}</span>
      <button type="button" class="dp-close" aria-label={ta('ui.close')} data-tip={ta('ui.close')} onclick={() => dialogEl.close()}>
        {@html adminIcon('close')}
      </button>
    </div>
    {#if source.filters}
    <div class="dp-views" role="group">
      <button type="button" class:on={view === ''} aria-pressed={view === ''} onclick={() => (view = '')}>{source.filters.allLabel}</button>
      {#each source.filters.items as [v, label] (v)}
        <button type="button" class:on={view === v} aria-pressed={view === v} onclick={() => (view = v)}>{label}</button>
      {/each}
    </div>
    {/if}
    <div class="dp-body">
      <!-- The list opens where it was left for this kind of design (lib/scroll-place.js) -->
      <div class="dp-list" role="presentation" onpointerleave={(e) => hoverSoon(null, e)} {@attach keepScroll(listPlace)}>
        {#each families as family (family.family)}
          <section class="dp-family">
            <h3>{family.label ?? ta(family.labelKey)}</h3>
            <div class="dp-grid">
              {#each family.designs as d (d.id)}
                <button type="button" class="dp-tile" class:on={d.id === chosen} class:current={source.current !== null && d.id === source.current} aria-pressed={d.id === chosen}
                  data-id={d.id} data-tip={source.name(d)} onclick={() => (chosen = d.id)} ondblclick={() => pick(d.id)}
                  onpointermove={(e) => hoverSoon(d.id, e)} onkeydown={(e) => tileKeys(e, d.id)}>
                  <span class="dp-pic pic">
                    {#if broken.has(d.id) || !source.picture(d.id)}
                      {@html source.thumb(d.id)}
                    {:else}
                      <img src={source.picture(d.id)} alt="" loading="lazy" decoding="async" onerror={() => pictureFailed(d.id)} />
                    {/if}
                    {#if d.id === chosen}<ChosenTick />{/if}
                  </span>
                  <span class="dp-name">{source.name(d)}</span>
                  {#if source.current !== null && d.id === source.current}
                    <span class="dp-mark">{source.currentText}</span>
                  {/if}
                </button>
              {/each}
            </div>
          </section>
        {/each}
        {#if !families.length}
          <p class="dp-none">{source.noneText}</p>
        {/if}
      </div>
      <aside class="dp-side">
        <div class="dp-side-head">
          <strong>{source.name(shownDef)}</strong>
          {#if source.sideTag(shownDef)}
            <span class="dp-side-view">{source.sideTag(shownDef)}</span>
          {/if}
        </div>
        <div class="dp-preview" bind:clientWidth={paneW}>
          <div class="dp-stage" style="width:{source.previewWidth * scale}px; height:{previewH * scale}px">
            <iframe bind:this={iframeEl} title={source.previewTitle(source.name(shownDef))} src="/?preview=1"
              style="width:{source.previewWidth}px; height:{previewH}px; transform:scale({scale}); transform-origin:top left"></iframe>
          </div>
        </div>
        <div class="dp-info">
          <section>
            <h3>{source.aboutHead}</h3>
            <p>{source.about(shownDef)}</p>
          </section>
          {#if source.yours(shownDef).length}
            <section>
              <h3>{source.yoursHead}</h3>
              <dl>
                {#each source.yours(shownDef) as [label, lines] (label)}
                  <dt>{label}</dt>
                  <dd>{#each lines as line, i (i)}<span>{line}</span>{/each}</dd>
                {/each}
              </dl>
            </section>
          {/if}
        </div>
        <button type="button" class="dp-use" onclick={() => pick(chosen)}>{source.useLabel}</button>
      </aside>
    </div>
  </div>
</dialog>

<style>
  .dp-overlay {
    /* The window is the container its narrow layout asks, its own width at any «Text size» */
    container: urd-window / inline-size;
    position: fixed;
    inset: 0;
    box-sizing: border-box;
    width: calc(100vw / var(--urd-zoom-here));
    max-width: none;
    height: calc(100vh / var(--urd-zoom-here));
    max-height: none;
    margin: 0;
    padding: 1rem;
    color: var(--urd-color-text);
    background: transparent;
    border: 0;
  }

  .dp-overlay[open] {
    display: grid;
    grid-template-rows: minmax(0, 1fr);
    grid-template-columns: minmax(0, 1fr);
    place-items: center;
  }

  .dp-overlay::backdrop {
    background: var(--urd-scrim);
  }

  .dp-card {
    display: grid;
    grid-template-rows: auto auto minmax(0, 1fr);
    gap: 0.7rem;
    width: min(1180px, 100%);
    height: min(860px, 100%);
    min-height: 0;
    padding: 1rem 1.1rem 1.1rem;
    overflow: hidden;
    background: var(--urd-color-surface);
    border: 1px solid var(--urd-wash-4);
    border-radius: 12px;
    box-shadow: var(--urd-shadow-window);
  }

  /* Without the filter row the body takes the second row, which holds the rest of the card's height. */
  .dp-card.nofilters {
    grid-template-rows: auto minmax(0, 1fr);
  }

  .dp-head {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.7rem;
  }

  .dp-head h2 {
    margin: 0;
    font-size: 1.1rem;
  }

  .dp-search {
    flex: 1 1 12rem;
    min-width: 8rem;
    padding: 0.45rem 0.7rem;
    font: inherit;
    color: inherit;
    background: var(--urd-wash-1);
    border: 1px solid var(--urd-color-edge);
    border-radius: 999px;
  }

  .dp-count {
    font-size: 0.8rem;
    color: var(--urd-color-quiet);
  }

  .dp-close {
    display: grid;
    place-items: center;
    width: 2.2rem;
    height: 2.2rem;
    color: inherit;
    cursor: pointer;
    background: transparent;
    border: 1px solid var(--urd-wash-4);
    border-radius: 999px;
  }

  .dp-views {
    display: flex;
    flex-wrap: wrap;
    gap: 0.3rem;
  }

  .dp-views button {
    padding: 0.3rem 0.75rem;
    font: inherit;
    font-size: 0.8rem;
    font-weight: 600;
    color: inherit;
    cursor: pointer;
    background: transparent;
    border: 1px solid var(--urd-wash-4);
    border-radius: 999px;
  }

  .dp-views button.on {
    --urd-line: currentColor;
    --urd-line-in: -4px;
    color: var(--urd-color-accent-text);
    background: var(--urd-color-accent);
    border-color: var(--urd-color-accent);
  }

  .dp-body {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(16rem, 24rem);
    gap: 1rem;
    min-height: 0;
  }

  .dp-list {
    display: grid;
    gap: 1rem;
    align-content: start;
    min-height: 0;
    padding-right: 0.3rem;
    overflow-y: auto;
  }

  .dp-family h3 {
    margin: 0 0 0.5rem;
    font-size: var(--urd-text-small);
    font-weight: 600;
    letter-spacing: var(--urd-small-track);
    color: var(--urd-color-quiet);
    word-spacing: var(--urd-small-word);
  }

  .dp-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
    gap: 0.6rem;
  }

  .dp-tile {
    position: relative;
    display: grid;
    gap: 0.35rem;
    padding: 0.35rem;
    font: inherit;
    color: inherit;
    text-align: center;
    cursor: pointer;
    background: transparent;
    border: 0;
    border-radius: 0.6rem;
  }

  .dp-tile:hover {
    background: var(--urd-wash-2);
  }

  .dp-pic {
    display: block;
    aspect-ratio: 16 / 9;
    background: var(--urd-color-stage);
    border: 1px solid var(--urd-wash-3);
    border-radius: 0.4rem;
  }

  .dp-pic > img,
  .dp-pic > :global(svg) {
    display: block;
    width: 100%;
    height: 100%;
    border-radius: inherit;
  }

  /* The picture is the design's own box: shown whole, in its proportions, centred on the dark surface */
  .dp-pic img {
    object-fit: contain;
    object-position: center;
  }

  /* The schematic thumbnail is drawn to the tile */
  .dp-pic > :global(svg) {
    object-fit: cover;
    object-position: top;
  }

  .dp-name {
    padding-top: 0.1rem;
    font-size: var(--urd-text-small);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }

  .dp-tile.on .dp-name {
    font-weight: 600;
  }

  /* «In use» at the picture's left, clear of the tick in its right corner */
  .dp-mark {
    position: absolute;
    top: 0.6rem;
    left: 0.6rem;
    padding: 0.1rem 0.45rem;
    font-size: var(--urd-text-small);
    font-weight: 700;
    color: var(--urd-color-accent-text);
    background: var(--urd-color-accent);
    border-radius: 999px;
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }

  .dp-none {
    margin: 1rem 0;
    color: var(--urd-color-quiet);
  }

  /* The words under the preview are always shown whole: the preview gives way to them and scrolls, so the button stays in view. */
  .dp-side {
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
    min-height: 0;
  }

  .dp-side > .dp-preview {
    flex: 0 1 auto;
    align-self: stretch;
    min-height: 8rem;
  }

  .dp-info {
    display: grid;
    flex: none;
    gap: 0.8rem;
    font-size: 0.8rem;
    line-height: 1.45;
  }

  .dp-info section {
    display: grid;
    gap: 0.3rem;
  }

  .dp-info h3 {
    margin: 0;
    font-size: var(--urd-text-small);
    font-weight: 600;
    letter-spacing: var(--urd-small-track);
    color: var(--urd-color-quiet);
    word-spacing: var(--urd-small-word);
  }

  .dp-info p {
    margin: 0;
  }

  .dp-info dl {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    gap: 0.35rem 0.8rem;
    margin: 0;
  }

  .dp-info dt {
    font-weight: 700;
  }

  .dp-info dd {
    display: grid;
    gap: 0.2rem;
    margin: 0;
  }

  .dp-use {
    flex: none;
  }

  .dp-side-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 0.6rem;
  }

  .dp-side-view {
    font-size: 0.78rem;
    color: var(--urd-color-quiet);
  }

  /* The preview scrolls down when taller than its room, never sideways, and keeps the scrollbar's room so the pane never narrows. */
  .dp-preview {
    align-self: start;
    min-height: 0;
    max-height: 100%;
    overflow: hidden auto;
    scrollbar-gutter: stable;
    border: 1px solid var(--urd-wash-3);
    border-radius: 0.6rem;
  }

  .dp-stage {
    position: relative;
    overflow: hidden;
    transition: height var(--urd-motion-state) ease-out;
  }

  .dp-stage iframe {
    display: block;
    border: 0;
    pointer-events: none;
  }

  .dp-use {
    --urd-line: currentColor;
    --urd-line-in: -4px;
    padding: 0.6rem 1rem;
    font: inherit;
    font-weight: 700;
    color: var(--urd-color-accent-text);
    cursor: pointer;
    background: var(--urd-color-accent);
    border: 0;
    border-radius: 999px;
  }

  .dp-use:hover {
    background: var(--urd-color-accent-hover);
  }

  @container urd-window (width <= 820px) {
    .dp-body {
      grid-template-columns: minmax(0, 1fr);
      grid-template-rows: minmax(0, 1fr) auto;
    }

    .dp-side {
      grid-template-rows: auto auto;
    }

    .dp-preview {
      display: none;
    }
  }
</style>
