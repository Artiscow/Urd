<script>
  /* The banner over the canvas while a saved draft is looked at: which draft, from which browser and when, and the ways to switch, open it or go back. */
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../lib/icons.js';
  import Button from '../lib/kit/Button.svelte';
  import Tabs from '../lib/kit/Tabs.svelte';
  const ed = getContext('urd-editor');
  const look = $derived(ed.looking);
  const row = $derived(ed.savedList.find((r) => r.part === look?.part));

  /** «Open here»: the look ends, and the saved draft is opened as one undo step, after a question where this browser holds its own changes. */
  function openHere() {
    const part = look.part;
    ed.endLook();
    void ed.openSaved(part);
  }
</script>

{#if look}
  <div class="look-banner" role="region" aria-label={ta('look.label')}>
    <span class="look-eye" aria-hidden="true">{@html ICONS.eye}</span>
    <span class="look-words"><b>{look.name}</b>{#if look.from || look.when}<small>{[look.from, look.when].filter(Boolean).join(' · ')}</small>{/if}</span>
    {#if look.both}
      <span class="look-choice"><Tabs small label={ta('drafts.lookBoth')} value={look.showing} tabs={[['saved', ta('look.saved')], ['mine', ta('look.mine')]]} onpick={(v) => ed.showLooked(v)} /></span>
    {/if}
    <span class="look-choice"><Tabs small label={ta('look.view')} value={ed.deviceId === 'mobile' ? 'mobile' : 'desktop'} tabs={[['desktop', ta('look.screen')], ['mobile', ta('look.phone')]]} onpick={(v) => { ed.deviceId = v; }} /></span>
    {#if look.part.startsWith('page-')}<Button onclick={() => ed.openSavedInTab(look.part)}>{ta('drafts.newTab')}</Button>{/if}
    <Button onclick={() => ed.endLook()}>{ta('look.back')}</Button>
    {#if row && row.here !== 'same'}<Button kind="accent" onclick={openHere}>{ta('saved.open')}</Button>{/if}
  </div>
{/if}

<style>
  /* At the canvas's top left, clear of the Drafts window, which opens under or beside its tab */
  .look-banner {
    position: absolute;
    top: 10px;
    left: 12px;
    z-index: 5;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: center;
    gap: 0.5rem;
    width: max-content;
    max-width: calc(100% - 24px);
    padding: 0.4rem 0.5rem 0.4rem 0.7rem;
    border: 1px solid color-mix(in srgb, var(--urd-color-mark) 60%, transparent);
    border-radius: 10px;
    background: var(--urd-color-surface);
    box-shadow: var(--urd-shadow-menu);
    color: var(--urd-color-text);
    font-size: 0.82rem;
  }

  .look-eye {
    display: inline-flex;
    color: var(--urd-color-mark);
  }

  .look-words {
    display: inline-flex;
    align-items: baseline;
    gap: 0.45rem;
    min-width: 0;
  }

  .look-words small {
    color: var(--urd-color-quiet);
  }

  .look-choice {
    flex: none;
    width: 9.5rem;
  }
</style>
