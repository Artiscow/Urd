<script>
  /* The field a saved point gets its name in, with a cross: Enter or a press elsewhere keeps the name, and Escape leaves it. */
  import { getContext, tick } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../lib/icons.js';
  import { nameTaken } from '../lib/saved-points.js';
  import IconButton from '../lib/kit/IconButton.svelte';
  import TextField from '../lib/kit/TextField.svelte';
  /** `own` is the point that is given another name, and `where` what stands under the field while nothing is wrong. */
  let { value, own = null, where = '', onkeep, onclose } = $props();
  const ed = getContext('urd-editor');
  const id = $props.id();
  let name = $derived(value);
  let el = $state(null);
  const taken = $derived(nameTaken(ed.savedPoints, name, own));
  $effect(() => {
    // After the menu or the button it came from has let go of the focus.
    void tick().then(() => { el?.focus(); el?.select(); });
  });

  /** Whether the field is answered, so that its going is not read as a press elsewhere. */
  let answered = false;
  async function keep(event) {
    event.preventDefault();
    if (taken || answered) return;
    answered = true;
    await onkeep(name);
    answered = false;
  }
  function cancel() {
    answered = true;
    onclose();
  }
  /** Whether a mouse button is down, or a touch is being told as one. */
  let pressing = false;
  /** Leaving the field for anything else in Urd keeps the name, or leaves it where it is taken: as the press ends, so the rows stand still under it. */
  function away(event) {
    if (answered || event.currentTarget.contains(event.relatedTarget) || !document.hasFocus()) return;
    answered = true;
    const end = () => (taken ? onclose(true) : onkeep(name, true));
    if (pressing) window.addEventListener('mouseup', end, { capture: true, once: true });
    else end();
  }
  /** A press on the cross or the line leaves the focus in the field. */
  function stay(event) {
    if (event.target !== el) event.preventDefault();
  }
  /** Escape leaves the field alone: it is taken before the pop-up around it hears the key. */
  function leave(event) {
    if (event.key !== 'Escape' || event.defaultPrevented || !el?.form.contains(event.target)) return;
    event.preventDefault();
    event.stopPropagation();
    cancel();
  }
</script>

<svelte:window onkeydowncapture={leave} onmousedowncapture={() => (pressing = true)} onmouseupcapture={() => (pressing = false)} />
<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<form class="point-name" onsubmit={keep} onfocusout={away} onmousedown={stay}>
  <div class="point-field">
    <TextField bind:el value={name} oninput={(e) => (name = e.currentTarget.value)} maxlength="60" autocomplete="off" invalid={taken} aria-label={ta('points.name')} aria-describedby={id} />
    <IconButton quiet icon={ICONS.cross} label={ta('confirm.cancel')} onclick={cancel} />
  </div>
  <p class="point-line" class:taken {id} role="status">{taken ? ta('points.taken') : where}</p>
</form>

<style>
  .point-name {
    display: grid;
    flex: 1;
    min-width: 0;
  }

  .point-field {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: 6px;
  }

  .point-line {
    margin: 0;
    padding: 4px 8px;
    white-space: normal;
    font-size: var(--urd-text-small);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    color: var(--urd-color-quiet);
  }

  .point-line:empty {
    padding: 0;
  }

  .point-line.taken {
    color: var(--urd-color-error);
  }
</style>
