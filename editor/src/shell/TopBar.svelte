<script>
  /* The top bar: the page's name, Desktop, Phone and Both, and the zoom; undo, the save state, Preview, the person and Publish on the right. */
  import { menuMotion } from '../lib/motion.svelte.js';
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../lib/icons.js';
  import PageSwitcher from './PageSwitcher.svelte';
  import UndoButtons from './UndoButtons.svelte';
  import SaveState from './SaveState.svelte';
  import PersonMenu from './PersonMenu.svelte';
  import PublishMenu from './PublishMenu.svelte';
  import SearchBar from './SearchBar.svelte';
  import DeviceSizes from './DeviceSizes.svelte';
  import ZoomRows from './ZoomRows.svelte';
  import Button from '../lib/kit/Button.svelte';
  import Tabs from '../lib/kit/Tabs.svelte';
  const ed = getContext('urd-editor');

  /** A tool menu opens on a mouse's rest on its button and closes a moment after the mouse leaves; one holding the focus stays until a press outside or Escape. */
  const restTimers = {};
  /** The menu a rest opened, which the press that often follows the rest keeps open rather than closing. */
  let restOpened = null;
  function menuRest(id, on, event) {
    if (event.pointerType !== 'mouse') return;
    const wrap = event.currentTarget;
    clearTimeout(restTimers[id]);
    restTimers[id] = setTimeout(() => {
      if (on && ed.toolMenu !== id) {
        ed.toolMenu = id;
        restOpened = id;
      } else if (!on && ed.toolMenu === id && !wrap?.contains(document.activeElement)) ed.toolMenu = null;
    }, on ? 180 : 280);
  }
  /** A press on a menu's button: it opens or closes the menu, but leaves one a rest just opened standing. */
  function pressMenu(id) {
    clearTimeout(restTimers[id]);
    if (ed.toolMenu === id && restOpened === id) {
      restOpened = null;
      return;
    }
    restOpened = null;
    ed.toolMenu = ed.toolMenu === id ? null : id;
  }
  $effect(() => () => Object.values(restTimers).forEach(clearTimeout));
  /** The views with sizes: the menu each opens once shown, and its heading. */
  const SPLITS = { desktop: { menu: 'screen', sizesKey: 'lbl.screenSizes' }, mobile: { menu: 'phone', sizesKey: 'lbl.phoneSizes' } };

  /** The views by name: Desktop and Phone, and the two together. */
  const views = $derived([...ed.devices.map((d) => [d.id, ta(`lbl.device.${d.id}`)]), ['both', ta('lbl.view.both'), ta('tip.livePhone')]]);
  /** The view whose sizes stand open. */
  const sizesOf = $derived(Object.keys(SPLITS).find((id) => SPLITS[id].menu === ed.toolMenu) ?? null);
  const reviewWords = $derived(ta(ed.attentionCount === 1 ? 'ui.attentionOne' : 'ui.attentionMany', { n: ed.attentionCount }));

  /** A press on a view: another view switches to it, and Desktop or Phone while it is shown opens its sizes. */
  function pressDevice(id) {
    if (ed.viewShown === id && SPLITS[id]) pressMenu(SPLITS[id].menu);
    else ed.showView(id);
  }

  const percent = (scale) => Math.round(scale * 100);
  const closeMenu = () => (ed.toolMenu = null);
</script>

{#snippet toReview(id)}
  <!-- On Phone, how many sections need a look there -->
  {#if id === 'mobile' && ed.attentionCount > 0}<span class="seg-count" aria-hidden="true"><span>{ed.attentionCount}</span></span><span class="sr-only">{reviewWords}</span>{/if}
{/snippet}

{#snippet sizes(id)}
  <div class="tool-pop device-pop" transition:menuMotion>
    {#if id === 'mobile' && ed.attentionCount > 0}
      <button type="button" class="ghost device-review" onclick={() => { ed.toolMenu = null; ed.jumpToAttention(); }}>{@html ICONS.phone}<span>{reviewWords}</span></button>
      <hr class="gridmenu-divider" />
    {/if}
    <span class="mini-label">{ta(SPLITS[id].sizesKey)}</span>
    <DeviceSizes {id} onpick={closeMenu} />
  </div>
{/snippet}

<header class="topbar" class:hidden={!ed.chromeVisible} class:search-left={ed.searchPlace === 'left'} bind:this={ed.toolMenuEl}>
  {#if ed.site}
    <span class="topbar-group">
      <PageSwitcher />
      {#if ed.searchPlace === 'left'}<SearchBar />{/if}
      <!-- Desktop, Phone and Both; a press on another switches to it, and a press on the one shown, or a mouse's rest, opens its sizes -->
      <Tabs views tabs={views} value={ed.viewShown} label={ta('lbl.group.device')} onpick={pressDevice} menus={Object.keys(SPLITS)} opened={sizesOf} menu={sizes} mark={toReview}
        onrest={(id, on, event) => menuRest(SPLITS[id].menu, on, event)} off={ed.looking ? ['both'] : []} />
      {#if ed.freeWidth}
        <span class="free-chip" data-tip={ed.deviceTip(ed.device)}>{ta('lbl.ownWidth', { w: ed.freeWidth })}</span>
      {/if}
      <!-- The zoom as a bare percentage; its menu holds minus and plus, the fit, the sizes, and Grid and Guides -->
      <span class="toolmenu">
        <Button iconAfter={ICONS.chevronDown} aria-haspopup="true" expanded={ed.toolMenu === 'zoom'} aria-label={`${ta('lbl.group.zoom')} ${percent(ed.scale)}%`}
          onclick={() => pressMenu('zoom')}><span class="zoom-cap">{percent(ed.scale)}%</span></Button>
        {#if ed.toolMenu === 'zoom'}
          <div class="tool-pop" transition:menuMotion role="group" aria-label={ta('lbl.group.zoom')}>
            <ZoomRows onpick={closeMenu} />
          </div>
        {/if}
      </span>
    </span>

    <!-- The bar's middle column: the search at its centre, or empty while the search stands on the left -->
    {#if ed.searchPlace === 'left'}<span class="topbar-mid"></span>{:else}<SearchBar />{/if}

    <span class="topbar-group topbar-right">
      <UndoButtons />
      <SaveState />
      <Button data-opens-preview disabled={Boolean(ed.looking)} onclick={ed.toggleChrome}>{ta('ui.preview')}</Button>
      {#if ed.auth?.loggedIn}
        <PersonMenu />
      {:else if ed.auth}
        <Button href="/api/github/login">{ta('ui.loginGitHub')}</Button>
      {/if}
      <!-- Publish with its count, opening on a press or a mouse's rest: what waits, Drafts, the latest publishes and «Every publish». -->
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <span class="toolmenu publish-wrap" onpointerenter={(e) => menuRest('publish', true, e)} onpointerleave={(e) => menuRest('publish', false, e)}>
        <Button kind="accent" count={ed.publishGoing.size} iconAfter={ICONS.chevronDown} expanded={ed.toolMenu === 'publish'} aria-haspopup="true" aria-describedby={ed.dirty ? 'publish-waiting' : undefined}
          onclick={() => pressMenu('publish')}>{ta('ui.publish')}</Button>
        {#if ed.dirty}<span class="sr-only" id="publish-waiting">{ed.goingWords}</span>{/if}
        {#if ed.toolMenu === 'publish'}
          <div class="tool-pop publish-pop" transition:menuMotion role="group" aria-label={ta('publish.menu')}><PublishMenu onclose={closeMenu} /></div>
        {/if}
      </span>
    </span>
  {/if}
</header>
