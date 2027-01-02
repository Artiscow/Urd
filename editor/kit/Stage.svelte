<script>
  /* The stage with a page on its canvas, for the pieces the editor lays over it. */
  import { setContext } from 'svelte';
  import CanvasBar from '../src/lib/CanvasBar.svelte';
  import TextStrip from '../src/lib/TextStrip.svelte';
  import TextToolbar from '../src/lib/TextToolbar.svelte';
  import { SWATCHES, standIn } from './stand-in.svelte.js';

  /** @type {{phone?: boolean, room?: number, over?: boolean, see?: boolean, width?: number}} `room` is the free page over the words, in px, and `over` and `see` are the text tools' choices */
  // `width` is how wide the strip stands, in px, 0 for the whole stage.
  let { phone = false, room = 20, over = false, see = false, width = 0 } = $props();
  let stage = $state(null);
  let canvas = $state(null);

  const site = standIn();
  site.siteDraft.nav = { variant: 'classic', logo: { type: 'text', text: 'Urd' }, style: { textSize: 16, padY: 14 } };

  setContext('urd-editor', {
    ...site,
    get iframeEl() { return canvas; },
    get frameWrapEl() { return stage; },
    get viewMode() { return phone ? 'mobile' : 'screen'; },
    themeSwatches: () => SWATCHES,
    readableOn: () => '#ffffff',
    scale: 1,
    chromeVisible: true,
    looking: false,
    get textStrip() { return !over; },
    get textEditor() { return see ? 'see' : 'solid'; },
    ownStepNext() {},
    edits: 0,
    restores: 0,
    sections: [{ id: 'section', blocks: [{ id: 'words', type: 'text', props: { html: '<h1>Come and join us</h1>' } }, { id: 'button', type: 'button', props: { text: 'Join us' } }] }],
    blockLabel: () => 'Button',
    showFold() {},
  });
</script>

<div class="stage-ground" bind:this={stage}>
  <div class="stage-page scene-page" class:phone data-canvas bind:this={canvas}>
    <nav data-part="nav">Urd</nav>
    <section data-part="section" style:padding-top="{room}px">
      <h1><span data-part="words">Come and join us</span></h1>
      <span class="scene-button" data-part="button">Join us</span>
    </section>
  </div>
</div>
<div class="strip-room" style:width={width ? `${width}px` : null}><TextStrip /></div>
<TextToolbar />
<CanvasBar />

<style>
  .stage-ground {
    height: 100vh;
    padding: 16px;
    box-sizing: border-box;
    overflow: hidden;
    background: var(--urd-color-stage);
  }

  .strip-room {
    position: absolute;
    inset: 0 0 auto;
  }

  .stage-page {
    height: 100%;
    border-radius: 8px;
    overflow: hidden;
  }

  .stage-page.phone {
    width: 230px;
  }

  nav {
    padding: 14px 20px;
    font: 700 20px/1.2 system-ui, sans-serif;
  }

  section {
    padding: 20px;
  }

  h1 {
    margin: 0 0 16px;
    font: 700 26px/1.2 system-ui, sans-serif;
    color: inherit;
  }

  .scene-button {
    width: fit-content;
  }
</style>
