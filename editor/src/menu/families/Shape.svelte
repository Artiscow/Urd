<script>
  /* The shape block in the element menu: its Content and Design areas, drawn where the menu asks for one. */
  import { getContext } from 'svelte';
  import DropdownRow from '../../lib/kit/DropdownRow.svelte';
  import TextRow from '../../lib/kit/TextRow.svelte';
  import ColourRow from '../../lib/kit/ColourRow.svelte';
  import GlyphPicker from '../../lib/kit/GlyphPicker.svelte';
  import NumberRow from '../../lib/kit/NumberRow.svelte';
  import Row from '../../lib/kit/Row.svelte';
  import SwitchRow from '../../lib/kit/SwitchRow.svelte';
  import Fold from '../../lib/kit/Fold.svelte';
  import { pinnedNow } from '../pinned.js';
  import Setting from '../../lib/kit/Setting.svelte';
  import { ta } from '$engine/i18n.js';
  import { colorTokens, lineStyles } from '../options.js';
  import { makeGroupHelpers } from '../groups.js';
  import { ICONS } from '../../lib/icons.js';
  import { iconSvg } from '$engine/icons.js';
  const ed = getContext('urd-editor');
  /** A fold counts the settings it holds now: one whose every setting stands in Pinned is left out, and one of a single setting is that setting alone. */
  const pinned = pinnedNow();
  const selectedBlock = $derived(ed.selectedBlock);
  const { mutateBlock, setBlockProp, setBlockProps, setBlockFrame, designWidth, shapePx, setShapeSizePx, themeSwatches } = ed;
  /** The mark a line carries, written as one undo step: a character or a drawn icon, each taking the other's place, or none. */
  const setMark = (mark) => mutateBlock(`edit:${selectedBlock.blockId}:mark`, (b) => {
    delete b.props.icon;
    delete b.props.glyph;
    Object.assign(b.props, mark);
  });
  const { groupOf } = makeGroupHelpers(() => selectedBlock.props, setBlockProps);
  /** One step of a size in px, never less than the half percent a frame's width is kept in. */
  const sizeStep = $derived(Math.max(1, Math.ceil((designWidth() || 0) / 200)));
  /** What a row the phone cannot have of its own says there (MenuArea.svelte). */
  const menuArea = getContext('menu-area');
  let { area } = $props();
</script>

