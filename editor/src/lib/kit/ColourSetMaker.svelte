<script>
  /* The set maker in the colour picker's Palette tab: the ten ways to make a set as tiles, the chosen way's controls, a preview and «Make the set». */
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { ICONS, CAP_ICONS } from '../icons.js';
  import ChosenTick from './ChosenTick.svelte';
  import Button from './Button.svelte';
  import ColorPicker from './ColorPicker.svelte';
  import IconButton from './IconButton.svelte';
  import Segments from './Segments.svelte';
  import TextField from './TextField.svelte';
  import { shades, matches, blend, readable, mainColours, codesIn, shuffle, nameFromPicture, READY_SETS, SHADE_KINDS, SHADE_COUNTS, MATCH_KINDS, READ_LEVELS, PICTURE_COUNTS } from '../colour-ways.js';
  import { colourCode } from '../colour-sets.js';
  import { adminIcon } from '$engine/admin-icons.js';

  /** `inUse` is the picker's colour, the start of the ways from a colour; `onmake` takes the set's name and colours; `onclose` goes back to the palette. */
  let { inUse = '#000000', onmake, onclose } = $props();
  const ed = getContext('urd-editor');

  /** The ways, from a colour first, then from pictures, from elsewhere, and the shuffle. */
  const WAYS = ['shades', 'match', 'blend', 'read', 'picture', 'sitePictures', 'codes', 'ready', 'siteColours', 'shuffle'];
  const LOCK = adminIcon('lock');
  const UNLOCK = adminIcon('unlock');
  const BACK = adminIcon('chevronLeft');
  /** Each way's drawing on its tile. */
  const WAY_ICONS = {
    shades: adminIcon('shades'),
    match: adminIcon('match'),
    blend: adminIcon('blend'),
    read: CAP_ICONS.type,
    picture: ICONS.image,
    sitePictures: adminIcon('sitePictures'),
    codes: adminIcon('number'),
    ready: adminIcon('star'),
    siteColours: CAP_ICONS.palette,
    shuffle: ICONS.shuffle,
  };

  const plain = (code) => colourCode(code)?.slice(0, 7) ?? '#000000';
  /** A colour from a picker in the maker as a code: a theme colour by its colour now, the opacity left out. */
  const codeOf = (picked) => plain(ed?.themeSwatches?.().find(([name]) => name === picked)?.[1] ?? picked);
  let way = $state(WAYS[0]);

  // The ways' own choices.
  let base = $state(plain(inUse));
  let second = $state('#ffffff');
  let shadeKind = $state(SHADE_KINDS[0]);
  let shadeCount = $state(7);
  let matchKind = $state(MATCH_KINDS[0]);
  let blendCount = $state(7);
  let level = $state(READ_LEVELS[0][1]);
  let pictureCount = $state(8);
  let picture = $state.raw(null);
  let pictureName = $state('');
  let sitePics = $state([]);
  let sitePic = $state(null);
  let codesText = $state('');
  let readyAt = $state(0);
  let siteColours = $state([]);
  let slots = $state(shuffle(Array.from({ length: 5 }, () => ({ code: '#888888', locked: false }))));

  /** The set the way gives now: its name and its colours, as the preview shows them and «Make the set» makes them. */
  const made = $derived.by(() => {
    if (way === 'shades') return { name: ta('cp.made.shades', { code: base }), colors: shades(base, shadeKind, shadeCount) };
    if (way === 'match') return { name: ta('cp.made.match', { code: base }), colors: matches(base, matchKind) };
    if (way === 'blend') return { name: ta('cp.made.blend', { from: base, to: second }), colors: blend(base, second, blendCount) };
    if (way === 'read') return { name: ta('cp.made.read', { code: base }), colors: readable(base, level), on: base };
    if (way === 'picture') return { name: pictureName || ta('cp.made.picture'), colors: picture ? mainColours(picture, pictureCount) : [] };
    if (way === 'sitePictures') return { name: nameFromPicture(sitePic) || ta('cp.made.sitePicture'), colors: picture && sitePic ? mainColours(picture, pictureCount) : [] };
    if (way === 'codes') return { name: ta('cp.made.codes'), colors: codesIn(codesText) };
    if (way === 'ready') {
      const [id, list] = READY_SETS[readyAt];
      return { name: ta(`cp.ready.${id}`), colors: list.map(([key, code]) => ({ code, name: ta(`cp.readyColour.${key}`) })) };
    }
    if (way === 'siteColours') return { name: ta('cp.made.siteColours'), colors: siteColours.map(({ code }) => ({ code })) };
    if (way === 'shuffle') return { name: ta('cp.made.shuffle'), colors: slots.map(({ code }) => ({ code })) };
    return { name: '', colors: [] };
  });

  /** A way chosen: what it reads from the site is read now. */
  function choose(id) {
    way = id;
    reading += 1;
    picture = null;
    pictureName = '';
    sitePic = null;
    if (id === 'sitePictures') ed?.readSitePictures?.().then((list) => { sitePics = list; }).catch(() => { sitePics = []; });
    if (id === 'siteColours') ed?.readSiteColours?.().then((list) => { siteColours = list; }).catch(() => { siteColours = []; });
  }

  /** A colour typed: kept where it is a code, else the field shows the one held. */
  function typed(event, held, set) {
    const code = colourCode(event.currentTarget.value);
    if (code) set(code.slice(0, 7));
    event.currentTarget.value = code ? code.slice(0, 7) : held;
  }

  let fileEl = $state(null);
  /** Counts the reads begun, so a read finished after a later one began, or after the way changed, is dropped (`after` still runs). */
  let reading = 0;
  /** A picture's pixels, read in this browser at a small size: the file stays here, read through an address of its own (a blob), and nothing is sent. */
  function readPicture(src, done, after = () => {}) {
    const ticket = ++reading;
    const finish = (pixels) => {
      after();
      if (ticket === reading) done(pixels);
    };
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 80;
      canvas.height = 80;
      const g = canvas.getContext('2d', { willReadFrequently: true });
      g.drawImage(img, 0, 0, 80, 80);
      try {
        finish(g.getImageData(0, 0, 80, 80).data);
      } catch {
        finish(null);
      }
    };
    img.onerror = () => finish(null);
    img.src = src;
  }

  function onFile(event) {
    const file = event.currentTarget.files?.[0];
    if (!file) return;
    const src = URL.createObjectURL(file);
    readPicture(src, (pixels) => {
      picture = pixels;
      pictureName = nameFromPicture(file.name);
    }, () => URL.revokeObjectURL(src));
  }

  function pickSitePicture(src) {
    sitePic = src;
    readPicture(src, (pixels) => { picture = pixels; });
  }

  function make() {
    if (made.colors.length) onmake?.({ name: made.name, colors: made.colors });
  }
