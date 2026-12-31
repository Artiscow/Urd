<script>
  /* The zoom: minus and plus, the fit and the common sizes, then Grid and Guides; in the top bar's menu, and inside «More» in the tablet layout. */
  // `onpick` closes what the rows stand in, once a size is chosen.
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../lib/icons.js';
  import IconButton from '../lib/kit/IconButton.svelte';
  import MenuDivider from '../lib/kit/MenuDivider.svelte';
  import MenuRow from '../lib/kit/MenuRow.svelte';
  import SubHeading from '../lib/kit/SubHeading.svelte';
  const ed = getContext('urd-editor');
  let { onpick } = $props();

  /** The sizes, in per cent. */
  const ZOOMS = [100, 75, 50];
  const percent = (scale) => Math.round(scale * 100);

  function pick(value) {
    if (value === 'fit') ed.zoomMode = 'fit';
    else ed.setZoom(value);
    onpick();
  }
</script>

<div class="step">
  <IconButton icon={ICONS.minus} label={ta('tip.zoomOut')} onclick={() => ed.stepZoom(-1)} />
  <span>{percent(ed.scale)}%</span>
  <IconButton icon={ICONS.plus} label={ta('tip.zoomIn')} onclick={() => ed.stepZoom(1)} />
</div>
<MenuRow chosen={ed.zoomMode === 'fit'} end={`${percent(ed.fitScale)}%`} onclick={() => pick('fit')}>{ta('lbl.zoom.fit')}</MenuRow>
{#each ZOOMS as z (z)}
  <MenuRow chosen={ed.zoomMode === 'manual' && percent(ed.scale) === z} onclick={() => pick(z)}>{z}%</MenuRow>
{/each}
<MenuDivider />
<SubHeading text={ta('lbl.zoom.show')} />
<MenuRow aria-pressed={ed.gridOn} end={ta(ed.gridOn ? 'common.on' : 'common.off')} onclick={ed.toggleGrid}>{ta('lbl.view.grid')}</MenuRow>
<MenuRow aria-pressed={ed.guidesOn} end={ta(ed.guidesOn ? 'common.on' : 'common.off')} onclick={ed.toggleGuides}>{ta('lbl.view.guides')}</MenuRow>

<style>
  .step {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 2px;
    font-variant-numeric: tabular-nums;
    color: var(--urd-color-quiet);
  }
</style>
