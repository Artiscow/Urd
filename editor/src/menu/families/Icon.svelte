<script>
  /* The icon block in the element menu: its Content and Design areas, drawn where the menu asks for one. */
  import { getContext } from 'svelte';
  import Button from '../../lib/kit/Button.svelte';
  import NumberRow from '../../lib/kit/NumberRow.svelte';
  import ColourRow from '../../lib/kit/ColourRow.svelte';
  import GlyphPicker from '../../lib/kit/GlyphPicker.svelte';
  import Fold from '../../lib/kit/Fold.svelte';
  import { pinnedNow } from '../pinned.js';
  import Setting from '../../lib/kit/Setting.svelte';
  import Row from '../../lib/kit/Row.svelte';
  import TextField from '../../lib/kit/TextField.svelte';
  import { ta } from '$engine/i18n.js';
  import { menu } from '../state.svelte.js';
  import { makeGroupHelpers } from '../groups.js';
  import { ICONS } from '../../lib/icons.js';
  const ed = getContext('urd-editor');
  /** A fold counts the settings it holds now: one whose every setting stands in Pinned is left out, and one of a single setting is that setting alone. */
  const pinned = pinnedNow();
  const selectedBlock = $derived(ed.selectedBlock);
  const { mutateBlock, setBlockProp, setBlockProps, themeSwatches } = ed;
  const { groupOf } = makeGroupHelpers(() => selectedBlock.props, setBlockProps);
  let { area } = $props();
</script>

{#if area === 'content'}
  {#snippet iconIcon()}
    <Row over label={ta('blocks.icon')} title={ta('tip.icon.pick')}>
      <span class="toolbar-row">
        <GlyphPicker value={selectedBlock.props.glyph ?? '★'}
          icon={selectedBlock.props.icon ?? null}
          image={selectedBlock.props.image ?? null}
          onpick={(glyph) => mutateBlock(`edit:${selectedBlock.blockId}`, (b) => {
            b.props.glyph = glyph;
            b.props.icon = null;
            b.props.image = null;
          })}
          onicon={(id) => mutateBlock(`edit:${selectedBlock.blockId}`, (b) => {
            b.props.icon = id;
            b.props.image = null;
          })}
          onimage={(dataUrl) => setBlockProp('image', dataUrl)} />
        {#if !selectedBlock.props.icon}
          <TextField value={selectedBlock.props.glyph ?? ''} maxlength="4" data-tip={ta('tip.icon.typeGlyph')} aria-label={ta('tip.icon.typeGlyph')}
            onchange={(e) => setBlockProp('glyph', e.target.value || '★')} />
        {:else}
          <Button kind="danger" icon={ICONS.bin} data-tip={ta('tip.icon.backToGlyph')} onclick={() => setBlockProp('icon', null)}>{ta('ui.removeDrawnIcon')}</Button>
        {/if}
      </span>
    </Row>
    {#if selectedBlock.props.image}
      <span class="toolbar-row" data-tip={ta('hint.icon.ownImage')}>
        <img class="site-icon-preview" src={selectedBlock.props.image} alt={ta('gp.ownIcon')} />
        <Button kind="danger" icon={ICONS.bin} onclick={() => setBlockProp('image', null)}>{ta('ui.removeOwnIcon')}</Button>
      </span>
    {/if}
  {/snippet}
  <Fold id="icon-icon" defaultOpen rows={selectedBlock.props.image ? 2 : 1} title={ta('blocks.icon')} value={selectedBlock.props.image ? ta('gp.ownIcon') : selectedBlock.props.icon ? ta('menu.drawnIcon') : (selectedBlock.props.glyph ?? '★')}>{@render iconIcon()}</Fold>
{:else if area === 'style'}
  {#snippet iconLook()}
    <Setting key="size" pin="iconSize">
      <NumberRow label={ta('lbl.size')} title={ta('tip.icon.size')} value={selectedBlock.props.size ?? 48} min={8} max={400} unit="px" onchange={(v) => setBlockProp('size', v)} />
    </Setting>
    <Setting key="color" pin="iconColor">
      <ColourRow label={ta('lbl.color')} title={ta('hint.icon.color')} value={selectedBlock.props.color ?? 'accent'} tokens={themeSwatches()} onchange={(v) => setBlockProp('color', v)} />
    </Setting>
  {/snippet}
  <Fold id="icon-look" defaultOpen title={ta('group.appearance')} value={`${selectedBlock.props.size ?? 48} px`} rows={pinned.left('iconSize', 'iconColor')} group={groupOf('icon-look', { size: 48, color: 'accent' })}>{@render iconLook()}</Fold>
{/if}
