<script>
  /* The ribbon block in the element menu: its Content and Design areas, and the settings it writes through the editor handle. */
  import { getContext } from 'svelte';
  import ChoiceRow from '../../lib/kit/ChoiceRow.svelte';
  import Tile from '../../lib/kit/Tile.svelte';
  import TextRow from '../../lib/kit/TextRow.svelte';
  import DropdownRow from '../../lib/kit/DropdownRow.svelte';
  import SwitchRow from '../../lib/kit/SwitchRow.svelte';
  import SliderRow from '../../lib/kit/SliderRow.svelte';
  import ColourRow from '../../lib/kit/ColourRow.svelte';
  import ListEditor from '../../lib/kit/ListEditor.svelte';
  import Fold from '../../lib/kit/Fold.svelte';
  import Setting from '../../lib/kit/Setting.svelte';
  import ExtraRows from '../../lib/kit/ExtraRows.svelte';
  import Row from '../../lib/kit/Row.svelte';
  import TextField from '../../lib/kit/TextField.svelte';
  import { ta } from '$engine/i18n.js';
  import { ribbonMotions, ribbonReaches, ribbonReach, ribbonSepOptions, ribbonMainOptions, ribbonStripeOptions, RIBBON_SEP_ICONS, ribbonInk, RIBBON_MOTION_STANDARD } from '../options.js';
  import { menu } from '../state.svelte.js';
  import Part from '../Part.svelte';
  import PartRows from '../PartRows.svelte';
  import { ribbonTextValue, ribbonStripesValue } from '../parts.js';
  import { makeGroupHelpers } from '../groups.js';
  import { pinnedNow } from '../pinned.js';
  import RibbonMotion from './RibbonMotion.svelte';
  const ed = getContext('urd-editor');
  const selectedBlock = $derived(ed.selectedBlock);
  const { mutateBlock, setBlockProp, setBlockProps, themeSwatches } = ed;
  const { groupOf } = makeGroupHelpers(() => selectedBlock.props, setBlockProps);
  /** A fold counts the settings it holds now: one whose every setting stands in Pinned is left out, and one of a single setting is that setting alone. */
  const pinned = pinnedNow();
  /** The area drawn, or the part of the block that stands open alone. */
  let { area } = $props();
  const plain = $derived((selectedBlock.props.variant ?? 'band') === 'plain');

  /* The ribbon block: the words are edited both here and directly in the band, which stands still while the editing chrome is on. */

  function setRibbonItem(i, value) {
    mutateBlock(`edit:${selectedBlock.blockId}:ribbon${i}`, (b) => { b.props.items[i] = value; });
  }

  function addRibbonItem() {
    mutateBlock('ribbon-item', (b) => { b.props.items ??= []; b.props.items.push(ta('seed.ribbonBlock.new')); });
  }

  function removeRibbonItem(i) {
    mutateBlock('ribbon-item', (b) => { b.props.items.splice(i, 1); });
  }

  /** Moves a word from one place to another, as the list editor's drag and keys do. */
  function moveRibbonItem(from, to) {
    mutateBlock('ribbon-item', (b) => { b.props.items.splice(to, 0, ...b.props.items.splice(from, 1)); });
  }
</script>

