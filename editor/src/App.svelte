<script>
  /**
   * The editor shell: its layout, the choice of panel and the startup.
   * It merges the modules under state/ into one handle, the context 'urd-editor'.
   */
  import { setContext, onMount } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { ICONS } from './lib/icons.js';
  import { panelMotion } from './lib/motion.svelte.js';
  import CapabilityAdd from './menu/CapabilityAdd.svelte';
  import { menu, partOpen } from './menu/state.svelte.js';
  import PagesPanel from './panels/PagesPanel.svelte';
  import BlocksPanel from './panels/BlocksPanel.svelte';
  import PhonePanel from './panels/PhonePanel.svelte';
  import PhoneDock from './panels/phone/PhoneDock.svelte';
  import PropertiesPanel from './panels/PropertiesPanel.svelte';
  import LazyPart from './lib/LazyPart.svelte';
  import { partsState } from './lib/parts.svelte.js';
  import { calDesign, calPhoneView, calCardDesign } from '$engine/calendar-designs.js';
  import { calendarDesignSource, blockDesignSource, blockDesigns, footerPresetSource, toTopDesignSource, blockPhoneDesignSource, SAME_DESIGN } from './lib/design-sources.js';
  import Button from './lib/kit/Button.svelte';
  import ColorPicker from './lib/kit/ColorPicker.svelte';
  import IconButton from './lib/kit/IconButton.svelte';
  import PanelHead from './lib/kit/PanelHead.svelte';
  import { settingsHead } from './menu/settings-head.js';
  import PhoneScopeLine from './shell/PhoneScopeLine.svelte';
  import ScrollArea from './lib/kit/ScrollArea.svelte';
  import Sheet from './lib/kit/Sheet.svelte';
  import FloatingMenu from './menu/FloatingMenu.svelte';
  import SettingsColumn from './menu/SettingsColumn.svelte';
  import TextStrip from './lib/TextStrip.svelte';
  import TextToolbar from './lib/TextToolbar.svelte';
  import CanvasBar from './lib/CanvasBar.svelte';
  import AttentionCards from './lib/AttentionCards.svelte';
  import TopBar from './shell/TopBar.svelte';
  import Rail from './shell/Rail.svelte';
  import PhoneBar from './shell/PhoneBar.svelte';
  import TabBar from './shell/TabBar.svelte';
  import TabletBar from './shell/TabletBar.svelte';
  import MoreRows from './shell/MoreRows.svelte';
  import PublishMenu from './shell/PublishMenu.svelte';
  import CollectionHeading from './panels/collections/CollectionHeading.svelte';
  import DestTabs from './shell/DestTabs.svelte';
  import PreviewStage from './shell/PreviewStage.svelte';
  import StatusLines from './shell/StatusLines.svelte';
  import LayoutButton from './shell/LayoutButton.svelte';
  import ConfirmDialog from './shell/ConfirmDialog.svelte';
  import SignInWindow from './shell/SignInWindow.svelte';
  import { mediaState } from './state/media.svelte.js';
  import { historyState } from './state/history.svelte.js';
  import { previewState } from './state/preview.svelte.js';
  import { shellState } from './state/shell.svelte.js';
  import { layoutState } from './state/layout.svelte.js';
  import { touchState } from './state/touch.svelte.js';
  import { stepShownState } from './state/step-shown.svelte.js';
  import { savedPointsState } from './state/saved-points.svelte.js';
  import { selectionSettings } from './state/selection-settings.svelte.js';
  import { siteState } from './state/site.svelte.js';
  import { pageState } from './state/page.svelte.js';
  import { collectionsState } from './state/collections.svelte.js';
  import { templatesState } from './state/templates.svelte.js';
  import { pluginsState } from './state/plugins.svelte.js';
  import { updaterState } from './state/updater.svelte.js';
  import { blocksState } from './state/blocks.svelte.js';
  import { bridgeState } from './state/bridge.svelte.js';
  import { publishState } from './state/publish.svelte.js';
  import { linkState } from './state/link.svelte.js';
  import { paletteState } from './state/palette.svelte.js';
  import { searchState } from './state/search.svelte.js';
  import { pageSettingsState } from './state/page-settings.svelte.js';
  import { redirectsState } from './state/redirects.svelte.js';
  import { pictureEditorState } from './state/picture-editor.svelte.js';
  import { legalPanelState } from './state/legal.svelte.js';
  import { accessState } from './state/access.svelte.js';
  import { savedState } from './state/saved.svelte.js';
  import { draftsState } from './state/drafts.svelte.js';
  import { keepScroll } from './lib/scroll-place.js';

  const parts = [mediaState, historyState, previewState, shellState, siteState, pageState, collectionsState, templatesState, pluginsState, updaterState, blocksState, bridgeState, publishState, linkState, pageSettingsState, redirectsState, pictureEditorState, legalPanelState, accessState, savedState, draftsState, paletteState, searchState, layoutState, touchState, selectionSettings, stepShownState, savedPointsState];
  const ed = {};
  for (const part of parts) Object.defineProperties(ed, Object.getOwnPropertyDescriptors(part));
  /** Where the side panel's scroll is kept: per collection, per page in stepped page settings, else the panel; none while not drawn. */
  const panelPlace = $derived(!ed.panelDrawn || ed.settingsInPanel ? null : ed.activePanel === 'collections' ? `panel:collections:${ed.panelCollection ?? ''}`
    : ed.activePanel === 'pages' && ed.pageSettingsForm === 'step' && ed.pageSettingsFor ? `page-settings:step:${ed.pageSettingsFor}`
    : ed.activePanel ? `panel:${ed.activePanel}` : null);
  /* The handle's own closures: what the element menu and the panels open or read across the modules. */
  Object.assign(ed, {
    blockLabel: (type) => blocksState.BLOCK_LABELS[type] ?? type,
    blockEntranceOptions: () => pageState.BLOCK_ENTRANCE_OPTIONS,
    blockHoverOptions: (block) => pageState.blockHoverOptions(block),
    openPanel: (panel, opts = {}) => {
      if (opts.calendars) siteState.siteCalendarsOpen = true;
      // A panel at one of its folds, by its `data-fold`: unfolded, brought into view and its heading lit.
      if (opts.fold) shellState.showFold(panel, opts.fold, { press: opts.press === true });
      if (opts.shop) {
        siteState.siteShopOpen = true;
        siteState.focusShopCurrency = true;
      }
      shellState.activePanel = panel;
    },
    openCollection: (id) => {
      collectionsState.activeCollection = id;
      collectionsState.openRequest = { id };
      shellState.activePanel = 'collections';
    },
    openDesignPicker: () => {
      pageState.designPicker = { mode: 'set' };
    },
    openPhonePicker: () => {
      pageState.designPicker = { mode: 'phone' };
    },
    openCardPicker: () => {
      pageState.designPicker = { mode: 'card' };
    },
    /** The design picker for the selected block's designs (block-designs.js), kept to that block. */
    openBlockDesignPicker: () => pageState.openDesignPicker(),
    /** The phone design picker for the selected block (PHONE_DESIGNS in push-model.js): the design it draws while narrow. */
    openBlockPhonePicker: () => {
      pageState.designPicker = { kind: 'block', blockId: ed.selectedBlock?.blockId ?? null, phone: true };
    },
  });
  setContext('urd-editor', ed);

  /** A table standing over the whole stage: the CSV import's, page settings' or a collection's in its table layout, as drawn below. */
  const stageTable = $derived(ed.chromeVisible && Boolean(ed.csvImport?.view === 'table' || (ed.pageSettingsFor && ed.pageSettingsForm === 'table')
    || (ed.activePanel === 'collections' && ed.collectionsForm === 'table' && ed.panelCollection && ed.collectionIds.includes(ed.panelCollection)
)));
  for (const part of parts) part.effects?.();
  // Once the canvas has opened, the parts loaded on demand are fetched while the browser is idle (lib/parts.svelte.js).
  $effect(() => {
    if (ed.canvasOpened) partsState.preload();
  });
  /** The two columns name the open collection in the panel's heading (panels/collections/CollectionHeading.svelte). */
  const collectionHeading = $derived(ed.activePanel === 'collections' && ed.collectionsForm === 'columns' && ed.collectionIds.includes(ed.panelCollection) && ed.csvImport?.view !== 'panel');
  /** The head of a selection's settings, while they stand in the sheet. */
  const settings = $derived(ed.activePanel === 'properties' && !ed.sheetView ? settingsHead(ed) : null);
  /** The panel's title: its destination's word, or a loose panel's own name; the phone layout's own views and a selection's settings have names of theirs. */
  const headTitle = $derived(settings ? settings.name : ed.sheetView === 'publish' ? ta('ui.publish') : ed.sheetView === 'person' ? ed.personWords : ed.sheetView ? ta(`shell.${ed.sheetView}`) : ed.activeDestination ? ta(`shell.${ed.activeDestination}`) : ed.PANEL_LABELS[ed.activePanel]);
  /** What the panel says of itself behind its «?». */
  const headHelp = $derived(!ed.sheetView && ed.PANEL_INTROS[ed.activePanel] ? { title: headTitle, lines: ed.PANEL_INTROS[ed.activePanel].map((key) => ta(key)) } : undefined);
  /** Whether the tablet layout's sheet stands open, which holds the settings of the selection; its panels lie over the page beside the rail. */
  const tabletSheet = $derived(ed.tabletLayout && ed.activePanel === 'properties');
  /** What ends the head: «Fold» on a pinned panel, «Keep open» on one over the page, «Close» in the tablet layout, and a cross on what stands at the phone's left. */
  const headEnd = $derived(ed.tabletLayout ? (tabletSheet ? {} : { onclose: ed.closeSheet, inWords: true })
    : ed.phoneLayout ? (ed.opensBeside && ed.sheetView !== 'publish' ? { onclose: ed.closeSheet } : {})
    : ed.panelPinned ? { onfold: ed.closePanel } : { onkeep: () => (ed.panelPinned = true) });
  /** The edge what opens over the page stands at: the window's foot, or a side, Publish's in the phone layout the right. */
  const comesFrom = $derived(ed.tabletLayout ? (tabletSheet ? 'bottom' : 'left') : !ed.opensBeside ? 'bottom' : ed.sheetView === 'publish' ? 'right' : 'left');
  /** A mouse's rest opens a panel over the page in the tablet layout too, and it stays while the mouse is on it. */
  const rests = $derived(ed.tabletLayout && !tabletSheet ? { onpointerenter: ed.restKeep, onpointerleave: ed.restOff, onpointerdown: ed.holdPanel, onfocusin: ed.holdPanel } : {});
  onMount(() => { ed.init(); });
