<script>
  /**
   * Urd's own settings in a window: over a phone's whole screen, or on a tablet the groups beside their rows, opened where it was left.
   */
  import { getContext } from 'svelte';
  import UpdatesRow from './UpdatesRow.svelte';
  import SettingsPanel from '../panels/SettingsPanel.svelte';
  import { ta } from '$engine/i18n.js';
  import { adminIcon } from '$engine/admin-icons.js';
  import { searchLangs } from '../lib/search-langs.svelte.js';
  import { fadingDialog, dialogOut } from '../lib/motion.svelte.js';
  import { ICONS } from '../lib/icons.js';
  import Button from '../lib/kit/Button.svelte';
  import SearchField from '../lib/kit/SearchField.svelte';
  import IconButton from '../lib/kit/IconButton.svelte';
  import { visibleGroups } from '../lib/settings-model.js';
  import { settingsContext } from '../state/settings.svelte.js';
  import { lightRow } from '../lib/setting-row.js';
  import { keepPlace, recall, remember } from './keep-place.js';
  import SettingsBody from './SettingsBody.svelte';

  const ed = getContext('urd-editor');
  let { onclose } = $props();
  let dialogEl = $state(null);
  let contentEl = $state(null);
  let query = $state('');
  let current = $state('look');
  let downOnBackdrop = false;

  const opener = document.activeElement;
  // A setting is found by its words in any language once the other languages are in (search-langs.js); a typed query loads them.
  const c = settingsContext(ed);
  $effect(() => searchLangs.need(query));
  const navGroups = $derived(visibleGroups(query, c));
  /** The section marked in the list: the one in view, or the first one a search leaves when it hides that one. */
  const marked = $derived(navGroups.some((g) => g.id === current) ? current : navGroups[0]?.id);
  const GROUP_ICONS = { look: ICONS.panel_theme, size: adminIcon('type'), panels: ICONS.panel_properties, editing: ICONS.pencil, guides: ICONS.guides, language: ICONS.keyboard, site: ICONS.panel_site, grid: ICONS.gridToggle };

  const close = () => dialogEl?.close();

  /** Every way of closing ends here: the focus goes back to what had it, or to the gear when that is gone. */
  function onClosed() {
    const back = opener instanceof HTMLElement && opener.isConnected && opener !== document.body ? opener : document.querySelector('.rail-gear, [data-opens-sheet="more"]');
    back?.focus({ preventScroll: true });
    onclose?.();
  }

  $effect(() => {
    if (dialogEl && !dialogEl.open) dialogEl.showModal();
  });

  /** A section button scrolls its section to the top and opens its entry; pressed while open, it folds the entry back and leaves the scroll where it is. */
  function jump(id) {
    if (opened.includes(id)) {
      opened = opened.filter((open) => open !== id);
      return;
    }
    opened = [...opened, id];
    current = id;
    byHand = false;
    jumpedRow = null;
    contentEl?.querySelector(`#st-sec-${id}`)?.scrollIntoView({ block: 'start', behavior: ed.reducedMotion ? 'auto' : 'smooth' });
  }

  /** A setting under an entry scrolls its row to the middle and lights it for a moment; a setting without a row of its own brings its section to the top. */
  function jumpTo(groupId, settingId) {
    current = groupId;
    byHand = false;
    const row = contentEl?.querySelector(`[data-st-row="${settingId}"]`);
    jumpedRow = row ?? null;
    jumpedSeen = false;
    currentRow = settingId;
    if (!row) {
      contentEl?.querySelector(`#st-sec-${groupId}`)?.scrollIntoView({ block: 'start', behavior: ed.reducedMotion ? 'auto' : 'smooth' });
      return;
    }
    row.scrollIntoView({ block: 'center', behavior: ed.reducedMotion ? 'auto' : 'smooth' });
    lightRow(row);
  }

  /* The entries that stand folded out, each opened by a press on it and folded back by the next press on it alone. */
  const keptOpen = recall('opened');
  let opened = $state(Array.isArray(keptOpen) ? keptOpen.filter((id) => typeof id === 'string') : []);
  $effect(() => remember('opened', opened.length ? $state.snapshot(opened) : null));

  /** Whether the content is scrolled by hand, which ends the mark of a row a press brought into view. */
  let byHand = false;
  const scrollingByHand = () => { byHand = true; };

  /** The setting marked under its section's entry: the row a press brought into view while it stays in view, else the last row whose top has passed the top. */
  let currentRow = $state(null);
  let jumpedRow = null;
  /** Whether the row a press brought into view has stood wholly in view since. */
  let jumpedSeen = false;

  /** The section in view: a pressed row's section while it holds its mark, else the last section whose top has passed the top, and the last once scrolled to the end. */
  function track() {
    if (!contentEl) return;
    const sections = [...contentEl.querySelectorAll('.st-section')];
    if (!sections.length) return;
    const box = contentEl.getBoundingClientRect();
    const jumped = jumpedRow?.isConnected ? jumpedRow.getBoundingClientRect() : null;
    const whole = Boolean(jumped) && jumped.top >= box.top && jumped.bottom <= box.bottom;
    if (whole) jumpedSeen = true;
    if (jumped && (whole || (!jumpedSeen && !byHand))) {
      current = jumpedRow.closest('.st-section').id.replace('st-sec-', '');
      return;
    }
    jumpedRow = null;
    const atEnd = contentEl.scrollTop + contentEl.clientHeight >= contentEl.scrollHeight - 2;
    let seen = sections[0];
    for (const el of sections) {
      if (el.getBoundingClientRect().top - box.top <= 24) seen = el;
    }
    const el = atEnd ? sections[sections.length - 1] : seen;
    const id = el.id.replace('st-sec-', '');
    current = id;
    const rows = [...el.querySelectorAll('[data-st-row]')];
    let row = rows[0] ?? null;
    for (const r of rows) {
      if (r.getBoundingClientRect().top - box.top <= 24) row = r;
    }
    currentRow = row?.dataset.stRow ?? null;
  }
  // The marks stand as the window opens, at the place it opens at, and again after a search changes the rows.
  $effect(() => {
    void query;
    if (!contentEl) return;
    const frame = requestAnimationFrame(track);
    return () => cancelAnimationFrame(frame);
  });

