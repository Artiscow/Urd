<script>
  /* The phone layout's top bar: the page's name, which opens Pages, the search, undo, redo, and Publish with its count. */
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../lib/icons.js';
  import { undoWords, redoWords } from '../lib/step-words.js';
  import { undoFocus } from '../lib/focus-home.js';
  import Button from '../lib/kit/Button.svelte';
  import IconButton from '../lib/kit/IconButton.svelte';
  import SearchBar from './SearchBar.svelte';
  const ed = getContext('urd-editor');

  const page = $derived(ed.siteDraft?.pages.find((p) => p.id === ed.pageId)?.title ?? '');
  const steps = $derived(ed.steps);
  const going = $derived(ed.publishGoing.size);
  /** In a narrow window Publish is its count alone, or the save mark with nothing waiting. */
  const alone = $derived(ed.countAlone);
</script>

<header class="phone-bar" {@attach undoFocus} class:hidden={!ed.chromeVisible} class:away={ed.barsAway} onfocusin={ed.showBars}>
  {#if ed.site}
    <Button kind="outlined" class="phone-page" iconAfter={ICONS.chevronDown} expanded={ed.sheetOf === 'pages'} aria-label={ta('phone.pageButton', { page })}
      disabled={Boolean(ed.looking)} onclick={() => ed.toggleDestination('pages')}>{page}</Button>
    <IconButton quiet icon={ICONS.search} label={ta('search.field')} expanded={ed.searchOpen} data-opens-sheet="search" onclick={ed.openSearch} />
    <IconButton data-undo-part quiet icon={ICONS.undo} label={undoWords(steps)} disabled={!steps.undo.length || Boolean(ed.looking)} onclick={() => ed.undo()} />
    <IconButton data-undo-part quiet icon={ICONS.redo} label={redoWords(steps)} disabled={!steps.redo.length || Boolean(ed.looking)} onclick={() => ed.redo()} />
    <Button kind="accent" class="phone-publish" count={going} icon={alone && !going ? ICONS.save : ''} expanded={ed.sheetOf === 'publish'} data-opens-sheet="publish"
      aria-label={alone ? ta('ui.publish') : undefined} aria-describedby={ed.dirty ? 'publish-waiting' : undefined}
      onclick={() => ed.toggleView('publish')}>{#if !alone}{ta('ui.publish')}{/if}</Button>
    {#if ed.dirty}<span class="sr-only" id="publish-waiting">{ed.goingWords}</span>{/if}
  {/if}
</header>
<!-- Beside the bar and not in it, so that «Text size» zooms it once -->
{#if ed.site}<SearchBar sheet />{/if}
