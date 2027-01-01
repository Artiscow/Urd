<script>
  /* «More» in the phone layout's sheet and the tablet layout's pop-up: its rows, and with another `view` what one of them opens inside it. */
  import { getContext } from 'svelte';
  import { ta, adminLang } from '$engine/i18n.js';
  import { ICONS } from '../lib/icons.js';
  import { guideUrl, notesUrl } from '../lib/help-links.js';
  import Button from '../lib/kit/Button.svelte';
  import Coming from '../lib/kit/Coming.svelte';
  import MenuDivider from '../lib/kit/MenuDivider.svelte';
  import PersonMark from '../lib/kit/PersonMark.svelte';
  import Row from '../lib/kit/Row.svelte';
  import Tabs from '../lib/kit/Tabs.svelte';
  import StepsList from './StepsList.svelte';
  import ZoomRows from './ZoomRows.svelte';
  const ed = getContext('urd-editor');
  let { view } = $props();

  const login = $derived(ed.auth?.loggedIn ? (ed.auth.login ?? '') : '');
  /** On the local server no one signs in: the person's rows say so, and what needs a login is greyed. */
  const local = $derived(ed.authLocal && !login);
  const who = $derived(local ? ta('person.local') : login);
  const icon = $derived(local ? ICONS.person : '');
  const views = $derived([['mobile', ta('lbl.device.mobile')], ['desktop', ta('lbl.device.desktop')]]);

  /** What rests while a saved draft is looked at. */
  const rests = $derived(ed.looking ? { off: true, press: { disabled: true } } : {});

  /** What opens over the page, or the page alone, comes as «More» closes. */
  function leave(open) {
    ed.closeView();
    open();
  }
</script>

{#if view === 'steps'}
  <div class="sheet-steps"><StepsList /></div>
{:else if view === 'zoom'}
  <ZoomRows onpick={ed.closeView} />
{:else if view === 'help'}
  <Row label={ta('shortcuts.title')} onpress={() => leave(ed.openShortcuts)} arrow />
  <Row label={ta('shell.guide')} href={guideUrl(ed.pluginEngine, adminLang())} />
  <Row label={ta('shell.whatsNew', { version: ed.pluginEngine })} href={notesUrl(ed.pluginEngine)} />
{:else if view === 'person'}
  <div class="person">
    <PersonMark name={login} {icon} large />
    <div><b>{who}</b><small>{ta(local ? 'person.localNobody' : 'person.withGitHub')}</small></div>
  </div>
  <Coming strong name={ta('person.alsoHere')} version={ta('coming.afterV1')} />
  {#if local}<Row label={ta('person.profile')} off press={{ disabled: true }} />
  {:else}<Row label={ta('person.profile')} href={`https://github.com/${encodeURIComponent(login)}`} />{/if}
  <Row label={ta('person.whoPublishes')} value={ed.accessPlace} {...rests} onpress={() => leave(ed.showAccess)} arrow />
{:else}
  {#if who}
    <div data-inside="person"><Row label={who} onpress={() => ed.openInside('person')} arrow>{#snippet lead()}<PersonMark name={login} {icon} />{/snippet}</Row></div>
  {/if}
  {#if ed.phoneLayout}<Row label={ta('more.showAs')}><Tabs views tabs={views} value={ed.deviceId} label={ta('more.showAs')} onpick={(id) => (ed.deviceId = id)} /></Row>{/if}
  <Row label={ta('ui.preview')} {...rests} onpress={() => leave(ed.toggleChrome)} arrow />
  <Row label={ta('panel.drafts')} value={ed.draftsFresh ? ta(ed.draftsFresh === 1 ? 'more.newDrafts.one' : 'more.newDrafts', { n: ed.draftsFresh }) : undefined} onpress={() => leave(() => ed.openDrafts())} arrow />
  <div data-inside="steps"><Row label={ta('shell.steps')} {...rests} onpress={() => ed.openInside('steps')} arrow /></div>
  {#if ed.phoneLayout}
    <Coming strong name={ta('shell.shop')} version="v1.1" />
    <Row label={ta('settings.title')} value={ed.updateNotice ? update : undefined} onpress={() => leave(() => (ed.settingsOpen = true))} arrow />
  {:else}
    <div data-inside="zoom"><Row label={ta('lbl.group.zoom')} value={`${Math.round(ed.zoom * 100)}%`} onpress={() => ed.openInside('zoom')} arrow /></div>
  {/if}
  <div data-inside="help"><Row label={ta('shell.help')} onpress={() => ed.openInside('help')} arrow /></div>
  {#if login || local}
    <MenuDivider />
    <div class="out">
      {#if login}<Button onclick={() => leave(ed.signOut)}>{ta('ui.signOut')}</Button>
      {:else if local}<Button disabled aria-describedby="no-sign-out">{ta('ui.signOut')}</Button><small id="no-sign-out">{ta('person.localTip')}</small>{/if}
    </div>
  {/if}
{/if}

{#snippet update()}{ed.updateWord}<span class="dest-mark" aria-hidden="true"></span>{/snippet}

<style>
  /* The changes scroll between what stands over and under them, within the sheet or the pop-up */
  :global(:is(.sheet-body, .pop-body):has(> .sheet-steps)) {
    display: flex;
    flex-direction: column;
  }

  .sheet-steps {
    display: flex;
    flex: 0 1 auto;
    flex-direction: column;
    gap: 2px;
    min-height: 0;
  }

  .person {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px 8px 12px;
  }

  .person > div {
    display: grid;
    min-width: 0;
  }

  .person b {
    font-size: var(--urd-text-title);
    overflow-wrap: anywhere;
  }

  .person small {
    color: var(--urd-color-quiet);
  }

  .out {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    padding: 4px 8px 8px;
  }

  .out small {
    color: var(--urd-color-quiet);
    font-size: var(--urd-text-small);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    text-align: center;
  }
</style>
