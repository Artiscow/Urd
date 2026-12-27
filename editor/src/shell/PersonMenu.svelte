<script>
  /* The signed-in person: a round mark with the name's first letter, its menu holding the whole name and «Log out» on the removal's red. */
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../lib/icons.js';
  import { menuMotion } from '../lib/motion.svelte.js';
  const ed = getContext('urd-editor');

  const login = $derived(ed.auth?.login ?? '');
  const initial = $derived(login.slice(0, 1).toLocaleUpperCase());
  const open = $derived(ed.toolMenu === 'person');

  /** «Log out»: the menu closes and the session ends. */
  function logOut() {
    ed.toolMenu = null;
    ed.signOut();
  }
</script>

<span class="toolmenu person-wrap">
  <button type="button" class="person-btn" class:open aria-haspopup="true" aria-expanded={open} aria-label={ta('person.signedInAs', { login })}
    onclick={() => (ed.toolMenu = open ? null : 'person')}>
    <span class="person-mark" aria-hidden="true"><span>{initial}</span></span>{@html ICONS.caret}
  </button>
  {#if open}
    <div class="tool-pop person-pop" transition:menuMotion role="group" aria-label={ta('person.signedInAs', { login })}>
      <div class="person-head">
        <span class="person-mark large" aria-hidden="true"><span>{initial}</span></span>
        <span class="person-name">
          <b>{login}</b>
          <small>{ta('person.withGitHub')}</small>
        </span>
      </div>
      <hr class="gridmenu-divider" />
      <button type="button" class="person-out" onclick={logOut}>{@html ICONS.signOut}<span>{ta('ui.signOut')}</span></button>
    </div>
  {/if}
</span>

<style>
  .person-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    box-sizing: border-box;
    height: 32px;
    padding: 0 8px 0 3px;
    border: 1px solid var(--urd-color-edge);
    border-radius: 999px;
    background: transparent;
    color: var(--urd-color-text);
    font: inherit;
    cursor: pointer;
  }

  .person-btn:hover,
  .person-btn.open {
    background: var(--urd-wash-2);
  }

  .person-mark {
    display: inline-grid;
    place-items: center;
    flex: none;
    width: 26px;
    height: 26px;
    border-radius: 50%;
    background: var(--urd-wash-6);
    color: var(--urd-color-text);
    font-size: var(--urd-text-body);
    font-weight: 600;
    line-height: 1;
  }

  .person-mark.large {
    width: 40px;
    height: 40px;
    font-size: var(--urd-text-title);
  }

  .person-mark > span {
    text-box: trim-both cap alphabetic;
  }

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

  .person-out {
    --urd-line: currentColor;
    --urd-line-in: -4px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    box-sizing: border-box;
    height: 38px;
    margin: 4px;
    border: 1px solid var(--urd-color-danger-edge);
    border-radius: var(--urd-radius-control);
    background: var(--urd-color-danger);
    color: var(--urd-color-on-danger);
    font: inherit;
    font-weight: 600;
    cursor: pointer;
  }

  .person-out:hover {
    background: var(--urd-color-danger-hover);
    border-color: var(--urd-color-danger-edge-hover);
  }
</style>
