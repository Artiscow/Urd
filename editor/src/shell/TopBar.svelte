<script>
  /* The top bar: the page's name, Desktop, Phone and Both, and the zoom; undo, Preview, the person and Publish on the right. */
  import { menuMotion } from '../lib/motion.svelte.js';
  import { getContext, tick } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../lib/icons.js';
  import { COMPUTER_BAR, computerBar } from '../lib/layout.js';
  import PageSwitcher from './PageSwitcher.svelte';
  import UndoButtons from './UndoButtons.svelte';
  import PersonMenu from './PersonMenu.svelte';
  import PublishMenu from './PublishMenu.svelte';
  import SearchBar from './SearchBar.svelte';
  import ReviewCount from './ReviewCount.svelte';
  import ViewRows from './ViewRows.svelte';
  import ZoomRows from './ZoomRows.svelte';
  import Button from '../lib/kit/Button.svelte';
  import PanelHead from '../lib/kit/PanelHead.svelte';
  import PopUp from '../lib/kit/PopUp.svelte';
  import ScrollArea from '../lib/kit/ScrollArea.svelte';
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

  /** The views in the order they stand. */
  const VIEWS = ['desktop', 'mobile', 'both'];
  /** The view whose sizes stand open. */
  const sizesOf = $derived(Object.keys(SPLITS).find((id) => SPLITS[id].menu === ed.toolMenu) ?? null);

  /** The views by name, the one shown by the width it was dragged to. */
  const views = $derived(VIEWS.map((id) => [id, id === ed.viewShown && ed.freeWidth ? `${ed.freeWidth} px` : ed.viewWords(id), id === 'both' ? ta('tip.livePhone') : undefined]));
  /** The view whose sizes the one button offers. */
  const sizesFor = $derived(ed.viewShown === 'mobile' ? 'mobile' : 'desktop');

  /** A press on a view: another view switches to it, and Desktop or Phone while it is shown opens its sizes. */
  function pressDevice(id) {
    if (ed.viewShown === id && SPLITS[id]) pressMenu(SPLITS[id].menu);
    else ed.showView(id);
  }

  /** The menu of the one button for the views, on its rows or on the sizes opened inside it, which are kept while it fades out. */
  const VIEW_MENUS = ['views', 'viewSizes'];
  const viewsOpen = $derived(VIEW_MENUS.includes(ed.toolMenu));
  let keptSizes = false;
  const sizesIn = $derived(viewsOpen ? (keptSizes = ed.toolMenu === 'viewSizes') : keptSizes);
  let popEl = $state(null);
  /** Goes into the sizes or back out of them, the focus on the way back or on the row that opened them. */
  function goInside(inside) {
    ed.toolMenu = inside ? 'viewSizes' : 'views';
    tick().then(() => popEl?.querySelector(inside ? '.column-back' : '[data-inside] button')?.focus({ preventScroll: true }));
  }
  function stepBack() {
    if (ed.toolMenu !== 'viewSizes') return false;
    goInside(false);
    return true;
  }

  /** The widths the bar is fitted by (lib/layout.js): its own, the whole name's, each part's as it stands, and the changing parts' at their longest. */
  let barW = $state(0);
  let nameW = $state(0);
  let viewsW = $state(0);
  let sessionW = $state(0);
  let publishW = $state(0);
  let longestW = $state(0);
  const fit = $derived(barW && nameW && viewsW
    ? computerBar({ bar: barW, name: nameW, parts: viewsW + sessionW + publishW, longest: longestW - COMPUTER_BAR.gap + sessionW, left: ed.searchPlace === 'left' }) : null);
  /** A menu of the views closes as the bar changes between three buttons and one. */
  $effect(() => {
    const gone = fit?.one ? Object.values(SPLITS).map((s) => s.menu) : VIEW_MENUS;
    if (gone.includes(ed.toolMenu)) ed.toolMenu = null;
  });
  const page = $derived(ed.siteDraft?.pages.find((p) => p.id === ed.pageId)?.title ?? '');

  const percent = (zoom) => Math.round(zoom * 100);
  const closeMenu = () => (ed.toolMenu = null);
</script>

