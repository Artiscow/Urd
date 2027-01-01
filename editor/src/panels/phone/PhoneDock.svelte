<script>
  /* The page's blocks in phone order in a column at the stage's right edge («Order on the right»), folding to a slim tab; the last fold is kept. */
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { dockMotion } from '../../lib/motion.svelte.js';
  import FoldTab from '../../lib/kit/FoldTab.svelte';
  import PhoneOutline from './PhoneOutline.svelte';
  const ed = getContext('urd-editor');
</script>

{#if ed.phoneDockOpen}
  <aside class="phone-dock" aria-label={ta('lbl.phoneBlocks')} inert={Boolean(ed.looking) || ed.settingsOver} transition:dockMotion>
    <div class="phone-dock-body">
      <PhoneOutline onfold={() => ed.setPhoneDockOpen(false)} />
    </div>
  </aside>
{:else}
  <FoldTab label={ta('phone.dockOpen')} inert={Boolean(ed.looking) || ed.settingsOver} onclick={() => ed.setPhoneDockOpen(true)} />
{/if}

<style>
  /* The column on the panel's surface, its edge towards the stage; the body keeps its width while the column slides, so the rows never wrap on the way */
  .phone-dock {
    flex: none;
    overflow: hidden;
    background: var(--urd-color-surface);
    border-left: 1px solid var(--urd-wash-2);
  }

  .phone-dock-body {
    display: flex;
    flex-direction: column;
    box-sizing: border-box;
    width: 280px;
    height: 100%;
    font-size: 0.88rem;
  }
</style>
