<script>
  /* The Drafts row's marks: «saving», «saved» with a check, else the amber count of what stands in this browser alone; a dot while a saved draft is new. */
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../lib/icons.js';
  const ed = getContext('urd-editor');
</script>

{#if ed.savedBusy}
  <span class="drafts-state" aria-hidden="true">{ta('drafts.saving')}</span>
{:else if ed.savedJust}
  <span class="drafts-state done" aria-hidden="true">{@html ICONS.check}{ta('drafts.justSaved')}</span>
{:else if ed.draftsWaiting}
  <span class="drafts-count" aria-hidden="true"><span>{ed.draftsWaiting}</span></span>
{/if}
{#if ed.draftsFresh}<span class="update-dot legal-dot update-dot-inline" aria-hidden="true"></span>{/if}

<style>
  /* The count in the amber of the This browser tab: a circle of one height in the word's font size, raised by 0.1cap to centre on the word's capitals. */
  .drafts-count {
    display: inline-grid;
    place-items: center;
    min-width: 1.05rem;
    height: 1.05rem;
    margin-left: 0.3rem;
    padding: 0 0.3rem;
    box-sizing: border-box;
    border-radius: 999px;
    background: color-mix(in srgb, var(--urd-color-mark) 14%, transparent);
    color: var(--urd-color-mark);
    font-weight: 700;
    line-height: 1;
    vertical-align: 0.1cap;
  }

  .drafts-count > span {
    font-size: max(0.8em, var(--urd-text-small));
    text-box: trim-both cap alphabetic;
  }

  .drafts-state {
    display: inline-flex;
    align-items: center;
    gap: 0.2rem;
    margin-left: 0.35rem;
    font-size: var(--urd-text-small);
    opacity: 0.75;
    white-space: nowrap;
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }

  .drafts-state.done {
    color: var(--urd-color-accent);
    opacity: 1;
  }
</style>
