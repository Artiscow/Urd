<script>
  /* The top bar: the page's name, Desktop, Phone and Both, and the zoom; undo, the save state, Preview, the person and Publish on the right. */
  import { menuMotion } from '../lib/motion.svelte.js';
  import { getContext } from 'svelte';
  import { ta, adminLang } from '$engine/i18n.js';
  import { ICONS } from '../lib/icons.js';
  import UnpublishedRows from '../lib/UnpublishedRows.svelte';
  import { dayAndTime } from '../lib/time-ago.js';
  import PageSwitcher from './PageSwitcher.svelte';
  import UndoButtons from './UndoButtons.svelte';
  import DraftsMarks from './DraftsMarks.svelte';
  import SaveState from './SaveState.svelte';
  import PersonMenu from './PersonMenu.svelte';
  import SearchBar from './SearchBar.svelte';
  import { PHONE_FILL_WIDTH, PHONE_WIDTH_MIN, PHONE_WIDTH_MAX, PHONE_HEIGHT_MIN, PHONE_HEIGHT_MAX } from '../lib/preview-width.js';
  import { SCREEN_WIDTH_MIN, SCREEN_WIDTH_MAX, SCREEN_HEIGHT_MIN, SCREEN_HEIGHT_MAX } from '../lib/own-screen.js';
  import { SCREEN_RATIOS, PHONE_RATIOS, RATIOS, ratioHeight, aspectOf, aspectText } from '../lib/aspect.js';
  const ed = getContext('urd-editor');

  /** The latest publishes for the Publish menu, when and by whom, read from the history the menu loads as it opens. */
  const publishes = $derived((ed.historyList ?? []).filter((p) => p?.date).slice(0, 2)
    .map((p) => ({ sha: p.sha, when: dayAndTime(new Date(p.date).getTime(), adminLang()), who: p.author })));
  $effect(() => {
    if (ed.toolMenu === 'publish' && ed.historyList === null) ed.loadHistory();
  });

  /** What the Publish button's count says to a screen reader: what waits, or, where parts are kept for later, what is ticked to go. */
  const goingWords = $derived.by(() => {
    const n = ed.publishKept.length ? ed.publishGoing.size : ed.unpublished.length;
    if (ed.publishKept.length) return ta(n === 1 ? 'publish.going.one' : 'publish.going', { n });
    return ta(n === 1 ? 'publish.waiting.one' : 'publish.waiting', { n });
  });
  /** Under «Publish now», where parts are kept for later: how many. */
  const keptWords = $derived(ta(ed.publishKept.length === 1 ? 'publish.kept.one' : 'publish.kept', { n: ed.publishKept.length }));

  /** «Publish now» in the menu: the menu closes and the ticked parts are published. */
  function publishNow() {
    ed.toolMenu = null;
    ed.publishTicked();
  }

  /** A row of the menu's list: the menu closes and the owner is taken to the change. */
  function goTo(part) {
    ed.toolMenu = null;
    ed.goToUnpublished(part);
  }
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
  /** Each device's button: the fold-out it opens once shown, and the name of its sizes. */
  const SPLITS = { desktop: { menu: 'screen', sizesKey: 'lbl.screenSizes' }, mobile: { menu: 'phone', sizesKey: 'lbl.phoneSizes' } };

  /** What the canvas shows: the desktop, the phone, or both, the desktop with the live phone beside it. */
  const showing = $derived(ed.freeWidth ? null : ed.deviceId === 'mobile' ? 'mobile' : ed.livePhoneOn ? 'both' : 'desktop');

  /** A press on Desktop or Phone: another view switches to it, and the one shown opens its sizes. */
  function pressDevice(id) {
    if (showing === id) {
      pressMenu(SPLITS[id].menu);
      return;
    }
    ed.deviceId = id;
    if (id === 'desktop') ed.setLivePhone(false);
  }

  /** «Both»: the desktop with the live phone beside it. */
  function showBoth() {
    ed.deviceId = 'desktop';
    ed.setLivePhone(true);
  }

  /** The zoom's sizes in its menu, in per cent. */
  const ZOOMS = [100, 75, 50];
  const percent = (scale) => Math.round(scale * 100);

  /** A row of the zoom's menu: a size chosen, or the fit, and the menu closes. */
  function pickZoom(value) {
    if (value === 'fit') ed.zoomMode = 'fit';
    else ed.setZoom(value);
    ed.toolMenu = null;
  }

  /** A size picked in a fold-out sets its device and closes the fold-out. */
  function pickScreen(patch) {
    ed.setScreenPref(patch);
    ed.deviceId = 'desktop';
    ed.toolMenu = null;
  }

  function pickPhone(patch) {
    ed.setPhonePref(patch);
    ed.deviceId = 'mobile';
    ed.toolMenu = null;
  }

  /** The width a device stands at now, which a common ratio keeps. */
  const widthOf = (id) => ed.devices.find((d) => d.id === id)?.width ?? 0;

  /** A size's ratio in the admin's number format («19,5:9» in Norwegian); empty for a size without a height. */
  function ratioOf(width, height) {
    const num = new Intl.NumberFormat(adminLang(), { maximumFractionDigits: 2 });
    return aspectText(aspectOf(width, height), (n) => num.format(n));
  }

  /** A common ratio's name, written as a size's ratio is. */
  const ratioName = (id) => ratioOf(RATIOS[id][0], RATIOS[id][1]);
