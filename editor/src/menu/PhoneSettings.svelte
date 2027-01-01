<script>
  /* Everything a block has for the phone (ADR-0019): whether it shows there, its design, size, place, words and order, each as the desktop's or its own. */
  import { getContext } from 'svelte';
  import ChoiceRow from '../lib/kit/ChoiceRow.svelte';
  import DropdownRow from '../lib/kit/DropdownRow.svelte';
  import IconButton from '../lib/kit/IconButton.svelte';
  import NumberRow from '../lib/kit/NumberRow.svelte';
  import PictureRow from '../lib/kit/PictureRow.svelte';
  import Row from '../lib/kit/Row.svelte';
  import Setting from '../lib/kit/Setting.svelte';
  import SliderRow from '../lib/kit/SliderRow.svelte';
  import SwitchRow from '../lib/kit/SwitchRow.svelte';
  import DesignRow from './DesignRow.svelte';
  import { ownPlaceSide, placeCounts } from './phone-own.js';
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../lib/icons.js';
  import { blockDesigns, calendarDesignSource } from '../lib/design-sources.js';
  import { blockWords } from '$engine/anchor-model.js';
  import { calPhoneView, calPhoneDesignDef } from '$engine/calendar-designs.js';
  import { stackOrder, phoneSetupOf } from '$engine/phone-order.js';
  import { phonePlaceKeeping, phoneStackOf, flowing, phoneSideCells, phoneHasMiddle } from '$engine/phone-moves.js';
  import { SIZE, SIZE_BY_FRAME, blockSize, sizeRange } from '$engine/push-model.js';
  const ed = getContext('urd-editor');
  const selectedBlock = $derived(ed.selectedBlock);
  const { setBlockProp, setBlockProps, setBlockHideMobile, setBlockHideDesktop, setBlockPhoneSize, setBlockPhonePlace, setBlockPhoneCells, setBlockPhoneHeight, resetPhoneWords, handlePhoneUnpin, setStickyPhone, setBlockEntranceMobile, isEntrance } = ed;
  const designs = $derived(selectedBlock.type === 'calendar' ? null : blockDesigns(selectedBlock.type, ed.pluginBlocks));
  /** Whether the block's type starts hidden on phones, as the shapes and the icon do. */
  const hiddenStarts = $derived(Boolean(ed.blockStarts(selectedBlock.type, 'hideMobile')));

  /** The selected block's section, read again after every change and every undo, so its phone order follows. */
  const blockSection = $derived.by(() => {
    void ed.edits;
    void ed.restores;
    const found = ed.sections.find((s) => s.id === selectedBlock?.sectionId);
    return found ? { ...found, blocks: found.blocks.slice() } : null;
  });
  const phoneSetup = $derived(blockSection ? phoneSetupOf(blockSection) : null);
  /** The section's flowing blocks in the phone's order: a block placed by hand stands on rows of its own. */
  const phoneFlow = $derived(blockSection ? stackOrder(blockSection.blocks, phoneSetup).filter(flowing) : []);
  /** The stack of the owner's the block stands in (phone-moves.js), or null. */
  const phoneStack = $derived(blockSection ? phoneStackOf(blockSection.blocks, phoneSetup, selectedBlock.blockId) : null);
  const phonePlaceCounts = $derived(placeCounts(phoneSetup, phoneStack, selectedBlock.blockId));
  /** The block's exception in the phone order, where it holds: '' where it follows the section's rule. */
  const phoneSide = $derived(ownPlaceSide(blockSection, selectedBlock.blockId));
  /** The other flowing blocks it can stand before or after, in the phone's order, each named by its kind and its first words; its own stack's are left out. */
  const phoneNeighbours = $derived(phoneFlow.filter((b) => b.id !== selectedBlock.blockId && !phoneStack?.includes(b.id)).map((b) => {
    const words = blockWords(b);
    return [b.id, words ? `${ed.blockLabel(b.type)}: ${words}` : ed.blockLabel(b.type)];
  }));
  /** Before or after: next to the block beside it, so nothing moves where that can be (phonePlaceKeeping), until another block is picked. */
  function pickPhoneSide(side) {
    if (!side) {
      setBlockPhonePlace(null);
      return;
    }
    const place = blockSection ? phonePlaceKeeping(blockSection.blocks, phoneSetup, selectedBlock.blockId, side) : null;
    if (place) setBlockPhonePlace(place);
  }

  /** Where in the phone's width a block in cells stands: at the left edge, in the middle or at the right edge, or '' where its cells stand elsewhere in the eight. */
  function phoneSideOf(cells) {
    if (!cells) return '';
    if (cells.col === 1) return 'left';
    if (cells.col + cells.cols - 1 === 8) return 'right';
    return cells.col === phoneSideCells(cells.cols, 'middle').col ? 'middle' : '';
  }
  /** The cells for a width and a side (phoneSideCells): the full row writes none. */
  function phoneCellsFor(cols, side) {
    return cols >= 8 ? null : phoneSideCells(cols, side);
  }