</script>

{#snippet headTools()}
  <!-- In the sheet with a block's settings their way to add a capability (ADR-0031), as in their head on a computer -->
  <span class="head-tools">
    {#if ed.activePanel === 'properties' && ed.selectedBlock && !ed.selectedSet && !menu.query.trim() && !partOpen(ed.selectedBlock)}<CapabilityAdd />{/if}
    {#if ed.panelHasGroups}
      <IconButton class={ed.panelAllOpen ? 'fold-toggle collapse' : 'fold-toggle'} icon={ICONS.foldToggle} label={ta(ed.panelAllOpen ? 'ui.collapseAll' : 'ui.expandAll')} onclick={ed.togglePanelGroups} />
    {/if}
  </span>
{/snippet}

{#snippet panelBody()}
  {#if ed.activePanel === 'pages'}
    <PagesPanel />
  {:else if ed.activePanel === 'sections'}
    <LazyPart name="SectionsPanel" />
  {:else if ed.activePanel === 'nav'}
    <LazyPart name="NavPanel" />
  {:else if ed.activePanel === 'site'}
    <LazyPart name="SitePanel" />
  {:else if ed.activePanel === 'legal'}
    <LazyPart name="LegalPanel" />
  {:else if ed.activePanel === 'theme'}
    <LazyPart name="ThemePanel" />
  {:else if ed.activePanel === 'blocks'}
    <BlocksPanel />
  {:else if ed.activePanel === 'phone'}
    <PhonePanel />
  {:else if ed.activePanel === 'footer'}
    <LazyPart name="FooterPanel" />
  {:else if ed.activePanel === 'collections'}
    <LazyPart name="CollectionsPanel" />
  {:else if ed.activePanel === 'plugins'}
    <LazyPart name="PluginsPanel" />
  {:else if ed.activePanel === 'access'}
    <LazyPart name="AccessPanel" />
  {:else if ed.activePanel === 'history'}
    <LazyPart name="HistoryPanel" />
  {:else if ed.activePanel === 'update'}
    <LazyPart name="UpdatePanel" />
  {:else if ed.activePanel === 'settings'}
    <LazyPart name="SettingsPanel" />
  {/if}
{/snippet}

<svelte:window onkeydown={ed.onKeydown} onpointerdown={ed.onPointerdownWindow} />

{#if ed.signInStand === 'window'}
  <SignInWindow />
{:else}
<!-- While the sign-in is asked for, the admin loads under a cover, out of reach -->
{#if ed.signInStand === 'asked'}<p class="loading sign-in-asked">{ta('ui.loading')}</p>{/if}
<div class="editor" class:phone-layout={ed.phoneLayout} class:tablet-layout={ed.tabletLayout} inert={ed.signInStand === 'asked'}>
  {#if !ed.chromeVisible}
    <!-- Clean view: all editor UI is hidden so the page gets the full surface -->
    <Button kind="accent" round class="chrome-restore" icon={ICONS.pencil} onclick={ed.toggleChrome}>{ta('ui.backToEditing')}</Button>
  {/if}

  {#if ed.phoneLayout}<PhoneBar />{:else if ed.tabletLayout}<TabletBar />{:else}<TopBar />{/if}

  {#if ed.site}
    <div class="workspace">
      <!-- Clean view hides the rail and the panel rather than unmounting them, so the folds keep their open state. -->
      {#if !ed.phoneLayout}<Rail />{/if}

      {#if ed.touchLayout}
        <!-- A panel, or one of the phone layout's own views, in a sheet over the page's lower half or a column at its side; in the tablet layout one takes the other's place -->
        {#if ed.activePanel || ed.sheetView}
          {#key ed.tabletLayout && comesFrom}
          <Sheet hidden={!ed.chromeVisible} from={comesFrom} over={ed.tabletLayout} tip={ta('sheet.tip')} tall={ed.sheetTall} height={ed.sheetBox.height} down={ed.sheetBox.down} held={ed.sheetHeld}
            onpull={ed.pullSheet} onend={ed.endPull} bind:el={() => ed.panelEl, (el) => (ed.panelEl = el)} aria-label={headTitle} {...rests}>
            <PanelHead name={headTitle} detail={settings?.detail} note={settings?.note} help={headHelp} back={settings?.back ?? (ed.openedFrom && ed.sheetView ? { name: ta('shell.more'), go: ed.stepOut } : undefined)} tools={headTools} unseen={ed.sheetView === 'person'} {...headEnd} />
            {#if ed.activePanel}<DestTabs />{/if}
            {#if settings}<PropertiesPanel />
            {:else}<ScrollArea class="sheet-body" id="dest-panel" role={ed.destTabbed ? 'tabpanel' : undefined} aria-labelledby={ed.destTabbed ? `dest-tab-${ed.activePanel}` : undefined} {@attach keepScroll(panelPlace)}>
              {#if ed.sheetView === 'publish'}<div class="publish-pop"><PublishMenu onclose={ed.closeView} /></div>
              {:else if ed.sheetView}<MoreRows view={ed.sheetView} />
              {:else}{@render panelBody()}{/if}
            </ScrollArea>{/if}
          </Sheet>
          {/key}
        {/if}
      {:else if ed.activePanel}
        <!-- A panel pinned beside the page, or lying over it while the pointer rests on its destination -->
        <!-- The panel opens where it was left: each panel, and each collection in the Collections panel (lib/scroll-place.js) -->
        <!-- It rests out of sight while the settings of what is selected have its place, and comes back as it was -->
        <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
        <aside class="panel" class:over={!ed.panelPinned} class:hidden={!ed.chromeVisible || ed.settingsInPanel} inert={Boolean(ed.looking)} bind:this={ed.panelEl} {@attach keepScroll(ed.activePanel === 'settings' ? null : panelPlace)}
          transition:panelMotion={{ over: !ed.panelPinned }}
          class:panel-wide={ed.activePanel === 'collections' && ed.collectionsForm === 'columns' && ed.panelCollection && ed.collectionIds.includes(ed.panelCollection)}
          class:panel-still={collectionHeading || ed.activePanel === 'settings'} class:panel-settings={ed.activePanel === 'settings'} aria-label={headTitle}
          onpointerenter={ed.restKeep} onpointerleave={ed.restOff} onpointerdown={ed.holdPanel} onfocusin={ed.holdPanel}>
          {#if collectionHeading}
            <CollectionHeading tools={headTools} {...headEnd} />
          {:else}
            <PanelHead name={headTitle} help={headHelp} tools={headTools} {...headEnd} />
          {/if}
          <DestTabs />

          <!-- The open panel; under a destination's tabs it is their tab panel -->
          <div id="dest-panel" role={ed.destTabbed ? 'tabpanel' : undefined} aria-labelledby={ed.destTabbed ? `dest-tab-${ed.activePanel}` : undefined}>{@render panelBody()}</div>
        </aside>
      {/if}

      {#if ed.settingsInPanel}<SettingsColumn atLeft />{/if}

      {#if ed.settingsOver}
        <!-- Urd settings in the tablet layout: over the page beside the rail, and in a narrower window over the bar and the rail too -->
        <Sheet class={ed.settingsAlone ? 'settings-alone' : ''} from="left" over fill as="section" bind:el={() => ed.panelEl, (el) => (ed.panelEl = el)} aria-label={ta('settings.title')}>
          <LazyPart name="SettingsTablet" />
        </Sheet>
      {/if}

      <!-- The stage: the preview stays mounted under a collections table or a CSV import's table standing over it -->
      <div class="stage-area">
        <!-- The page's own room, with the status line at its foot, in the middle whatever stands beside it, and the layout button at its lower left -->
        <div class="page-column">
          <PhoneScopeLine />
          <div class="page-room"><PreviewStage /><TextStrip /><LayoutButton /><StatusLines /></div>
        </div>
        <!-- The live phone beside the desktop canvas, in the desktop view only; not in Clean view, while a saved draft is looked at, or under a stage table -->
        {#if ed.livePhoneBeside && ed.viewMode === 'desktop' && ed.chromeVisible && !ed.looking && !stageTable}
          <LazyPart name="LivePhone" />
        {/if}
        <!-- The blocks in phone order at the stage's right edge, in the phone view and on the desktop while Design's Phone tab is open -->
        {#if ed.chromeVisible && !ed.phoneLayout && !stageTable && (ed.phoneInView || ed.activePanel === 'phone')}
          <PhoneDock />
        {/if}
        {#if ed.csvImport?.view === 'table' && ed.chromeVisible}
          <LazyPart name="ImportTable" />
        {:else if ed.pageSettingsFor && ed.pageSettingsForm === 'table' && ed.chromeVisible}
          <LazyPart name="PageSettingsTable" />
        {:else if ed.activePanel === 'collections' && ed.collectionsForm === 'table' && ed.panelCollection && ed.collectionIds.includes(ed.panelCollection) && ed.chromeVisible}
          <LazyPart name="CollectionsTable" />
        {/if}
      </div>
      <!-- The settings of what is selected at the window's right edge, away while a table stands over the stage -->
      {#if ed.settingsPlace === 'column' && !stageTable}<SettingsColumn />{/if}
    </div>
    {#if ed.phoneLayout}<TabBar />{/if}
  {:else}
    <p class="loading">{ta('ui.loading')}</p>
  {/if}

  {#if ed.designPicker?.kind === 'block'}
    <!-- A block's designs, core or plugin: the pick is written to the block's design prop, and the picker closes when the block is gone -->
    {@const storedSection = ed.selectedBlock && ed.store?.data.sections.find((sec) => sec.id === ed.selectedBlock.sectionId)}
    {@const stored = storedSection?.blocks.find((blk) => blk.id === ed.selectedBlock.blockId)}
    {@const designs = ed.selectedBlock ? blockDesigns(ed.selectedBlock.type, ed.pluginBlocks) : null}
    {#if stored && designs}
      <!-- The phone form chooses the design the block draws while narrow (phoneDesign), the first entry keeping its own -->
      {@const phone = ed.designPicker.phone === true && designs.phone}
      <LazyPart name="DesignPicker" source={phone
          ? blockPhoneDesignSource({ block: $state.snapshot(stored), site: ed.siteDraft ? $state.snapshot(ed.siteDraft) : null, designs })
          : blockDesignSource({ block: $state.snapshot(stored), site: ed.siteDraft ? $state.snapshot(ed.siteDraft) : null, designs, sectionWidth: storedSection.size?.maxWidth })}
        site={ed.siteDraft ? $state.snapshot(ed.siteDraft) : null} page={ed.store?.data ? $state.snapshot(ed.store.data) : null}
        plugins={$state.snapshot(ed.pluginsView)?.enabled ?? []} collections={$state.snapshot(ed.collectionsView) ?? null}
        place={`block:${ed.selectedBlock.type}${phone ? ':phone' : ''}`}
        onpick={(id) => { if (phone) ed.setBlockProp('phoneDesign', id === SAME_DESIGN ? null : id); else ed.setBlockProp(designs.prop, id); ed.designPicker = null; }}
        onclose={() => (ed.designPicker = null)} />
    {/if}
  {:else if ed.designPicker?.kind === 'footer'}
    <!-- The footer's presets: the picked one sets the footer's look and parts, its own content kept (footer-presets.js) -->
    <LazyPart name="DesignPicker" source={footerPresetSource({ site: ed.siteDraft ? $state.snapshot(ed.siteDraft) : null })}
      site={ed.siteDraft ? $state.snapshot(ed.siteDraft) : null} page={ed.store?.data ? $state.snapshot(ed.store.data) : null}
      plugins={$state.snapshot(ed.pluginsView)?.enabled ?? []} collections={$state.snapshot(ed.collectionsView) ?? null}
      place="footer"
      onpick={(id) => { ed.applyFooterPreset(id); ed.designPicker = null; }}
      onclose={() => (ed.designPicker = null)} />
  {:else if ed.designPicker?.kind === 'totop'}
    <!-- The «Back to top» button's designs: the picked one is the site's button's design (site.layout.toTop) -->
    <LazyPart name="DesignPicker" source={toTopDesignSource({ site: ed.siteDraft ? $state.snapshot(ed.siteDraft) : null })}
      site={ed.siteDraft ? $state.snapshot(ed.siteDraft) : null} page={ed.store?.data ? $state.snapshot(ed.store.data) : null}
      plugins={$state.snapshot(ed.pluginsView)?.enabled ?? []} collections={$state.snapshot(ed.collectionsView) ?? null}
      place="totop"
      onpick={(id) => { ed.setToTopDesign(id); ed.designPicker = null; }}
      onclose={() => (ed.designPicker = null)} />
  {:else if ed.designPicker && ed.designPicker.kind !== 'block' && ed.designPicker.kind !== 'totop'}
    <LazyPart name="DesignPicker" source={calendarDesignSource({ mode: ed.designPicker.mode,
      current: ed.designPicker.mode === 'set' ? calDesign(ed.selectedBlock?.props.design).id : ed.designPicker.mode === 'phone' ? calPhoneView(ed.selectedBlock?.props) : ed.designPicker.mode === 'card' ? calCardDesign(ed.selectedBlock?.props) : null,
      design: calDesign(ed.selectedBlock?.props.design).id, props: ed.selectedBlock ? $state.snapshot(ed.selectedBlock.props) : {} })}
      site={ed.siteDraft ? $state.snapshot(ed.siteDraft) : null} page={ed.store?.data ? $state.snapshot(ed.store.data) : null}
      place={`calendar:${ed.designPicker.mode ?? 'set'}`}
      onpick={(id) => { if (ed.designPicker.mode === 'add') ed.addCalendarDesign(id, ed.designPicker.place); else if (ed.designPicker.mode === 'phone') ed.setCalendarPhoneView(id); else if (ed.designPicker.mode === 'card') ed.setCalendarCard(id); else ed.setCalendarDesign(id); ed.designPicker = null; }}
      onclose={() => (ed.designPicker = null)} />
  {/if}

  {#if ed.linkRequest}
    <!-- One link editor for every link: the request says how the host keeps the link and what applies it, and a new request draws a new dialog -->
    {#key ed.linkRequest}
      <LazyPart name="LinkDialog" request={ed.linkRequest} onclose={ed.closeLink} />
    {/key}
  {/if}

  {#if ed.pageSettingsFor && ed.pageSettingsForm === 'dialog'}
    <!-- A page's settings over the admin, in the default layout -->
    <LazyPart name="PageSettingsDialog" />
  {/if}

  {#if ed.csvImport?.view === 'dialog'}
    <!-- A CSV import waiting for the owner's word, in the default preview -->
    <LazyPart name="ImportDialog" />
  {/if}

  {#if ed.settingsOpen && ed.phoneLayout}
    <!-- Urd's own settings over the admin in the phone layout; on a computer they stand in the panel column -->
    <LazyPart name="SettingsDialog" onclose={() => (ed.settingsOpen = false)} />
  {/if}

  {#if ed.shortcutsOpen}
    <LazyPart name="ShortcutSheet" onclose={() => (ed.shortcutsOpen = false)} />
  {/if}

  <LazyPart name="RedirectsDialog" when={ed.redirectsOpen} />
  <LazyPart name="PictureEditor" when={Boolean(ed.picture)} />
  <ConfirmDialog />

  <LazyPart name="SetupWizard" when={ed.showSetup} />
</div>

{#if ed.blockMenu && (ed.selectedBlock || (ed.blockMenu.section && ed.activeSectionId))}
  <FloatingMenu pos={ed.blockMenu} />
{/if}
<!-- What floats over the canvas goes out of sight with it, under the tablet layout's Urd settings -->
<div class="over-canvas" class:covered={ed.settingsOver} inert={ed.settingsOver || ed.signInStand === 'asked'}>
  <!-- The text tools in a box over the text, where the strip over the canvas is not chosen or has no room -->
  <TextToolbar />
  {#if !ed.phoneLayout}
    <CanvasBar />
    <AttentionCards />
  {/if}
</div>

{#if ed.site && ed.chromeVisible}
  <!-- The Drafts window over the canvas, or its pill, opened from «Drafts» in the Publish menu or in «More» (state/drafts.svelte.js) -->
  <LazyPart name="DraftsWindow" when={ed.draftsOpen || ed.draftsPill} />
{/if}
{/if}
