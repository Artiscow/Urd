<script>
  /* The save state in the bar: a word for each state, shortened where the bar is narrow, the mark while a saved draft is new; a press opens Drafts. */
  import { getContext } from 'svelte';
  import { ta, adminLang } from '$engine/i18n.js';
  const ed = getContext('urd-editor');

  /** The clock of the newest saved draft, for «Saved to drafts 11:48». */
  const savedClock = $derived.by(() => {
    const at = ed.savedList?.[0]?.savedAt;
    if (!at) return '';
    try {
      return new Intl.DateTimeFormat(adminLang(), { hour: '2-digit', minute: '2-digit' }).format(new Date(at));
    } catch {
      return '';
    }
  });

  /** The state in its long and short words: saving, everything published, saved to drafts, or saved in this browser alone. */
  const words = $derived.by(() => {
    if (ed.savedBusy) return { long: ta('save.saving'), short: ta('save.saving') };
    if (!ed.dirty) return { long: ta('save.published'), short: ta('save.publishedShort') };
    if (ed.savedAvailable && !ed.draftsWaiting && ed.savedList?.length) {
      return { long: savedClock ? ta('save.toDraftsAt', { time: savedClock }) : ta('save.toDrafts'), short: ta('save.short') };
    }
    return { long: ta('save.inBrowser'), short: ta('save.short') };
  });
</script>

<button type="button" class="save-state" data-drafts-tab disabled={Boolean(ed.looking)} onclick={(e) => ed.toggleDrafts(e.currentTarget)}>
  <span class="save-long">{words.long}</span><span class="save-short">{words.short}</span>
  {#if ed.draftsFresh}<span class="save-mark" aria-hidden="true"></span><span class="sr-only">{ta('save.fresh')}</span>{/if}
</button>
<span class="sr-only" role="status">{words.long}</span>

<style>
  .save-state {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    box-sizing: border-box;
    height: 32px;
    padding: 0 6px;
    border: 0;
    border-radius: var(--urd-radius-control);
    background: transparent;
    color: var(--urd-color-quiet);
    font: inherit;
    white-space: nowrap;
    cursor: pointer;
  }

  .save-state:hover:not(:disabled) {
    background: var(--urd-wash-2);
    color: var(--urd-color-text);
  }

  .save-short {
    display: none;
  }

  :global(.editor[data-fold~="save"] .topbar:not(.search-left)) .save-long {
    display: none;
  }

  :global(.editor[data-fold~="save"] .topbar:not(.search-left)) .save-short {
    display: inline;
  }

  .save-mark {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--urd-color-mark);
  }
</style>
