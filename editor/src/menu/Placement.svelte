<script>
  /* Placement: how the block sits on the page, its frame, its size and fit, and its name for links; the pinning and the decor are capabilities (ADR-0031). */
  import { getContext } from 'svelte';
  import AddedGroup from '../lib/kit/AddedGroup.svelte';
  import Fold from '../lib/kit/Fold.svelte';
  import Setting from '../lib/kit/Setting.svelte';
  import SliderRow from '../lib/kit/SliderRow.svelte';
  import SwitchRow from '../lib/kit/SwitchRow.svelte';
  import ChoiceRow from '../lib/kit/ChoiceRow.svelte';
  import DropdownRow from '../lib/kit/DropdownRow.svelte';
  import NumberRow from '../lib/kit/NumberRow.svelte';
  import NumberField from '../lib/kit/NumberField.svelte';
  import SubHeading from '../lib/kit/SubHeading.svelte';
  import FitMin from './FitMin.svelte';
  import SizeBounds from './SizeBounds.svelte';
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../lib/icons.js';
  import { FIT_BY_WIDTH, FOLLOWS_CONTENT, SIZE, SIZE_BY_FRAME, DRAWS_NOTHING, blockSize, sizeRange } from '$engine/push-model.js';
  import { DOCK_OPTIONS } from './options.js';
  import AnchorField from '../lib/AnchorField.svelte';
  import { blockWords } from '$engine/anchor-model.js';
  import { adminIcon } from '$engine/admin-icons.js';
  const ed = getContext('urd-editor');
  const selectedBlock = $derived(ed.selectedBlock);
  const sections = $derived(ed.sections);
  const { setBlockAnchor, mutateBlock, setBlockFrame, setBlockFit, setBlockSize, setBlockHeightMode, setBlockHeightAlign, canStretch, designWidth } = ed;
  /** The frame's numbers as their fields show them. */
  const FRAME_NUMBERS = [
    { key: 'x', letter: 'X', unit: '%', step: 0.5, decimals: 2, tip: 'tip.frame.x' },
    { key: 'y', letter: 'Y', unit: 'px', tip: 'tip.frame.y' },
    { key: 'w', letter: ta('lbl.screen.w'), unit: '%', step: 0.5, decimals: 2, min: 1, tip: 'tip.frame.w' },
    { key: 'h', letter: ta('lbl.screen.h'), unit: 'px', min: 1, tip: 'tip.frame.h' },
    { key: 'rot', icon: ICONS.rotateRight, unit: '°', tip: 'tip.frame.rot' },
    { key: 'z', icon: adminIcon('stack'), none: 1, tip: 'tip.frameZ' },
  ];

  /** Sets the pinning's own settings; a setting given as undefined goes back to the standard and is removed. */
  function setSticky(patch) {
    mutateBlock(`edit:${selectedBlock.blockId}`, (b) => {
      const next = { ...b.sticky, ...patch };
      for (const key of Object.keys(next)) if (next[key] === undefined) delete next[key];
      b.sticky = next;
    });
  }

  /** The pinning's «Release» options: the block's own section and the sections after it. */
  function stickyUntilOptions() {
    const idx = sections.findIndex((s) => s.id === selectedBlock?.sectionId);
    // A block whose section is not found offers its own section only.
    if (idx < 0) return [['', ta('opt.sticky.ownSection')]];
    return [
      ['', ta('opt.sticky.ownSection')],
      ...sections.slice(idx + 1).map((s, i) => [s.id, ta('opt.sticky.atSection', { n: idx + 2 + i })]),
    ];
  }
</script>

