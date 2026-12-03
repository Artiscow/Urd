<script>
  /**
   * The command palette: a field over every command, the last run first, narrowed as the owner types; a modal dialog opened by Ctrl/⌘+K.
   */
  import { ta } from '$engine/i18n.js';
  import { fadingDialog, dialogOut } from './motion.svelte.js';
  import { ICONS } from '../lib/icons.js';
  import { searchItems } from '$engine/palette-search.js';
  import { searchItemsAny } from '$engine/search-langs.js';
  import { searchLangs } from './search-langs.svelte.js';
  import { arrangeCommands, canPin, flatItems, readRecent, rememberCommand, RECENT_KEY } from './command-palette.js';

  /** `pinned` holds the site's shared shortcut ids (site.shortcuts), shown first for everyone; `onpin` toggles one, and without it the rows carry no pin. */
  let { commands = [], pinned = [], onpin = null, onclose } = $props();
  let dialogEl = $state(null);
  let query = $state('');
  let marked = $state(0);
  let downOnBackdrop = false;
  const recent = readRecent(localStorage);
  // A command is found by its words in any language (search-langs.js); a typed query loads the other languages once, and the list is made again when they are in.
  $effect(() => searchLangs.need(query));
  const groups = $derived(arrangeCommands(commands, query, recent, searchLangs.ready ? searchItemsAny : searchItems, pinned));
  const items = $derived(flatItems(groups));
  const opener = document.activeElement;

  const close = () => dialogEl?.close();
  /** The command picked, run once the palette has closed. */
  let pending = null;

  function onClosed() {
    if (opener instanceof HTMLElement && opener.isConnected && opener !== document.body) opener.focus({ preventScroll: true });
    onclose?.();
    const item = pending;
    pending = null;
    item?.run();
  }

  $effect(() => {
    if (dialogEl && !dialogEl.open) dialogEl.showModal();
  });

  // A new query starts the walk at the top.
  $effect(() => {
    void query;
    marked = 0;
  });

  /** Remembers the command, closes the palette, then runs it with the focus restored; a second press while it closes runs nothing. */
  function run(item) {
    if (pending) return;
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(rememberCommand(recent, item.id)));
    } catch { /* a full store keeps no recent list */ }
    pending = item;
    close();
  }

  function onKey(e) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!items.length) return;
      marked = (marked + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length;
      dialogEl?.querySelector(`[data-index="${marked}"]`)?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') {
      // A pin with the focus takes its own Enter (its click), and the marked command runs from anywhere else.
      if (e.target instanceof HTMLElement && e.target.closest('.kp-pin')) return;
      e.preventDefault();
      if (items[marked]) run(items[marked]);
    }
  }
