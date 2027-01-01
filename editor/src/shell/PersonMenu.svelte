<script>
  /* The signed-in person: a round mark with the name's first letter, its menu with the whole name, what leads on from it, and «Log out» last. */
  // On the local server, where no one signs in, it says so, and what needs a login is greyed.
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../lib/icons.js';
  import Button from '../lib/kit/Button.svelte';
  import Coming from '../lib/kit/Coming.svelte';
  import Menu from '../lib/kit/Menu.svelte';
  import MenuDivider from '../lib/kit/MenuDivider.svelte';
  import MenuRow from '../lib/kit/MenuRow.svelte';
  import PersonMark from '../lib/kit/PersonMark.svelte';
  const ed = getContext('urd-editor');

  const login = $derived(ed.auth?.login ?? '');
  const local = $derived(!ed.auth?.loggedIn);
  const icon = $derived(local ? ICONS.person : '');
  /** «Log out» on the local server: it keeps the focus, and its tooltip says why it rests. */
  const rests = $derived({ 'aria-disabled': 'true', 'data-tip': ta('person.localTip') });
  const open = $derived(ed.toolMenu === 'person');

  /** «Log out»: the menu closes and the session ends. */
  function logOut() {
    ed.toolMenu = null;
    ed.signOut();
  }
</script>

{#snippet mark(press)}
  <Button round iconAfter={ICONS.chevronDown} aria-haspopup="true" aria-label={ed.personWords} {...press}>{#snippet lead()}<PersonMark name={login} {icon} />{/snippet}</Button>
{/snippet}

<Menu trigger={mark} label={ed.personWords} width={0} end bind:open={() => open, (on) => { if (on !== open) ed.toolMenu = on ? 'person' : null; }}>
  <div class="person-head">
    <PersonMark name={login} {icon} large />
    <span class="person-name">
      <b>{local ? ta('person.local') : login}</b>
      <small>{ta(local ? 'person.localNobody' : 'person.withGitHub')}</small>
    </span>
  </div>
  <div class="person-coming"><Coming strong name={ta('person.alsoHere')} version={ta('coming.afterV1')} /></div>
  {#if local}<MenuRow icon={ICONS.external} disabled>{ta('person.profile')}</MenuRow>
  {:else}<MenuRow icon={ICONS.external} href={`https://github.com/${encodeURIComponent(login)}`}>{ta('person.profile')}</MenuRow>{/if}
  <MenuRow icon={ICONS.shield} end={ed.accessPlace} disabled={Boolean(ed.looking)} onclick={ed.showAccess}>{ta('person.whoPublishes')}</MenuRow>
  <MenuRow icon={ICONS.gear} disabled={Boolean(ed.looking)} onclick={() => ed.showSettings(true)}>{ta('settings.title')}</MenuRow>
  <MenuDivider />
  <div class="person-out"><Button icon={ICONS.signOut} {...local ? rests : { onclick: logOut }}>{ta('ui.signOut')}</Button></div>
</Menu>

<style>
  /* The menu is as wide as its rows need, this at least, however long the name is */
  .person-head {
    contain: inline-size;
    min-width: 266px;
    box-sizing: border-box;
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 10px 12px;
  }

  .person-name {
    display: flex;
    flex-direction: column;
    gap: 3px;
    min-width: 0;
  }

  .person-name b {
    overflow-wrap: anywhere;
  }

  .person-name small {
    color: var(--urd-color-quiet);
    font-size: var(--urd-text-small);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }

  .person-coming {
    margin: 0 4px 6px;
  }

  .person-out {
    display: flex;
    justify-content: center;
    padding: 2px 0 4px;
  }
</style>
