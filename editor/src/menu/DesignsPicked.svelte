<script>
  /* One opening of a choice's designs in the frame beside the settings: what is chosen in it is one undo step, which «Cancel» takes back. */
  import { getContext, onDestroy } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import BesidePicker from '../lib/kit/BesidePicker.svelte';
  import LookGroups from '../lib/kit/LookGroups.svelte';
  import { looksFound } from '../lib/design-sources.js';
  import { searchLangs } from '../lib/search-langs.svelte.js';
  import { historyState } from '../state/history.svelte.js';
  import DesignsFilter from './DesignsFilter.svelte';
  let { choice } = $props();
  const ed = getContext('urd-editor');
  const step = historyState.pickStep();
  const opener = ed.designPicker?.opener;
  let query = $state('');
  let show = $state('');
  /** The one chosen last, marked where the choice itself marks none. */
  let picked = $state(null);
  const families = $derived.by(() => {
    void searchLangs.ready;
    return looksFound(choice.source, { query, show });
  });
  const close = () => (ed.designPicker = null);
  // Gone with the panel it stood in, it stands open no more.
  const mine = ed.designPicker;
  onDestroy(() => { if (ed.designPicker === mine) close(); });
  /** A calendar to add is added by the press; any other design is applied, and more can be tried. */
  const adds = $derived(choice.of === 'add');
  function add(id) {
    const { pick: addIt } = choice;
    close();
    addIt(id);
  }
  function pick(id) {
    picked = id;
    step.run(() => choice.pick(id));
  }
  function cancel() {
    step.cancel();
    close();
  }
</script>

{#snippet filter()}<div class="filter"><DesignsFilter source={choice.source} bind:query bind:show /></div>{/snippet}

<BesidePicker name={choice.name} {opener} oncancel={cancel} ondone={close} tools={choice.many ? filter : undefined}>
  {#if families.length}<LookGroups {families} named={!show && choice.source.families().length > 1} current={choice.current ?? picked} onpick={adds ? add : pick} onstep={adds ? () => {} : pick} />
  {:else}<p class="none">{ta('picker.none')}</p>{/if}
</BesidePicker>

<style>
  .filter {
    display: grid;
    gap: 10px;
  }

  .none {
    margin: 8px;
    color: var(--urd-color-quiet);
  }
</style>
