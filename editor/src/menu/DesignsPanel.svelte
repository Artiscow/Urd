<script>
  /* The open designs in the frame beside the settings they were opened from: every design in its group, each applied as it is chosen. */
  // `panel` is for what a panel chooses, the footer's presets and a calendar to add; the element menu draws the block's own. The gallery has the largest.
  import { getContext } from 'svelte';
  import { designChoice } from './design-choice.js';
  import DesignsPicked from './DesignsPicked.svelte';
  let { panel = false } = $props();
  const ed = getContext('urd-editor');
  const PANEL_OF = { footer: 'footer', add: 'blocks' };
  const choice = $derived(designChoice(ed));
  const here = $derived(Boolean(choice) && (panel ? PANEL_OF[choice.of] === ed.activePanel : !PANEL_OF[choice.of]) && !(choice.many && !ed.touchLayout));
</script>

{#if here}
  {#key ed.designPicker}<DesignsPicked {choice} />{/key}
{/if}
