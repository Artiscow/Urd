<script>
  /* The rail: the destinations, each an icon with its word, then «Help» and «Urd settings» at its foot; in the tablet layout «Store» is there, and «Help» in «More». */
  import { getContext } from 'svelte';
  import { ta, adminLang } from '$engine/i18n.js';
  import { adminIcon } from '$engine/admin-icons.js';
  import { DESTINATIONS } from '../lib/destinations.js';
  import { guideUrl, notesUrl } from '../lib/help-links.js';
  import { inChrome } from '../lib/chrome-zoom.js';
  import Coming from '../lib/kit/Coming.svelte';
  import { railLow } from '../lib/layout.js';
  import { menuMotion } from '../lib/motion.svelte.js';
  const ed = getContext('urd-editor');

  const settingsShown = $derived(ed.settingsOpen || ed.activePanel === 'settings');
  const helpOpen = $derived(ed.toolMenu === 'help');

  function toggleSettings() {
    ed.toolMenu = null;
    if (ed.settingsPlace === 'panel') ed.activePanel = ed.activePanel === 'settings' ? null : 'settings';
    else ed.settingsOpen = !ed.settingsOpen;
  }

  /** The shortcut sheet from the Help menu. */
  function openShortcuts() {
    ed.toolMenu = null;
    ed.openShortcuts();
  }
</script>

<nav class="rail" class:low={ed.tabletLayout && railLow(inChrome(ed.windowH))} class:hidden={!ed.chromeVisible} aria-label={ta('rail.panels')} onpointerleave={ed.restOff}>
  <!-- The destinations scroll in a part of their own where the window is short, «Help» and «Urd settings» staying at the foot -->
  <div class="rail-dests">
    {#each DESTINATIONS as dest (dest.id)}
      {@const on = ed.activeDestination === dest.id}
      {@const legal = dest.id === 'site' && ed.legal?.dot === true}
      <button type="button" class="rail-dest" class:active={on} aria-expanded={on} data-opens-sheet={dest.id} disabled={ed.tabletLayout && Boolean(ed.looking)}
        onpointerenter={(e) => ed.restOnDestination(dest.id, e)} onclick={() => ed.pressDestination(dest.id)}>
        <span class="rail-mark-at">{@html adminIcon(dest.icon, 20)}{#if legal}<span class="rail-mark" aria-hidden="true"></span>{/if}</span><span class="rail-word">{ta(`shell.${dest.id}`)}</span>
        {#if legal}<span class="sr-only">{ta('legal.dotLabel')}</span>{/if}
      </button>
    {/each}
    {#if ed.tabletLayout}<Coming icon={adminIcon('destShop', 20)} name={ta('shell.shop')} version="v1.1" />{/if}
  </div>
  {#if !ed.tabletLayout}<div class="rail-help">
    <button type="button" class="rail-dest" class:active={helpOpen} aria-expanded={helpOpen} aria-haspopup="true"
      onclick={() => (ed.toolMenu = helpOpen ? null : 'help')}>
      {@html adminIcon('destHelp', 20)}<span class="rail-word">{ta('shell.help')}</span>
    </button>
    {#if helpOpen}
      <div class="rail-menu" role="group" aria-label={ta('shell.help')} transition:menuMotion>
        <button type="button" onclick={openShortcuts}>{@html adminIcon('keyboard')}<span>{ta('shortcuts.title')}</span></button>
        <a href={guideUrl(ed.pluginEngine, adminLang())} target="_blank" rel="noopener" onclick={() => (ed.toolMenu = null)}>{@html adminIcon('book')}<span>{ta('shell.guide')}</span></a>
        <a href={notesUrl(ed.pluginEngine)} target="_blank" rel="noopener" onclick={() => (ed.toolMenu = null)}>{@html adminIcon('external')}<span>{ta('shell.whatsNew', { version: ed.pluginEngine })}</span></a>
      </div>
    {/if}
  </div>{/if}
  <button type="button" class="rail-dest" class:active={settingsShown} aria-expanded={settingsShown} onclick={toggleSettings}>
    <span class="rail-mark-at">{@html adminIcon('gear', 20)}{#if ed.updateNotice}<span class="rail-mark" aria-hidden="true"></span>{/if}</span>
    <span class="rail-word">{ta('settings.title')}</span>
    {#if ed.updateNotice}<span class="sr-only">{ta(ed.updateAvailable ? 'shell.updateReady' : 'tip.headersOut')}</span>{/if}
  </button>
</nav>
