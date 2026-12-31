<script>
  /* The Urd settings' groups as folds, or as a `list` under headings. A search lists what it finds, and in the `list` shows the settings themselves. */
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { adminIcon } from '$engine/admin-icons.js';
  import { searchLangs } from '../lib/search-langs.svelte.js';
  import { groupValue, holdsOwn, visibleGroups } from '../lib/settings-model.js';
  import { EVERY_GROUP, canUndo, forgetReset, resetSettings, settingsContext, undoReset } from '../state/settings.svelte.js';
  import Coming from '../lib/kit/Coming.svelte';
  import EmptyState from '../lib/kit/EmptyState.svelte';
  import Fold from '../lib/kit/Fold.svelte';
  import HelpMark from '../lib/kit/HelpMark.svelte';
  import ResetTwice from '../lib/kit/ResetTwice.svelte';
  import Row from '../lib/kit/Row.svelte';
  import SettingControl from './SettingControl.svelte';
  import SettingsFound from './SettingsFound.svelte';

  const ed = getContext('urd-editor');
  let { query = '', list = false } = $props();
  const c = settingsContext(ed);
  // A setting is found by its words in any language once the other languages are in (search-langs.js); a typed query loads them.
  $effect(() => searchLangs.need(query));
  $effect(() => forgetReset);
  const searching = $derived(Boolean(query.trim()));
  const groups = $derived(visibleGroups(query, c));
  const yours = $derived(groups.filter((group) => !group.shared));
  const shared = $derived(groups.filter((group) => group.shared));
  const nameOf = (s) => [s.labelKey, s.whereKey].filter(Boolean).map((key) => ta(key)).join(' · ');
  /** What a search has found, said as it changes: how many, but for those that come later, or that there are none. */
  const count = $derived(groups.flatMap((group) => group.settings).filter((s) => !s.coming).length);
  const says = $derived(!searching ? '' : !groups.length ? ta('settings.noMatch') : count ? ta(count === 1 ? 'settings.found.one' : 'settings.found', { n: count }) : '');
</script>

{#snippet sharedMark()}<span class="st-shared" data-tip={ta('tip.settings.shared')}>{@html adminIcon('globe')}{ta('settings.shared')}</span>{/snippet}

{#snippet row(s, inside)}
  {#if s.coming}
    <div data-st-row={s.id}><Coming name={nameOf(s)} version={s.coming} /></div>
  {:else}
    {#snippet help()}<HelpMark title={ta(s.labelKey)} lines={[ta(s.tipKey)]} />{/snippet}
    <Row over snug under={Boolean(s.parent)} label={ta(s.labelKey)} where={s.whereKey ? ta(s.whereKey) : ''} labelId="st-n-{s.id}" aside={s.tipKey ? help : undefined} class="st-row" data-st-row={s.id}>
      {#if inside}<div data-st-row={inside.id}><SettingControl setting={inside} {c} nameId="st-n-{s.id}" /></div>{/if}
      <SettingControl setting={s} {c} nameId="st-n-{s.id}" />
    </Row>
  {/if}
{/snippet}

{#snippet rows(group)}
  {#each group.settings.filter((s) => !s.inside) as s (s.id)}{@render row(s, group.settings.find((x) => x.inside && x.parent === s.id))}{/each}
{/snippet}

{#snippet drawn(group)}
  {#if list}
    <section class="st-section" id="st-sec-{group.id}" aria-labelledby="st-h-{group.id}">
      <h3 class="st-head" id="st-h-{group.id}">{ta(group.labelKey)}{#if group.shared}{@render sharedMark()}{/if}</h3>
      {@render rows(group)}
    </section>
  {:else}
    <Fold surface="settings" id={group.id} title={ta(group.labelKey)} mark={group.shared ? sharedMark : undefined} value={groupValue(group, c)} below={ed.phoneLayout} defaultOpen={group.id === 'look'}
      reset={holdsOwn(group.id, c) ? () => resetSettings(group.id, c) : null} twice={{ again: ta('settings.resetAgain'), done: canUndo(group.id, c), undo: () => undoReset(c) }}>
      {@render rows(group)}
    </Fold>
  {/if}
{/snippet}

{#if !list}<p class="st-count" class:none={!groups.length} role="status">{says}</p>{/if}
{#if searching && !list}
  {#if groups.length}<SettingsFound {groups} {nameOf} onpick={ed.openSettingsAt} />{/if}
{:else}
<div class="st-groups">
  {#each yours as group (group.id)}{@render drawn(group)}{/each}
  {#if !searching}
    <div class="st-restore">
      <ResetTwice label={ta('settings.restore')} again={ta('settings.restoreAgain')} done={canUndo(EVERY_GROUP, c)} onreset={() => resetSettings(EVERY_GROUP, c)} onundo={() => undoReset(c)} />
    </div>
  {/if}
  {#each shared as group (group.id)}{@render drawn(group)}{/each}
  {#if !groups.length}<EmptyState text={ta('settings.noMatch')} />{/if}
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

  .st-section {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 6px;
    padding-bottom: 12px;
    scroll-margin-top: 8px;
  }

  .st-head {
    display: flex;
    align-items: center;
    gap: 8px;
    margin: 0;
    padding: 6px 2px;
    font-size: var(--urd-text-body);
    font-weight: 600;
  }

  .st-groups :global(.st-row) {
    scroll-margin-block: 8px;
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
