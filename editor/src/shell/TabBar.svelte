<script>
  /* The phone layout's tab bar: the destinations and «More» along the bottom, each opening its sheet at a tap or under a finger that swipes up from it. */
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { adminIcon } from '$engine/admin-icons.js';
  import { DESTINATIONS } from '../lib/destinations.js';
  import { followPointer } from '../lib/follow-pointer.js';
  import { SWIPE_FROM } from '../lib/layout.js';
  const ed = getContext('urd-editor');

  const TABS = [...DESTINATIONS, { id: 'more', icon: 'destMore' }];
  /** The open sheet's place, or Design while something on the page is selected. */
  const marked = $derived(ed.sheetOf ?? (ed.selectedBlock ? 'design' : null));
  /** What the yellow mark says on a place, or nothing. */
  const markOf = (id) => {
    if (id === 'site' && ed.legal?.dot === true) return ta('legal.dotLabel');
    if (id === 'more' && ed.updateNotice) return ta(ed.updateAvailable ? 'shell.updateReady' : 'tip.headersOut');
    return '';
  };

  const press = (id) => (id === 'more' ? ed.toggleView('more') : ed.toggleDestination(id));

  let swiped = false;
  function hold(id, event) {
    swiped = false;
    if (event.button !== 0 || ed.opensBeside || ed.sheetOf === id) return;
    const from = event.clientY;
    let up = 0;
    followPointer(event, (e) => {
      up = from - e.clientY;
      if (!swiped && up < SWIPE_FROM) return;
      if (!swiped) ed.startSwipe(() => press(id));
      swiped = true;
      ed.swipeSheet(up);
    }, () => { if (swiped) ed.endSwipe(up); });
  }

  /** The click that ends a swipe is no tap; one from the keyboard has no detail. */
  function tap(id, event) {
    if (swiped && event.detail) return;
    press(id);
  }
</script>

<nav class="tab-bar" class:hidden={!ed.chromeVisible} class:away={ed.barsAway} aria-label={ta('rail.panels')} onfocusin={ed.showBars}>
  {#each TABS as { id, icon } (id)}
    {@const mark = markOf(id)}
    <button type="button" class="tab-dest" class:active={marked === id} aria-expanded={ed.sheetOf === id} data-opens-sheet={id} disabled={id !== 'more' && Boolean(ed.looking)} onpointerdown={(e) => hold(id, e)} onclick={(e) => tap(id, e)}>
      <span class="rail-mark-at">{@html adminIcon(icon, 20)}{#if mark}<span class="rail-mark" aria-hidden="true"></span>{/if}</span><span class="rail-word">{ta(`shell.${id}`)}</span>
      {#if mark}<span class="sr-only">{mark}</span>{/if}
    </button>
  {/each}
</nav>