{#snippet toReview(id)}
  <!-- On Phone, how many sections need a look there; on a view dragged to a width of its own, its name for a screen reader -->
  {#if id === ed.viewShown && ed.freeWidth}<span class="sr-only">{ed.viewWords(id)}</span>{/if}
  {#if id === 'mobile'}<ReviewCount />{/if}
{/snippet}

{#snippet sizes(id)}
  <div class="tool-pop device-pop" transition:menuMotion>
    <ViewRows sizes of={id} review={id === 'mobile'} heading={ta(SPLITS[id].sizesKey)} onclose={closeMenu} />
  </div>
{/snippet}

{#snippet count()}<ReviewCount />{/snippet}

{#snippet viewsButton(press)}
  <Button iconAfter={ICONS.chevronDown} mark={count} aria-label={ed.viewsLabel} {...press} onclick={(event) => { event.preventDefault(); pressMenu('views'); }}>{ed.freeWidth ? `${ed.freeWidth} px` : ed.viewWords(ed.viewShown)}</Button>
{/snippet}

<!-- The parts whose words change, at the longest each can hold: the view shown at a dragged width, two figures to review and two waiting -->
{#snippet longest(wide)}
  <span class="topbar-group">
    <Tabs views tabs={VIEWS.map((id) => [id, id === wide ? '0000 px' : ed.viewWords(id)])} value={wide} menus={Object.keys(SPLITS)} mark={twoFigures} />
    <Button iconAfter={ICONS.chevronDown}><span class="zoom-cap">100%</span></Button>
    <Button kind="accent" count={88} iconAfter={ICONS.chevronDown}>{ta('ui.publish')}</Button>
  </span>
{/snippet}
{#snippet twoFigures(id)}{#if id === 'mobile'}<span class="seg-count"><span>88</span></span>{/if}{/snippet}

<header class="topbar" class:hidden={!ed.chromeVisible} class:search-left={ed.searchPlace === 'left'} bind:this={ed.toolMenuEl} bind:clientWidth={barW}
  style:--bar-name={fit && `${fit.name}px`} style:--bar-search={fit && `${fit.search}px`}>
  {#if ed.site}
    <span class="topbar-group">
      <PageSwitcher cut={fit?.cut} />
      {#if ed.searchPlace === 'left'}<SearchBar />{/if}
      <span class="topbar-group" bind:offsetWidth={viewsW}>
        {#if fit?.one}
          <!-- One button for the views where the bar is too tight for three; its menu opens on a press or a mouse's rest -->
          <!-- svelte-ignore a11y_no_static_element_interactions -->
          <span class="toolmenu" onpointerenter={(e) => menuRest('views', true, e)} onpointerleave={(e) => ed.toolMenu !== 'viewSizes' && menuRest('views', false, e)}>
            <PopUp trigger={viewsButton} width={sizesIn ? 330 : 290} fades aria-label={ta('more.showAs')} {stepBack} bind:open={() => viewsOpen, (on) => { if (on !== viewsOpen) ed.toolMenu = on ? 'views' : null; }}>
              <div class="pop-in" bind:this={popEl}>
                {#if sizesIn}<PanelHead name={ta(sizesFor === 'mobile' ? 'lbl.phoneSizes' : 'lbl.screenSizes')} back={{ name: ta('more.showAs'), go: () => goInside(false) }} />{/if}
                <ScrollArea class="pop-body"><ViewRows sizes={sizesIn} of={sizesFor} review={!sizesIn} onsizes={() => goInside(true)} onclose={closeMenu} /></ScrollArea>
              </div>
            </PopUp>
          </span>
        {:else}
          <!-- Desktop, Phone and Both; a press on another switches to it, and a press on the one shown, or a mouse's rest, opens its sizes -->
          <Tabs views tabs={views} value={ed.viewShown} label={ta('lbl.group.device')} onpick={pressDevice} menus={Object.keys(SPLITS)} opened={sizesOf} menu={sizes} mark={toReview}
            onrest={(id, on, event) => menuRest(SPLITS[id].menu, on, event)} off={ed.looking ? ['both'] : []} />
        {/if}
        <!-- The zoom as a bare percentage; its menu holds minus and plus, the fit, the sizes, and Grid and Guides -->
        <span class="toolmenu">
          <Button iconAfter={ICONS.chevronDown} aria-haspopup="true" expanded={ed.toolMenu === 'zoom'} aria-label={`${ta('lbl.group.zoom')} ${percent(ed.zoom)}%`}
            onclick={() => pressMenu('zoom')}><span class="zoom-cap">{percent(ed.zoom)}%</span></Button>
          {#if ed.toolMenu === 'zoom'}
            <div class="tool-pop" transition:menuMotion role="group" aria-label={ta('lbl.group.zoom')}>
              <ZoomRows onpick={closeMenu} />
            </div>
          {/if}
        </span>
      </span>
    </span>

    <!-- The bar's middle column is the search, unless it stands on the left -->
    {#if ed.searchPlace !== 'left'}<SearchBar />{/if}

    <span class="topbar-group topbar-right">
      <span class="topbar-group" bind:offsetWidth={sessionW}>
        <UndoButtons />
        <Button data-opens-preview disabled={Boolean(ed.looking)} onclick={ed.toggleChrome}>{ta('ui.preview')}</Button>
        {#if ed.auth?.loggedIn || ed.authLocal}
          <PersonMenu />
        {:else if ed.auth}
          <Button href="/api/github/login">{ta('ui.logIn')}</Button>
        {/if}
      </span>
      <!-- Publish with its count, opening on a press or a mouse's rest: what waits, Drafts, the latest publishes and «Every publish». -->
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <span class="toolmenu publish-wrap" bind:offsetWidth={publishW} onpointerenter={(e) => menuRest('publish', true, e)} onpointerleave={(e) => menuRest('publish', false, e)}>
        <Button kind="accent" data-opens-publish count={ed.publishGoing.size} iconAfter={ICONS.chevronDown} expanded={ed.toolMenu === 'publish'} aria-haspopup="true" aria-describedby={ed.dirty ? 'publish-waiting' : undefined}
          onclick={() => pressMenu('publish')}>{ta('ui.publish')}</Button>
        {#if ed.dirty}<span class="sr-only" id="publish-waiting">{ed.goingWords}</span>{/if}
        {#if ed.toolMenu === 'publish'}
          <div class="tool-pop publish-pop" transition:menuMotion role="group" aria-label={ta('publish.menu')}><PublishMenu onclose={closeMenu} /></div>
        {/if}
      </span>
    </span>

    <!-- What the bar is fitted by, drawn unseen: the page's whole name, and the parts whose words change at their longest -->
    <span class="topbar-measures" aria-hidden="true" inert>
      <span bind:offsetWidth={nameW}><Button iconAfter={ICONS.chevronDown}>{page}</Button></span>
      <span bind:offsetWidth={longestW}>{#each VIEWS as id (id)}{@render longest(id)}{/each}</span>
    </span>
  {/if}
</header>
