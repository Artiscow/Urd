<script>
  /* What a block has for the phone (ADR-0019): whether it shows there, its size, width, height, place, order, words and design, each the desktop's or its own. */
  import { getContext } from 'svelte';
  import ChoiceRow from '../lib/kit/ChoiceRow.svelte';
  import DropdownRow from '../lib/kit/DropdownRow.svelte';
  import HelpMark from '../lib/kit/HelpMark.svelte';
  import NumberRow from '../lib/kit/NumberRow.svelte';
  import OpenRow from '../lib/kit/OpenRow.svelte';
  import PictureRow from '../lib/kit/PictureRow.svelte';
  import Row from '../lib/kit/Row.svelte';
  import Setting from '../lib/kit/Setting.svelte';
  import SliderRow from '../lib/kit/SliderRow.svelte';
  import SwitchRow from '../lib/kit/SwitchRow.svelte';
  import DesignRow from './DesignRow.svelte';
  import { ownPlaceSide, placeCounts } from './phone-own.js';
  import { ta } from '$engine/i18n.js';
  import { blockDesigns, calendarDesignSource } from '../lib/design-sources.js';
  import { blockWords } from '$engine/anchor-model.js';
  import { calPhoneView } from '$engine/calendar-designs.js';
  import { phoneDesignIn } from './phone-design.js';
  import { stackOrder, phoneSetupOf } from '$engine/phone-order.js';
  import { phonePlaceKeeping, phoneStackOf, flowing, phoneSideCells, phoneHasMiddle } from '$engine/phone-moves.js';
  import { SIZE, SIZE_BY_FRAME, blockSize, sizeRange } from '$engine/push-model.js';
  import { blockKind } from '../lib/whole-text.js';
  const ed = getContext('urd-editor');
  const selectedBlock = $derived(ed.selectedBlock);
  const { setBlockProp, setBlockProps, setBlockHideMobile, setBlockHideDesktop, setBlockPhoneSize, setBlockPhonePlace, setBlockPhoneCells, setBlockPhoneHeight, resetPhoneWords, handlePhoneUnpin, setStickyPhone, setBlockEntranceMobile, isEntrance } = ed;
  /** The phone design's name, '' while the phone keeps the desktop's. */
  const phoneDesign = $derived(phoneDesignIn(selectedBlock, ed.pluginBlocks));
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
    return [b.id, words ? `${blockKind(b, ed)}: ${words}` : blockKind(b, ed)];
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
<!-- A block hidden on phones has only its design there, drawn wherever the block is narrow. Another block's rows start closed -->
{#if !selectedBlock.hideMobile}
  {#key selectedBlock.blockId}
    {#if !SIZE_BY_FRAME.has(selectedBlock.type)}
      <!-- Its own size on the phone (ADR-0019): as on the desktop, or its own, starting at the desktop's size -->
      {@const own = selectedBlock.phoneSize !== undefined}
      <Setting {own} reset={() => setBlockPhoneSize(undefined)}>
        <OpenRow label={ta('lbl.phoneSize')} value={own ? `${Math.round(selectedBlock.phoneSize * 100)} %` : ta('settings.phone.same')} strong={own}>
          <ChoiceRow label={ta('lbl.phoneSize')} title={ta('tip.phoneSize')} value={own ? 'own' : 'desktop'}
            options={[['desktop', ta('settings.phone.same')], ['own', ta('opt.phoneSize.own')]]}
            onchange={(v) => setBlockPhoneSize(v === 'own' ? blockSize(selectedBlock) : undefined)} />
          {#if own}
            <SliderRow label={ta('lbl.scale')} min={Math.round(sizeRange(selectedBlock).min * 100)} max={Math.round(sizeRange(selectedBlock).max * 100)} step={Math.round(SIZE.step * 100)}
              value={Math.round(selectedBlock.phoneSize * 100)} unit="%"
              oninput={(v) => setBlockPhoneSize(v / 100)} />
          {/if}
        </OpenRow>
      </Setting>
    {/if}
    {#if selectedBlock.mobileRow === null}
      <!-- Its width on the phone: the whole row, or cells beside the blocks before it (migrate.js phoneCells), and where in the row it stands -->
      <Setting own={Boolean(selectedBlock.phoneCells)} reset={() => setBlockPhoneCells(null)}>
        <OpenRow label={ta('lbl.phoneWidth')} value={ta(`opt.phoneWidth.${selectedBlock.phoneCells?.cols ?? 8}`)} strong>
          <ChoiceRow label={ta('lbl.phoneWidth')} title={ta('tip.phoneWidth')} value={String(selectedBlock.phoneCells?.cols ?? 8)}
            options={[8, 6, 4, 2].map((n) => [String(n), ta(`opt.phoneWidth.${n}`)])}
            onchange={(v) => setBlockPhoneCells(phoneCellsFor(Number(v), phoneSideOf(selectedBlock.phoneCells) || 'left'))} />
          {#if selectedBlock.phoneCells}
            <ChoiceRow label={ta('lbl.phoneSide')} title={ta('tip.phoneSide')} value={phoneSideOf(selectedBlock.phoneCells)}
              options={[['left', ta('opt.phoneSide.left')], ...(phoneHasMiddle(selectedBlock.phoneCells.cols) ? [['middle', ta('opt.phoneSide.middle')]] : []), ['right', ta('opt.phoneSide.right')]]}
              onchange={(v) => setBlockPhoneCells(phoneCellsFor(selectedBlock.phoneCells.cols, v))} />
          {/if}
        </OpenRow>
      </Setting>
      <!-- Its own height on the phone: its words' or its desktop height, or one of its own that words still grow past -->
      <Setting own={selectedBlock.phoneHeight !== null} reset={() => setBlockPhoneHeight(null)}>
        <OpenRow label={ta('lbl.phoneHeight')} value={selectedBlock.phoneHeight === null ? ta('opt.phoneHeight.auto') : `${selectedBlock.phoneHeight} px`} strong>
          <ChoiceRow label={ta('lbl.phoneHeight')} title={ta('tip.phoneHeight')} value={selectedBlock.phoneHeight === null ? 'auto' : 'own'}
            options={[['auto', ta('opt.phoneHeight.auto')], ['own', ta('opt.phoneHeight.own')]]}
            onchange={(v) => setBlockPhoneHeight(v === 'own' ? Math.max(24, Math.round((selectedBlock.frame?.h ?? 120) / 8) * 8) : null)} />
          {#if selectedBlock.phoneHeight !== null}
            <NumberRow label={ta('lbl.height')} value={selectedBlock.phoneHeight} min={24} max={2000} step={8} unit="px"
              onchange={(v) => setBlockPhoneHeight(v)} />
          {/if}
        </OpenRow>
      </Setting>
    {/if}
    <!-- Its place is changed on the page: it flows in the reading order, or is pinned to a row (ADR-0019), which the way back lets go -->
    {@const held = selectedBlock.mobileRow !== null}
    <Setting own={held} reset={() => handlePhoneUnpin({ sectionId: selectedBlock.sectionId, blockId: selectedBlock.blockId })}>
      <Row label={ta('lbl.phonePlacement')} hint={held ? '' : ta('phone.placeHint')} value={held ? ta('phone.atRow', { n: selectedBlock.mobileRow + 1 }) : ta('settings.phone.same')} backLabel={ta('phone.unpin')} />
    </Setting>
    <!-- Its place in the phone's order: as the section's rule puts it, or directly before or after a block it names -->
    {#if selectedBlock.mobileRow === null && phonePlaceCounts && phoneNeighbours.length}
      <Setting own={Boolean(phoneSide)} reset={() => setBlockPhonePlace(null)}>
        <OpenRow label={ta('lbl.phoneOrder')} value={ta(`opt.phonePlace.${phoneSide || 'rule'}`)} strong>
          <ChoiceRow label={ta('lbl.phoneOrder')} title={ta('tip.phonePlace')} value={phoneSide}
            options={[['', ta('opt.phonePlace.rule')], ['before', ta('opt.phonePlace.before')], ['after', ta('opt.phonePlace.after')]]}
            onchange={(v) => pickPhoneSide(v)} />
          {#if phoneSide}
            <DropdownRow label={ta('lbl.phonePlaceOf')} value={selectedBlock.phonePlace[phoneSide]} options={phoneNeighbours}
              onchange={(id) => setBlockPhonePlace({ [phoneSide]: id })} />
          {/if}
        </OpenRow>
      </Setting>
    {/if}
    <!-- Its words on the phone: the desktop's, or its own, written on the page in the phone view (ADR-0033), with the way back to the desktop's -->
    {#if selectedBlock.phoneWordsAble}
      <Setting own={Boolean(selectedBlock.phoneWords)} reset={() => resetPhoneWords(selectedBlock.sectionId, selectedBlock.blockId)}>
        <Row label={ta('lbl.phoneWords')} title={ta('tip.phoneWords')} hint={selectedBlock.phoneWords ? '' : ta('phone.wordsHint')}
          value={ta(selectedBlock.phoneWords ? 'opt.phoneWords.own' : 'settings.phone.same')} backLabel={ta('tip.phoneWordsReset')} />
      </Setting>
    {/if}
    {@render phoneDesignRow()}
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
  {/key}
{:else}
  {@render phoneDesignRow()}
{/if}

{#snippet phoneDesignRow()}
  {#if selectedBlock.type === 'calendar'}
    <!-- What the calendar draws on a phone, its design's own until the owner picks another -->
    {@const own = selectedBlock.props.phoneView != null || selectedBlock.props.phoneDesign != null}
    <Setting {own} reset={() => setBlockProps('phoneView', { phoneView: undefined, phoneDesign: undefined })}>
      <PictureRow label={ta('lbl.phoneDesign')} value={phoneDesign || ta('settings.phone.same')} strong={own} aside={phoneDesignHelp}
        picture={own ? calendarDesignSource({ mode: 'phone' }).picture(calPhoneView(selectedBlock.props)) : ''} onclick={ed.openPhonePicker} />
    </Setting>
  {:else if designs?.phone}
    <Setting own={selectedBlock.props.phoneDesign !== undefined} reset={() => setBlockProp('phoneDesign', undefined)}><DesignRow phone aside={phoneDesignHelp} /></Setting>
  {/if}
{/snippet}
{#snippet phoneDesignHelp()}<HelpMark title={ta('lbl.phoneDesign')} lines={[ta('hint.phoneDesign')]} />{/snippet}