{#snippet words()}
  {@const group = groupOf('ribbon-text', { size: 'md', color: undefined, caps: false, weight: 'normal', outline: false, gap: 40, sep: 'dot', sepText: undefined })}
  <Part id="ribbon-text" value={ribbonTextValue(selectedBlock.props)} {group}>
    <Setting key="size">
      <ChoiceRow label={ta('lbl.textSize')} title={ta('tip.ribbon.size')} value={selectedBlock.props.size ?? 'md'}
        options={[['sm', ta('opt.size.sm')], ['md', ta('opt.size.md')], ['lg', ta('opt.size.lg')], ['xl', ta('opt.size.xl')]]}
        onchange={(v) => setBlockProp('size', v)} />
    </Setting>
    <Setting key="color" source="theme">
      <ColourRow label={ta('lbl.textColor')} title={ta('tip.ribbon.color')} value={selectedBlock.props.color ?? (plain ? 'text' : 'accent-text')} tokens={themeSwatches()}
        onchange={(hex) => setBlockProp('color', hex)} />
    </Setting>
    <!-- What stands between the words: a drawn mark, nothing, or the owner's own text -->
    <Setting key="sep">
      <Row over label={ta('lbl.ribbonSep')}>
        <div class="tile-grid cols-6" role="group" aria-label={ta('lbl.ribbonSep')}>
          {#each ribbonSepOptions() as [v, text] (v)}
            <Tile icon={RIBBON_SEP_ICONS[v]} chosen={(selectedBlock.props.sep ?? 'dot') === v} data-tip={text} aria-label={text} onclick={() => setBlockProp('sep', v)} />
          {/each}
        </div>
      </Row>
    </Setting>
    {#if selectedBlock.props.sep === 'custom'}
      <Setting key="sepText">
        <TextRow label={ta('lbl.ribbonSepText')} title={ta('tip.ribbon.sepText')} value={selectedBlock.props.sepText ?? ''}
          onchange={(e) => setBlockProp('sepText', e.target.value)} />
      </Setting>
    {/if}
    <ExtraRows id="ribbon-text" count={4} own={['gap', 'caps', 'weight', 'outline'].some((key) => group.own(key))}>
      <Setting key="gap">
        <SliderRow label={ta('lbl.ribbonGap')} title={ta('tip.ribbon.gap')} value={selectedBlock.props.gap ?? 40} min={8} max={120} step={2}
          unit="px" oninput={(v) => setBlockProp('gap', v)} />
      </Setting>
      <Setting key="caps">
        <SwitchRow label={ta('lbl.ribbonCaps')} title={ta('tip.ribbon.caps')} checked={selectedBlock.props.caps === true} onchange={(on) => setBlockProp('caps', on)} />
      </Setting>
      <Setting key="weight">
        <SwitchRow label={ta('lbl.ribbonBold')} title={ta('tip.ribbon.bold')} checked={selectedBlock.props.weight === 'bold'} onchange={(on) => setBlockProp('weight', on ? 'bold' : 'normal')} />
      </Setting>
      <Setting key="outline">
        <SwitchRow label={ta('lbl.ribbonOutline')} title={ta('tip.ribbon.outline')} checked={selectedBlock.props.outline === true} onchange={(on) => setBlockProp('outline', on)} />
      </Setting>
    </ExtraRows>
  </Part>
{/snippet}

{#snippet stripes()}
  {@const stripesOn = [selectedBlock.props.above ?? 'none', selectedBlock.props.below ?? 'none'].some((v) => v !== 'none')}
  <!-- The stripes, a capability (ADR-0031): a part while the ribbon draws one or they were added -->
  <Part id="ribbon-stripes" added value={ribbonStripesValue(selectedBlock.props)} group={groupOf('ribbon-stripes', { above: 'none', below: 'none', main: 'text', aboveColor: undefined, belowColor: undefined, stripePlace: 'stack', thickness: 8 })}>
    <Setting key="above">
      <DropdownRow label={ta('lbl.ribbonAbove')} title={ta('tip.ribbon.above')} value={selectedBlock.props.above ?? 'none'} options={ribbonStripeOptions()} onchange={(v) => setBlockProp('above', v)} />
    </Setting>
    {#if (selectedBlock.props.above ?? 'none') !== 'none'}
      <Setting key="aboveColor" source="theme">
        <ColourRow label={ta('lbl.colour')} title={ta('tip.ribbon.stripeColor')} value={selectedBlock.props.aboveColor ?? ribbonInk(selectedBlock.props)} tokens={themeSwatches()}
          onchange={(hex) => setBlockProp('aboveColor', hex)} />
      </Setting>
    {/if}
    <Setting key="main">
      <DropdownRow label={ta('lbl.ribbonMain')} title={ta('tip.ribbon.main')} value={selectedBlock.props.main ?? 'text'} options={ribbonMainOptions()} onchange={(v) => setBlockProp('main', v)} />
    </Setting>
    <Setting key="below">
      <DropdownRow label={ta('lbl.ribbonBelow')} title={ta('tip.ribbon.below')} value={selectedBlock.props.below ?? 'none'} options={ribbonStripeOptions()} onchange={(v) => setBlockProp('below', v)} />
    </Setting>
    {#if (selectedBlock.props.below ?? 'none') !== 'none'}
      <Setting key="belowColor" source="theme">
        <ColourRow label={ta('lbl.colour')} title={ta('tip.ribbon.stripeColor')} value={selectedBlock.props.belowColor ?? ribbonInk(selectedBlock.props)} tokens={themeSwatches()}
          onchange={(hex) => setBlockProp('belowColor', hex)} />
      </Setting>
    {/if}
    {#if stripesOn}
      <Setting key="stripePlace">
        <ChoiceRow label={ta('lbl.ribbonStripePlace')} title={ta('tip.ribbon.stripePlace')} value={selectedBlock.props.stripePlace ?? 'stack'}
          options={[['stack', ta('opt.ribbonPlace.stack')], ['edge', ta('opt.ribbonPlace.edge')]]}
          onchange={(v) => setBlockProp('stripePlace', v)} />
      </Setting>
      <Setting key="thickness">
        <SliderRow label={ta('lbl.ribbonThickness')} title={ta('tip.ribbon.thickness')} value={selectedBlock.props.thickness ?? 8} min={2} max={40} step={1}
          unit="px" oninput={(v) => setBlockProp('thickness', v)} />
      </Setting>
    {/if}
  </Part>
{/snippet}

{#if area === 'content'}
  {#snippet ribbonWords()}
    <!-- The words are typed in the band as well; the list owns their order and count -->
    <ListEditor items={selectedBlock.props.items ?? []} label={ta('lbl.ribbonItems')} key={(item, i) => i}
      onmove={moveRibbonItem} onremove={removeRibbonItem} onadd={addRibbonItem} addLabel={ta('ui.addRibbonItem')}>
      {#snippet row(item, i)}
        <TextField value={item} placeholder={ta('ribbon.word')} data-tip={ta('tip.ribbon.item')} aria-label={ta('tip.ribbon.item')}
          onchange={(e) => setRibbonItem(i, e.target.value)} />
      {/snippet}
    </ListEditor>
  {/snippet}
  <Fold id="ribbon-words" defaultOpen title={ta('lbl.ribbonItems')} value={ta('menu.wordCount', { n: selectedBlock.props.items?.length ?? 0 })}>{@render ribbonWords()}</Fold>
{:else if area === 'style'}
  {@const motion = selectedBlock.props.motion ?? 'roll'}
  {#snippet ribbonMotion()}
    <Setting key="motion" pin="ribbonMotion">
      <DropdownRow label={ta('group.motion')} title={ta('tip.ribbon.motion')} value={motion} options={ribbonMotions()} onchange={(v) => setBlockProp('motion', v)} />
    </Setting>
    <RibbonMotion />
  {/snippet}
  {#snippet ribbonShape()}
    <Setting key="width">
      <ChoiceRow label={ta('lbl.ribbonWidth')} value={ribbonReach(selectedBlock.props.width)} options={ribbonReaches()} onchange={(v) => setBlockProp('width', v)} />
    </Setting>
    <Setting key="tilt">
      <SliderRow label={ta('lbl.ribbonTilt')} title={ta('tip.ribbon.tilt')} value={selectedBlock.props.tilt ?? 0} min={-10} max={10} step={1}
        unit="°" oninput={(v) => setBlockProp('tilt', v)} />
    </Setting>
    <!-- The band's colour; the plain design has no band -->
    {#if !plain}
      <Setting key="bg" source="theme">
        <ColourRow label={ta('lbl.background')} title={ta('tip.ribbon.bg')} value={selectedBlock.props.bg ?? 'accent'} tokens={themeSwatches()} onchange={(hex) => setBlockProp('bg', hex)} />
      </Setting>
    {/if}
  {/snippet}
  <PartRows>{@render words()}{@render stripes()}</PartRows>
  <!-- The motion's own settings go with it into Pinned; a band that stands still has the choice alone -->
  <Fold id="ribbon-motion" title={ta('lbl.ribbonMotion')} value={ribbonMotions().find(([v]) => v === motion)?.[1] ?? ''}
    rows={pinned.has('ribbonMotion') ? 0 : motion === 'none' ? 1 : undefined}
    group={groupOf('ribbon-motion', RIBBON_MOTION_STANDARD)}>{@render ribbonMotion()}</Fold>
  <Fold id="ribbon-shape" title={ta('lbl.ribbonShape')} value={ribbonReaches().find(([v]) => v === ribbonReach(selectedBlock.props.width))?.[1] ?? ''} group={groupOf('ribbon-shape', { width: 'canvas', tilt: 0, bg: undefined })}>{@render ribbonShape()}</Fold>
{:else if area === 'ribbon-text'}{@render words()}
{:else if area === 'ribbon-stripes'}{@render stripes()}
{/if}