</script>

<Setting own={Boolean(selectedBlock.hideMobile) !== hiddenStarts} reset={() => setBlockHideMobile(hiddenStarts)}>
  <SwitchRow label={ta('lbl.hideMobile')} title={ta('tip.hideMobile')} checked={Boolean(selectedBlock.hideMobile)} onchange={(on) => setBlockHideMobile(on)} />
</Setting>
<Setting own={Boolean(selectedBlock.hideDesktop)} reset={() => setBlockHideDesktop(false)}>
  <SwitchRow label={ta('lbl.phoneOnly')} title={ta('tip.phoneOnly')} checked={Boolean(selectedBlock.hideDesktop)} onchange={(on) => setBlockHideDesktop(on)} />
</Setting>
<!-- The phone design is drawn wherever the block is narrow, so one hidden on phones keeps it -->
{#if selectedBlock.type === 'calendar'}
  <!-- What the calendar draws on a phone, its design's own until the owner picks another -->
  <Setting own={selectedBlock.props.phoneView != null || selectedBlock.props.phoneDesign != null} reset={() => setBlockProps('phoneView', { phoneView: undefined, phoneDesign: undefined })}>
    <PictureRow label={ta('calendar.phoneView')} value={ta(calPhoneDesignDef(calPhoneView(selectedBlock.props), selectedBlock.props).labelKey)}
      picture={calendarDesignSource({ mode: 'phone' }).picture(calPhoneView(selectedBlock.props))} title={ta('tip.calendar.phoneView')} onclick={ed.openPhonePicker} />
  </Setting>
{:else if designs?.phone}
  <Setting own={selectedBlock.props.phoneDesign != null} reset={() => setBlockProp('phoneDesign', undefined)}><DesignRow phone /></Setting>
{/if}
<!-- A block hidden on phones has nothing more there to set -->
{#if !selectedBlock.hideMobile}
  {#if !SIZE_BY_FRAME.has(selectedBlock.type)}
    <!-- Its own size on the phone (ADR-0019): as on the desktop, or its own, starting at the desktop's size -->
    <Setting own={selectedBlock.phoneSize !== undefined} reset={() => setBlockPhoneSize(undefined)}>
      <ChoiceRow label={ta('lbl.phoneSize')} title={ta('tip.phoneSize')} value={selectedBlock.phoneSize === undefined ? 'desktop' : 'own'}
        options={[['desktop', ta('opt.phoneSize.desktop')], ['own', ta('opt.phoneSize.own')]]}
        onchange={(v) => setBlockPhoneSize(v === 'own' ? blockSize(selectedBlock) : undefined)} />
      {#if selectedBlock.phoneSize !== undefined}
        <SliderRow label={ta('lbl.scale')} min={Math.round(sizeRange(selectedBlock).min * 100)} max={Math.round(sizeRange(selectedBlock).max * 100)} step={Math.round(SIZE.step * 100)}
          value={Math.round(selectedBlock.phoneSize * 100)} unit="%"
          oninput={(v) => setBlockPhoneSize(v / 100)} />
      {/if}
    </Setting>
  {/if}
  <!-- The phone: a block flows in the reading order as on desktop, or is pinned to its own place in the row grid (ADR-0019), which the crossed pin unpins -->
  {@const held = selectedBlock.mobileRow !== null}
  <Setting>
    <Row label={ta('lbl.phonePlacement')} strong={held} value={held ? ta('menu.phoneRow', { n: selectedBlock.mobileRow + 1 }) : ta('menu.followsDesktop', { v: ta('menu.phoneFlow') })}>
      {#snippet end()}{#if held}<IconButton quiet icon={ICONS.unpin} label={ta('phone.unpin')} onclick={() => handlePhoneUnpin({ sectionId: selectedBlock.sectionId, blockId: selectedBlock.blockId })} />{/if}{/snippet}
    </Row>
  </Setting>
  <!-- Its words on the phone: the desktop's, or its own, written in the phone view (ADR-0033), with the way back to the desktop's -->
  {#if selectedBlock.phoneWordsAble}
    <Setting own={Boolean(selectedBlock.phoneWords)} reset={() => resetPhoneWords(selectedBlock.sectionId, selectedBlock.blockId)}>
      <Row label={ta('lbl.phoneWords')} title={ta('tip.phoneWords')} value={ta(selectedBlock.phoneWords ? 'opt.phoneWords.own' : 'opt.phoneWords.desktop')} backLabel={ta('tip.phoneWordsReset')} />
    </Setting>
  {/if}
  <!-- Its width on the phone: the whole row, or cells beside the blocks before it (migrate.js phoneCells), and where in the row it stands -->
  {#if selectedBlock.mobileRow === null}
    <Setting own={Boolean(selectedBlock.phoneCells)} reset={() => setBlockPhoneCells(null)}>
      <ChoiceRow label={ta('lbl.phoneWidth')} title={ta('tip.phoneWidth')} value={String(selectedBlock.phoneCells?.cols ?? 8)}
        options={[8, 6, 4, 2].map((n) => [String(n), ta(`opt.phoneWidth.${n}`)])}
        onchange={(v) => setBlockPhoneCells(phoneCellsFor(Number(v), phoneSideOf(selectedBlock.phoneCells) || 'left'))} />
      {#if selectedBlock.phoneCells}
        <ChoiceRow label={ta('lbl.phoneSide')} title={ta('tip.phoneSide')} value={phoneSideOf(selectedBlock.phoneCells)}
          options={[['left', ta('opt.phoneSide.left')], ...(phoneHasMiddle(selectedBlock.phoneCells.cols) ? [['middle', ta('opt.phoneSide.middle')]] : []), ['right', ta('opt.phoneSide.right')]]}
          onchange={(v) => setBlockPhoneCells(phoneCellsFor(selectedBlock.phoneCells.cols, v))} />
      {/if}
    </Setting>
    <!-- Its own height on the phone: its words' or its desktop height, or one of its own that words still grow past -->
    <Setting own={selectedBlock.phoneHeight !== null} reset={() => setBlockPhoneHeight(null)}>
      <ChoiceRow label={ta('lbl.phoneHeight')} title={ta('tip.phoneHeight')} value={selectedBlock.phoneHeight === null ? 'auto' : 'own'}
        options={[['auto', ta('opt.phoneHeight.auto')], ['own', ta('opt.phoneHeight.own')]]}
        onchange={(v) => setBlockPhoneHeight(v === 'own' ? Math.max(24, Math.round((selectedBlock.frame?.h ?? 120) / 8) * 8) : null)} />
      {#if selectedBlock.phoneHeight !== null}
        <NumberRow label={ta('lbl.height')} value={selectedBlock.phoneHeight} min={24} max={2000} step={8} unit="px"
          onchange={(v) => setBlockPhoneHeight(v)} />
      {/if}
    </Setting>
  {/if}
  <!-- Its place in the phone's order: as the section's rule puts it, or directly before or after a block it names -->
  {#if selectedBlock.mobileRow === null && phonePlaceCounts && phoneNeighbours.length}
    <Setting own={Boolean(phoneSide)} reset={() => setBlockPhonePlace(null)}>
      <ChoiceRow label={ta('lbl.phoneOrder')} title={ta('tip.phonePlace')} value={phoneSide}
        options={[['', ta('opt.phonePlace.rule')], ['before', ta('opt.phonePlace.before')], ['after', ta('opt.phonePlace.after')]]}
        onchange={(v) => pickPhoneSide(v)} />
      {#if phoneSide}
        <DropdownRow label={ta('lbl.phonePlaceOf')} value={selectedBlock.phonePlace[phoneSide]} options={phoneNeighbours}
          onchange={(id) => setBlockPhonePlace({ [phoneSide]: id })} />
      {/if}
    </Setting>
  {/if}
  {#if selectedBlock.sticky && (selectedBlock.sticky.mode ?? 'scroll') === 'scroll'}
    <!-- A block pinned while scrolling can be pinned on the phone too; one docked to the screen docks on every screen -->
    <Setting own={selectedBlock.sticky.phone === true} reset={() => setStickyPhone(false)}>
      <SwitchRow label={ta('lbl.stickyPhone')} title={ta('tip.stickyPhone')} checked={selectedBlock.sticky.phone === true} onchange={(on) => setStickyPhone(on)} />
    </Setting>
  {/if}
  {#if isEntrance(selectedBlock.animation)}
    <Setting own={!selectedBlock.entranceMobile} reset={() => setBlockEntranceMobile(true)}>
      <SwitchRow label={ta('lbl.entranceMobile')} checked={selectedBlock.entranceMobile} onchange={(on) => setBlockEntranceMobile(on)} />
    </Setting>
  {/if}
{/if}
