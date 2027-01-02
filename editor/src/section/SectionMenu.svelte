<script>
  /* A section's settings: Design (its space, background, theme, edges and motion), Placement (its size, grid and name), and the «Phone» row at their foot. */
  import { getContext, tick, untrack } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { SECTION_THEME_LABELS, sectionThemeVars } from '$engine/theme.js';
  import { sectionWords } from '$engine/anchor-model.js';
  import { matchWords } from '$engine/palette-search.js';
  import { matchAny } from '$engine/search-langs.js';
  import BackgroundEditor from './BackgroundEditor.svelte';
  import PhoneSectionRows from './PhoneSectionRows.svelte';
  import SpaceLink from './SpaceLink.svelte';
  import SpaceRows from './SpaceRows.svelte';
  import { sectionSpace } from './space.svelte.js';
  import EdgePicker from './EdgePicker.svelte';
  import { themePicture } from './section-pictures.js';
  import AnchorField from '../lib/AnchorField.svelte';
  import ChoiceRow from '../lib/kit/ChoiceRow.svelte';
  import BesidePicker from '../lib/kit/BesidePicker.svelte';
  import Coming from '../lib/kit/Coming.svelte';
  import Group from '../lib/kit/Group.svelte';
  import LookChoice from '../lib/kit/LookChoice.svelte';
  import MenuDivider from '../lib/kit/MenuDivider.svelte';
  import Row from '../lib/kit/Row.svelte';
  import TextField from '../lib/kit/TextField.svelte';
  import SliderRow from '../lib/kit/SliderRow.svelte';
  import SwitchRow from '../lib/kit/SwitchRow.svelte';
  import Setting from '../lib/kit/Setting.svelte';
  import DropdownRow from '../lib/kit/DropdownRow.svelte';
  import NumberRow from '../lib/kit/NumberRow.svelte';
  import Button from '../lib/kit/Button.svelte';
  import AreaTabs from '../menu/AreaTabs.svelte';
  import MenuArea from '../menu/MenuArea.svelte';
  import PhoneRow from '../menu/PhoneRow.svelte';
  import { openPhoneOf } from '../menu/phone-open.js';
  import { sectionPhoneOwn } from '../menu/phone-own.js';
  import { sectionPhoneOpen, showTabs } from '../menu/state.svelte.js';
  import { historyState } from '../state/history.svelte.js';
  import { onlyGroup } from '../lib/only-group.js';
  import { ICONS } from '../lib/icons.js';
  import { menuSearch } from '../lib/menu-search.js';
  import { searchLangs } from '../lib/search-langs.svelte.js';
  import { SECTION_WIDTH_MIN, SECTION_WIDTH_MAX, SECTION_WIDTH_STEP, sectionWidthOf, sectionWidthValue } from '../lib/content-width.js';
  const ed = getContext('urd-editor');
  const uid = $props.id();
  /** `only` draws one group alone, for a tool of the bar (lib/only-group.js). */
  let { query = '', only = null } = $props();
  // A typed query loads the other languages once; the search runs again when they are in.
  $effect(() => searchLangs.need(query));

  const space = sectionSpace(ed);
  const activeSectionId = $derived(ed.activeSectionId);
  const sectionAnim = $derived(ed.sectionAnim);
  const sectionBg = $derived(ed.sectionBg);
  const sectionDivider = $derived(ed.sectionDivider);
  const sectionGrid = $derived(ed.sectionGrid);
  const sectionHover = $derived(ed.sectionHover);
  const sectionBlocksHover = $derived(ed.sectionBlocksHover);
  const sectionMinHeight = $derived(ed.sectionMinHeight);
  const sectionTheme = $derived(ed.sectionTheme);
  /** The section's content width as a choice and a px width (lib/content-width.js). */
  const sectionWidth = $derived(sectionWidthOf(ed.sectionMaxWidth, ed.layoutWidth));
  /** On a full-width site «Full width» is the site's own width, so it is offered only to a section that has it stored. */
  const sectionWidthOptions = $derived([
    ['site', ta('opt.sectionWidth.site')],
    ...(ed.layoutWidth === 'full' && sectionWidth.mode !== 'full' ? [] : [['full', ta('opt.sectionWidth.full')]]),
    ['own', ta('opt.sectionWidth.own')],
  ]);
  const { ENTRANCE_OPTIONS, HOVER_OPTIONS, animObj, isEntrance, mutateSection, normalizeAnim, readableOn, setSectionGrid, setSectionHeight, themeHex, toggleSectionGrid } = ed;
  const LATER = 'v0.8';
  /** What an edge's row is found by: the settings that open from it. */
  const EDGE_WORDS = ['lbl.height', 'lbl.color', 'lbl.dividerFlip', 'lbl.patternInvert'];
  const THEMES = [['', 'common.standard'], ...Object.entries(SECTION_THEME_LABELS)];
  /** What its entrance and the effects under the pointer are now, with the pointer effect an older section keeps as its animation. */
  const entrance = $derived(isEntrance(sectionAnim) ? sectionAnim : null);
  const hoverType = $derived(sectionHover?.type ?? (sectionAnim && !entrance ? sectionAnim.type : ''));
  /** What the section holds of its own for the phone, read again after every change, every undo and every page loaded. */
  const phoneOwn = $derived.by(() => {
    void [ed.pageId, ed.edits, ed.restores];
    return sectionPhoneOwn(ed.sections.find((s) => s.id === activeSectionId));
  });
  /** Whether the phone's settings stand in the tabs' place, never in a small window of one group. */
  const phone = $derived(!only && sectionPhoneOpen(activeSectionId));
  const searching = $derived(Boolean(query.trim()));
  let rootEl = $state(null);
  // The phone's settings are left with the menu they stand in, unless it is drawn anew in another place.
  $effect(() => () => {
    if (!untrack(() => only)) tick().then(() => { if (!document.querySelector('.emenu-root.whole')) showTabs(); });
  });

  /** What stands open beside the settings: an edge's shapes (`top`, `bottom`) or every section theme (`theme`), with the undo step its choices make. */
  let beside = $state.raw(null);
  const closeBeside = () => { beside = null; };
  const toggleBeside = (what, event) => { beside = beside?.what === what ? null : { what, of: activeSectionId, opener: event.currentTarget, step: historyState.pickStep() }; };
  function cancelBeside() {
    beside.step.cancel();
    closeBeside();
  }
  // It belongs to the section it was opened for.
  $effect(() => { if (beside && beside.of !== activeSectionId) closeBeside(); });

  /** Ready-made section theme (role set): presentation, no mobile invalidation. */
  function setSectionTheme(role) {
    mutateSection('section-theme', (s) => {
      if (role) s.theme = role; else delete s.theme;
    });
  }

  /** A role set's sample: the page's theme colours put into the role's recipe, which names only --urd-base-* copies (ADR-0016). */
  function sectionThemeSample(role) {
    // The colours of the preview's active mode.
    const pal = ed.previewPalette;
    const subst = (v) => v
      .replaceAll('var(--urd-base-bg)', pal.bg)
      .replaceAll('var(--urd-base-surface)', pal.surface)
      .replaceAll('var(--urd-base-text)', pal.text)
      .replaceAll('var(--urd-base-accent)', pal.accent)
      .replaceAll('var(--urd-base-accent-text)', pal['accent-text'] ?? readableOn(themeHex(pal.accent ?? '#000000', pal)));
    const vars = sectionThemeVars(role);
    return {
      bg: vars['--urd-color-bg'] ? subst(vars['--urd-color-bg']) : pal.bg,
      surface: vars['--urd-color-surface'] ? subst(vars['--urd-color-surface']) : pal.surface,
      text: vars['--urd-color-text'] ? subst(vars['--urd-color-text']) : pal.text,
      accent: vars['--urd-color-accent'] ? subst(vars['--urd-color-accent']) : pal.accent,
    };
  }

  /** The themes as pictures, each in its own colours. */
  const themeLooks = () => THEMES.map(([id, key]) => ({ id, name: ta(key), drawing: themePicture(sectionThemeSample(id)) }));

  /** The colour the section is seen in: its topmost layer of one colour, else its theme's background. */
  function sectionColour() {
    const colours = sectionThemeSample(sectionTheme);
    const layer = sectionBg.findLast(({ type }) => type === 'color');
    return layer ? colours[layer.props?.value] ?? themeHex(layer.props?.value, ed.previewPalette) : colours.bg;
  }

  function setSectionAnimation(type) {
    mutateSection('section-anim', (s) => {
      normalizeAnim(s);
      s.animation = type ? animObj(type) : null;
    });
    ed.bridge?.sendDemoAnim(activeSectionId);
  }

  /** Both edges straight again, as one undo step. */
  const resetEdges = () => mutateSection('edit:section-edges', (s) => { delete s.divider; });

  /** No entrance and no effect under the pointer, as one undo step. */
  const resetMotion = () => mutateSection('edit:section-motion', (s) => {
    normalizeAnim(s);
    Object.assign(s, { animation: null, hover: null, blocksHover: null });
  });

  const sizeOwn = $derived(sectionWidth.mode !== 'site' || !ed.sectionReadable.desktop || Boolean(sectionMinHeight) || Boolean(sectionGrid));
  /** The site's width and grid, the blocks' own height and readable text, as one undo step. */
  const resetSize = () => historyState.asOwnStep(() => {
    mutateSection('edit:section-reset', (s) => {
      const { maxWidth, minHeight, readableDesktop, ...size } = s.size ?? {};
      s.size = size;
    });
    if (sectionGrid) toggleSectionGrid(false);
  });

  function setSectionHover(type) {
    mutateSection('section-hover', (s) => {
      normalizeAnim(s);
      s.hover = type ? animObj(type) : null;
    });
  }

  /** The pointer effect every element in the section plays, where it has none of its own. */
  function setBlocksHover(type) {
    mutateSection('section-blocks-hover', (s) => {
      s.blocksHover = type ? animObj(type) : null;
    });
  }

  function setSectionAnimProp(name, value) {
    if (!Number.isFinite(value)) return;
    mutateSection('edit:section-anim', (s) => {
      if (s.animation) s.animation.props[name] = value;
    });
    ed.bridge?.sendDemoAnim(activeSectionId);
  }

  /** String prop on the section animation (stagger pattern and effect). */
  function setSectionAnimStr(name, value) {
    mutateSection('edit:section-anim', (s) => {
      if (s.animation) s.animation.props[name] = value;
    });
    ed.bridge?.sendDemoAnim(activeSectionId);
  }
