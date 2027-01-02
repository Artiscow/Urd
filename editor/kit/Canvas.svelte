<script>
  /* The pieces drawn on the canvas and over it. The engine's stand in scenes with the engine's own stylesheet, the editor's over a stage of their own. */
  import { setContext } from 'svelte';
  import Handle from '../src/lib/kit/Handle.svelte';
  import Frame from './Frame.svelte';
  import Piece from './Piece.svelte';
  import State from './State.svelte';

  setContext('kit-level', 'canvas');

  const FORMS = [['groups', 'Every group'], ['full', 'Every action'], ['panels', 'Essentials'], ['short', 'Minimal']];
  const PHONE = { view: 'phone' };
</script>

{#snippet scene(name, height, scene, show, on)}
  <State {name} bare><Frame {name} {height} {scene} {show} {on} /></State>
{/snippet}

<Piece name="Bar over an element" from="block-bar.js, in the engine">
  {#each FORMS as [form, name] (form)}{@render scene(name, 116, 'block-bar', { form })}{/each}
  {@render scene('On an image', 184, 'block-bar', { form: 'panels', type: 'image' })}
  {@render scene('On a calendar', 120, 'block-bar', { type: 'calendar' })}
  {@render scene('In the phone view', 116, 'block-bar', PHONE)}
  {@render scene('Pinned in the phone view', 116, 'block-bar', { ...PHONE, pinned: '1' })}
  {@render scene('Every look', 1360, 'block-bar-looks')}
  {@render scene('Every size', 440, 'block-bar-sizes')}
</Piece>

<Piece name="Bar on a section" from="section-bar.js, in the engine">
  {#each FORMS as [form, name] (form)}{@render scene(name, 124, 'section-bar', { form })}{/each}
  {@render scene('A section that takes another card', 124, 'section-bar', { item: 'Card' })}
  {@render scene('In the phone view', 124, 'section-bar', PHONE)}
  {@render scene('Showing its phone layout', 124, 'handoff')}
</Piece>

<Piece name="Bar over several elements" from="set-bar.js, in the engine">
  {@render scene('Three or more', 80, 'set-bar', { n: '3' })}
  {@render scene('Two', 80, 'set-bar', { n: '2' })}
  {@render scene('In the phone view', 80, 'phone-set-bar', PHONE)}
</Piece>

<Piece name="Menu on the canvas" from="canvas-menu.js, in the engine">
  {@render scene('An element\'s', 600, 'block-bar', { open: '1' })}
  {@render scene('With the menu beside a row', 600, 'block-bar', { open: '1', beside: 'canvas.ctx.align' })}
  {@render scene('On a calendar, with its help', 600, 'block-bar', { open: '1', type: 'calendar', help: '1' })}
  {@render scene('A section\'s', 490, 'section-bar', { open: '1' })}
</Piece>

<Piece name="Text strip" from="lib/TextStrip.svelte">
  {@render scene('A heading', 260, 'text', {}, 'stage')}
  {@render scene('See-through', 260, 'text', { see: '1' }, 'stage')}
  {@render scene('Its levels open', 480, 'text', { open: 'level' }, 'stage')}
  {@render scene('Its fonts open', 400, 'text', { open: 'font' }, 'stage')}
  {@render scene('«Insert» open', 340, 'text', { open: 'insert' }, 'stage')}
  {@render scene('Every tool a mark', 200, 'text', { width: '1000' }, 'stage')}
  {@render scene('The names cut', 200, 'text', { width: '940' }, 'stage')}
  {@render scene('With «⋯»', 200, 'text', { width: '720' }, 'stage')}
  {@render scene('At its narrowest, with «⋯» open', 540, 'text', { width: '440', open: 'more' }, 'stage')}
  {@render scene('Folded', 200, 'text', { open: 'fold' }, 'stage')}
</Piece>

<Piece name="Text tools over the text" from="lib/TextToolbar.svelte">
  {@render scene('In two rows', 260, 'text', { over: '1' }, 'stage')}
</Piece>

<Piece name="Bars beside the phone" from="lib/CanvasBar.svelte">
  {@render scene('A section\'s and an element\'s', 320, 'bars', PHONE, 'stage')}
  {@render scene('With the element\'s menu', 780, 'bars', { ...PHONE, open: '1' }, 'stage')}
  {@render scene('The menu\'s sizes', 220, 'nav', PHONE, 'stage')}
</Piece>

<Piece name="Handles on an element" from="block-handles.js, in the engine">
  {@render scene('Sized both ways', 130, 'handles')}
  {@render scene('Sized across alone', 130, 'handles', { sides: '1' })}
  {@render scene('While it is sized', 150, 'handles', { sizing: '1' })}
  {@render scene('In the phone view', 130, 'handles', PHONE)}
</Piece>

<Piece name="Grip between two sections" from="seam-grip.js, in the engine">
  {@render scene('At rest', 210, 'seam')}
  {@render scene('With the mouse near', 210, 'seam', { near: '1' })}
  {@render scene('While it is dragged', 210, 'seam', { drag: '1' })}
  {@render scene('Under the last section', 160, 'seam', { of: 'above', near: '1' })}
  {@render scene('In the phone view', 210, 'seam', { ...PHONE, drag: '1' })}
</Piece>

<Piece name="Bands over a section's space" from="space-band.js, in the engine">
  {@render scene('While it is set', 130, 'space')}
</Piece>

<Piece name="Handle" from="lib/kit/Handle.svelte">
  <State name="Corners and edges of an image">
    <div class="picture">
      {#each [['0%', '0%'], ['100%', '0%'], ['100%', '100%'], ['0%', '100%']] as [left, top] (left + top)}<button type="button" class="hold" style:left style:top aria-label="Corner"><Handle /></button>{/each}
      <button type="button" class="hold" style:left="50%" style:top="0%" aria-label="Top edge"><Handle kind="edge" /></button>
      <button type="button" class="hold" style:left="0%" style:top="50%" aria-label="Left edge"><Handle kind="edge" upright /></button>
    </div>
  </State>
  <State name="A selected point">
    <div class="picture"><button type="button" class="hold" style:left="50%" style:top="50%" aria-label="Point 1"><Handle selected /></button></div>
  </State>
  <State name="Beside the page">
    <div class="picture stage"><button type="button" class="hold" style:left="50%" style:top="50%" aria-label="Width of the page"><Handle kind="pill" /></button></div>
  </State>
</Piece>

<Piece name="Dropdown on the canvas" from="dropdown.js, in the engine">
  {@render scene('Closed', 110, 'dropdown')}
  {@render scene('Open', 200, 'dropdown', { open: '1' })}
</Piece>

<Piece name="Help card on the canvas" from="hint.js, in the engine">
  {@render scene('Open', 190, 'help')}
</Piece>

<Piece name="Colour picker on the canvas" from="color-picker.js, in the engine">
  {@render scene('Open', 460, 'colour')}
</Piece>

<style>
  .picture {
    position: relative;
    height: 110px;
    margin: 14px;
    background: linear-gradient(#a9cfe8, #cfe3ee 45%, #7fb663 45%, #3f8a3d);
  }

  .picture.stage {
    margin: 0;
    background: var(--urd-color-stage);
  }

  .hold {
    position: absolute;
    display: grid;
    place-content: center;
    width: 30px;
    height: 30px;
    padding: 0;
    border: 0;
    background: none;
    box-shadow: none;
    transform: translate(-50%, -50%);
  }
</style>
