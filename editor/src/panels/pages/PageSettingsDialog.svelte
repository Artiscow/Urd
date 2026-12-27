<script>
  /* A page's settings as a modal dialog: the pages down the left, the chosen page's name, address and «Hide» at the top, and its fields at the right. */
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { fadingDialog, dialogOut } from '../../lib/motion.svelte.js';
  import { ICONS } from '../../lib/icons.js';
  import PageSettingsFields from './PageSettingsFields.svelte';
  import HideButton from './HideButton.svelte';
  import HiddenRow from './HiddenRow.svelte';
  import { keepScroll } from '../../lib/scroll-place.js';

  const ed = getContext('urd-editor');
  let dialogEl = $state(null);
  let closeEl = $state(null);
  // A press outside the card lands on the dialog itself: it closes when it both starts and ends there, so a drag out of the card never does.
  let downOnBackdrop = false;

  const id = $derived(ed.pageSettingsFor);
  const pages = $derived(ed.siteDraft.pages);
  const entry = $derived(pages.find((p) => p.id === id) ?? null);

  $effect(() => {
    if (dialogEl && !dialogEl.open) {
      dialogEl.showModal();
      closeEl?.focus();
    }
  });

  /** Leaving the dialog by Escape or the backdrop ends the settings; the page itself may be gone by then. */
  function onClosed() {
    if (ed.pageSettingsFor) ed.closePageSettings();
  }

  /** Another page in the list: its fields are read, and the dialog stays. */
  function pick(pageId) {
    ed.openPageSettings(pageId);
  }
</script>

{#if id}
  <dialog class="ps-overlay dx dx-large" bind:this={dialogEl} use:fadingDialog out:dialogOut|global aria-labelledby="ps-title" onclose={onClosed}
    onpointerdown={(e) => (downOnBackdrop = e.target === e.currentTarget)}
    onclick={(e) => downOnBackdrop && e.target === e.currentTarget && dialogEl.close()}>
    <div class="ps-card">
      <nav class="ps-list" aria-label={ta('panel.pages')}>
        <h2 id="ps-title">{ta('ui.pageSettings')}</h2>
        {#each pages as p (p.id)}
          <button type="button" class="ps-page" aria-current={p.id === id ? 'true' : undefined} data-tip={p.path} onclick={() => pick(p.id)}>
            <span class="ps-page-name">{p.title || p.id}</span>
            {#if p.path === '/'}<span class="ps-mark" data-tip={ta('tip.pages.isFront')}>{@html ICONS.home}</span>{/if}
            {#if p.hidden}<span class="ps-mark ps-hidden" data-tip={ta('tip.pages.hiddenMark')}>{@html ICONS.eyeOff}</span>{/if}
            {#if p.noindex}<span class="ps-mark" data-tip={ta('lbl.hideFromSearch')}>{@html ICONS.searchOff}</span>{/if}
          </button>
        {/each}
      </nav>
      <div class="ps-main">
        <div class="ps-head">
          <span class="ps-words">
            <span class="ps-name" class:ps-dim={entry?.hidden}>{entry?.title ?? ''}</span>
            <span class="ps-path">{entry?.path ?? ''}</span>
          </span>
          {#if entry}<HideButton {id} />{/if}
          <button type="button" class="ps-x" bind:this={closeEl} data-tip={ta('tip.pages.closeSettings')} aria-label={ta('tip.pages.closeSettings')} onclick={() => dialogEl.close()}>{@html ICONS.cross}</button>
        </div>
        {#if entry}<HiddenRow {id} />{/if}
        <!-- A page's settings open where they were left for that page (lib/scroll-place.js) -->
        <div class="ps-body panel-body" {@attach keepScroll(id ? `page-settings:dialog:${id}` : null)}>
          {#if entry}{#key id}<PageSettingsFields {id} wide />{/key}{/if}
        </div>
      </div>
    </div>
  </dialog>
{/if}

<style>
  .ps-overlay {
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
    font-family: var(--urd-font-ui);
    background: transparent;
    border: 0;
  }

  .ps-overlay[open] {
    display: grid;
    place-items: center;
  }

  .ps-overlay::backdrop {
    background: var(--urd-scrim);
  }

  /* The pages down the left on the darker ground, the fields at the right in their own scroll */
  .ps-card {
    display: grid;
    grid-template-columns: 13rem minmax(0, 1fr);
    width: min(860px, 100%);
    height: min(680px, 100%);
    overflow: hidden;
    background: var(--urd-color-surface);
    border: 1px solid var(--urd-wash-4);
    border-radius: 14px;
    box-shadow: var(--urd-shadow-window);
  }

  .ps-list {
    display: flex;
    flex-direction: column;
    gap: 0.2rem;
    min-height: 0;
    padding: 1rem 0.6rem;
    overflow-y: auto;
    scrollbar-width: thin;
    background: var(--urd-color-bg);
    --urd-color-quiet: var(--urd-color-quiet-field);
  }

  .ps-list h2 {
    margin: 0 0 0.5rem;
    padding: 0 0.5rem;
    font-size: 1rem;
  }

  .ps-page {
    display: flex;
    gap: 0.4rem;
    align-items: center;
    padding: 0.5rem 0.6rem;
    font: inherit;
    font-size: 0.88rem;
    color: inherit;
    text-align: left;
    cursor: pointer;
    background: transparent;
    border: 0;
    border-radius: 8px;
  }

  .ps-page:hover {
    background: var(--urd-wash-1);
    --urd-color-quiet: var(--urd-color-quiet-chosen);
  }

  /* The chosen page: its name on a faint accent surface, never a line at the edge */
  .ps-page[aria-current='true'] {
    background: color-mix(in srgb, var(--urd-color-accent) 16%, transparent);
    --urd-color-quiet: var(--urd-color-quiet-chosen);
  }

  .ps-page-name {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  .ps-mark {
    display: inline-flex;
    opacity: 0.6;
  }


  /* The head, a hidden page's row under it, and the fields filling the rest in their own scroll */
  .ps-main {
    display: flex;
    flex-direction: column;
    min-height: 0;
  }

  .ps-main > .ps-body {
    flex: 1;
  }

  /* A hidden page's name, dimmed as it is in the lists */
  .ps-dim {
    color: var(--urd-color-quiet);
  }

  .ps-hidden {
    color: var(--urd-color-mark);
  }

  .ps-head {
    display: flex;
    align-items: flex-start;
    gap: 0.6rem;
    padding: 1rem 1.1rem 0.7rem;
    border-bottom: 1px solid var(--urd-wash-2);
  }

  .ps-words {
    display: grid;
    flex: 1;
    gap: 0.1rem;
    min-width: 0;
  }

  .ps-name {
    overflow: hidden;
    font-size: 1rem;
    font-weight: 600;
    white-space: nowrap;
    text-overflow: ellipsis;
  }

  .ps-path {
    font-family: var(--urd-font-mono);
    font-size: var(--urd-text-small);
    color: var(--urd-color-quiet);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }

  .ps-x {
    display: grid;
    flex: none;
    place-items: center;
    width: 1.9rem;
    height: 1.9rem;
    padding: 0;
    color: inherit;
    cursor: pointer;
    background: transparent;
    border: 1px solid var(--urd-wash-4);
    border-radius: 8px;
  }

  .ps-x:hover {
    background: var(--urd-wash-2);
  }

  .ps-body {
    min-height: 0;
    padding: 1rem 1.25rem 1.25rem;
    overflow-y: auto;
    scrollbar-width: thin;
  }
</style>
