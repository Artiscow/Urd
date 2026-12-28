<script>
  /* The signed-in person: a round mark with the name's first letter, its menu holding the whole name and «Log out» on the removal's red. */
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../lib/icons.js';
  import { menuMotion } from '../lib/motion.svelte.js';
  import Button from '../lib/kit/Button.svelte';
  import PersonMark from '../lib/kit/PersonMark.svelte';
  const ed = getContext('urd-editor');

  const login = $derived(ed.auth?.login ?? '');
  const open = $derived(ed.toolMenu === 'person');

  /** «Log out»: the menu closes and the session ends. */
  function logOut() {
    ed.toolMenu = null;
    ed.signOut();
  }
</script>

<span class="toolmenu person-wrap">
  <Button round iconAfter={ICONS.chevronDown} aria-haspopup="true" expanded={open} aria-label={ta('person.signedInAs', { login })}
    onclick={() => (ed.toolMenu = open ? null : 'person')}>{#snippet lead()}<PersonMark name={login} />{/snippet}</Button>
  {#if open}
    <div class="tool-pop person-pop" transition:menuMotion role="group" aria-label={ta('person.signedInAs', { login })}>
      <div class="person-head">
        <PersonMark name={login} large />
        <span class="person-name">
          <b>{login}</b>
          <small>{ta('person.withGitHub')}</small>
        </span>
      </div>
      <hr class="gridmenu-divider" />
      <Button kind="danger" class="person-out" icon={ICONS.signOut} onclick={logOut}>{ta('ui.signOut')}</Button>
    </div>
  {/if}
</span>

<style>
  .person-pop {
    left: auto;
    right: 0;
    width: 17.5rem;
  }

  .person-head {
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

  .person-pop > :global(.person-out) {
    margin: 4px;
  }
</style>
