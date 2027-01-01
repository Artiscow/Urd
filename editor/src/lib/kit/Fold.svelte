<script>
  /* A group that folds: its name and its value while closed; open, its rows on the panel under it, and «Reset group» in its head while something in it is changed. */
  // Given `rows`, a fold of one setting is drawn bare, and a fold of none not at all.
  import { getContext, setContext, tick, untrack } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { folds } from '../folds.svelte.js';
  import { menu } from '../../menu/state.svelte.js';
  import { ICONS } from '../icons.js';
  import { rowMotion } from '../motion.svelte.js';
  import { followOpen } from '../follow-open.js';
  import { SvelteMap } from 'svelte/reactivity';
  import { pressThenHome } from '../focus-home.js';
  import Button from './Button.svelte';
  import FoldRow from './FoldRow.svelte';
  import Link from './Link.svelte';
  import MenuRow from './MenuRow.svelte';
  import ResetTwice from './ResetTwice.svelte';
  import Setting from './Setting.svelte';
  /* `group` (groupOf in menu/groups.js) carries the defaults and the reset, for the Setting rows inside. */
  /* `mark` stands after the name, `below` puts the value under it, and with `twice`, as { again, done, undo }, the reset acts at its second press. */
  let { id, title, value, tip = undefined, mark = undefined, below = false, reset = null, twice = null, group = null, rows = undefined, defaultOpen = false, surface = 'menu', ontoggle = undefined, children } = $props();
  const folded = $derived(rows === undefined || rows > 1);
  // The area names the group its folds open one at a time in (MenuArea).
  const area = getContext('menu-area');
  /** Whether the element menu's own choices reach this fold: a fold in an area of a menu drawn for a block or a section. */
  const inMenu = $derived(surface === 'menu' && Boolean(area));
  // Before the fold is drawn, so a fold that starts open is drawn open; where the menu's folds stand open every one does.
  $effect.pre(() => {
    if (defaultOpen) folds.openOnce(surface, id);
    if (inMenu && menu.foldsPref === 'all') folds.openOnce(surface, id, 'all');
  });
  // A small window of one group (menu/FloatingMenu.svelte) keeps its fold apart from the full menu's one-at-a-time group.
  const onlyPanel = getContext('menu-only');
  const head = getContext('menu-head');
  const small = $derived(Boolean(onlyPanel?.only || head?.only));
  /** The group the fold opens one at a time in, kept as `data-fold-group` while «Expand all» lifts the name (folds.spread). */
  const oneGroup = $derived(inMenu && folded && menu.foldsPref === 'one' && !small ? area.group : undefined);
  const exclusive = $derived(folds.spread ? undefined : oneGroup);

  /* The settings after the first are added as needed, in the full menu only. */
  const menued = $derived(inMenu && folded && menu.extraPref === 'menu' && !small);
  /** The fold's setting rows but its first, which always stands: those hidden, to add, and those shown, to take away. */
  let extraRowsNow = $state({ hidden: [], shown: [] });
  /** Counts the rows added and taken away, so the rows are read again after each. */
  let revealed = $state(0);
  let extraOpen = $state(false);
  let extraBtn = $state(null);
  let extraPop = $state(null);
  let itemsEl = null;
  const HIDDEN = 'data-extra-hidden';
  /** A setting row's name: its key or pin where it has one, else its words. */
  const nameOf = (el) => el.dataset.setting || wordsOf(el);
  /** A row's words: its label where it has one, else its first line. */
  const wordsOf = (el) => (el.querySelector('.row-label, label, legend')?.textContent ?? el.textContent).trim().split('\n')[0].trim().slice(0, 60);
  const settingRow = (name) => [...(itemsEl?.children ?? [])].find((el) => el.classList.contains('setting') && nameOf(el) === name);
  function extraRows(node) {
    itemsEl = node;
    const settingRows = () => [...node.children].filter((el) => el.classList.contains('setting'));
    if (!menued) {
      for (const el of node.querySelectorAll(`:scope > [${HIDDEN}]`)) el.removeAttribute(HIDDEN);
      extraRowsNow = { hidden: [], shown: [] };
      return;
    }
    void revealed;
    const apply = () => untrack(() => {
      const hidden = [];
      const shown = [];
      settingRows().forEach((el, i) => {
        const name = nameOf(el);
        if (el.matches('[data-own]') || el.querySelector('[data-own]')) folds.show(surface, id, name);
        const stands = i === 0;
        const keep = stands || folds.isShown(surface, id, name);
        el.toggleAttribute(HIDDEN, !keep);
        if (!stands) (keep ? shown : hidden).push([name, wordsOf(el)]);
      });
      extraRowsNow = { hidden, shown };
    });
    apply();
    // A row that comes, goes or comes to hold a value of its own is read again; the attribute this pass sets is not watched.
    const watcher = new MutationObserver(apply);
    watcher.observe(node, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-own'] });
    // A hidden row the search leads to is shown where it stands.
    const show = (event) => {
      folds.show(surface, id, nameOf(event.target));
      apply();
    };
    node.addEventListener('row-asked', show);
    return () => {
      watcher.disconnect();
      node.removeEventListener('row-asked', show);
    };
  }
  const anyExtra = $derived(extraRowsNow.hidden.length + extraRowsNow.shown.length > 0);

  /** The rows the owner added from the list, by name in the order added, and each one's props as the row hands them over to be drawn at the foot (Setting.svelte). */
  const placedNames = $derived.by(() => {
    void revealed;
    return menued ? folds.addedIn(surface, id) : [];
  });
  const placedRows = new SvelteMap();
  setContext('fold-rows', {
    placedAt: (name) => placedNames.indexOf(name),
    place: (name, row) => placedRows.set(name, row),
    unplace: (name) => placedRows.delete(name),
    nameOf,
  });

  /* The chip opens its list at a press, or as a mouse rests on it or on the list; a pointer that leaves both closes it a moment later. */
  let hoverTimer = null;
  let openedByHover = false;
  // A timer still running as the fold goes away does nothing.
  $effect(() => () => clearTimeout(hoverTimer));
  function hoverIn(event) {
    if (event.pointerType !== 'mouse') return;
    clearTimeout(hoverTimer);
    if (extraOpen) return;
    hoverTimer = setTimeout(() => {
      extraOpen = true;
      openedByHover = true;
      tick().then(() => followOpen(extraPop?.closest('.foot')));
    }, 120);
  }
  function hoverOut(event) {
    if (event.pointerType !== 'mouse') return;
    clearTimeout(hoverTimer);
    if (!openedByHover) return;
    hoverTimer = setTimeout(() => {
      if (extraPop?.contains(document.activeElement)) return;
      extraOpen = false;
      openedByHover = false;
    }, 250);
  }

  /** A press on the chip opens the list with the focus on its first row, or brings the focus into a list a mouse opened; a second press closes it. */
  async function toggleExtra() {
    clearTimeout(hoverTimer);
    if (extraOpen && !openedByHover) {
      extraOpen = false;
      return;
    }
    extraOpen = true;
    openedByHover = false;
    await tick();
    extraPop?.querySelector('button')?.focus({ preventScroll: true });
    followOpen(extraPop?.closest('.foot'));
  }

  /** The arrow keys move between the rows to add and take away, and Escape closes the list and gives the focus back to the chip. */
  function extraKeys(event) {
    const items = [...(extraPop?.querySelectorAll('button') ?? [])];
    const at = items.indexOf(document.activeElement);
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      items[(at + (event.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length]?.focus();
    }
  }

  /** A row added from the list: shown for the session at the foot of the fold, the list closed, and the focus on the row's own control. */
  async function reveal(name) {
    folds.show(surface, id, name, { added: true });
    extraOpen = false;
    revealed += 1;
    // The row moves to the foot as its place there is read, then takes the focus.
    await tick();
    await tick();
    const control = settingRow(name)?.querySelector('input, button, [tabindex="0"]');
    (control ?? extraBtn)?.focus();
  }

  /** A row taken away from the list: its value back to the standard, then hidden again, the list closed and the focus on the chip. */
  async function takeAway(name) {
    const row = settingRow(name);
    if (row?.matches('[data-own]')) {
      row.dispatchEvent(new CustomEvent('setting-back'));
      await tick();
    }
    folds.hide(surface, id, name);
    extraOpen = false;
    revealed += 1;
    await tick();
    extraBtn?.focus();
  }
  // A fold that was bare and gains a second setting opens where it stands.
  let wasBare = false;
  $effect.pre(() => {
    if (!folded) wasBare = true;
    else if (wasBare) {
      wasBare = false;
      folds.set(surface, id, true);
    }
  });
  /** What the group says beside its name while it stands open, as that a phone shares it with the desktop. */
  const note = $derived(inMenu ? area.note?.(id) ?? '' : '');
  const groupReset = $derived(group ? group.reset : reset);
  /** Whether the small window's head holds this fold's way back. */
  const inHead = $derived(head?.only === `fold:${id}`);
  const headOwner = Symbol('fold');
  const canReset = $derived(Boolean(groupReset || twice?.done) && folded && !inHead);
  /** How wide the reset that acts twice stands now. */
  let resetWide = $state(0);
  let headEl = $state(null);
  $effect(() => {
    if (!inHead) return;
    head.offer(headOwner, folded ? groupReset : null);
    return () => head.withdraw(headOwner);
  });
  const isOpen = $derived(!folded || folds.isOpen(surface, id));
  setContext('menu-group', {
    own: (key) => Boolean(group?.own(key)),
    resetKey: (key) => group?.resetKey(key),
  });
</script>

<!-- The head keeps the reset's room beside the name; the reset itself lies over it, outside the button the head is -->
{#snippet resetRoom()}{#if twice}<span class="reset-room" aria-hidden="true" style:width="{resetWide}px"></span>{:else}<span class="reset-room" aria-hidden="true">{ta('menu.reset')}</span>{/if}{/snippet}

{#if rows !== 0}
  <details class="fold" data-fold={id} data-fold-group={oneGroup} name={exclusive} class:bare={!folded} open={isOpen}
    ontoggle={(e) => {
      if (e.currentTarget.closest('.emenu-search')) return;
      ontoggle?.(e.currentTarget.open);
      if (folded) folds.set(surface, id, e.currentTarget.open);
    }}>
    <!-- A fold the owner opens by its heading is followed into view as it opens (lib/follow-open.js); one opened by a tool of the bar is not -->
    <FoldRow data-tip={tip} value={isOpen ? note : value} onclick={(e) => { const fold = e.currentTarget.parentElement; if (!fold.open && !fold.closest('.emenu-search')) followOpen(fold); }} end={canReset && isOpen ? resetRoom : undefined} below={below || Boolean(note && isOpen && canReset)} class={twice ? 'one-line' : ''} bind:el={headEl}>{title}{#if mark}<span class="fold-mark">{@render mark()}</span>{/if}</FoldRow>
    {#if canReset && twice}<span class="fold-reset" bind:offsetWidth={resetWide}><ResetTwice quiet label={ta('menu.reset')} again={twice.again} done={twice.done} onreset={groupReset} onundo={twice.undo} /></span>
    {:else if canReset}<Link plain class="fold-reset" onclick={() => pressThenHome(groupReset, () => headEl)}>{ta('menu.reset')}</Link>{/if}
    <div class="fold-rows" {@attach extraRows}>
      {#if note && !folded}<p class="fold-note">{note}</p>{/if}
      {@render children()}
      {#each placedNames as name (name)}
        {@const row = placedRows.get(name)}
        {#if row}<Setting key={row.key} source={row.source} pin={row.pin} own={row.own} reset={row.reset} more={row.more} children={row.children} atFoot />{/if}
      {/each}
      {#if anyExtra}
        {@const adds = extraRowsNow.hidden.length > 0}
        <!-- The fold's foot: the settings to add and take away; Escape in the list closes it, and goes no further -->
        <!-- svelte-ignore a11y_no_static_element_interactions -->
        <div class="foot" onkeydown={(e) => { if (e.key === 'Escape' && extraOpen) { e.stopPropagation(); extraOpen = false; openedByHover = false; extraBtn?.focus(); } }}>
          <Button bind:el={extraBtn} icon={adds ? ICONS.plus : ICONS.minus} expanded={extraOpen} onclick={toggleExtra} onpointerenter={hoverIn} onpointerleave={hoverOut}>{ta(adds ? 'menu.addSetting' : 'menu.removeSetting')}</Button>
          {#if extraOpen}
            <!-- The rows to add, then those added, which a press takes away again -->
            <!-- svelte-ignore a11y_no_static_element_interactions -->
            <div class="extra" bind:this={extraPop} onkeydown={extraKeys} onpointerenter={hoverIn} onpointerleave={hoverOut} transition:rowMotion>
              {#if extraRowsNow.hidden.length}
                <div role="group" aria-label={ta('menu.addSetting')}>
                  {#each extraRowsNow.hidden as [name, text] (name)}<MenuRow icon={ICONS.plus} onclick={() => reveal(name)}>{text}</MenuRow>{/each}
                </div>
              {/if}
              {#if extraRowsNow.shown.length}
                <div role="group" aria-label={ta('menu.removeSetting')}>
                  {#each extraRowsNow.shown as [name, text] (name)}<MenuRow icon={ICONS.minus} onclick={() => takeAway(name)}>{text}</MenuRow>{/each}
                </div>
              {/if}
            </div>
          {/if}
        </div>
      {/if}
    </div>
  </details>
{/if}

<style>
  .fold {
    position: relative;
    min-width: 0;
  }

  /* «Reset group» stands in the open head, beside its arrow */
  .fold > :global(.fold-reset) {
    position: absolute;
    top: 0;
    right: 32px;
    display: none;
    align-items: center;
    height: var(--urd-row);
    font-size: var(--urd-text-small);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    color: var(--urd-color-quiet-chosen);
  }

  .fold > .fold-reset {
    position: absolute;
    top: 0;
    right: 32px;
    display: none;
    align-items: center;
    height: var(--urd-row);
  }

  .fold-mark {
    display: inline-flex;
    margin: -4px 0 -4px 8px;
    vertical-align: middle;
    font-weight: 400;
  }

  .fold-note {
    margin: 0;
    padding: 0 8px;
    font-size: var(--urd-text-small);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    color: var(--urd-color-quiet);
  }

  .reset-room {
    flex: none;
    font-size: var(--urd-text-small);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    visibility: hidden;
  }

  .fold[open] > .fold-reset,
  .fold[open] > :global(.fold-reset) {
    display: flex;
  }

  .fold-rows {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 6px;
    min-height: 0;
    padding: 8px 0;
    overflow-y: clip;
  }

  .fold[open] > .fold-rows {
    overflow-y: visible;
    transition: overflow-y 0s var(--urd-motion-open) allow-discrete;
  }

  .fold-rows > :global([data-extra-hidden]) {
    display: none;
  }

  /* A fold of one setting is that setting alone, in the fold's place */
  .fold.bare > :global(.fold-row) {
    display: none;
  }

  .fold.bare > .fold-rows {
    padding: 0;
  }

  .foot {
    display: grid;
    justify-items: start;
    gap: 6px;
    padding: 4px 8px;
  }

  .extra {
    --urd-color-quiet: var(--urd-color-quiet-field);
    display: grid;
    gap: 5px;
    justify-self: stretch;
    padding: 5px;
    background: var(--urd-color-fill);
    border-radius: var(--urd-radius-float);
  }

  /* A fold opens and closes smoothly in ::details-content: its height grows by interpolate-size, else its grid row from 0fr to 1fr. */
  .fold::details-content {
    display: grid;
    grid-template-rows: 0fr;
    transition: grid-template-rows var(--urd-motion-open) cubic-bezier(0.4, 0, 0.2, 1), content-visibility var(--urd-motion-open) allow-discrete;
  }

  .fold[open]::details-content {
    grid-template-rows: 1fr;
  }

  @supports (interpolate-size: allow-keywords) {
    .fold {
      interpolate-size: allow-keywords;
    }

    .fold::details-content {
      display: flow-root;
      block-size: 0;
      overflow-y: clip;
      transition: block-size var(--urd-motion-open) cubic-bezier(0.4, 0, 0.2, 1), content-visibility var(--urd-motion-open) allow-discrete;
    }

    .fold[open]::details-content {
      block-size: auto;
      overflow-y: visible;
      transition: block-size var(--urd-motion-open) cubic-bezier(0.4, 0, 0.2, 1), content-visibility var(--urd-motion-open) allow-discrete, overflow-y 0s var(--urd-motion-open) allow-discrete;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .fold::details-content,
    .fold[open]::details-content,
    .fold[open] > .fold-rows {
      transition: none;
    }
  }
</style>