</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<dialog class="kp-overlay dx" bind:this={dialogEl} use:fadingDialog out:dialogOut|global aria-label={ta('palette.title')} onclose={onClosed}
  onpointerdown={(e) => (downOnBackdrop = e.target === e.currentTarget)}
  onclick={(e) => downOnBackdrop && e.target === e.currentTarget && close()}>
  <div class="kp-card" onkeydown={onKey}>
    <div class="kp-field">
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>
      <!-- svelte-ignore a11y_autofocus -->
      <input type="text" class="kp-input" placeholder={ta('palette.search')} aria-label={ta('palette.title')} bind:value={query} autofocus
        aria-controls="kp-list" aria-describedby={items[marked] ? `kp-${marked}` : undefined} />
      <kbd class="kp-esc">Esc</kbd>
    </div>
    <!-- The commands are plain buttons, the pins beside them: Tab reaches each, the arrows mark a command for Enter from the field -->
    <div class="kp-list" id="kp-list">
      {#if !groups.length}
        <p class="kp-none">{ta('palette.none')}</p>
      {/if}
      {#each groups as group (group.group)}
        <div class="kp-group">
          <p class="kp-group-title">{ta(`palette.group.${group.group}`)}</p>
          {#each group.items as item (item.id)}
            {@const index = items.indexOf(item)}
            {@const isPinned = pinned.includes(item.id)}
            <div class="kp-row" class:marked={index === marked} onpointerenter={() => (marked = index)}>
              <button type="button" class="kp-item" id={`kp-${index}`} data-index={index} aria-current={index === marked ? 'true' : undefined}
                onclick={() => run(item)}>
                <span class="kp-item-label">{item.label}</span>
                {#if item.hint}<span class="kp-item-hint">{item.hint}</span>{/if}
              </button>
              <!-- The pin writes the command into the site's shared shortcuts, published with the site, so it stands first for everyone who edits it -->
              {#if onpin && (isPinned || canPin(item.id))}
                <button type="button" class="kp-pin" class:on={isPinned} aria-pressed={isPinned} title={ta(isPinned ? 'tip.palette.unpin' : 'tip.palette.pin')} aria-label={ta(isPinned ? 'tip.palette.unpin' : 'tip.palette.pin')}
                  onclick={() => onpin(item.id)}>{@html ICONS.pin}</button>
              {/if}
            </div>
          {/each}
        </div>
      {/each}
    </div>
  </div>
</dialog>

<style>
  .kp-overlay {
    position: fixed;
    inset: 0;
    box-sizing: border-box;
    width: calc(100vw / var(--urd-zoom-here));
    max-width: none;
    height: calc(100vh / var(--urd-zoom-here));
    max-height: none;
    margin: 0;
    padding: calc(10vh / var(--urd-zoom-here)) 1rem 1rem;
    color: var(--urd-color-text);
    background: transparent;
    border: 0;
  }

  .kp-overlay[open] {
    display: flex;
    justify-content: center;
    align-items: flex-start;
  }

  .kp-overlay::backdrop {
    background: var(--urd-scrim);
  }

  .kp-card {
    display: grid;
    grid-template-rows: auto minmax(0, 1fr);
    box-sizing: border-box;
    width: min(560px, 100%);
    max-height: min(520px, 100%);
    overflow: hidden;
    background: var(--urd-color-surface);
    border: 1px solid color-mix(in srgb, currentColor 16%, transparent);
    border-radius: var(--urd-radius-float);
    box-shadow: var(--urd-shadow-window);
  }

  .kp-field {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    padding: 0.8rem 0.9rem;
    border-bottom: 1px solid color-mix(in srgb, currentColor 12%, transparent);
  }

  /* The search's row carries the field's focus ring, drawn inward along the card's top */
  .kp-field:has(.kp-input:focus-visible) {
    outline: 2px solid var(--urd-focus-outer);
    outline-offset: -2px;
    box-shadow: var(--urd-ring-in);
  }

  .kp-input:focus-visible {
    outline: none !important;
    box-shadow: none !important;
  }

  .kp-field :global(svg) {
    flex-shrink: 0;
    width: 16px;
    height: 16px;
    opacity: 0.6;
  }

  .kp-input {
    flex: 1;
    min-width: 0;
    padding: 0.2rem 0;
    font: inherit;
    font-size: var(--urd-text-title);
    color: inherit;
    background: transparent;
    border: 0;
    outline: 0;
  }

  .kp-esc {
    padding: 2px 6px;
    font: 600 var(--urd-text-small)/1.4 var(--urd-font-mono);
    opacity: 0.55;
    border: 1px solid currentColor;
    border-radius: min(var(--urd-radius-control), 4px);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    font-variant-numeric: tabular-nums;
  }

  .kp-list {
    overflow-y: auto;
    padding: 0.4rem;
  }

  .kp-group + .kp-group {
    margin-top: 0.35rem;
  }

  .kp-group-title {
    margin: 0.35rem 0.6rem 0.2rem;
    font-size: var(--urd-text-small);
    font-weight: 600;
    letter-spacing: var(--urd-small-track);
    opacity: 0.55;
    word-spacing: var(--urd-small-word);
  }

  .kp-row {
    display: flex;
    align-items: center;
    border-radius: min(var(--urd-radius-control), 12px);
  }
  .kp-row.marked { background: var(--urd-wash-2); }
  /* The row carries the one highlight, for the pointer and the arrow keys alike; the item keeps none of the shell's button hover. */
  .kp-item:hover { background: transparent; }
  .kp-pin {
    flex: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 1.8rem;
    height: 1.8rem;
    margin-right: 0.2rem;
    border: 0;
    border-radius: var(--urd-radius-control);
    background: transparent;
    color: inherit;
    opacity: 0.3;
    cursor: pointer;
  }
  .kp-pin :global(svg) { flex: none; width: 14px; height: 14px; }
  .kp-row:hover .kp-pin,
  .kp-row.marked .kp-pin,
  .kp-pin:focus-visible { opacity: 0.75; }
  .kp-pin.on { opacity: 1; color: var(--urd-color-accent); }
  .kp-item {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 0.8rem;
    width: 100%;
    min-width: 0;
    padding: 0.5rem 0.6rem;
    font: inherit;
    font-size: var(--urd-text-body);
    color: inherit;
    text-align: left;
    background: transparent;
    border: 0;
    border-radius: min(var(--urd-radius-control), 12px);
    cursor: pointer;
  }


  .kp-item-label {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .kp-item-hint {
    flex-shrink: 0;
    font-size: var(--urd-text-small);
    opacity: 0.55;
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }

  .kp-none {
    margin: 0.8rem 0.6rem;
    font-size: var(--urd-text-body);
    opacity: 0.6;
  }
</style>