</script>

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<dialog class="st-overlay dx dx-large" class:full={ed.phoneLayout} bind:this={dialogEl} use:fadingDialog out:dialogOut|global aria-labelledby="st-title" onclose={onClosed}
  onpointerdown={(e) => (downOnBackdrop = e.target === e.currentTarget)}
  onclick={(e) => downOnBackdrop && e.target === e.currentTarget && close()}>
  {#if ed.phoneLayout}
    <div class="st-card st-full">
      <header class="st-full-head">
        <h2 id="st-title">{ta('settings.title')}</h2>
        <Button kind="outlined" onclick={close}>{ta('ui.close')}</Button>
      </header>
      <SettingsPanel />
    </div>
  {:else}
    <div class="st-card st-dialog">
      <nav class="st-nav" aria-label={ta('settings.title')}>
        <h2 id="st-title">{ta('settings.title')}</h2>
        <SearchField class="st-search" label={ta('settings.find')} bind:value={query} />
        <div class="st-nav-list">
          {#each navGroups as group (group.id)}
            {@const open = opened.includes(group.id)}
            <div class="st-nav-entry">
              <button type="button" class="st-nav-item" aria-current={marked === group.id ? 'true' : undefined} aria-expanded={open} aria-controls={`st-nav-sub-${group.id}`} onclick={() => jump(group.id)}>
                {@html GROUP_ICONS[group.id]}<span class="st-nav-name">{ta(group.labelKey)}</span>
                {#if group.shared}<span class="st-nav-shared" data-tip={ta('tip.settings.shared')}>{ta('settings.shared')}</span>{/if}
              </button>
              <!-- The section's settings, each a way to its row; folded, they are out of reach of the keys and the screen reader -->
              <div class="st-nav-sub" class:open id={`st-nav-sub-${group.id}`} inert={!open}>
                <div class="st-nav-sub-items">
                  {#each group.settings as s (s.id)}
                    <button type="button" class="st-nav-subitem" class:child={!!s.parent} aria-current={marked === group.id && currentRow === s.id ? 'true' : undefined}
                      onclick={() => jumpTo(group.id, s.id)}>{ta(s.labelKey)}</button>
                  {/each}
                </div>
              </div>
            </div>
          {/each}
        </div>
        <span class="st-nav-end"></span>
        <UpdatesRow />
      </nav>
      <!-- The wheel, a finger, the keys and the scrollbar only tell that the content is scrolled by hand; the content is no control of its own -->
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <div class="st-content" bind:this={contentEl} onscroll={track} onwheel={scrollingByHand} ontouchstart={scrollingByHand} onkeydown={scrollingByHand} onpointerdown={scrollingByHand}
        {@attach keepPlace('dialog', query)}>
        <IconButton class="st-close" icon={ICONS.cross} label={ta('ui.close')} onclick={close} />
        <SettingsBody list {query} />
      </div>
    </div>
  {/if}
</dialog>

<style>
  .st-overlay {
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
    font-family: var(--urd-font-ui);
  }

  .st-overlay[open] {
    display: grid;
    place-items: center;
  }

  .st-overlay::backdrop {
    background: var(--urd-scrim);
  }

  .st-card {
    box-sizing: border-box;
    overflow: hidden;
    background: var(--urd-color-surface);
    border: 1px solid var(--urd-wash-4);
    border-radius: var(--urd-radius-float);
    box-shadow: var(--urd-shadow-window);
  }

  /* In the phone layout: the whole screen, its head as high as the top bar and its rows scrolling under it */
  .st-overlay.full {
    padding: 0;
  }

  .st-overlay.full[open] {
    place-items: stretch;
  }

  .st-full {
    display: flex;
    flex-direction: column;
    min-height: 0;
    border: 0;
    border-radius: 0;
    box-shadow: none;
  }

  .st-full > :global(.st-panel) {
    padding-top: 12px;
  }

  .st-full-head {
    display: flex;
    align-items: center;
    flex: none;
    gap: 8px;
    box-sizing: border-box;
    height: 56px;
    padding: 0 8px 0 16px;
    border-bottom: 1px solid var(--urd-wash-2);
  }

  .st-full-head h2 {
    flex: 1;
    margin: 0;
    font-size: var(--urd-text-title);
    font-weight: 600;
  }

  /* The dialog: the sections down the left on the darker ground, the rows at the right in their own scroll */
  .st-dialog {
    display: grid;
    grid-template-columns: 17rem minmax(0, 1fr);
    width: min(1040px, 100%);
    height: min(720px, 100%);
  }

  .st-nav {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    box-sizing: border-box;
    min-height: 0;
    padding: 1.1rem 0.8rem;
    background: var(--urd-color-bg);
    --urd-color-quiet: var(--urd-color-quiet-field);
    border-right: 1px solid var(--urd-wash-2);
  }

  .st-nav h2 {
    margin: 0 0 0.6rem;
    padding: 0 0.5rem;
    font-size: 1.05rem;
  }

  .st-card :global(.st-search) {
    margin-bottom: 0.6rem;
  }

  /* The list scrolls on its own where the window is too low for every section */
  /* The scrollbar's room is kept whether it stands or not, so the entries keep their width as sections open and fold */
  .st-nav-list {
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
    min-height: 0;
    overflow-y: auto;
    scrollbar-width: thin;
    scrollbar-gutter: stable;
  }

  /* An entry and its settings, the entry across the list's width as the entries stand */
  .st-nav-entry {
    display: flex;
    flex-direction: column;
  }

  /* An entry's settings: folded to nothing until the entry opens, then growing to their height and back, at once with reduced motion */
  .st-nav-sub {
    display: grid;
    grid-template-rows: 0fr;
    transition: grid-template-rows var(--urd-motion-open) ease;
  }

  .st-nav-sub.open {
    grid-template-rows: 1fr;
  }

  .st-nav-sub-items {
    display: flex;
    flex-direction: column;
    gap: 1px;
    min-height: 0;
    overflow: hidden;
    padding-left: 1.85rem;
  }

  .st-nav-sub.open .st-nav-sub-items {
    padding-block: 0.15rem 0.35rem;
  }

  .st-nav-subitem {
    display: flex;
    justify-content: flex-start;
    padding: 0.3rem 0.6rem;
    font: inherit;
    font-size: 0.8rem;
    color: var(--urd-color-quiet);
    text-align: left;
    cursor: pointer;
    background: transparent;
    border: 0;
    border-radius: var(--urd-radius-control);
  }

  .st-nav-subitem.child {
    padding-left: 1.2rem;
  }

  .st-nav-subitem:hover {
    background: var(--urd-wash-1);
    color: var(--urd-color-text);
  }

  /* The setting in view, as its section's entry is marked: on a faint accent surface, under the pointer as well */
  .st-nav-subitem[aria-current='true'] {
    background: color-mix(in srgb, var(--urd-color-accent) 16%, transparent);
    color: var(--urd-color-text);
  }

  @media (prefers-reduced-motion: reduce) {
    .st-nav-sub {
      transition: none;
    }
  }

  .st-nav-item {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    padding: 0.45rem 0.6rem;
    font: inherit;
    font-size: 0.88rem;
    color: inherit;
    text-align: left;
    cursor: pointer;
    background: transparent;
    border: 0;
    border-radius: var(--urd-radius-control);
  }

  .st-nav-item:hover {
    background: var(--urd-wash-1);
  }

  /* The section in view: its name on a faint accent surface, never a line at the edge */
  .st-nav-item[aria-current='true'] {
    background: color-mix(in srgb, var(--urd-color-accent) 16%, transparent);
  }

  .st-nav-item :global(svg) {
    flex: none;
  }

  .st-nav-name {
    flex: 1;
    min-width: 0;
  }

  .st-nav-shared {
    font-size: var(--urd-text-small);
    font-weight: 600;
    color: var(--urd-color-accent);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }

  .st-nav-end {
    flex: 1;
  }

  .st-content {
    position: relative;
    min-height: 0;
    padding: 1.1rem 1.5rem 1.2rem;
    overflow-y: auto;
    scrollbar-width: thin;
  }

  .st-content > :global(.st-close) {
    position: absolute;
    top: 0.7rem;
    right: 0.8rem;
  }
</style>
