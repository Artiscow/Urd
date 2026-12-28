<script>
  /* A page's «Hide» button in its settings' heads: «Hide» while visitors see the page, «Hidden» pressed while they do not; the front page cannot be hidden. */
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../../lib/icons.js';
  import Button from '../../lib/kit/Button.svelte';

  const ed = getContext('urd-editor');
  let { id } = $props();

  const entry = $derived(ed.siteDraft.pages.find((p) => p.id === id) ?? null);
  const hidden = $derived(entry?.hidden === true);
  const front = $derived(entry?.path === '/');
  const tip = $derived(front ? ta('tip.pages.frontNoHide') : hidden ? ta('tip.pages.hiddenShow') : ta('tip.pages.hide'));
</script>

{#if entry}
  <Button class={hidden ? 'hide-btn on' : 'hide-btn'} icon={hidden ? ICONS.eyeOff : ICONS.eye} pressed={hidden} disabled={front} data-tip={tip} aria-label={tip}
    onclick={() => ed.setPageHidden(entry, !hidden)}>{hidden ? ta('ui.hidden') : ta('ui.hide')}</Button>
{/if}

<style>
  /* Hidden: its words and icon in amber, the state the page is in */
  :global(.hide-btn.on) {
    --urd-color-text: var(--urd-color-mark);
  }
</style>
