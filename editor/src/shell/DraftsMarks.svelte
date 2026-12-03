<script>
  /* The Drafts tab's marks: «saving», «saved» with a check, else the amber count of what stands in this browser alone; a dot while a saved draft is new. */
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../lib/icons.js';
  const ed = getContext('urd-editor');
  let { corner = false } = $props();
</script>

{#if ed.savedBusy}
  <span class="drafts-state" class:corner aria-hidden="true">{#if corner}<span class="drafts-spin"></span>{:else}{ta('drafts.saving')}{/if}</span>
{:else if ed.savedJust}
  <span class="drafts-state done" class:corner aria-hidden="true">{@html ICONS.check}{#if !corner}{ta('drafts.justSaved')}{/if}</span>
{:else if ed.draftsWaiting}
  <span class="drafts-count" class:corner aria-hidden="true"><span>{ed.draftsWaiting}</span></span>
{/if}
{#if ed.draftsFresh}<span class="update-dot legal-dot" class:update-dot-inline={!corner} aria-hidden="true"></span>{/if}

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

  .drafts-state :global(svg) {
    width: 0.8rem;
    height: 0.8rem;
  }

  /* On the rail's icon: the count as a badge at its corner, the state as a small mark there */
  .corner {
    position: absolute;
    right: 3px;
    bottom: 3px;
    margin: 0;
  }

  .drafts-count.corner {
    min-width: 0.85rem;
    height: 0.85rem;
    padding: 0 0.2rem;
    background: var(--urd-color-mark);
    color: var(--urd-color-on-mark);
    font-size: var(--urd-text-small);
    vertical-align: baseline;
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }

  .drafts-spin {
    width: 0.55rem;
    height: 0.55rem;
    border: 1.5px solid currentColor;
    border-right-color: transparent;
    border-radius: 50%;
    animation: drafts-spin 0.8s linear infinite;
  }

  @keyframes drafts-spin {
    to { transform: rotate(1turn); }
  }

  @media (prefers-reduced-motion: reduce) {
    .drafts-spin { animation: none; }
  }
</style>
