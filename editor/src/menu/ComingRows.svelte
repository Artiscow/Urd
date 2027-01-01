<script>
  /* What later versions bring to every block, as outlines in their places: in Placement above the names, and in Design before «Motion». */
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import Coming from '../lib/kit/Coming.svelte';
  import { comingIn } from './shared-rows.js';
  const ed = getContext('urd-editor');
  /** `area` is the tab they stand in: 'placement' or 'style'. */
  let { area } = $props();
</script>

{#each comingIn(area, ed.selectedBlock) as { key, version } (key)}<Coming strong name={ta(key)} {version} />{/each}