</script>

<div class="kit sm">
  <!-- Back to the palette, and the way chosen by its full name -->
  <div class="sm-row">
    <IconButton quiet icon={BACK} label={ta('cp.maker.back')} onclick={onclose} />
    <span class="sm-name">{ta(`cp.way.${way}`)}</span>
  </div>
  <!-- The ten ways: a drawing over a short word each, its full name and what it does in its tooltip -->
  <div class="sm-ways" role="group" aria-label={ta('cp.maker.ways')}>
    {#each WAYS as id (id)}
      <button type="button" class="sm-way" aria-pressed={way === id} data-tip={`${ta(`cp.way.${id}`)}: ${id === 'siteColours' ? ta('cp.maker.siteHint') : ta(`cp.wayAbout.${id}`)}`} onclick={() => choose(id)}>{@html WAY_ICONS[id]}<span>{ta(`cp.wayShort.${id}`)}</span></button>
    {/each}
  </div>

    {#if way === 'shades' || way === 'match' || way === 'blend' || way === 'read'}
      <!-- The colour to start from: chosen in a picker of its own, its code typed, or the picker's colour in use -->
      <div class="sm-row">
        <ColorPicker value={base} tokens={ed?.themeSwatches?.() ?? []} label={way === 'blend' ? ta('cp.maker.from') : ta('cp.maker.colour')} newSets={false} onchange={(picked) => (base = codeOf(picked))} />
        <TextField class="sm-code" value={base} aria-label={way === 'blend' ? ta('cp.maker.from') : ta('cp.maker.colour')} spellcheck="false" onchange={(e) => typed(e, base, (c) => (base = c))} />
        <Button data-tip={ta('tip.cp.maker.inUse')} onclick={() => (base = plain(inUse))}>{ta('cp.maker.inUse')}</Button>
      </div>
    {/if}
    {#if way === 'blend'}
      <div class="sm-row">
        <ColorPicker value={second} tokens={ed?.themeSwatches?.() ?? []} label={ta('cp.maker.to')} newSets={false} onchange={(picked) => (second = codeOf(picked))} />
        <TextField class="sm-code" value={second} aria-label={ta('cp.maker.to')} spellcheck="false" onchange={(e) => typed(e, second, (c) => (second = c))} />
        <Button data-tip={ta('tip.cp.maker.inUse')} onclick={() => (second = plain(inUse))}>{ta('cp.maker.inUse')}</Button>
      </div>
    {/if}

    {#if way === 'shades'}
      <Segments wrap label={ta(`cp.way.${way}`)} value={shadeKind} options={SHADE_KINDS.map((id) => [id, ta(`cp.shade.${id}`)])} onchange={(next) => (shadeKind = next)} />
      <Segments wrap label={ta('cp.maker.count')} value={shadeCount} options={SHADE_COUNTS.map((n) => [n, n])} onchange={(next) => (shadeCount = next)} />
    {:else if way === 'match'}
      <Segments wrap label={ta(`cp.way.${way}`)} value={matchKind} options={MATCH_KINDS.map((id) => [id, ta(`cp.match.${id}`)])} onchange={(next) => (matchKind = next)} />
    {:else if way === 'blend'}
      <Segments wrap label={ta('cp.maker.count')} value={blendCount} options={SHADE_COUNTS.map((n) => [n, n])} onchange={(next) => (blendCount = next)} />
    {:else if way === 'read'}
      <Segments wrap label={ta(`cp.way.${way}`)} value={level} options={READ_LEVELS.map(([id, value]) => [value, ta(`cp.read.${id}`), ta('cp.maker.readHint')])} onchange={(next) => (level = next)} />
    {:else if way === 'picture'}
      <Button icon={ICONS.upload} data-tip={ta('cp.maker.pictureHint')} onclick={() => fileEl.click()}>{ta('cp.maker.choosePicture')}</Button>
      <input type="file" accept="image/*" hidden bind:this={fileEl} onchange={onFile} />
      <Segments wrap label={ta('cp.maker.count')} value={pictureCount} options={PICTURE_COUNTS.map((n) => [n, n])} onchange={(next) => (pictureCount = next)} />
    {:else if way === 'sitePictures'}
      {#if sitePics.length}
        <div class="sm-pics">
          {#each sitePics as src (src)}
            <button type="button" class="sm-pic pic" aria-pressed={sitePic === src} aria-label={nameFromPicture(src) ? ta('cp.maker.usePicture', { name: nameFromPicture(src) }) : ta('cp.maker.sitePicture')} onclick={() => pickSitePicture(src)}><img {src} alt="" />{#if sitePic === src}<ChosenTick small />{/if}</button>
          {/each}
        </div>
        <Segments wrap label={ta('cp.maker.count')} value={pictureCount} options={PICTURE_COUNTS.map((n) => [n, n])} onchange={(next) => (pictureCount = next)} />
      {:else}
        <span class="sm-hint">{ta('cp.maker.noPictures')}</span>
      {/if}
    {:else if way === 'codes'}
      <TextField class="sm-code" lines={3} spellcheck="false" aria-label={ta('cp.way.codes')} data-tip={ta('cp.maker.codesHint')} placeholder="#264653 #2a9d8f #e9c46a" value={codesText} oninput={(e) => (codesText = e.currentTarget.value)} />
    {:else if way === 'ready'}
      <div class="sm-chips" role="group" aria-label={ta('cp.way.ready')}>
        {#each READY_SETS as [id], i (id)}<Button pressed={readyAt === i} onclick={() => (readyAt = i)}>{ta(`cp.ready.${id}`)}</Button>{/each}
      </div>
    {:else if way === 'shuffle'}
      <div class="sm-slots">
        {#each slots as slot, i (i)}
          <div class="sm-slot">
            <span class="sm-slot-colour" style="background: {slot.code}" data-tip={slot.code}></span>
            <IconButton pressed={slot.locked} icon={slot.locked ? LOCK : UNLOCK} label={slot.locked ? ta('cp.maker.letChange', { n: i + 1 }) : ta('cp.maker.keep', { n: i + 1 })}
              onclick={() => { slots[i].locked = !slots[i].locked; }} />
          </div>
        {/each}
      </div>
      <Button icon={ICONS.shuffle} onclick={() => (slots = shuffle($state.snapshot(slots)))}>{ta('cp.maker.shuffle')}</Button>
    {/if}

    <!-- The set as it will be made -->
    {#if made.colors.length}
      <div class="sm-preview" role="img" aria-label={made.name}>
        {#each made.colors as c, i (i)}
          {#if made.on}
            <span class="sm-cell sm-cell-text" style="background: {made.on}; color: {c.code}" data-tip={c.code}>Aa</span>
          {:else}
            <span class="sm-cell" style="background: {c.code}" data-tip={c.name ? `${c.name}: ${c.code}` : c.code}></span>
          {/if}
        {/each}
      </div>
    {:else}
      <span class="sm-hint">{ta('cp.maker.empty')}</span>
    {/if}
    <Button kind="accent" disabled={!made.colors.length} onclick={make}>{ta('cp.maker.make')}</Button>
</div>

<style>
  .sm {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 8px;
  }

  .sm-name {
    flex: 1;
    min-width: 0;
    font-size: var(--urd-text-small);
    font-weight: 600;
    line-height: 1.25;
    overflow-wrap: break-word;
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }

  .sm-ways {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    grid-auto-rows: 1fr;
    gap: 3px;
  }

  .sm-way {
    min-width: 0;
    display: grid;
    justify-items: center;
    align-content: start;
    gap: 3px;
    padding: 5px 1px 4px;
    border: 1px solid var(--urd-wash-4);
    border-radius: min(var(--urd-radius-control), 12px);
    background: transparent;
    color: inherit;
    font-family: inherit;
    font-size: var(--urd-text-small);
    font-weight: 500;
    line-height: 1.15;
    text-align: center;
    overflow-wrap: break-word;
    cursor: pointer;
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }

  .sm-way:hover {
    border-color: var(--urd-color-quiet);
  }

  .sm-way :global(svg) {
    color: var(--urd-color-accent);
  }

  .sm-way[aria-pressed='true'] {
    border-color: var(--urd-color-accent);
    background: color-mix(in srgb, var(--urd-color-accent) 18%, transparent);
  }

  .sm-row {
    display: flex;
    align-items: center;
    gap: 5px;
    min-width: 0;
  }

  .sm-row :global(.cp-swatch) {
    flex: none;
    width: var(--urd-control);
  }

  .sm-row > :global(.btn) {
    flex: none;
  }

  .sm :global(.sm-code) {
    font-family: var(--urd-font-mono);
    font-variant-numeric: tabular-nums;
  }

  .sm-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }

  .sm-hint {
    font-size: var(--urd-text-small);
    line-height: 1.35;
    color: var(--urd-color-quiet);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }

  .sm-pics {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 8px;
    padding: 4px;
  }

  .sm-pic {
    padding: 0;
    aspect-ratio: 4 / 3;
    border: 1px solid var(--urd-wash-4);
    border-radius: min(var(--urd-radius-control), 5px);
    background: var(--urd-shade-2);
    cursor: pointer;
  }

  .sm-pic img {
    display: block;
    width: 100%;
    height: 100%;
    border-radius: inherit;
    object-fit: cover;
  }

  .sm-slots {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 3px;
  }

  .sm-slot {
    display: grid;
    gap: 3px;
    justify-items: center;
  }

  .sm-slot-colour {
    width: 100%;
    height: 40px;
    border-radius: min(var(--urd-radius-control), 4px);
    border: 1px solid var(--urd-wash-4);
  }

  .sm-preview {
    display: grid;
    grid-template-columns: repeat(13, minmax(0, 1fr));
    gap: 2px;
  }

  .sm-cell {
    aspect-ratio: 1;
    border-radius: 3px;
    border: 1px solid var(--urd-wash-4);
  }

  .sm-cell-text {
    display: grid;
    place-items: center;
    font-size: var(--urd-text-small);
    font-weight: 700;
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }
</style>
