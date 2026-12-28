<script>
  /**
   * The mark picker for a launcher shortcut: the drawn icons and the owner's own images in one menu, which stays open after a choice.
   */
  import { ICON_CATEGORIES, ICON_LIBRARY, iconSvg } from '$engine/icons.js';
  import Button from './Button.svelte';
  import IconButton from './IconButton.svelte';
  import PopUp from './PopUp.svelte';
  import SearchField from './SearchField.svelte';
  import Tabs from './Tabs.svelte';
  import Tile from './Tile.svelte';
  import ChosenTick from './ChosenTick.svelte';
  import { cellWalker } from '../cell-walk.js';
  import { tick } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { matchAny } from '$engine/search-langs.js';
  import { searchLangs } from '../search-langs.svelte.js';
  import { adminIcon } from '$engine/admin-icons.js';

  // The button is the mark alone (`none` while there is none), with `name` a tile, with words in it a worded one. `iconsOnly` leaves the images out.
  let { icon = '', image = '', images = [], label = ta('mp.pickMark'), noneLabel = ta('common.none'), name = '', none = undefined, iconsOnly = false, onpick, onfile, children } = $props();

  const uid = $props.id();
  let fileEl = $state(null);
  let tab = $state('icons');
  let query = $state('');
  let searchEl = $state(null);
  /** The search field takes the focus as the icons appear, so a word can be typed at once. */
  const takeFocus = (el) => { el.focus({ preventScroll: true }); };
  /** The arrows walk the cells from the search field and Enter takes the marked one (cell-walk.js). */
  const walker = cellWalker(() => [...(searchEl?.closest('.pop')?.querySelectorAll('.mp-grid .mp-cell') ?? [])]);

  /** Every icon with its translated name, for the search. */
  const allIcons = ICON_CATEGORIES.flatMap(([cat, ids]) => ids.map((id) => ({ id, cat })));

  // An icon is found by its id and its name in any language; a typed query loads the other languages once.
  const hits = $derived.by(() => {
    if (!query.trim()) return allIcons;
    searchLangs.need(query);
    void searchLangs.ready;
    return allIcons.filter(({ id }) => matchAny(`${id} ${ta(ICON_LIBRARY[id].labelKey) || ICON_LIBRARY[id].label}`, query));
  });

  // A typed search marks its first hit (past the «none» cell), so Enter takes the icon the eye sees; an emptied field marks none.
  $effect(() => {
    const typed = query.trim() !== '' && hits;
    tick().then(() => (typed ? walker.markFirst(searchEl?.closest('.pop')?.querySelector('.mp-grid .mp-cell:not(.mp-none)')) : walker.mark(null)));
  });

  /** The images already in use, without repeats: one mark can serve several shortcuts. */
  const ownImages = $derived([...new Set(images.filter(Boolean))]);

  function onOpen() {
    query = '';
    // An image mark opens where it lives; everything else starts in the icons.
    tab = image && !iconsOnly ? 'images' : 'icons';
  }

  // Choosing a mark leaves the menu open, so several marks can be tried in a row.
  function pickIcon(id) {
    onpick?.({ icon: id, image: '' });
  }

  function pickImage(src) {
    onpick?.({ image: src });
  }

  function clearMark() {
    onpick?.({ icon: '', image: '' });
  }

  function chooseFile(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file) onfile?.(file);
  }
</script>

