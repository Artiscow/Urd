<script>
  /* Urd settings in the tablet layout: the list of the groups beside the open group's page, or in a narrower window one in the other's place. */
  import { getContext, tick } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import LazyPart from '../lib/LazyPart.svelte';
  import PanelHead from '../lib/kit/PanelHead.svelte';
  import ResetTwice from '../lib/kit/ResetTwice.svelte';
  import ScrollArea from '../lib/kit/ScrollArea.svelte';
  import { keepScroll } from '../lib/scroll-place.js';
  import { holdsOwn, visibleGroups } from '../lib/settings-model.js';
  import SettingsPanel from '../panels/SettingsPanel.svelte';
  import { canUndo, resetSettings, settingsContext, undoReset } from '../state/settings.svelte.js';
  import SettingsRows from './SettingsRows.svelte';

  const ed = getContext('urd-editor');
  const c = settingsContext(ed);
  const groups = $derived(visibleGroups('', c));
  const updates = $derived(ed.settingsGroup === 'update');
  /** The group whose page is drawn; the first one where the one last open is not there. */
  const group = $derived(groups.find((g) => g.id === ed.settingsGroup) ?? groups[0]);
  const page = $derived(updates ? 'update' : group.id);
  const name = $derived(ta(updates ? 'panel.update' : group.labelKey));
  const back = $derived(ed.settingsAlone ? { name: ta('settings.title'), go: ed.leaveSettingsPage } : undefined);
  const resets = $derived(!updates && !group.shared && (holdsOwn(group.id, c) || canUndo(group.id, c)));

  let listEl = $state(null);
  let pageEl = $state(null);
  /** Whether the focus has been given once, after which the way back leads to the row of the page left. */
  let entered = false;

  const rowOf = () => listEl?.querySelector(`[data-st-page="${page}"] button`) ?? listEl?.querySelector('.column-head button');

  // Where one takes the other's place the focus goes with it: to the way back, to the group's row, and to «Close» as the list first opens.
  $effect(() => {
    if (!ed.settingsAlone) {
      // A window made wide enough for both takes the way back away, and the focus that stood on it goes to the page's row.
      if (entered) tick().then(() => { if (document.activeElement === document.body) rowOf()?.focus({ preventScroll: true }); });
      return;
    }
    const inside = ed.settingsInside;
    tick().then(() => {
      const shown = inside ? pageEl : listEl;
      if (!shown || shown.contains(document.activeElement)) return;
      const to = inside ? shown.querySelector('.column-back') : entered ? rowOf() : shown.querySelector('.column-head button');
      to?.focus({ preventScroll: true });
      entered = true;
    });
  });
</script>

<div class="st-two" class:beside={!ed.settingsAlone}>
  <div class="st-side" class:out={ed.settingsAlone && ed.settingsInside} inert={ed.settingsAlone && ed.settingsInside} bind:this={listEl}>
    <PanelHead bar name={ta('settings.title')} onclose={ed.closeSettings} inWords />
    <SettingsPanel onopen={ed.openSettingsPage} current={ed.settingsAlone ? '' : page} />
  </div>
  {#if ed.settingsPage}
    <section class="st-page" aria-label={name} bind:this={pageEl}>
      <PanelHead bar {name} {back} />
      {#key page}
        <ScrollArea class="st-page-scroll" {@attach keepScroll(`settings:${page}`)}>
          {#if updates}<div class="st-page-panel"><LazyPart name="UpdatePanel" /></div>
          {:else}<div class="st-page-rows"><SettingsRows {group} {c} /></div>{/if}
        </ScrollArea>
      {/key}
      {#if resets}
        <div class="st-page-foot">
          <ResetTwice outlined label={ta('menu.reset')} again={ta('settings.resetAgain')} done={canUndo(group.id, c)} onreset={() => resetSettings(group.id, c)} onundo={() => undoReset(c)} />
        </div>
      {/if}
    </section>
  {/if}
</div>

<style>
  .st-two {
    display: grid;
    flex: 1;
    grid-template: minmax(0, 1fr) / minmax(0, 1fr);
    min-height: 0;
  }

  .st-two.beside {
    grid-template-columns: 300px minmax(0, 1fr);
  }

  .st-side,
  .st-page {
    display: flex;
    flex-direction: column;
    min-width: 0;
    min-height: 0;
    background: var(--urd-color-surface);
  }

  .beside > .st-side {
    border-right: 1px solid var(--urd-wash-2);
  }

  /* In a narrower window both stand in the one place, the list keeping its scroll under the page */
  .st-two:not(.beside) > * {
    grid-area: 1 / 1;
  }

  .st-side.out {
    visibility: hidden;
  }

  .st-side > :global(.st-panel) {
    margin-top: 12px;
  }

  .st-page > :global(.st-page-scroll) {
    flex: 1;
  }

  .st-page-rows {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 10px;
    padding: 16px 22px;
  }

  .st-two:not(.beside) :is(.st-page-rows, .st-page-panel) {
    padding: 12px 14px;
  }

  .st-page-rows > :global(.st-row) {
    scroll-margin-block: 8px;
  }

  .st-page-panel {
    max-width: 640px;
    padding: 16px 22px;
  }

  .st-page-foot {
    display: flex;
    align-items: center;
    flex: none;
    min-height: 60px;
    box-sizing: border-box;
    padding: 0 16px;
    border-top: 1px solid var(--urd-wash-2);
  }
</style>
