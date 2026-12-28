<script>
  /* A scene in a page of its own: the canvas's (`canvas`), with the site's stylesheet and the engine's, or the stage's round it (`stage`), with the admin's. */
  import { getContext } from 'svelte';
  import { addressOf } from './look.js';
  /** @type {{scene: string, show?: Record<string, string>, on?: 'canvas'|'stage', height: number, name: string}} `show` is what the scene shows, its phone view among it */
  let { scene, show = {}, on = 'canvas', height, name } = $props();
  const look = getContext('kit-look');
  const src = $derived(`./${on}.html${addressOf(look)}&${new URLSearchParams({ scene, ...show })}`);
</script>

<iframe {src} title={name} loading="lazy" class:phone={show.view === 'phone' && on === 'canvas'} style:height="{height}px"></iframe>

<style>
  iframe {
    display: block;
    width: 100%;
    border: 0;
    border-radius: var(--urd-radius-float);
  }

  .phone {
    max-width: 390px;
  }
</style>