</script>

{#snippet screenSizes()}
  <!-- The desktop's sizes, each with its ratio: your own window, the common sizes, the common ratios and an own size; the pick sets the Desktop device -->
  <button type="button" class="ghost device-size" class:active={ed.deviceId === 'desktop' && !ed.freeWidth && ed.screenPref.size === 'window'} aria-pressed={ed.deviceId === 'desktop' && !ed.freeWidth && ed.screenPref.size === 'window'}
    onclick={() => pickScreen({ size: 'window' })}><span>{ta('lbl.screen.own')}</span><span class="device-size-px">{ed.ownWidth}</span><span class="device-ratio"></span></button>
  {#each ed.SCREEN_SIZES as s (s.id)}
    <button type="button" class="ghost device-size" class:active={ed.deviceId === 'desktop' && !ed.freeWidth && ed.screenPref.size === s.id} aria-pressed={ed.deviceId === 'desktop' && !ed.freeWidth && ed.screenPref.size === s.id}
      onclick={() => pickScreen({ size: s.id })}><span>{ta(`lbl.screenSize.${s.id}`)}</span><span class="device-size-px">{s.width} × {s.height}</span><span class="device-ratio">{ratioOf(s.width, s.height)}</span></button>
  {/each}
  {@render ratios('desktop', SCREEN_RATIOS, ed.screenPref, false, (r, w) => pickScreen({ size: 'ratio', ratio: r, ratioWidth: w }))}
  <div class="device-own" class:active={ed.deviceId === 'desktop' && !ed.freeWidth && ed.screenPref.size === 'own'}>
    <span>{ta('lbl.ownSize')}</span>
    <span class="device-own-fields">
      <input type="number" class="tb-num" min={SCREEN_WIDTH_MIN} max={SCREEN_WIDTH_MAX} step="10" value={ed.screenPref.width} aria-label={ta('lbl.screen.w')}
        data-tip={ta('tip.screen.width', { min: SCREEN_WIDTH_MIN, max: SCREEN_WIDTH_MAX })}
        onchange={(e) => { ed.setScreenPref({ size: 'own', width: Number(e.target.value) }); ed.deviceId = 'desktop'; e.target.value = ed.screenPref.width; }} />
      <span aria-hidden="true">×</span>
      <input type="number" class="tb-num" min="0" max={SCREEN_HEIGHT_MAX} step="10" placeholder="0" value={ed.screenPref.height || ''} aria-label={ta('lbl.screen.h')}
        data-tip={ta('tip.screen.height', { min: SCREEN_HEIGHT_MIN, max: SCREEN_HEIGHT_MAX })}
        onchange={(e) => { ed.setScreenPref({ size: 'own', height: Number(e.target.value) }); ed.deviceId = 'desktop'; e.target.value = ed.screenPref.height || ''; }} />
    </span>
    <span class="device-ratio">{ratioOf(ed.screenPref.width, ed.screenPref.height)}</span>
  </div>
{/snippet}

{#snippet ratios(id, list, pref, upright, pick)}
  <!-- The common ratios at the width the device stands at now, its height taken from the ratio -->
  {@const w = widthOf(id)}
  <div class="device-ratios" role="group" aria-label={ta('lbl.aspectRatios')}>
    <span data-tip={ta('tip.aspectRatios')}>{ta('lbl.aspectRatios')}</span>
    <span class="device-ratio-chips">
      {#each list as r (r)}
        {@const on = ed.deviceId === id && !ed.freeWidth && pref.size === 'ratio' && pref.ratio === r}
        <button type="button" class="ghost device-ratio-chip" class:active={on} aria-pressed={on}
          data-tip={ta('tip.aspectRatio', { r: ratioName(r), w, h: ratioHeight(w, r, upright) })}
          onclick={() => pick(r, w)}>{ratioName(r)}</button>
      {/each}
    </span>
  </div>
{/snippet}

{#snippet phoneSizes()}
  <!-- The phone's sizes, each with its ratio: the presets, the width alone, the common ratios and an own size; the pick sets the Phone device -->
  {#each ed.PHONE_SIZES as p (p.id)}
    <button type="button" class="ghost device-size" class:active={ed.deviceId === 'mobile' && !ed.freeWidth && ed.phonePref.size === p.id} aria-pressed={ed.deviceId === 'mobile' && !ed.freeWidth && ed.phonePref.size === p.id}
      onclick={() => pickPhone({ size: p.id })}><span>{ta(`lbl.phoneSize.${p.id}`)}</span><span class="device-size-px">{p.width} × {p.height}</span><span class="device-ratio">{ratioOf(p.width, p.height)}</span></button>
  {/each}
  <button type="button" class="ghost device-size" class:active={ed.deviceId === 'mobile' && !ed.freeWidth && ed.phonePref.size === 'fill'} aria-pressed={ed.deviceId === 'mobile' && !ed.freeWidth && ed.phonePref.size === 'fill'}
    onclick={() => pickPhone({ size: 'fill' })}><span>{ta('lbl.phoneSize.fill')}</span><span class="device-size-px">{PHONE_FILL_WIDTH}</span><span class="device-ratio"></span></button>
  {@render ratios('mobile', PHONE_RATIOS, ed.phonePref, true, (r, w) => pickPhone({ size: 'ratio', ratio: r, ratioWidth: w }))}
  <div class="device-own" class:active={ed.deviceId === 'mobile' && !ed.freeWidth && ed.phonePref.size === 'own'}>
    <span>{ta('lbl.ownSize')}</span>
    <span class="device-own-fields">
      <input type="number" class="tb-num" min={PHONE_WIDTH_MIN} max={PHONE_WIDTH_MAX} step="1" value={ed.phonePref.width} aria-label={ta('lbl.screen.w')}
        data-tip={ta('tip.phone.width', { min: PHONE_WIDTH_MIN, max: PHONE_WIDTH_MAX })}
        onchange={(e) => { ed.setPhonePref({ size: 'own', width: Number(e.target.value) }); ed.deviceId = 'mobile'; e.target.value = ed.phonePref.width; }} />
      <span aria-hidden="true">×</span>
      <input type="number" class="tb-num" min={PHONE_HEIGHT_MIN} max={PHONE_HEIGHT_MAX} step="1" value={ed.phonePref.height} aria-label={ta('lbl.screen.h')}
        data-tip={ta('tip.phone.height', { min: PHONE_HEIGHT_MIN, max: PHONE_HEIGHT_MAX })}
        onchange={(e) => { ed.setPhonePref({ size: 'own', height: Number(e.target.value) }); ed.deviceId = 'mobile'; e.target.value = ed.phonePref.height; }} />
    </span>
    <span class="device-ratio">{ratioOf(ed.phonePref.width, ed.phonePref.height)}</span>
  </div>
{/snippet}

<header class="topbar" class:hidden={!ed.chromeVisible} class:search-left={ed.searchPlace === 'left'} bind:this={ed.toolMenuEl}>
  {#if ed.site}
    <span class="topbar-group">
      <PageSwitcher />
      {#if ed.searchPlace === 'left'}<SearchBar />{/if}
      <!-- Desktop, Phone and Both as one framed control; a press on another switches to it, and a press on the one shown, or a mouse's rest, opens its sizes -->
      <span class="device-seg" role="group" aria-label={ta('lbl.group.device')}>
        {#each ed.devices as d (d.id)}
          {@const split = SPLITS[d.id]}
          {@const on = showing === d.id}
          {@const review = d.id === 'mobile' && ed.attentionCount > 0}
          {@const reviewWords = ta(ed.attentionCount === 1 ? 'ui.attentionOne' : 'ui.attentionMany', { n: ed.attentionCount })}
          <!-- svelte-ignore a11y_no_static_element_interactions -->
          <span class="toolmenu device-one" onpointerenter={(e) => menuRest(split.menu, true, e)} onpointerleave={(e) => menuRest(split.menu, false, e)}>
            <button type="button" class="seg-btn" class:active={on} class:open={ed.toolMenu === split.menu} aria-pressed={on}
              aria-expanded={on ? ed.toolMenu === split.menu : undefined}
              onclick={() => pressDevice(d.id)}>{ta(`lbl.device.${d.id}`)}{#if review}<span class="seg-count" aria-hidden="true"><span>{ed.attentionCount}</span></span><span class="sr-only">{reviewWords}</span>{/if}{@html ICONS.caret}</button>
            {#if ed.toolMenu === split.menu}
              <div class="tool-pop device-pop" transition:menuMotion>
                {#if review}
                  <button type="button" class="ghost device-review" onclick={() => { ed.toolMenu = null; ed.jumpToAttention(); }}>{@html ICONS.phone}<span>{reviewWords}</span></button>
                  <hr class="gridmenu-divider" />
                {/if}
                <span class="mini-label">{ta(split.sizesKey)}</span>
                {#if d.id === 'mobile'}{@render phoneSizes()}{:else}{@render screenSizes()}{/if}
              </div>
            {/if}
          </span>
        {/each}
        <button type="button" class="seg-btn" class:active={showing === 'both'} aria-pressed={showing === 'both'} disabled={Boolean(ed.looking)}
          data-tip={ta('tip.livePhone')} onclick={showBoth}>{ta('lbl.view.both')}</button>
      </span>
      {#if ed.freeWidth}
        <span class="free-chip" data-tip={ed.deviceTip(ed.device)}>{ta('lbl.ownWidth', { w: ed.freeWidth })}</span>
      {/if}
      <!-- The zoom as a bare percentage; its menu holds minus and plus, the fit, the sizes, and Grid and Guides -->
      <span class="toolmenu">
        <button type="button" class="bar-btn" class:open={ed.toolMenu === 'zoom'} aria-haspopup="true" aria-expanded={ed.toolMenu === 'zoom'}
          aria-label={`${ta('lbl.group.zoom')} ${percent(ed.scale)}%`}
          onclick={() => pressMenu('zoom')}><span class="zoom-cap">{percent(ed.scale)}%</span>{@html ICONS.caret}</button>
        {#if ed.toolMenu === 'zoom'}
          <div class="tool-pop zoom-pop" transition:menuMotion role="group" aria-label={ta('lbl.group.zoom')}>
            <div class="tool-pop-row">
              <button type="button" class="ghost" onclick={() => ed.stepZoom(-1)} data-tip={ta('tip.zoomOut')} aria-label={ta('tip.zoomOut')}>{@html ICONS.minus}</button>
              <span class="zoom-readout">{percent(ed.scale)}%</span>
              <button type="button" class="ghost" onclick={() => ed.stepZoom(1)} data-tip={ta('tip.zoomIn')} aria-label={ta('tip.zoomIn')}>{@html ICONS.plus}</button>
            </div>
            <button type="button" class="ghost zoom-row" class:active={ed.zoomMode === 'fit'} aria-pressed={ed.zoomMode === 'fit'} onclick={() => pickZoom('fit')}>
              <span>{ta('lbl.zoom.fit')}</span><small>{percent(ed.fitScale)}%</small></button>
            {#each ZOOMS as z (z)}
              {@const on = ed.zoomMode === 'manual' && percent(ed.scale) === z}
              <button type="button" class="ghost zoom-row" class:active={on} aria-pressed={on} onclick={() => pickZoom(z)}><span>{z}%</span></button>
            {/each}
            <hr class="gridmenu-divider" />
            <span class="mini-label">{ta('lbl.zoom.show')}</span>
            <button type="button" class="ghost zoom-row" aria-pressed={ed.gridOn} onclick={ed.toggleGrid}>
              <span>{ta('lbl.view.grid')}</span><small>{ta(ed.gridOn ? 'common.on' : 'common.off')}</small></button>
            <button type="button" class="ghost zoom-row" aria-pressed={ed.guidesOn} onclick={ed.toggleGuides}>
              <span>{ta('lbl.view.guides')}</span><small>{ta(ed.guidesOn ? 'common.on' : 'common.off')}</small></button>
          </div>
        {/if}
      </span>
    </span>

    <!-- The bar's middle column: the search at its centre, or empty while the search stands on the left -->
    {#if ed.searchPlace === 'left'}<span class="topbar-mid"></span>{:else}<SearchBar />{/if}

    <span class="topbar-group topbar-right">
      <UndoButtons />
      <SaveState />
      <button type="button" class="bar-btn" disabled={Boolean(ed.looking)} onclick={ed.toggleChrome}>{ta('ui.preview')}</button>
      {#if ed.auth?.loggedIn}
        <PersonMenu />
      {:else if ed.auth}
        <a class="bar-btn" href="/api/github/login">{ta('ui.loginGitHub')}</a>
      {/if}
      <!-- Publish with its count, opening on a press or a mouse's rest: what waits, Drafts, the latest publishes and «Every publish». -->
      <!-- svelte-ignore a11y_no_static_element_interactions -->
      <span class="toolmenu publish-wrap" onpointerenter={(e) => menuRest('publish', true, e)} onpointerleave={(e) => menuRest('publish', false, e)}>
        <button type="button" class="primary publish-btn" aria-expanded={ed.toolMenu === 'publish'} aria-haspopup="true" aria-describedby={ed.dirty ? 'publish-waiting' : undefined}
          onclick={() => pressMenu('publish')}>{ta('ui.publish')}{#if ed.publishGoing.size}<span class="publish-count" aria-hidden="true"><span>{ed.publishGoing.size}</span></span>{/if}{#if ed.dirty}<span class="sr-only" id="publish-waiting">{goingWords}</span>{/if}{@html ICONS.caret}</button>
        {#if ed.toolMenu === 'publish'}
          <div class="tool-pop publish-pop" transition:menuMotion role="group" aria-label={ta('publish.menu')}>
            <button type="button" class="ghost publish-act publish-main" disabled={!ed.publishGoing.size || !ed.auth?.allowed}
              data-tip={ed.auth?.allowed ? undefined : ta('tip.history.needsAccess')} onclick={publishNow}>{@html ICONS.upload}<span>{ta('publish.now')}</span>{#if ed.publishKept.length}<small class="publish-kept">{keptWords}</small>{/if}</button>
            {#if ed.savedRows.length}
              <!-- With the bands each band counts its own rows; without them the head counts what waits -->
              <span class="mini-label publish-head">{ta('publish.waitingHead')}{#if !ed.savedAvailable}{` · ${ed.savedRows.length}`}{/if}</span>
              <!-- What waits scrolls in its own box, so the rows above and under it stay in sight -->
              <div class="publish-rows"><UnpublishedRows parts={ed.savedRows} steps={ed.steps.undo} publishedAt={ed.publishedAtOf} onpick={goTo}
                bands={ed.savedAvailable} onuse={(part) => { ed.toolMenu = null; ed.useSaved(part.part); }} whenSaved={ed.whenSaved}
                later={ed.draftsLater} forced={ed.publishForced} ontick={ed.toggleLater} /></div>
            {/if}
            <button type="button" class="ghost publish-act" data-drafts-tab onclick={() => { ed.toolMenu = null; ed.openDrafts({ from: document.querySelector('.save-state') }); }}>{@html ICONS.panel_drafts}<span>{ta('panel.drafts')}</span><DraftsMarks /></button>
            {#if publishes.length}
              <hr class="gridmenu-divider" />
              <span class="mini-label publish-head">{ta('publish.publishedHead')}</span>
              {#each publishes as p (p.sha ?? p.when)}
                <button type="button" class="ghost publish-act publish-was" onclick={() => { ed.toolMenu = null; ed.openPanel('history'); }}>
                  <span>{p.when}</span>{#if p.who}<small>{ta('publish.by', { who: p.who })}</small>{/if}</button>
              {/each}
            {/if}
            <hr class="gridmenu-divider" />
            <button type="button" class="ghost publish-act" onclick={() => { ed.toolMenu = null; ed.openPanel('history'); }}>{@html ICONS.panel_history}<span>{ta('publish.every')}</span></button>
            <a class="ghost publish-act" href={ed.pageEntry()?.path ?? '/'} target="_blank" rel="noopener" onclick={() => (ed.toolMenu = null)}>{@html ICONS.external}<span>{ta('publish.viewLive')}</span></a>
          </div>
        {/if}
      </span>
    </span>
  {/if}
</header>
