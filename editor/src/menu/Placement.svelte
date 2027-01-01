<script>
  /* Placement: the block's frame, size, height and fit, the same rows in the same order on every block, then what comes later and the capabilities (ADR-0031). */
  import { getContext } from 'svelte';
  import AddedGroup from '../lib/kit/AddedGroup.svelte';
  import GroupHead from '../lib/kit/GroupHead.svelte';
  import Setting from '../lib/kit/Setting.svelte';
  import SliderRow from '../lib/kit/SliderRow.svelte';
  import SwitchRow from '../lib/kit/SwitchRow.svelte';
  import ChoiceRow from '../lib/kit/ChoiceRow.svelte';
  import DropdownRow from '../lib/kit/DropdownRow.svelte';
  import NumberRow from '../lib/kit/NumberRow.svelte';
  import NumberField from '../lib/kit/NumberField.svelte';
  import ComingRows from './ComingRows.svelte';
  import FitMin from './FitMin.svelte';
  import SizeBounds from './SizeBounds.svelte';
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../lib/icons.js';
  import { FIT_BY_WIDTH, FOLLOWS_CONTENT, SIZE, SIZE_BY_FRAME, DRAWS_NOTHING, blockSize, sizeRange } from '$engine/push-model.js';
  import { DOCK_OPTIONS } from './options.js';
  import { heightGiven } from './shared-rows.js';
  import AnchorField from '../lib/AnchorField.svelte';
  import { blockWords } from '$engine/anchor-model.js';
  import { adminIcon } from '$engine/admin-icons.js';
  const ed = getContext('urd-editor');
  const selectedBlock = $derived(ed.selectedBlock);
  const sections = $derived(ed.sections);
  const { setBlockAnchor, mutateBlock, setBlockFrame, setBlockFit, setBlockSize, setBlockHeightMode, setBlockHeightAlign, setBlockDecor, setStickyPhone, canStretch, designWidth } = ed;
  /** Whether the block's type starts as decor, as the shapes do, and whether this block is set otherwise. */
  const decorStarts = $derived(Boolean(ed.blockStarts(selectedBlock.type, 'decor')));
  const ownDecor = $derived(Boolean(selectedBlock.decor) !== decorStarts);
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
    {#if selectedBlock.sticky}
      <Setting own={(selectedBlock.sticky.mode ?? 'scroll') !== 'scroll'} reset={() => setSticky({ mode: undefined })}>
        <DropdownRow label={ta('lbl.stickyMode')} title={ta('tip.stickyMode')} value={selectedBlock.sticky.mode ?? 'scroll'}
          options={[['scroll', ta('opt.sticky.modeScroll')], ['screen', ta('opt.sticky.modeScreen')]]}
          onchange={(v) => setSticky({ mode: v })} />
      </Setting>
      {#if selectedBlock.sticky.mode !== 'screen'}
        <!-- One docked to the screen docks on every screen -->
        <Setting own={selectedBlock.sticky.phone === true} reset={() => setStickyPhone(false)}>
          <SwitchRow label={ta('lbl.stickyPhone')} title={ta('tip.stickyPhone')} checked={selectedBlock.sticky.phone === true} onchange={(on) => setStickyPhone(on)} />
        </Setting>
      {/if}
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
    {:else}
      <!-- The group without its pinning, as an undo leaves it and as the search draws it: the switch that turns it on -->
      <Setting own={false}>
        <SwitchRow label={ta('lbl.sticky')} title={ta('tip.sticky')} checked={false} onchange={() => mutateBlock(`edit:${selectedBlock.blockId}`, (b) => { b.sticky = { offset: 16, until: null }; })} />
      </Setting>
    {/if}
  </AddedGroup>
{/snippet}
<!-- The frame's six numbers, two on a line, each told by its letter or its mark; the height is grey while something else sets it -->
<div class="frame" role="group" aria-label={ta('group.frame')} data-fold="frame">
  <GroupHead name={ta('group.frame')} />
  <div class="numbers">
    {#each FRAME_NUMBERS as { key, letter, icon, unit, step = 1, decimals = 0, min, none = 0, tip } (key)}
      <NumberField wide {letter} {icon} {unit} {step} {decimals} {min} label={ta(`frame.${key}`)} title={ta(tip)} value={selectedBlock.frame[key] ?? none} disabled={key === 'h' && heightGiven(selectedBlock)} onchange={(v) => setBlockFrame(key, v)} />
    {/each}
  </div>
</div>
{#if !SIZE_BY_FRAME.has(selectedBlock.type)}
  {@render menuSize()}
{/if}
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
{#if (selectedBlock.oneByOne || ownDecor) && !DRAWS_NOTHING.has(selectedBlock.type)}
  <!-- Where the section's blocks come in one after another, and on a block that holds another value than its type starts with -->
  <Setting own={ownDecor} reset={() => setBlockDecor(decorStarts)}>
    <SwitchRow label={ta('lbl.showsAtOnce')} checked={selectedBlock.decor} onchange={(on) => setBlockDecor(on)} />
  </Setting>
{/if}
<ComingRows area="placement" />
<!-- The capabilities of Placement, whose names stand at its foot -->
<AddedGroup id="phone" />
<AddedGroup id="phoneOnly" />
{@render menuSticky()}
<AddedGroup id="link-target">{@render menuTarget()}</AddedGroup>

<style>
  .frame {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 6px;
  }

  .numbers {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
    padding: 2px 8px;
  }
</style>
