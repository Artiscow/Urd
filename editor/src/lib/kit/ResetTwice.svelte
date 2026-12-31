<script>
  /* A reset that acts at its second press, on the removal's red while it waits, with «Undo» in its place once `done`. */
  // It is `quiet` in a fold's head, and `outlined` at the foot of a group's page.
  import { tick } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../icons.js';
  import { pressReset } from '../reset-twice.js';
  import Button from './Button.svelte';
  import Link from './Link.svelte';
  let { label, again, done = false, quiet = false, outlined = false, onreset, onundo, class: own = '' } = $props();
  let armed = $state(false);
  let el = $state(null);
  /** Set while one button takes another's place, when the focus leaves by itself. */
  let changing = false;

  /** The first press asks for a second, and after each the focus is on the button now in its place. */
  async function press() {
    changing = true;
    const next = pressReset({ done, armed });
    if (next.act === 'undo') onundo();
    if (next.act === 'reset') onreset();
    armed = next.armed;
    await tick();
    changing = false;
    el?.focus({ preventScroll: true });
  }

  /** Leaving it, by the keyboard or with a mouse, takes the first press back. */
  const leave = () => {
    if (!changing) armed = false;
  };
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<span class="kit reset-twice {own}" class:quiet onfocusout={leave} onpointerleave={(e) => { if (e.pointerType === 'mouse') leave(); }}>
  {#if done}<Button kind="outlined" icon={ICONS.undo} bind:el onclick={press}>{ta('ui.undo')}</Button>
  {:else if armed}<Button kind="danger" armed icon={ICONS.reset} bind:el onclick={press}>{again}</Button>
  {:else if quiet}<Link plain class="reset-quiet" bind:el onclick={press}>{label}</Link>
  {:else}<Button kind={outlined ? 'outlined' : 'danger'} icon={ICONS.reset} bind:el onclick={press}>{label}</Button>{/if}
</span>

<style>
  .reset-twice {
    display: inline-flex;
    align-items: center;
  }

  /* In a fold's head the armed words stand without their icon, except where a finger has the wider row */
  :global(html:not([data-admin-touch='on'])) .quiet > :global(.armed svg) {
    display: none;
  }

  .reset-twice > :global(.reset-quiet) {
    font-size: var(--urd-text-small);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    color: var(--urd-color-quiet-chosen);
  }
</style>
