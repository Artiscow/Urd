<script>
  /* The Urd settings' groups as folds, or with `onopen` as rows that open their page, the `current` one marked. A search lists what it finds. */
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { adminIcon } from '$engine/admin-icons.js';
  import { searchLangs } from '../lib/search-langs.svelte.js';
  import { groupValue, holdsOwn, nameOf, visibleGroups } from '../lib/settings-model.js';
  import { EVERY_GROUP, canUndo, forgetReset, resetSettings, settingsContext, undoReset } from '../state/settings.svelte.js';
  import Fold from '../lib/kit/Fold.svelte';
  import ResetTwice from '../lib/kit/ResetTwice.svelte';
  import Row from '../lib/kit/Row.svelte';
  import SettingsFound from './SettingsFound.svelte';
  import SettingsRows from './SettingsRows.svelte';

  const ed = getContext('urd-editor');
  let { query = '', onopen = undefined, current = '' } = $props();
  const c = settingsContext(ed);
  // A setting is found by its words in any language once the other languages are in (search-langs.js); a typed query loads them.
  $effect(() => searchLangs.need(query));
  $effect(() => forgetReset);
  const searching = $derived(Boolean(query.trim()));
  const groups = $derived(visibleGroups(query, c));
  const yours = $derived(groups.filter((group) => !group.shared));
  const shared = $derived(groups.filter((group) => group.shared));
  /** What a search has found, said as it changes: how many, but for those that come later, or that there are none. */
  const count = $derived(groups.flatMap((group) => group.settings).filter((s) => !s.coming).length);
  const says = $derived(!searching ? '' : !groups.length ? ta('settings.noMatch') : count ? ta(count === 1 ? 'settings.found.one' : 'settings.found', { n: count }) : '');
</script>

{#snippet sharedMark()}<span class="st-shared" data-tip={ta('tip.settings.shared')}>{@html adminIcon('globe')}{ta('settings.shared')}</span>{/snippet}

{#snippet drawn(group)}
  {#if onopen}
    <Row raised bold arrow label={ta(group.labelKey)} aside={group.shared ? sharedMark : undefined} press={{ 'aria-current': group.id === current ? 'true' : undefined }} onpress={() => onopen(group.id)} data-st-page={group.id}>
      {#snippet hint()}<span class="st-says">{groupValue(group, c)}</span>{/snippet}
    </Row>
  {:else}
    <Fold surface="settings" id={group.id} title={ta(group.labelKey)} mark={group.shared ? sharedMark : undefined} value={groupValue(group, c)} below={ed.phoneLayout} defaultOpen={group.id === 'look'}
      reset={holdsOwn(group.id, c) ? () => resetSettings(group.id, c) : null} twice={{ again: ta('settings.resetAgain'), done: canUndo(group.id, c), undo: () => undoReset(c) }}>
      <SettingsRows {group} {c} />
    </Fold>
  {/if}
{/snippet}

<p class="st-count" class:none={!groups.length} role="status">{says}</p>
{#if searching}
  {#if groups.length}<SettingsFound {groups} nameOf={(s) => nameOf(s, c)} onpick={ed.openSettingsAt} />{/if}
{:else}
<div class="st-groups" class:pages={onopen}>
  {#each yours as group (group.id)}{@render drawn(group)}{/each}
  <div class="st-restore">
    <ResetTwice label={ta('settings.restore')} again={ta('settings.restoreAgain')} done={canUndo(EVERY_GROUP, c)} onreset={() => resetSettings(EVERY_GROUP, c)} onundo={() => undoReset(c)} />
  </div>
  {#each shared as group (group.id)}{@render drawn(group)}{/each}
</div>
{/if}

<style>
  .st-count {
    margin: 0;
    padding: 0 4px 4px;
    font-size: var(--urd-text-small);
    font-weight: 600;
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    color: var(--urd-color-quiet);
  }

  /* Empty it takes no room, and stays for a screen reader to hear it change */
  .st-count:empty {
    padding: 0;
  }

  .st-count.none {
    padding: 14px;
    font-size: var(--urd-text-body);
    font-weight: 400;
    letter-spacing: normal;
    word-spacing: normal;
  }

  .st-groups {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 6px;
  }

  .st-groups.pages {
    grid-auto-rows: minmax(calc(var(--urd-row) + 12px), auto);
    gap: 8px;
  }

  .st-groups :global(.st-row) {
    scroll-margin-block: 8px;
  }

  /* What a group holds, at the size of its name */
  .st-says {
    font-size: var(--urd-text-body);
    letter-spacing: normal;
    word-spacing: normal;
  }

  .st-restore {
    display: flex;
    justify-content: flex-end;
    padding: 6px 0;
  }

  .st-shared {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    --urd-icon: 12px;
    padding: 2px 8px;
    font-size: var(--urd-text-small);
    font-weight: 400;
    line-height: 1.3;
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    border: 1px solid var(--urd-color-edge);
    border-radius: 999px;
  }
</style>