</script>

{#snippet sectionStyle()}
  {#snippet spaceLink()}<SpaceLink {space} />{/snippet}
  <Group id="sec-space" title={ta('group.space')} aside={space.now ? spaceLink : undefined} reset={space.exact ? space.reset : null}>
    <SpaceRows {space} link={Boolean(only)} />
  </Group>
  <MenuDivider />
  <Group id="sec-bg" title={ta('lbl.background')}>
    <BackgroundEditor bg={ed.sectionBgCtx} layers={sectionBg} />
    <Coming strong name={ta('coming.meshLayer')} version={LATER} />
    <Coming strong name={ta('coming.sideAreas')} version={LATER} />
  </Group>
  <MenuDivider />
  <Group id="sec-theme" title={ta('lbl.sectionTheme')} tip={ta('tip.props.sectionTheme')} reset={sectionTheme ? () => setSectionTheme('') : null}>
    <LookChoice heading={false} across={3} label={ta('lbl.sectionTheme')} value={ta(SECTION_THEME_LABELS[sectionTheme] ?? 'common.standard')} current={sectionTheme}
      designs={themeLooks} onpick={setSectionTheme} opened={beside?.what === 'theme'} onopen={(event) => toggleBeside('theme', event)} />
  </Group>
  <MenuDivider />
  <Group id="sec-edges" title={ta('lbl.sectionDividers')} tip={ta('tip.props.dividers')} reset={sectionDivider.top || sectionDivider.bottom ? resetEdges : null}>
    {#each [['top', 'lbl.dividerTop'], ['bottom', 'lbl.dividerBottom']] as [edge, key] (edge)}
      {@const shape = sectionDivider[edge]?.shape}
      <Row arrow label={ta(key)} value={shape ? ta(`opt.divider.${shape}`) : ta('common.none')} strong={Boolean(shape)}
        data-words={EDGE_WORDS.map((words) => ta(words)).join(' ')} expanded={beside?.what === edge} press={{ 'aria-haspopup': 'dialog' }} onpress={(event) => toggleBeside(edge, event)} />
    {/each}
  </Group>
  <MenuDivider />
  <Group id="sec-motion" title={ta('group.motion')} reset={entrance || hoverType || sectionBlocksHover ? resetMotion : null}>
    <DropdownRow label={ta('lbl.animIn')} title={ta('tip.props.sectionAnim')} value={entrance?.type ?? ''}
      options={ENTRANCE_OPTIONS} onchange={(v) => setSectionAnimation(v || null)} />
    {#if entrance}
      <!-- Plays the entrance once on the canvas -->
      <div class="play"><Button icon={ICONS.play} onclick={() => ed.bridge?.sendDemoAnim(activeSectionId)}>{ta('ui.playEntrance')}</Button></div>
      <NumberRow label={ta('lbl.duration')} title={ta('tip.anim.duration')} value={entrance.props.duration} min={100} max={4000} step={100} unit="ms"
        onchange={(v) => setSectionAnimProp('duration', v)} />
      <NumberRow label={ta('lbl.delay')} title={ta('tip.anim.delay')} value={entrance.props.delay ?? 0} min={0} max={4000} step={100} unit="ms"
        onchange={(v) => setSectionAnimProp('delay', v)} />
      {#if entrance.type === 'stagger'}
        <ChoiceRow label={ta('lbl.staggerEffect')} title={ta('tip.props.staggerEffect')} value={entrance.props.effect ?? 'slide-up'}
          options={[['fade-in', ta('anim.fadeIn')], ['slide-up', ta('anim.slideUp')], ['zoom-in', ta('anim.zoomIn')]]}
          onchange={(v) => setSectionAnimStr('effect', v)} />
        <NumberRow label={ta('lbl.step')} title={ta('tip.props.staggerStep')} value={entrance.props.step ?? 90} min={0} max={1000} step={10} unit="ms"
          onchange={(v) => setSectionAnimProp('step', v)} />
        <DropdownRow label={ta('lbl.pattern')} title={ta('tip.props.staggerPattern')} value={entrance.props.pattern ?? 'sequence'}
          options={[['sequence', ta('opt.stagger.sequence')], ['columns', ta('opt.stagger.columns')], ['rows', ta('opt.stagger.rows')], ['center', ta('opt.stagger.center')]]}
          onchange={(v) => setSectionAnimStr('pattern', v)} />
      {/if}
    {/if}
    <!-- Two effects under the pointer: every element in the section, each as the pointer is over it, and the section itself with its background -->
    <ChoiceRow label={ta('lbl.blocksOnHover')} title={ta('tip.props.blocksHover')} value={sectionBlocksHover?.type ?? ''}
      options={HOVER_OPTIONS} onchange={(v) => setBlocksHover(v || null)} />
    <ChoiceRow label={ta('lbl.sectionOnHover')} title={ta('tip.props.sectionHover')} value={hoverType}
      options={HOVER_OPTIONS} onchange={(v) => setSectionHover(v || null)} />
  </Group>
{/snippet}

{#snippet sectionPlacement()}
  <Group id="sec-size" title={ta('group.sectionSize')} reset={sizeOwn ? resetSize : null}>
    <!-- The content width binds on the desktop: on a phone the content fills the screen whatever is set -->
    <ChoiceRow label={ta('lbl.sectionContentWidth')} title={ta('tip.props.sectionWidth')} value={sectionWidth.mode}
      options={sectionWidthOptions}
      onchange={(mode) => { if (mode !== sectionWidth.mode) ed.setSectionWidth(sectionWidthValue(mode, sectionWidth.px)); }} />
    {#if sectionWidth.mode === 'own'}
      <SliderRow label={ta('lbl.widthFree')} title={ta('tip.props.sectionWidthPx')} value={sectionWidth.px} min={SECTION_WIDTH_MIN} max={SECTION_WIDTH_MAX} step={SECTION_WIDTH_STEP}
        unit="px" oninput={(v) => ed.setSectionWidth(sectionWidthValue('own', v))} />
    {/if}
    <!-- «Force readable text on desktop» (ADR-0034): a text's lines wrap at a measure, and its width stops before its lines get too narrow -->
    <Setting own={!ed.sectionReadable.desktop} reset={() => ed.setSectionReadable('desktop', true)}>
      <SwitchRow label={ta('lbl.readableDesktop')} title={ta('tip.readableDesktop')} checked={ed.sectionReadable.desktop} onchange={(on) => ed.setSectionReadable('desktop', on)} />
    </Setting>
    <Row label={ta('lbl.minHeight')} title={ta('hint.props.minHeight')} labelId="{uid}-height">
      <TextField class="min-height" value={sectionMinHeight} placeholder={ta('common.auto')} aria-labelledby="{uid}-height" onchange={(e) => { setSectionHeight(e.target.value); e.target.value = ed.sectionMinHeight; }} />
    </Row>
    <Coming strong name={ta('coming.windowHeight')} version={LATER} />
    <SwitchRow label={ta('lbl.sectionGrid')} title={ta('tip.sectionGrid')} checked={sectionGrid !== null} onchange={(on) => toggleSectionGrid(on)} />
    {#if sectionGrid}
      <SliderRow label={ta('lbl.gridSize')} title={ta('tip.gridSize')} value={sectionGrid.size} min={4} max={96} step={2}
        unit="px" oninput={(v) => setSectionGrid('size', v)} />
    {/if}
  </Group>
  <MenuDivider />
  <!-- The section's name for links, typed or suggested from its first heading -->
  <Group id="sec-link" bare title={ta('group.linkTarget')}>
    {#key activeSectionId}
      <AnchorField value={ed.sectionAnchor} own={activeSectionId} taken={() => ed.anchorsTaken(activeSectionId)}
        words={sectionWords(ed.sections.find((s) => s.id === activeSectionId))} path={ed.pageEntry()?.path ?? '/'}
        onchange={(name) => ed.setSectionAnchor(name)} />
    {/key}
  </Group>
  <MenuDivider />
  <Coming strong name={ta('coming.sectionLink')} version={LATER} />
  <Coming strong name={ta('coming.sectionHide')} version={LATER} />
{/snippet}

{#snippet foundPhone()}<section class="emenu-col emenu-area" data-area="phone"><p class="emenu-title">{ta('settings.phone.word')}</p><PhoneSectionRows /><p class="emenu-none">{ta('menu.noMatch')}</p></section>{/snippet}

<div class="emenu-root" class:whole={!only} bind:this={rootEl}>
  {#if only}
    <!-- A small panel from a tool on the section's bar: the areas drawn as ever, everything but the one group hidden -->
    <div class="emenu-cols emenu-stack emenu-only" {@attach onlyGroup(only)}>
      <MenuArea area="style" title={ta('props.tabStyle')}>{@render sectionStyle()}</MenuArea>
      <MenuArea area="placement" title={ta('props.tabPlacement')}>{@render sectionPlacement()}</MenuArea>
    </div>
  {:else}
    {#snippet found()}
      <!-- The search: a copy of the two areas and the phone's settings, narrowed to what matches, each saying when nothing in it matches -->
      {#snippet foundStyle()}<section class="emenu-col" data-area="style"><p class="emenu-title">{ta('props.tabStyle')}</p>{@render sectionStyle()}<p class="emenu-none">{ta('menu.noMatch')}</p></section>{/snippet}
      {#snippet foundPlacement()}<section class="emenu-col" data-area="placement"><p class="emenu-title">{ta('props.tabPlacement')}</p>{@render sectionPlacement()}<p class="emenu-none">{ta('menu.noMatch')}</p></section>{/snippet}
      <div class="emenu-cols emenu-search" id="emenu-tab-body" {@attach menuSearch(query, searchLangs.ready ? matchAny : matchWords)}>
        {@render foundStyle()}{@render foundPlacement()}{@render foundPhone()}
      </div>
    {/snippet}
    <AreaTabs tabs={[['style', ta('props.tabStyle')], ['placement', ta('props.tabPlacement')]]} of={activeSectionId} {query} whole={phone ? 'phone' : ''} {found}>
      {#if phone}
        <!-- Everything the section has for the phone, narrowed to what is searched for -->
        {#key searching}
          <div class="emenu-cols emenu-stack emenu-tabbed emenu-phone" class:emenu-search={searching} {@attach searching && menuSearch(query, searchLangs.ready ? matchAny : matchWords)}>{@render foundPhone()}</div>
        {/key}
      {:else}
        <MenuArea area="style" title={ta('props.tabStyle')}>{@render sectionStyle()}</MenuArea>
        <MenuArea area="placement" title={ta('props.tabPlacement')}>{@render sectionPlacement()}</MenuArea>
      {/if}
    </AreaTabs>
    {#if !phone && !searching}<PhoneRow own={phoneOwn} onopen={() => openPhoneOf(`section:${activeSectionId}`, rootEl)} />{/if}
  {/if}
  {#if beside?.what === 'theme'}
    <BesidePicker name={ta('lbl.sectionTheme')} opener={beside.opener} oncancel={cancelBeside} ondone={closeBeside}>
      <LookChoice inPlace heading={false} across={3} label={ta('lbl.sectionTheme')} current={sectionTheme} designs={themeLooks} onpick={(id) => beside.step.run(() => setSectionTheme(id))} />
    </BesidePicker>
  {:else if beside}
    {#key beside.what}<EdgePicker edge={beside.what} opener={beside.opener} step={beside.step} own={sectionDivider[beside.what]} section={sectionColour()} oncancel={cancelBeside} ondone={closeBeside} />{/key}
  {/if}
</div>

<style>
  .play {
    padding-inline: 8px;
  }

  .emenu-root :global(.min-height) {
    width: 106px;
  }
</style>
