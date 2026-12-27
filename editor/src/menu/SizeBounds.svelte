<script>
  /* The bounds of a block's base text size, where the size slider ends (ADR-0025), shown while a size is set; empty, each shows the size now. */
  import { getContext } from 'svelte';
  import NumberRow from '../lib/kit/NumberRow.svelte';
  import { ta } from '$engine/i18n.js';
  import { SIZE_TEXT, baseTextPx, blockSize, sizeBounds } from '$engine/push-model.js';
  const ed = getContext('urd-editor');
  const block = $derived(ed.selectedBlock);
</script>

{#if blockSize(block) !== 1 || block.phoneSize !== undefined}
  {@const now = String(Math.round(baseTextPx(block) * blockSize(block)))}
  <NumberRow label={ta('lbl.scaleMin')} title={ta('tip.scaleMin')} min={SIZE_TEXT.min} max={SIZE_TEXT.max} unit="px" value={sizeBounds(block).min} empty={now} onchange={(v) => ed.setBlockSizeBound('sizeMin', v ?? '')} />
  <NumberRow label={ta('lbl.scaleMax')} title={ta('tip.scaleMax')} min={SIZE_TEXT.min} max={SIZE_TEXT.max} unit="px" value={sizeBounds(block).max} empty={now} onchange={(v) => ed.setBlockSizeBound('sizeMax', v ?? '')} />
{/if}
