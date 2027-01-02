<script>
  /* The tablet layout's top bar: the page's name, the search, the views as one button, undo, redo, «More» and Publish, each menu a pop-up under it. */
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../lib/icons.js';
  import { adminIcon } from '$engine/admin-icons.js';
  import { BARS, searchAlone } from '../lib/layout.js';
  import { undoWords, redoWords } from '../lib/step-words.js';
  import { undoFocus } from '../lib/focus-home.js';
  import Button from '../lib/kit/Button.svelte';
  import IconButton from '../lib/kit/IconButton.svelte';
  import PanelHead from '../lib/kit/PanelHead.svelte';
  import PopUp from '../lib/kit/PopUp.svelte';
  import ScrollArea from '../lib/kit/ScrollArea.svelte';
  import MoreRows from './MoreRows.svelte';
  import PublishMenu from './PublishMenu.svelte';
  import ReviewCount from './ReviewCount.svelte';
  import SearchBar from './SearchBar.svelte';
  import ViewRows from './ViewRows.svelte';
  const ed = getContext('urd-editor');

  const page = $derived(ed.siteDraft?.pages.find((p) => p.id === ed.pageId)?.title ?? '');
  const steps = $derived(ed.steps);
  const going = $derived(ed.publishGoing.size);

  /** The bar's width and that of what stands at its right, which decide whether the search keeps its word. */
  let barW = $state(0);
  let restW = $state(0);
  const alone = $derived(barW > 0 && searchAlone({ bar: barW, rest: restW }));

  /** A pop-up is at most as high as the room under the bar, less 8 px at each end. */
  const max = $derived(ed.windowH - BARS.top - 16);

  /** What each pop-up shows, kept while it fades out. */
  const kept = { views: 'views', more: 'more' };
  const shown = (id) => (ed.popOf === id ? (kept[id] = ed.popView) : kept[id]);
  const views = $derived(shown('views'));
  const more = $derived(shown('more'));

  /** One step back in a pop-up, out of a view opened inside it. */
  function stepBack() {
    if (!ed.openedFrom) return false;
    ed.stepOut();
    return true;
  }
</script>

{#snippet pop(id, width, trigger, content, head = null, end = true)}
  <PopUp {trigger} {width} {max} {end} fades bar {stepBack} bind:open={() => ed.popOf === id, (on) => ed.popToggled(id, on)}>
    <div class="pop-in" bind:this={() => null, (el) => { if (el) ed.popEl = el; }}>
      {@render head?.()}
      <ScrollArea class="pop-body">{@render content()}</ScrollArea>
    </div>
  </PopUp>
{/snippet}

{#snippet searchButton(press)}
  {#if alone}<IconButton quiet icon={ICONS.search} label={ta('search.field')} data-opens-sheet="search" disabled={Boolean(ed.looking)} {...press} />
  {:else}<Button kind="field" class="tablet-search" icon={adminIcon('search')} data-opens-sheet="search" disabled={Boolean(ed.looking)} {...press}>{ta('search.field')}</Button>{/if}
{/snippet}

{#snippet viewsButton(press)}
  <Button kind="outlined" iconAfter={ICONS.chevronDown} mark={count} aria-label={ed.viewsLabel} disabled={Boolean(ed.looking)} {...press}>{ed.viewWords(ed.viewShown)}</Button>
{/snippet}

{#snippet count()}<ReviewCount />{/snippet}

{#snippet viewsHead()}
  {#if views === 'sizes'}<PanelHead name={ta('lbl.phoneSizes')} back={{ name: ta('more.showAs'), go: ed.stepOut }} />{/if}
{/snippet}

{#snippet viewRows()}<ViewRows sizes={views === 'sizes'} of="mobile" review={views === 'sizes'} onsizes={() => ed.openInside('sizes')} onclose={ed.closeView} />{/snippet}

{#snippet moreButton(press)}
  <IconButton quiet icon={adminIcon('destMore')} label={ta('shell.more')} data-opens-sheet="more" {...press} />
{/snippet}

{#snippet moreHead()}
  {#if more !== 'more'}<PanelHead name={more === 'person' ? ed.personWords : more === 'zoom' ? ta('lbl.group.zoom') : ta(`shell.${more}`)} unseen={more === 'person'} back={{ name: ta('shell.more'), go: ed.stepOut }} />{/if}
{/snippet}

{#snippet moreRows()}<MoreRows view={more} />{/snippet}

{#snippet publishButton(press)}
  <Button kind="accent" count={going} data-opens-sheet="publish" aria-describedby={ed.dirty ? 'publish-waiting' : undefined} {...press}>{ta('ui.publish')}</Button>
{/snippet}

{#snippet publishRows()}<div class="publish-pop"><PublishMenu onclose={ed.closeView} /></div>{/snippet}

<header class="tablet-bar" class:hidden={!ed.chromeVisible} inert={ed.settingsAlone} bind:clientWidth={barW}>
  {#if ed.site}
    <Button kind="outlined" class="phone-page" iconAfter={ICONS.chevronDown} expanded={ed.sheetOf === 'pages'} aria-label={ta('phone.pageButton', { page })}
      disabled={Boolean(ed.looking)} onclick={() => ed.pressDestination('pages')}>{page}</Button>
    <SearchBar trigger={searchButton} {max} />
    <span class="tablet-rest" {@attach undoFocus} bind:offsetWidth={restW}>
      {@render pop('views', views === 'sizes' ? 330 : 200, viewsButton, viewRows, viewsHead, false)}
      <IconButton data-undo-part quiet icon={ICONS.undo} label={undoWords(steps)} disabled={!steps.undo.length || Boolean(ed.looking)} onclick={() => ed.undo()} />
      <IconButton data-undo-part quiet icon={ICONS.redo} label={redoWords(steps)} disabled={!steps.redo.length || Boolean(ed.looking)} onclick={() => ed.redo()} />
      {@render pop('more', 340, moreButton, moreRows, moreHead)}
      {@render pop('publish', 340, publishButton, publishRows)}
    </span>
    {#if ed.dirty}<span class="sr-only" id="publish-waiting">{ed.goingWords}</span>{/if}
  {/if}
</header>