{#snippet menuSize()}
  <!-- The block's size (ADR-0025): the whole block drawn smaller or larger, the slider ending where the base text meets a bound the owner set -->
  <Setting pin="size" own={blockSize(selectedBlock) !== 1} reset={() => { setBlockSize(1); ed.endSizeGesture(); }}>
    <SliderRow label={ta('lbl.scale')} title={ta('tip.scale')} min={Math.round(sizeRange(selectedBlock).min * 100)} max={Math.round(sizeRange(selectedBlock).max * 100)} step={Math.round(SIZE.step * 100)}
      value={Math.round(blockSize(selectedBlock) * 100)} unit="%"
      oninput={(v) => setBlockSize(v / 100)} onchange={ed.endSizeGesture} />
    {#snippet more()}<SizeBounds />{/snippet}
  </Setting>
{/snippet}
{#snippet menuFit()}
  <!-- Below the design width (ADR-0024): the content wraps, shrinks in proportion, or shrinks as little as it can and wraps, or the frame keeps a floor -->
  <!-- What belongs to the narrow-screen choice stands under it in its row; in Pinned the row brings it along as its `more` (ElementMenu.svelte) -->
  <Setting pin="fit" own={selectedBlock.fit === 'shrink' || selectedBlock.fit === 'both'} reset={() => setBlockFit('wrap')}>
    <ChoiceRow label={ta('lbl.fit')} title={ta('tip.fit')} value={selectedBlock.fit === 'shrink' || selectedBlock.fit === 'both' ? selectedBlock.fit : 'wrap'}
      options={FIT_BY_WIDTH.has(selectedBlock.type)
        ? [['wrap', ta('quick.fit.fluid'), ta('tip.fit.fluid')], ['shrink', ta('quick.fit.floor'), ta('tip.fit.floor')]]
        : [['wrap', ta('quick.fit.wrap'), ta('tip.fit.wrap')], ...(designWidth() || selectedBlock.fit === 'shrink' ? [['shrink', ta('quick.fit.shrink'), ta('tip.fit.shrink')]] : []), ['both', ta('quick.fit.both'), ta('tip.fit.both')]]}
      onchange={(v) => setBlockFit(v)} />
    {#snippet more()}<FitMin />{/snippet}
  </Setting>
{/snippet}
{#snippet menuSticky()}
  <AddedGroup id="sticky">
    <!-- The pinning and its settings, one setting row whose switch is its own way back -->
    <Setting own={Boolean(selectedBlock.sticky)} reset={() => mutateBlock(`edit:${selectedBlock.blockId}`, (b) => { b.sticky = null; })}>
      <SwitchRow label={ta('lbl.sticky')} title={ta('tip.sticky')} checked={Boolean(selectedBlock.sticky)}
        onchange={(on) => mutateBlock(`edit:${selectedBlock.blockId}`, (b) => {
          b.sticky = on ? { offset: 16, until: null } : null;
        })} />
      {#if selectedBlock.sticky}
        <Setting own={(selectedBlock.sticky.mode ?? 'scroll') !== 'scroll'} reset={() => setSticky({ mode: undefined })}>
          <DropdownRow label={ta('lbl.stickyMode')} title={ta('tip.stickyMode')} value={selectedBlock.sticky.mode ?? 'scroll'}
            options={[['scroll', ta('opt.sticky.modeScroll')], ['screen', ta('opt.sticky.modeScreen')]]}
            onchange={(v) => setSticky({ mode: v })} />
        </Setting>
        <!-- The offset applies only to the edges the block is docked to, so with both axes centred it has no effect and is hidden. -->
        {#if selectedBlock.sticky.mode !== 'screen' || (selectedBlock.sticky.dock ?? 'bottom-right') !== 'middle-center'}
          <Setting own={(selectedBlock.sticky.offset ?? 16) !== 16} reset={() => setSticky({ offset: 16 })}>
            <NumberRow label={ta(selectedBlock.sticky.mode === 'screen' ? 'lbl.stickyEdge' : 'lbl.stickyOffset')} title={ta(selectedBlock.sticky.mode === 'screen' ? 'tip.stickyEdge' : 'tip.stickyOffset')}
              value={selectedBlock.sticky.offset ?? 16} min={0} max={400} unit="px" onchange={(offset) => setSticky({ offset })} />
          </Setting>
        {/if}
        {#if selectedBlock.sticky.mode === 'screen'}
          <Setting own={(selectedBlock.sticky.dock ?? 'bottom-right') !== 'bottom-right'} reset={() => setSticky({ dock: undefined })}>
            <DropdownRow label={ta('lbl.stickyDock')} title={ta('tip.stickyDock')} value={selectedBlock.sticky.dock ?? 'bottom-right'}
              options={DOCK_OPTIONS.map(([v, key]) => [v, ta(key)])}
              onchange={(v) => setSticky({ dock: v })} />
          </Setting>
        {:else}
          <Setting own={selectedBlock.sticky.until != null} reset={() => setSticky({ until: null })}>
            <DropdownRow label={ta('lbl.stickyUntil')} title={ta('tip.stickyUntil')} value={selectedBlock.sticky.until ?? ''}
              options={stickyUntilOptions()}
              onchange={(v) => setSticky({ until: v || null })} />
          </Setting>
        {/if}
      {/if}
    </Setting>
  </AddedGroup>
{/snippet}
{#snippet menuFrame()}
  <SubHeading text={ta('lbl.desktopPlacement')} />
  <!-- The frame's six numbers, two on a line, each told by its letter or its mark -->
  <div class="numbers">
    {#each FRAME_NUMBERS as { key, letter, icon, unit, step = 1, decimals = 0, min, none = 0, tip } (key)}
      <NumberField wide {letter} {icon} {unit} {step} {decimals} {min} label={ta(`frame.${key}`)} title={ta(tip)} value={selectedBlock.frame[key] ?? none} onchange={(v) => setBlockFrame(key, v)} />
    {/each}
  </div>
{/snippet}

<!-- The height, the size and the narrow-screen fit stand open; the frame is a group, and the capabilities' cards follow it -->
{#if FOLLOWS_CONTENT.has(selectedBlock.type)}
  <!-- The height (ADR-0025 decision 3): the box is the content's, or the block's own with the content placed in it, which stands in the height's row -->
  <Setting own={selectedBlock.height?.mode === 'own'} reset={() => setBlockHeightMode('content')}>
    <ChoiceRow label={ta('lbl.height')} title={ta('tip.height')} value={selectedBlock.height?.mode === 'own' ? 'own' : 'content'}
      options={[['content', ta('opt.height.content')], ['own', ta('opt.height.own')]]}
      onchange={(v) => setBlockHeightMode(v)} />
    {#if selectedBlock.height?.mode === 'own'}
      {@const align = ['middle', 'bottom', 'stretch'].includes(selectedBlock.height.align) ? selectedBlock.height.align : 'top'}
      <ChoiceRow label={ta('lbl.heightAlign')} title={ta('tip.heightAlign')} value={align}
        options={[['top', ta('opt.heightAlign.top')], ['middle', ta('opt.heightAlign.middle')], ['bottom', ta('opt.heightAlign.bottom')],
          ...(canStretch() || align === 'stretch' ? [['stretch', ta('opt.heightAlign.stretch')]] : [])]}
        onchange={(v) => setBlockHeightAlign(v)} />
    {/if}
  </Setting>
{/if}
{#if !SIZE_BY_FRAME.has(selectedBlock.type)}
  {@render menuSize()}
{/if}
{#if !DRAWS_NOTHING.has(selectedBlock.type)}
  {@render menuFit()}
{/if}
{#snippet menuTarget()}
  <!-- The block's name for links, typed or suggested from its own words -->
  {#key selectedBlock.blockId}
    <AnchorField value={selectedBlock.anchor} own={selectedBlock.blockId} taken={() => ed.anchorsTaken(selectedBlock.blockId)}
      words={blockWords(selectedBlock)} path={ed.pageEntry()?.path ?? '/'} onchange={(name) => setBlockAnchor(name)} />
  {/key}
  {#if selectedBlock.anchor && selectedBlock.hideMobile}
    <span class="field-note" data-tip={ta('menu.anchorHiddenMobile')}><i class="note-dot"></i>{ta('lbl.hideMobile')}</span>
  {/if}
{/snippet}
<!-- The frame's numbers on the desktop, a group of their own -->
<Fold id="frame" title={ta('group.placement')} value={`${selectedBlock.frame.w} % × ${selectedBlock.frame.h}`}>{@render menuFrame()}</Fold>
<!-- The capabilities of Placement, after its core rows; showing at once is one switch (menu/capabilities.js `single`) -->
{@render menuSticky()}
<AddedGroup id="link-target">{@render menuTarget()}</AddedGroup>
<AddedGroup id="decor" />

<style>
  .numbers {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
    padding: 2px 8px;
  }
</style>
