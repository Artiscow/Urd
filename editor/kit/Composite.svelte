<script>
  /* The kit's third level: what is built from the controls and the rows, the pickers, a window's frame, the tooltip and the help among them. */
  import { setContext } from 'svelte';
  import { toggleHintCard } from '$engine/hint.js';
  import { ICONS } from '../src/lib/icons.js';
  import ColorPicker from '../src/lib/ColorPicker.svelte';
  import DatePicker from '../src/lib/DatePicker.svelte';
  import FloatWindow from '../src/lib/FloatWindow.svelte';
  import GlyphPicker from '../src/lib/GlyphPicker.svelte';
  import MarkPicker from '../src/lib/MarkPicker.svelte';
  import EmptyState from '../src/lib/rows/EmptyState.svelte';
  import ErrorLine from '../src/lib/rows/ErrorLine.svelte';
  import IconButton from '../src/lib/rows/IconButton.svelte';
  import { iconSvg } from '$engine/icons.js';
  import Piece from './Piece.svelte';
  import State from './State.svelte';
  import { SWATCHES } from './stand-in.svelte.js';

  setContext('kit-level', 'composite');

  let opener = $state(null);
  const HELP = { title: 'Space', lines: ['The room between the edge of the section and what stands in it.', 'On a phone it is never more than a sixth of the width.'] };
</script>

<Piece name="Date picker" from="lib/DatePicker.svelte">
  <State name="With no date" value="">{#snippet children(v, set)}<DatePicker value={v} onchange={set} />{/snippet}</State>
  <State name="With a date" value="2026-12-05">{#snippet children(v, set)}<DatePicker value={v} onchange={set} />{/snippet}</State>
  <State name="With a date and a time" value="2026-12-05T18:00">{#snippet children(v, set)}<DatePicker time value={v} onchange={set} />{/snippet}</State>
</Piece>

<Piece name="Colour picker" from="lib/ColorPicker.svelte">
  <State name="With no colour" value="">{#snippet children(v, set)}<span><ColorPicker value={v} tokens={SWATCHES} label="Background" allowClear onchange={set} /></span>{/snippet}</State>
  <State name="With a colour from the theme" value="accent">{#snippet children(v, set)}<span><ColorPicker value={v} tokens={SWATCHES} label="Background" allowClear onchange={set} /></span>{/snippet}</State>
  <State name="With a colour of its own" value="#c81d25">{#snippet children(v, set)}<span><ColorPicker value={v} tokens={SWATCHES} label="Background" allowClear onchange={set} /></span>{/snippet}</State>
</Piece>

<Piece name="Icon and character picker" from="lib/GlyphPicker.svelte">
  <State name="With a character" value={{ glyph: '★' }}>{#snippet children(v, set)}<GlyphPicker value={v.glyph ?? '★'} icon={v.icon ?? null} label="Icon" onpick={(glyph) => set({ glyph })} onicon={(icon) => set({ icon })} />{/snippet}</State>
  <State name="With an icon" value={{ icon: 'calendar' }}>{#snippet children(v, set)}<GlyphPicker value={v.glyph ?? '★'} icon={v.icon ?? null} label="Icon" onpick={(glyph) => set({ glyph })} onicon={(icon) => set({ icon })} />{/snippet}</State>
</Piece>

<Piece name="Mark picker" from="lib/MarkPicker.svelte">
  <State name="With an icon" value="calendar">
    {#snippet children(v, set)}<span><MarkPicker iconsOnly icon={v} klass="lbtn-mark" label="Icon" onpick={(mark) => set(mark.icon)}>{#if v}{@html iconSvg(v)}{/if}</MarkPicker></span>{/snippet}
  </State>
  <State name="With no icon" value="">
    {#snippet children(v, set)}<span><MarkPicker iconsOnly icon={v} klass="lbtn-mark" label="Icon" onpick={(mark) => set(mark.icon)}>{#if v}{@html iconSvg(v)}{/if}</MarkPicker></span>{/snippet}
  </State>
</Piece>

<Piece name="Window" from="lib/FloatWindow.svelte">
  <State name="Opened by a press, moved by its head" value={{ open: false, place: null }}>
    {#snippet children(v, set)}
      <button type="button" class="ghost action" bind:this={opener} aria-expanded={v.open} onclick={() => set({ ...v, open: !v.open })}>Open window</button>
      {#if v.open}
        <FloatWindow label="Drafts" place={v.place ?? { left: 340, top: 120 }} onmove={(place) => set({ ...v, place })}>
          {#snippet head()}<strong style="flex: 1">Drafts</strong><IconButton icon={ICONS.cross} label="Close" size="sm" quiet onclick={() => { set({ ...v, open: false }); opener?.focus(); }} />{/snippet}
          <div class="panel-body" style="padding: 0 0.7rem 0.7rem"><EmptyState text="Nothing is waiting to be published." /></div>
        </FloatWindow>
      {/if}
    {/snippet}
  </State>
</Piece>

<Piece name="Tooltip" from="tip.js, in the engine">
  <State name="On an icon, at rest and with the keyboard"><IconButton icon={ICONS.undo} label="Undo · Ctrl+Z" /></State>
  <State name="On a worded button, its shortcut alone"><button type="button" class="ghost action" data-tip="Ctrl+S">Save to drafts</button></State>
  <State name="As wide as it gets"><button type="button" class="ghost action" data-tip="The page follows the colours of the site again, and its own colours are gone.">Follow site</button></State>
</Piece>

<Piece name="Help card" from="hint.js, in the engine">
  <State name="Opened by a press"><button type="button" class="ghost action" onclick={(e) => toggleHintCard(e.currentTarget, HELP)}>What is this?</button></State>
</Piece>

<Piece name="Empty state" from="lib/rows/EmptyState.svelte">
  <State name="With words alone"><EmptyState text="Nothing published yet." /></State>
  <State name="With the button that adds the first"><EmptyState text="No events yet." action="New event" onaction={() => {}} /></State>
</Piece>

<Piece name="Error line" from="lib/rows/ErrorLine.svelte">
  <State name="An error"><ErrorLine polite text="The address is used by another page. Choose another." /></State>
  <State name="A warning"><ErrorLine tone="warn" text="The page is hidden, so the link opens nothing." /></State>
  <State name="A note"><ErrorLine tone="note" text="The change shows once the site is published." /></State>
</Piece>
