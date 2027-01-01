<script>
  /* A group's settings, a row each: its name and its control under it, and one that comes later as an outline. */
  import { ta } from '$engine/i18n.js';
  import { adminIcon } from '$engine/admin-icons.js';
  import Coming from '../lib/kit/Coming.svelte';
  import HelpMark from '../lib/kit/HelpMark.svelte';
  import Pill from '../lib/kit/Pill.svelte';
  import Row from '../lib/kit/Row.svelte';
  import { nameOf } from '../lib/settings-model.js';
  import SettingControl from './SettingControl.svelte';

  let { group, c } = $props();
</script>

{#snippet browser()}<Pill icon={adminIcon('browser')} tip={ta('tip.settings.thisBrowser')}>{ta('settings.thisBrowser')}</Pill>{/snippet}

{#snippet row(s, inside)}
  {#if s.coming}
    <div data-st-row={s.id}><Coming name={nameOf(s, c)} version={s.coming} /></div>
  {:else}
    {#snippet help()}<HelpMark title={ta(s.labelKey)} lines={[ta(s.tipKey)]} />{/snippet}
    <Row over snug under={Boolean(s.parent)} label={ta(s.labelKey)} where={s.whereKey ? ta(s.whereKey) : ''} labelId="st-n-{s.id}" aside={s.perBrowser ? browser : s.tipKey ? help : undefined} class="st-row" data-st-row={s.id}>
      {#if inside}<div data-st-row={inside.id}><SettingControl setting={inside} {c} nameId="st-n-{s.id}" /></div>{/if}
      <SettingControl setting={s} {c} nameId="st-n-{s.id}" />
    </Row>
  {/if}
{/snippet}

{#each group.settings.filter((s) => !s.inside) as s (s.id)}{@render row(s, group.settings.find((x) => x.inside && x.parent === s.id))}{/each}
