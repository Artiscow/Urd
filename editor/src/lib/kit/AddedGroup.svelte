<script>
  /* A group that was added (ADR-0031): its name and bin over its rows, or a switch alone. Drawn while the block uses it, or was given it this session. */
  import { getContext, setContext, tick, untrack } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { rowMotion } from '../motion.svelte.js';
  import { historyState } from '../../state/history.svelte.js';
  import { pinnedNow } from '../../menu/pinned.js';
  import Pin from '../../menu/Pin.svelte';
  import GroupHead from './GroupHead.svelte';
  import SwitchRow from './SwitchRow.svelte';
  import { capability, carries } from '../../menu/capabilities.js';
  import { isAdded, keepCapability, dropCapability, isFresh, capabilities, addedAt } from '../../menu/capabilities.svelte.js';
  import { menu } from '../../menu/state.svelte.js';
  import { folds } from '../folds.svelte.js';
  import { followOpen } from '../follow-open.js';
  const ed = getContext('urd-editor');
  const scope = getContext('menu-capabilities');
  const area = getContext('menu-area');
  const pinned = pinnedNow();
  /** `id` names the capability; `group` holds the standards of its settings that ask by key (menu/groups.js); `atFoot` marks the group drawn at its area's foot. */
  let { id, group = null, atFoot = false, children = undefined } = $props();
  const cap = capability(id);
  const block = $derived(ed.selectedBlock);
  const inUse = $derived(Boolean(block) && cap.inUse(block, ed));
  const kept = $derived(Boolean(block) && isAdded(block.blockId, id));
  const shown = $derived(carries(cap, block, ed) && !(cap.pins.length > 0 && pinned.all(...cap.pins)) && (inUse || kept || Boolean(scope?.forced(id))));
  /** A group added from the add list is drawn at its area's foot, in the order added; a copy that draws every capability keeps the catalogue's order. */
  const placedAt = $derived(block && !scope?.forced(id) ? addedAt(block.blockId, id) : -1);
  /** A small window of one group (ElementMenu.svelte `only`) draws the group where it stands. */
  const onlyPanel = getContext('menu-only');
  const toFoot = $derived(!atFoot && placedAt >= 0 && shown && Boolean(area?.place) && !onlyPanel?.only);
  $effect(() => {
    if (!toFoot) return;
    area.place(id, { get at() { return placedAt; }, get group() { return group; }, get children() { return children; } });
    return () => area.unplace(id);
  });
  /** The way back stands where the block uses the capability or took it; a copy that draws every capability does not offer it for one the block has not taken. */
  const takeable = $derived(inUse || kept);
  const removable = $derived(!cap.removable || cap.removable(block, ed));
  const title = $derived(ta(`cap.${id}`));
  /** Whether a group of one switch is on. */
  const switchedOn = $derived(Boolean(cap.single && block && cap.single.value(block, ed)));
  /** Whether the group folds: folded groups chosen, a group with settings under its head, in a copy of the menu that does not draw every capability. */
  const folding = $derived(menu.capAddPref === 'folded' && !cap.single && Boolean(children) && !scope?.forced(id));
  /** A group stands open until the owner folds it; the fold is kept by the capability for the session. */
  const folded = $derived(folding && folds.isOpen('cap-folded', id));
  const summary = $derived(block ? (cap.summary?.(block, ed) || (inUse ? ta('common.on') : ta('menu.standard'))) : '');
  setContext('menu-group', {
    own: (key) => Boolean(group?.own(key)),
    resetKey: (key) => group?.resetKey(key),
  });
  // A capability in use stays on its block for the session, so a way back on its last row does not take the group away with the focus in it.
  $effect(() => {
    if (inUse && block) untrack(() => keepCapability(block.blockId, id));
  });
  $effect(() => {
    if (!shown || toFoot) return;
    area?.register(`cap:${id}`);
    return () => area?.unregister(`cap:${id}`);
  });
  let groupEl = $state(null);
  /** The block the group was just added to, or null: a string, so an edit of the block does not count as a new add. */
  const freshOn = $derived(block && isFresh(block.blockId, id) ? block.blockId : null);
  const fresh = $derived(freshOn !== null);
  // The group just added glows once, comes into view and is followed as it grows (lib/follow-open.js), and its first control takes the focus, once for each add.
  $effect(() => {
    if (!groupEl || !freshOn) return;
    const blockId = freshOn;
    tick().then(() => {
      groupEl?.scrollIntoView({ block: 'nearest' });
      groupEl?.querySelector('.rows :is(input, button:not(.btn-icon), select, textarea, [tabindex="0"]), [role="switch"]')?.focus({ preventScroll: true });
      followOpen(groupEl);
    });
    const timer = setTimeout(() => {
      if (isFresh(blockId, id)) capabilities.fresh = null;
    }, 1400);
    return () => clearTimeout(timer);
  });

  /* A small window holding this group alone has its head where the group's is (menu/FloatingMenu.svelte), the way back there while the block uses it. */
  const head = getContext('menu-head');
  const headOwner = Symbol('capability');
  $effect(() => {
    if (head?.only !== `fold:${id}`) return;
    const taken = block;
    head.offer(headOwner, inUse && removable ? () => cap.clear(ed, taken) : null);
    return () => head.withdraw(headOwner);
  });

  /** The way back: every setting in the capability at its standard, one undo step, and the focus on the way to add it again. */
  async function takeAway() {
    if (!removable) return;
    const taken = block;
    // Where it is added from in this copy of the menu, as «Adding extras» chooses: its own chip, else its area's add button, else the head's «+».
    const home = groupEl?.closest('.block-menu, .panel, .sheet') ?? document;
    const area = groupEl?.closest('.emenu-area')?.dataset.area;
    historyState.asOwnStep(() => cap.clear(ed, taken));
    dropCapability(taken.blockId, id);
    await tick();
    const back = home.querySelector(`[data-cap-add="${id}"]`)
      ?? (area ? home.querySelector(`.emenu-area[data-area="${area}"] .cap-add-line > .btn`) : null)
      ?? home.querySelector('.cap-add-head');
    back?.focus();
  }
</script>

{#if shown && !toFoot}
  <div class="added" class:fresh role="group" data-fold={id} data-cap={id} aria-label={title} bind:this={groupEl} transition:rowMotion>
    {#if cap.single}
      <div class="pin-line">
        <SwitchRow label={title} title={ta(`cap.about.${id}`)} checked={switchedOn} onchange={(on) => cap.single.set(ed, on)} />
        {#if cap.pins.length && pinned.pins()}<Pin id={cap.pins[0]} />{/if}
      </div>
    {:else}
      <GroupHead name={title} value={summary} open={!folded} onfold={folding ? () => folds.set('cap-folded', id, !folded) : undefined}
        onremove={takeable ? takeAway : undefined} locked={!removable} removeLabel={removable ? ta('cap.remove', { name: title }) : ta('cap.linked')} />
      {#if children && !folded}<div class="rows" transition:rowMotion>{@render children()}</div>{/if}
    {/if}
  </div>
{/if}

<style>
  .added {
    border-radius: var(--urd-radius-float);
  }

  .rows {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 6px;
    padding-top: 6px;
  }

  /* The group just added glows once; with reduced motion it stands as it ends */
  .fresh {
    animation: glow 1.4s ease-out;
  }

  @keyframes glow {
    from { box-shadow: 0 0 0 3px color-mix(in srgb, var(--urd-color-accent) 50%, transparent); }
    to { box-shadow: 0 0 0 0 transparent; }
  }

  @media (prefers-reduced-motion: reduce) {
    .fresh {
      animation: none;
    }
  }
</style>