{#if area === 'content'}
  <!-- The words and the mark a line carries; the shape itself is the design, first in Design -->
  {#if selectedBlock.props.kind === 'line'}
    {@const marked = Boolean(iconSvg(selectedBlock.props.icon) || String(selectedBlock.props.glyph ?? '').trim())}
    <TextRow label={ta('lbl.shapeLabel')} note={menuArea?.shared} title={ta('tip.shape.label')} value={selectedBlock.props.label ?? ''}
      onchange={(e) => setBlockProp('label', e.target.value.trim() || undefined)} />
    <Row label={ta('lbl.shapeMark')} title={ta('tip.shape.mark')}>
      <GlyphPicker value={selectedBlock.props.glyph ?? ''} icon={selectedBlock.props.icon ?? null} blank={ICONS.plus} label={ta('lbl.shapeMark')}
        onpick={(glyph) => setMark({ glyph })}
        onicon={(id) => setMark({ icon: id })}
        onremove={marked ? () => setMark({}) : undefined} removeLabel={ta('ui.removeLineMark')} />
    </Row>
  {/if}
{:else if area === 'style'}
  {#snippet shapeStroke()}
    <Setting key="color" pin="shapeColor">
      <ColourRow label={ta('lbl.color')} title={ta('tip.shape.color')} value={selectedBlock.props.color ?? 'accent'} tokens={themeSwatches()} onchange={(v) => setBlockProp('color', v)} />
    </Setting>
    <!-- Thickness draws the line, the arrow and the stroke of an unfilled circle or rectangle; Filled fills a circle or a rectangle (a triangle is always filled) -->
    {#if ['line', 'arrow'].includes(selectedBlock.props.kind) || (['circle', 'rect'].includes(selectedBlock.props.kind) && !selectedBlock.props.fill)}
      <Setting key="thickness" pin="thickness">
        <NumberRow label={ta('lbl.thickness')} title={ta('tip.shape.thickness')} value={selectedBlock.props.thickness ?? 2} min={1} max={40} unit="px" onchange={(v) => setBlockProp('thickness', v)} />
      </Setting>
    {/if}
    {#if ['line', 'arrow'].includes(selectedBlock.props.kind)}
      <Setting key="lineStyle">
        <DropdownRow label={ta('lbl.lineStyle')} title={ta('tip.shape.lineStyle')} value={selectedBlock.props.lineStyle ?? 'solid'} options={lineStyles()} onchange={(v) => setBlockProp('lineStyle', v)} />
      </Setting>
    {/if}
    {#if ['circle', 'rect'].includes(selectedBlock.props.kind)}
      <Setting key="fill">
        <SwitchRow label={ta('lbl.filled')} title={ta('tip.shape.fill')} checked={Boolean(selectedBlock.props.fill)} onchange={(on) => setBlockProp('fill', on ? true : null)} />
      </Setting>
    {/if}
    {#if (selectedBlock.props.kind === 'line' || selectedBlock.props.kind === 'arrow') || designWidth()}
      {@render shapeSize()}
    {/if}
  {/snippet}
  {#snippet shapeSize()}
    {#if (selectedBlock.props.kind === 'line' || selectedBlock.props.kind === 'arrow') && designWidth()}
      <!-- A line's length is its frame width, shown in px at the design width. -->
      <NumberRow label={ta('lbl.length')} title={ta('tip.shapeSize')} min={4} max={shapePx(100 - selectedBlock.frame.x)} step={sizeStep} unit="px" value={shapePx(selectedBlock.frame.w)} onchange={(px) => setShapeSizePx(px, false)} />
    {:else if selectedBlock.props.kind === 'line' || selectedBlock.props.kind === 'arrow'}
      <!-- Without a design width the length stays in percent of the content surface -->
      <NumberRow label={ta('lbl.length')} title={ta('tip.shape.length')} min={1} max={Math.max(1, 100 - selectedBlock.frame.x)} step={0.5} decimals={2} unit="%" value={selectedBlock.frame.w} onchange={(w) => setBlockFrame('w', w)} />
    {:else}
      <!-- A shape's size is its frame, shown in px at the design width; the height follows the shape's own ratio -->
      <NumberRow label={ta('lbl.size')} title={ta('tip.shapeSize')} min={4} max={shapePx(100 - selectedBlock.frame.x)} step={sizeStep} unit="px" value={shapePx(selectedBlock.frame.w)} onchange={(px) => setShapeSizePx(px, true)} />
    {/if}
  {/snippet}
  {@const lineKind = selectedBlock.props.kind === 'line' || selectedBlock.props.kind === 'arrow'}
  {@const stroked = lineKind || (['circle', 'rect'].includes(selectedBlock.props.kind) && !selectedBlock.props.fill)}
  {@const fillable = ['circle', 'rect'].includes(selectedBlock.props.kind)}
  {@const colour = selectedBlock.props.color ?? 'accent'}
  {@const colourName = colorTokens().find(([v]) => v === colour)?.[1] ?? (colour === 'accent-text' ? ta('palette.accentText') : ta('menu.ownColour'))}
  {@const styled = lineKind && ['dashed', 'dotted', 'double'].includes(selectedBlock.props.lineStyle)}
  {@const drawn = styled && selectedBlock.props.lineStyle === 'double' ? Math.max(3, selectedBlock.props.thickness ?? 2) : (selectedBlock.props.thickness ?? 2)}
  <Fold id="shape-look" title={ta('group.appearance')} value={`${colourName}${stroked ? ` · ${drawn} px` : ''}${styled ? ` · ${ta(`opt.lineStyle.${selectedBlock.props.lineStyle}`)}` : ''}`}
    rows={pinned.left('shapeColor') + (stroked ? pinned.left('thickness') : 0) + (lineKind ? 1 : 0) + (fillable ? 1 : 0) + (lineKind || designWidth() ? 1 : 0)}
    group={groupOf('shape-look', lineKind ? { color: 'accent', thickness: 2, fill: null, lineStyle: 'solid' } : { color: 'accent', thickness: 2, fill: null })}>{@render shapeStroke()}</Fold>
{/if}
