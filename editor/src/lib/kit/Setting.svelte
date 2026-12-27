<script>
  /* One setting's row in a group, which has a way back while the setting holds a value of its own (`data-own`). A pinned setting is drawn in Pinned. */
  // The first row in it draws the way back (Row.svelte), and the setting itself draws it beside what holds none.
  import { getContext, setContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import Pin from '../../menu/Pin.svelte';
  import IconButton from './IconButton.svelte';
  import { ICONS } from '../icons.js';
  import { FOCUSABLE, pressThenHome } from '../focus-home.js';
  import { pinnedNow } from '../../menu/pinned.js';
  import { historyState } from '../../state/history.svelte.js';
  const group = getContext('menu-group');
  const head = getContext('menu-head');
  const pinned = pinnedNow();
  /** `key` is the prop set, `source` where a missing value comes from, `pin` the id in Pinned; a row outside a fold gives its own `own` and `reset`. */
  let { key = null, source = 'default', pin = null, own: ownValue = undefined, reset = undefined, children, more = undefined, atFoot = false } = $props();
  const foldRows = getContext('fold-rows');
  /** The row's name in its fold's list, read once the row is drawn among the fold's own rows; null for a row drawn elsewhere. */
  let name = $state(null);
  const toFoot = $derived(!atFoot && name !== null && foldRows.placedAt(name) >= 0);
  $effect(() => {
    if (!toFoot) return;
    const held = name;
    foldRows.place(held, {
      get key() { return key; }, get source() { return source; }, get pin() { return pin; }, get own() { return ownValue; },
      get reset() { return reset; }, get more() { return more; }, get children() { return children; },
    });
    return () => foldRows.unplace(held);
  });
  /** Reads the row's name where it stands among its fold's rows. */
  function named(node) {
    if (atFoot || name !== null || !foldRows || !node.parentElement?.classList.contains('fold-rows')) return;
    name = foldRows.nameOf(node);
  }
  const own = $derived(ownValue ?? (Boolean(key) && group?.own(key)));
  const away = $derived(pinned.has(pin));
  const goBack = () => (reset ? reset() : group.resetKey(key));
  const back = () => historyState.asOwnStep(goBack);
  const tip = () => ta(source === 'theme' ? 'menu.resetTheme' : 'menu.resetSetting');
  /** The rows standing in it, in the order they came; the first holds the way back, and the next one after it when that row goes. */
  let rows = $state.raw([]);
  /** The same rows, read as they are by a row that goes: a teardown reads the state as it stood before. */
  const standing = [];
  setContext('setting-row', {
    take() {
      const row = {};
      standing.push(row);
      rows = [...standing];
      return { first: () => rows[0] === row, own: () => own && !inHead, back, tip, leave: () => { standing.splice(standing.indexOf(row), 1); rows = [...standing]; } };
    },
  });
  let bodyEl = $state(null);
  /** Whether the small window's head holds this row's way back. */
  const inHead = $derived(Boolean(pin) && head?.only === `look:${pin}`);
  const headOwner = Symbol('setting');
  $effect(() => {
    if (!inHead) return;
    head.offer(headOwner, own ? goBack : null);
    return () => head.withdraw(headOwner);
  });
  /** A fold that takes this row away from its list asks for the row's way back first (Fold.svelte), an undo step of its own. */
  function backOnAsk(node) {
    const asked = () => { if (own) back(); };
    node.addEventListener('setting-back', asked);
    return () => node.removeEventListener('setting-back', asked);
  }
</script>

{#if !away && !toFoot}
  <div class="setting" data-pin={pin ?? undefined} data-setting={key ?? pin ?? undefined} data-own={own ? '' : undefined} {@attach backOnAsk} {@attach named}>
    <div class="body" bind:this={bodyEl}>
      {#if pin && pinned.pins()}
        <div class="pin-line">
          {@render children()}
          <Pin id={pin} />
        </div>
      {:else}
        {@render children()}
      {/if}
      {#if more}{@render more()}{/if}
    </div>
    {#if own && !rows.length && !inHead}<IconButton quiet icon={ICONS.undo} label={tip()} onclick={() => pressThenHome(back, () => bodyEl?.querySelector(FOCUSABLE) ?? bodyEl)} />{/if}
  </div>
{/if}

<style>
  .setting {
    display: flex;
    align-items: center;
    gap: 6px;
  }

  .body {
    flex: 1;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 6px;
    min-width: 0;
  }
</style>
