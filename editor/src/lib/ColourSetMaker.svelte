<script>
  /* The set maker in the colour picker's Palette tab: the ten ways to make a set as tiles, the chosen way's controls, a preview and «Make the set». */
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { ICONS, CAP_ICONS } from './icons.js';
  import ChosenTick from './ChosenTick.svelte';
  import ColorPicker from './ColorPicker.svelte';
  import { shades, matches, blend, readable, mainColours, codesIn, shuffle, nameFromPicture, READY_SETS, SHADE_KINDS, SHADE_COUNTS, MATCH_KINDS, READ_LEVELS, PICTURE_COUNTS } from './colour-ways.js';
  import { colourCode } from './colour-sets.js';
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

  /** A picture's pixels, read in this browser at a small size: the file stays here, read through an address of its own (a blob), and nothing is sent. */
  /** Counts the reads begun, so a read finished after a later one began, or after the way changed, is dropped (`after` still runs). */
  let reading = 0;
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

<div class="sm">
  <!-- Back to the palette, and the way chosen by its full name -->
  <div class="sm-row">
    <button type="button" class="sm-back" data-tip={ta('cp.maker.back')} aria-label={ta('cp.maker.back')} onclick={onclose}>{@html BACK}</button>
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
        <input class="sm-field" value={base} aria-label={way === 'blend' ? ta('cp.maker.from') : ta('cp.maker.colour')} spellcheck="false" onchange={(e) => typed(e, base, (c) => (base = c))} />
        <button type="button" class="sm-btn sm-btn-small" data-tip={ta('tip.cp.maker.inUse')} onclick={() => (base = plain(inUse))}>{ta('cp.maker.inUse')}</button>
      </div>
    {/if}
    {#if way === 'blend'}
      <div class="sm-row">
        <ColorPicker value={second} tokens={ed?.themeSwatches?.() ?? []} label={ta('cp.maker.to')} newSets={false} onchange={(picked) => (second = codeOf(picked))} />
        <input class="sm-field" value={second} aria-label={ta('cp.maker.to')} spellcheck="false" onchange={(e) => typed(e, second, (c) => (second = c))} />
        <button type="button" class="sm-btn sm-btn-small" data-tip={ta('tip.cp.maker.inUse')} onclick={() => (second = plain(inUse))}>{ta('cp.maker.inUse')}</button>
      </div>
    {/if}

    {#if way === 'shades'}
      <div class="sm-seg" role="group" aria-label={ta(`cp.way.${way}`)}>
        {#each SHADE_KINDS as id (id)}<button type="button" aria-pressed={shadeKind === id} onclick={() => (shadeKind = id)}>{ta(`cp.shade.${id}`)}</button>{/each}
      </div>
      <div class="sm-seg" role="group" aria-label={ta('cp.maker.count')}>
        {#each SHADE_COUNTS as n (n)}<button type="button" aria-pressed={shadeCount === n} onclick={() => (shadeCount = n)}>{n}</button>{/each}
      </div>
    {:else if way === 'match'}
      <div class="sm-seg sm-seg-three" role="group" aria-label={ta(`cp.way.${way}`)}>
        {#each MATCH_KINDS as id (id)}<button type="button" aria-pressed={matchKind === id} onclick={() => (matchKind = id)}>{ta(`cp.match.${id}`)}</button>{/each}
      </div>
    {:else if way === 'blend'}
      <div class="sm-seg" role="group" aria-label={ta('cp.maker.count')}>
        {#each SHADE_COUNTS as n (n)}<button type="button" aria-pressed={blendCount === n} onclick={() => (blendCount = n)}>{n}</button>{/each}
      </div>
    {:else if way === 'read'}
      <div class="sm-seg" role="group" aria-label={ta(`cp.way.${way}`)} data-tip={ta('cp.maker.readHint')}>
        {#each READ_LEVELS as [id, value] (id)}<button type="button" aria-pressed={level === value} onclick={() => (level = value)}>{ta(`cp.read.${id}`)}</button>{/each}
      </div>
    {:else if way === 'picture'}
      <label class="field-frame sm-file" data-tip={ta('cp.maker.pictureHint')}>{ta('cp.maker.choosePicture')}<input type="file" accept="image/*" onchange={onFile} /></label>
      <div class="sm-seg" role="group" aria-label={ta('cp.maker.count')}>
        {#each PICTURE_COUNTS as n (n)}<button type="button" aria-pressed={pictureCount === n} onclick={() => (pictureCount = n)}>{n}</button>{/each}
      </div>
    {:else if way === 'sitePictures'}
      {#if sitePics.length}
        <div class="sm-pics">
          {#each sitePics as src (src)}
            <button type="button" class="sm-pic pic" aria-pressed={sitePic === src} aria-label={nameFromPicture(src) ? ta('cp.maker.usePicture', { name: nameFromPicture(src) }) : ta('cp.maker.sitePicture')} onclick={() => pickSitePicture(src)}><img {src} alt="" />{#if sitePic === src}<ChosenTick small />{/if}</button>
          {/each}
        </div>
        <div class="sm-seg" role="group" aria-label={ta('cp.maker.count')}>
          {#each PICTURE_COUNTS as n (n)}<button type="button" aria-pressed={pictureCount === n} onclick={() => (pictureCount = n)}>{n}</button>{/each}
        </div>
      {:else}
        <span class="sm-hint">{ta('cp.maker.noPictures')}</span>
      {/if}
    {:else if way === 'codes'}
      <textarea class="sm-text" rows="3" spellcheck="false" aria-label={ta('cp.way.codes')} data-tip={ta('cp.maker.codesHint')} placeholder="#264653 #2a9d8f #e9c46a" bind:value={codesText}></textarea>
    {:else if way === 'ready'}
      <div class="sm-chips" role="group" aria-label={ta('cp.way.ready')}>
        {#each READY_SETS as [id], i (id)}<button type="button" class="sm-chip" aria-pressed={readyAt === i} onclick={() => (readyAt = i)}>{ta(`cp.ready.${id}`)}</button>{/each}
      </div>
    {:else if way === 'shuffle'}
      <div class="sm-slots">
        {#each slots as slot, i (i)}
          <div class="sm-slot">
            <span class="sm-slot-colour" style="background: {slot.code}" data-tip={slot.code}></span>
            <button type="button" class="sm-lock" aria-pressed={slot.locked}
              data-tip={slot.locked ? ta('cp.maker.letChange', { n: i + 1 }) : ta('cp.maker.keep', { n: i + 1 })}
              aria-label={slot.locked ? ta('cp.maker.letChange', { n: i + 1 }) : ta('cp.maker.keep', { n: i + 1 })}
              onclick={() => { slots[i].locked = !slots[i].locked; }}>{@html slot.locked ? LOCK : UNLOCK}</button>
          </div>
        {/each}
      </div>
      <button type="button" class="sm-btn" onclick={() => (slots = shuffle($state.snapshot(slots)))}>{@html ICONS.shuffle}<span>{ta('cp.maker.shuffle')}</span></button>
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
    <button type="button" class="sm-btn sm-make" disabled={!made.colors.length} onclick={make}>{ta('cp.maker.make')}</button>
</div>

<style>
  .sm {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 7px;
  }

  .sm-back {
    flex: none;
    width: 26px;
    height: 26px;
    display: grid;
    place-items: center;
    padding: 0;
    border: 1px solid var(--urd-color-edge);
    border-radius: 6px;
    background: var(--urd-shade-2);
    color: inherit;
    cursor: pointer;
  }

  .sm-back:hover {
    border-color: var(--urd-color-quiet);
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
    border-radius: 6px;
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
    width: 26px;
    height: 26px;
  }

  .sm-field,
  .sm-text {
    flex: 1;
    min-width: 0;
    box-sizing: border-box;
    padding: 0 7px;
    font: var(--urd-text-small)/1.3 var(--urd-font-mono);
    color: inherit;
    background: var(--urd-color-well);
    border: 1px solid var(--urd-color-edge);
    box-shadow: var(--urd-shadow-sunk);
    border-radius: 6px;
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    font-variant-numeric: tabular-nums;
  }

  .sm-field {
    height: 26px;
  }

  .sm-text {
    padding: 6px 7px;
    resize: vertical;
  }

  .sm-seg,
  .sm-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 2px;
  }

  .sm-seg {
    padding: 2px;
    background: var(--urd-shade-2);
    --urd-color-quiet: var(--urd-color-quiet-chosen);
    border: 1px solid var(--urd-wash-3);
    border-radius: 8px;
  }

  .sm-seg button {
    flex: 1 1 0;
    min-width: max-content;
    height: 22px;
    padding: 0 6px;
    border: 0;
    border-radius: 6px;
    background: transparent;
    color: var(--urd-color-quiet);
    font-family: inherit;
    font-size: var(--urd-text-small);
    cursor: pointer;
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }

  .sm-seg-three button {
    flex: 1 0 30%;
  }

  .sm-seg button[aria-pressed='true'],
  .sm-lock[aria-pressed='true'] {
    --urd-line: currentColor;
    --urd-line-in: -4px;
    background: var(--urd-color-accent);
    color: var(--urd-color-accent-text);
  }

  .sm-chips {
    gap: 4px;
  }

  .sm-chip {
    min-height: 22px;
    padding: 2px 8px;
    border: 1px solid var(--urd-wash-4);
    border-radius: 999px;
    background: transparent;
    color: inherit;
    font-family: inherit;
    font-size: var(--urd-text-small);
    cursor: pointer;
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }

  .sm-chip[aria-pressed='true'] {
    border-color: var(--urd-color-accent);
    background: color-mix(in srgb, var(--urd-color-accent) 18%, transparent);
  }

  .sm-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    height: 26px;
    padding: 0 9px;
    border: 1px solid var(--urd-color-edge);
    border-radius: 6px;
    background: var(--urd-shade-2);
    color: inherit;
    font-family: inherit;
    font-size: var(--urd-text-small);
    font-weight: 500;
    cursor: pointer;
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }


  .sm-btn-small {
    flex: none;
    padding: 0 7px;
  }

  .sm-make {
    --urd-line: currentColor;
    --urd-line-in: -4px;
    background: var(--urd-color-accent);
    border-color: transparent;
    color: var(--urd-color-accent-text);
  }

  .sm-make:hover:not(:disabled) {
    background: var(--urd-color-accent-hover);
  }

  .sm-btn:disabled {
    opacity: 0.45;
    cursor: default;
  }

  /* The file field is drawn by its label, which takes the hidden field's focus line as a button does */
  .sm-file {
    --frame-line: 2px;
    position: relative;
    display: grid;
    place-items: center;
    height: 28px;
    border: 1px dashed var(--urd-color-edge);
    border-radius: 6px;
    font-size: var(--urd-text-small);
    cursor: pointer;
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }

  .sm-file input {
    position: absolute;
    inset: 0;
    opacity: 0;
    cursor: pointer;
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
    border-radius: 5px;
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
    border-radius: 4px;
    border: 1px solid var(--urd-wash-4);
  }

  .sm-lock {
    width: 22px;
    height: 22px;
    display: grid;
    place-items: center;
    padding: 0;
    border: 1px solid var(--urd-color-edge);
    border-radius: 5px;
    background: var(--urd-shade-2);
    color: inherit;
    cursor: pointer;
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