{#snippet mark()}{#if image}<img class="mp-own" src={image} alt="" />{:else if icon && ICON_LIBRARY[icon]}<span class="mp-mark">{@html iconSvg(icon)}</span>{:else}{@render none?.()}{/if}{/snippet}
{#snippet onAccent()}<span class="mp-tint">{@render mark()}</span>{/snippet}

<span class="kit mp" class:named={name}>
  <PopUp width={286} onopen={onOpen}>
    {#snippet trigger(press)}
      {#if name}<Tile lead={onAccent} data-tip={label} aria-label={label} {...press}>{name}</Tile>
      {:else if children}<Button data-tip={label} aria-label={label} {...press}>{@render children()}</Button>
      {:else}<IconButton {label} {...press}>{@render mark()}</IconButton>{/if}
    {/snippet}
    {#if !iconsOnly}
    <div class="mp-tabs"><Tabs small {label} tabs={[['icons', ta('mp.icons')], ['images', ta('mp.images')]]} value={tab} onpick={(id) => (tab = id)} idOf={(id) => `${uid}-tab-${id}`} controls="{uid}-pane">
      {#snippet mark(id)}{#if id === 'images' && ownImages.length}<span class="mp-count">{ownImages.length}</span>{/if}{/snippet}
    </Tabs></div>
    {/if}
    <div id="{uid}-pane" role={iconsOnly ? undefined : 'tabpanel'} aria-labelledby={iconsOnly ? undefined : `${uid}-tab-${tab}`}>
      {#if tab === 'icons'}
        <SearchField class="mp-search" label={ta('mp.search')} bind:value={query} bind:el={searchEl} onkeydown={(e) => walker.onKey(e)} {@attach takeFocus} />
        <div class="mp-scroll">
          <div class="mp-grid">
            <button type="button" class="mp-cell mp-none" class:active={!icon && !image} aria-pressed={!icon && !image} data-tip={noneLabel}
              aria-label={noneLabel} onclick={clearMark}>
              {@html adminIcon('none')}
            </button>
            {#each hits as { id } (id)}
              <button type="button" class="mp-cell" class:active={id === icon && !image} aria-pressed={id === icon && !image}
                data-tip={ta(ICON_LIBRARY[id].labelKey)} aria-label={ta(ICON_LIBRARY[id].labelKey)}
                onclick={() => pickIcon(id)}><span class="mp-svg">{@html iconSvg(id)}</span></button>
            {/each}
          </div>
          {#if !hits.length}<p class="mp-hint">{ta('mp.noHits')}</p>{/if}
        </div>
      {:else}
        <div class="mp-scroll">
          <div class="mp-grid mp-grid-img">
            <button type="button" class="mp-cell mp-upload" onclick={() => fileEl.click()}>
              {@html adminIcon('plus')}
              <span>{ta('mp.upload')}</span>
            </button>
            {#each ownImages as src (src)}
              <button type="button" class="mp-cell mp-img pic" class:active={src === image} aria-pressed={src === image} data-tip={src.split('/').pop()} aria-label={src.split('/').pop()}
                onclick={() => pickImage(src)}><img src={src} alt="" />{#if src === image}<ChosenTick small />{/if}</button>
            {/each}
          </div>
          <p class="mp-hint">{ta('mp.imagesHint')}</p>
        </div>
      {/if}
    </div>
  </PopUp>
  <input type="file" accept="image/*" hidden bind:this={fileEl} onchange={chooseFile} />
</span>

<style>
  .mp {
    position: relative;
    display: inline-flex;
    min-width: 0;
  }

  .mp.named {
    display: grid;
    align-self: start;
  }

  .mp-mark {
    display: inline-flex;
    width: 20px;
    height: 20px;
  }

  .mp-own {
    width: 24px;
    height: 24px;
    border-radius: min(var(--urd-radius-control), 4px);
    object-fit: cover;
  }

  :is(.mp-mark, .mp-svg) :global(svg) {
    width: 100%;
    height: 100%;
  }

  /* On the tile the mark lies on the accent's tint, as the site's own menu draws a shortcut, and a picture fills it */
  .mp-tint {
    display: grid;
    place-items: center;
    width: 42px;
    height: 42px;
    overflow: hidden;
    color: var(--urd-color-accent);
    background: color-mix(in srgb, var(--urd-color-accent) 18%, transparent);
    border-radius: var(--urd-radius-float);
  }

  .mp-tint > .mp-mark {
    width: 60%;
    height: 60%;
  }

  .mp-tint > .mp-own {
    width: 100%;
    height: 100%;
    border-radius: 0;
  }

  .mp-tabs {
    margin-bottom: 8px;
  }

  .mp-count {
    margin-left: 5px;
    font-size: var(--urd-text-small);
    color: var(--urd-color-quiet);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }

  .mp :global(.mp-search) {
    margin-bottom: 8px;
  }

  .mp-scroll {
    max-height: 232px;
    overflow-y: auto;
    overscroll-behavior: contain;
  }

  .mp-grid {
    display: grid;
    grid-template-columns: repeat(6, 1fr);
    gap: 4px;
  }

  .mp-grid-img {
    grid-template-columns: repeat(4, 1fr);
  }

  .mp-cell {
    aspect-ratio: 1;
    display: grid;
    place-items: center;
    padding: 0;
    border: 1px solid transparent;
    border-radius: var(--urd-radius-control);
    background: var(--urd-wash-2);
    color: inherit;
    cursor: pointer;
  }

  .mp-cell:hover {
    background: var(--urd-wash-4);
  }

  .mp-cell.active {
    border-color: var(--urd-color-accent);
    background: color-mix(in srgb, var(--urd-color-accent) 30%, transparent);
  }

  .mp-cell .mp-svg {
    width: 1.05rem;
    height: 1.05rem;
  }

  .mp-img img {
    width: 100%;
    height: 100%;
    border-radius: inherit;
    object-fit: cover;
  }

  .mp-none,
  .mp-upload {
    border: 1px dashed var(--urd-color-edge);
    background: none;
    color: var(--urd-color-quiet);
  }

  .mp-upload {
    grid-column: span 2;
    aspect-ratio: auto;
    grid-auto-flow: column;
    gap: 5px;
    padding: 8px 4px;
    font-size: var(--urd-text-small);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }

  .mp-none:hover,
  .mp-upload:hover {
    color: var(--urd-color-text);
  }

  .mp-hint {
    margin: 8px 0 0;
    font-size: var(--urd-text-small);
    color: var(--urd-color-quiet);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }
</style>
