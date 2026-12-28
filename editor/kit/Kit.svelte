<script>
  /* The page: the look it is drawn in at its top, the list of pieces beside it, the kit's three levels, and the pieces on the canvas. */
  import { setContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { THEMES, THEME_IDS, deriveTokens, drawLook } from '../src/lib/admin-themes.js';
  import Dropdown from '../src/lib/kit/Dropdown.svelte';
  import Segments from '../src/lib/kit/Segments.svelte';
  import { lookFrom, addressOf, SCHEMES, DENSITIES, SMALL_TABS } from './look.js';
  import { standIn } from './stand-in.svelte.js';
  import Controls from './Controls.svelte';
  import Rows from './Rows.svelte';
  import Composite from './Composite.svelte';
  import Canvas from './Canvas.svelte';

  const look = $state(lookFrom(location.search, { light: matchMedia('(prefers-color-scheme: light)').matches }));
  $effect.pre(() => {
    drawLook(document.documentElement, deriveTokens(THEMES[look.theme][look.scheme]), { density: look.density, smallTabs: look.tabs, touch: matchMedia('(pointer: coarse)').matches });
  });
  $effect(() => history.replaceState(null, '', `${addressOf(look)}${location.hash}`));

  /** The head's height, which the list stands under and a piece gone to stops at. */
  let headHeight = $state(0);

  setContext('urd-editor', standIn());
  setContext('kit-look', look);

  const LEVELS = [
    { id: 'controls', name: 'Controls', Pieces: Controls },
    { id: 'rows', name: 'Rows', Pieces: Rows },
    { id: 'composite', name: 'Composite pieces', Pieces: Composite },
    { id: 'canvas', name: 'On the canvas', Pieces: Canvas },
  ];
  /** Each level's pieces as { id, name }, listed by the pieces themselves as they are drawn (Piece.svelte). */
  const contents = $state(Object.fromEntries(LEVELS.map((level) => [level.id, []])));
  setContext('kit-contents', {
    list(level, piece) {
      contents[level].push(piece);
      return () => { contents[level] = contents[level].filter(({ id }) => id !== piece.id); };
    },
  });
</script>

<header class="kit-head" bind:offsetHeight={headHeight}>
  <h1>UI kit</h1>
  <div class="kit-choice"><span id="kit-theme">{ta('settings.theme')}</span><Dropdown fit labelledby="kit-theme" value={look.theme} options={THEME_IDS.map((id) => [id, ta(`adminTheme.${id}`)])} onchange={(id) => (look.theme = id)} /></div>
  <div class="kit-choice"><span aria-hidden="true">{ta('settings.scheme')}</span><Segments label={ta('settings.scheme')} value={look.scheme} options={SCHEMES.map((id) => [id, ta(`adminScheme.${id}`)])} onchange={(id) => (look.scheme = id)} /></div>
  <div class="kit-choice"><span aria-hidden="true">{ta('settings.density')}</span><Segments label={ta('settings.density')} value={look.density} options={DENSITIES.map((id) => [id, ta(`density.${id}`)])} onchange={(id) => (look.density = id)} /></div>
  <div class="kit-choice"><span aria-hidden="true">{ta('settings.smallTabs')}</span><Segments label={ta('settings.smallTabs')} value={look.tabs} options={SMALL_TABS.map((id) => [id, ta(`smallTabs.${id}`)])} onchange={(id) => (look.tabs = id)} /></div>
</header>

<div class="kit-body" style:--kit-head="{headHeight}px">
  <nav class="kit-contents" aria-label="Pieces">
    {#each LEVELS as level (level.id)}
      <h2>{level.name}</h2>
      <ul>
        {#each contents[level.id] as piece (piece.id)}<li><a href="#{piece.id}">{piece.name}</a></li>{/each}
      </ul>
    {/each}
  </nav>
  <div class="kit-levels">
    {#each LEVELS as { id, name, Pieces } (id)}
      <section aria-labelledby="kit-{id}">
        <h2 id="kit-{id}">{name}</h2>
        <Pieces />
      </section>
    {/each}
  </div>
</div>

<style>
  :global(body) {
    color: var(--urd-color-text);
    background: var(--urd-color-bg);
    font-size: var(--urd-text-body);
  }

  .kit-head {
    position: sticky;
    top: 0;
    z-index: 20;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 20px;
    padding: 10px 24px;
    background: var(--urd-color-surface);
    box-shadow: var(--urd-shadow-menu);
  }

  .kit-choice {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  h1 {
    margin: 0 12px 0 0;
    font-size: var(--urd-text-title);
  }

  .kit-body {
    display: grid;
    grid-template-columns: 200px minmax(0, 1fr);
    gap: 32px;
    padding: 0 24px 48px;
  }

  .kit-contents {
    position: sticky;
    top: var(--kit-head);
    align-self: start;
    max-height: calc(100vh - var(--kit-head));
    padding: 16px 0;
    box-sizing: border-box;
    overflow-y: auto;
  }

  .kit-contents h2 {
    margin: 12px 0 4px;
    font-size: var(--urd-text-body);
  }

  .kit-contents ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .kit-contents a {
    display: block;
    padding: 4px 8px;
    border-radius: var(--urd-radius-control);
    color: var(--urd-color-quiet-field);
    text-decoration: none;
  }

  .kit-contents a:hover {
    color: var(--urd-color-text);
    background: var(--urd-wash-2);
  }

  .kit-levels h2 {
    margin: 28px 0 0;
    font-size: 1.5rem;
  }

  @media (max-width: 800px) {
    .kit-head {
      position: static;
      padding: 10px 16px;
    }

    .kit-body {
      grid-template-columns: minmax(0, 1fr);
      gap: 0;
      padding-inline: 16px;
    }

    .kit-contents {
      position: static;
      max-height: none;
    }

    .kit-contents ul {
      display: flex;
      flex-wrap: wrap;
    }
  }
</style>
