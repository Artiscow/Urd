<script>
  /**
   * The colour picker: Theme, Custom and Palette tabs, the site's colour sets under them.
   * Its value is a hex code or a theme colour's name, which follows the theme.
   */
  import { getContext, tick } from 'svelte';
  import { rowMotion } from '../motion.svelte.js';
  import { ta } from '$engine/i18n.js';
  import ChosenTick from './ChosenTick.svelte';
  import Button from './Button.svelte';
  import IconButton from './IconButton.svelte';
  import NumberField from './NumberField.svelte';
  import PopUp from './PopUp.svelte';
  import Segments from './Segments.svelte';
  import Tabs from './Tabs.svelte';
  import TextField from './TextField.svelte';
  import { ICONS } from '../icons.js';
  import { pressThenHome } from '../focus-home.js';
  import { followPointer } from '../follow-pointer.js';
  import { colourGrid, GRID_HUES, GRID_STRENGTHS, pickerStart } from '../colour-grid.js';
  import { setsOf, newSetId, colourCode, SET_LIMITS } from '../colour-sets.js';
  import ColourSetMaker from './ColourSetMaker.svelte';
  import { adminIcon } from '$engine/admin-icons.js';

  /** `newSets` false leaves «+ New set» out: a picker inside the set maker picks from the sets but makes none; `opaque` hides the opacity. */
  // `trigger` draws what opens the picker in the swatch's place, from the press, and the colour with its name; `wide` gives the swatch the width it stands in.

  // `none`, as { label, pick }, is a button at the card's top that takes the colour away.
  let { value = '#000000', tokens = [], label = ta('cp.pickColor'), onchange, newSets = true, opaque = false, wide = false, trigger: drawn = undefined, none = undefined } = $props();
  const ed = getContext('urd-editor');

  /** The site's sets, the live set gathered at each opening, the set open under the grid (LIVE, a key no set's id can be), and whether it is being changed. */
  const LIVE = ':live';
  const sets = $derived(ed?.siteDraft ? setsOf(ed.siteDraft.theme) : []);
  let onSite = $state([]);
  /** Counts the openings, so an answer to an earlier one changes nothing. */
  let asked = 0;
  let openSet = $state(LIVE);
  let changing = $state(false);
  /** The set shown: the one pressed, or the live set where the one pressed has gone (an undo took it away). */
  const opened = $derived(sets.find((set) => set.id === openSet) ?? null);
  const showing = $derived(openSet === null ? null : openSet === LIVE || opened ? openSet : LIVE);
  /** The name typed, held apart from the stored name while it is typed, so the field never jumps under the caret. */
  let nameText = $state('');
  let nameField = $state(null);
  let liveChip = $state(null);
  let pencil = $state(null);
  /** Whether «+» has something to add: a colour the set lacks, and room for it. */
  const canAdd = $derived(Boolean(opened) && opened.colors.length < SET_LIMITS.colours && !opened.colors.some((c) => c.code === colourCode(hexText)));
  function toggleSet(id) {
    openSet = showing === id ? null : id;
    changing = false;
  }
  /** Enter in the name field: the name kept, the field and the bins put away, the focus back on the pencil. */
  async function nameKey(event) {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    changing = false;
    await tick();
    pencil?.focus();
  }
  /** The pencil: the name field and the colours' bins, the focus in the name field. */
  async function startChanging(on) {
    changing = on;
    if (!on || !opened) return;
    nameText = opened.name;
    await tick();
    nameField?.focus();
  }
  /** The set maker standing in the palette's place, opened by «+ New set». */
  let making = $state(false);
  /** A set made in the maker: added in one undo step, the maker closed and the set open under the row. */
  function madeSet({ name, colors }) {
    const id = newSetId(sets);
    if (ed?.addColourSet?.({ id, name, colors })) {
      making = false;
      openSet = id;
      changing = false;
    }
  }
  /** The set deleted, the focus on «On this site», which opens. */
  async function deleteSet(set) {
    ed?.deleteColourSet?.(set.id);
    openSet = LIVE;
    changing = false;
    await tick();
    liveChip?.focus();
  }
  /** A colour taken out, the focus left on the set's pencil rather than on nothing. */
  async function takeOut(set, i) {
    ed?.removeSetColour?.(set.id, i);
    await tick();
    pencil?.focus();
  }

  const RECENT_KEY = 'urd-recent-colors';
  const SAVED_KEY = 'urd-saved-colors';
  const FORMAT_KEY = 'urd-colour-format';

  /** A theme colour's name in the admin's language, its token where Urd has no words for it. */
  const TOKEN_WORDS = { bg: 'color.bg', surface: 'color.surface', text: 'color.text', accent: 'color.accent', 'accent-text': 'palette.accentText' };
  const tokenName = (name) => (TOKEN_WORDS[name] ? ta(TOKEN_WORDS[name]) : name);

  /** The palette's strength on view, kept in this browser (lib/colour-grid.js). */
  const STRENGTH_KEY = 'urd-colour-strength';
  let strength = $state(GRID_STRENGTHS[0]);
  const grid = $derived(colourGrid(strength));

  /** The tabs, Theme only where the picker has the theme's colours. */
  const tabs = $derived(tokens.length ? ['theme', 'custom', 'palette'] : ['custom', 'palette']);
  let tab = $state('custom');
  /** The tab chosen, kept in this browser, so every picker opens on it where it has that tab (pickerStart). */
  const TAB_KEY = 'urd-colour-tab';
  function setTab(id) {
    tab = id;
    try {
      localStorage.setItem(TAB_KEY, id);
    } catch {
      // Without storage the picker opens on the tab its colour comes from.
    }
  }
  /** The numbers' format on the Custom tab. */
  const FORMATS = ['hex', 'rgb', 'hsl'];
  const CHANNEL_MAX = { rgb: [255, 255, 255], hsl: [360, 100, 100] };
  let format = $state('hex');

  const uid = $props.id();

  /** The display color: a token name is looked up among the theme dots. */
  const displayHex = () => {
    const token = tokens.find(([name]) => name === value);
    return token ? token[1] : value;
  };
  const linkedToken = () => tokens.find(([name]) => name === value)?.[0] ?? null;

  let recent = $state([]);
  let saved = $state([]);
  let openedWith = '';
  let lastPickedHex = '';

  let rootEl = $state(null);
  let pop = $state(null);
  let saveEl = $state(null);
  /** Whether this picker stands inside another picker's card (the set maker's), which its own then stands beside. */
  const inCard = $derived(Boolean(rootEl?.parentElement?.closest('.pop')));

  // HSV state while the picker is open (a = alpha 0..1)
  let h = $state(0);
  let s = $state(0);
  let v = $state(1);
  let a = $state(1);
  let hexText = $state('#000000');

  function hexToRgb(hex) {
    // A short hex (#f00, #f008) is its digits doubled.
    const full = String(hex).trim().replace(/^#?([0-9a-f]{3,4})$/i, (_, short) => short.replace(/./g, '$&$&'));
    const m = /^#?([0-9a-f]{6})([0-9a-f]{2})?$/i.exec(full);
    if (!m) return null;
    const n = parseInt(m[1], 16);
    const alpha = m[2] ? parseInt(m[2], 16) / 255 : 1;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255, alpha];
  }

  const rgbToHex = (r, g, b) =>
    '#' + [r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('');

  function rgbToHsv(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const d = max - min;
    let hue = 0;
    if (d) {
      if (max === r) hue = ((g - b) / d) % 6;
      else if (max === g) hue = (b - r) / d + 2;
      else hue = (r - g) / d + 4;
      hue *= 60;
      if (hue < 0) hue += 360;
    }
    return [hue, max ? d / max : 0, max];
  }

  function hsvToRgb(hue, sat, val) {
    const c = val * sat;
    const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
    const m = val - c;
    const [r, g, b] = hue < 60 ? [c, x, 0] : hue < 120 ? [x, c, 0]
      : hue < 180 ? [0, c, x] : hue < 240 ? [0, x, c]
      : hue < 300 ? [x, 0, c] : [c, 0, x];
    return [Math.round((r + m) * 255), Math.round((g + m) * 255), Math.round((b + m) * 255)];
  }

  function currentHex() {
    return rgbToHex(...hsvToRgb(h, s, v));
  }

  /** Outgoing value: #rrggbb, or #rrggbbaa when an alpha is chosen. */
  function currentColor() {
    const hex = currentHex();
    return opaque || a >= 0.995 ? hex : hex + Math.round(a * 255).toString(16).padStart(2, '0');
  }

  /** Sends the colour on; `reseed` false keeps the HSL numbers as typed (onChannel). */
  function commit(reseed = true) {
    hexText = currentColor();
    lastPickedHex = hexText;
    onchange?.(hexText);
    if (reseed) seedHsl();
  }

  function setFromHex(hex) {
    const rgb = hexToRgb(hex);
    if (!rgb) return false;
    [h, s, v] = rgbToHsv(rgb[0], rgb[1], rgb[2]);
    a = rgb[3];
    hexText = currentColor();
    return true;
  }

  /** The state behind the card: the colour it opens on, the tab it comes from, and the stored palettes and format. */
  function prepare() {
    setFromHex(displayHex()) || setFromHex('#000000');
    seedHsl();
    changing = false;
    making = false;
    const mine = ++asked;
    const gathered = (list) => { if (mine === asked) onSite = list; };
    ed?.readSiteColours?.().then(gathered, () => gathered([]));
    openedWith = value;
    lastPickedHex = '';
    let kept = null;
    let keptTab = null;
    try {
      kept = localStorage.getItem(STRENGTH_KEY);
      keptTab = localStorage.getItem(TAB_KEY);
    } catch {
      // Without storage the palette opens on the standard strength, on the tab the colour comes from.
    }
    const start = pickerStart({ value, kept, linked: Boolean(linkedToken()), themed: tokens.length > 0, keptTab });
    tab = start.tab;
    strength = start.strength;
    aimGrid();
    try {
      const kept = localStorage.getItem(FORMAT_KEY);
      format = FORMATS.includes(kept) ? kept : 'hex';
    } catch {
      format = 'hex';
    }
    try {
      const parsed = JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]');
      recent = Array.isArray(parsed) ? parsed : [];
    } catch {
      recent = [];
    }
    try {
      const parsed = JSON.parse(localStorage.getItem(SAVED_KEY) ?? '[]');
      saved = Array.isArray(parsed) ? parsed : [];
    } catch {
      saved = [];
    }
  }

  /** Remembers the color as recently used (detached hex picks only). */
  function remember() {
    if (lastPickedHex && lastPickedHex !== openedWith) {
      const next = [lastPickedHex, ...recent.filter((c) => c !== lastPickedHex)].slice(0, 8);
      keep(RECENT_KEY, next);
    }
  }

  /** Theme dot: store the NAME, so the element follows the theme. */
  function pickToken(name, hex) {
    setFromHex(hex);
    hexText = hex;
    onchange?.(name);
  }

  function svDown(e) {
    if (e.button !== 0) return;
    const area = e.currentTarget;
    const apply = (ev) => {
      const r = area.getBoundingClientRect();
      s = Math.min(1, Math.max(0, (ev.clientX - r.left) / r.width));
      v = 1 - Math.min(1, Math.max(0, (ev.clientY - r.top) / r.height));
      commit();
    };
    apply(e);
    followPointer(e, apply);
  }

  function onHexInput(e) {
    if (setFromHex(e.target.value)) commit();
    else hexText = currentColor();
    // The field shows the colour held, also where the code typed was not one.
    e.target.value = hexText;
  }

  function rgbToHsl(r, g, b) {
    const [hue] = rgbToHsv(r, g, b);
    r /= 255; g /= 255; b /= 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const light = (max + min) / 2;
    const d = max - min;
    const sat = d ? d / (1 - Math.abs(2 * light - 1)) : 0;
    return [Math.round(hue), Math.round(sat * 100), Math.round(light * 100)];
  }

  /** HSL straight to the field's HSV, so the hue stands also where the colour is a grey. */
  function hslToHsv(hue, sat, light) {
    sat /= 100;
    light /= 100;
    const val = light + sat * Math.min(light, 1 - light);
    return [hue, val ? 2 * (1 - light / val) : 0, val];
  }

  /** The HSL numbers, held apart from the colour while typed, so a hue typed on a grey, black or white is kept; any other control sets them anew. */
  let hsl = $state([0, 0, 0]);
  function seedHsl() {
    const [hue, sat, light] = rgbToHsl(...hsvToRgb(h, s, v));
    hsl = [sat ? hue : Math.round(h), sat, light];
  }

  /** The three numbers of the format shown, RGB or HSL. */
  function channels() {
    return format === 'hsl' ? hsl : hsvToRgb(h, s, v);
  }

  /** One of the three numbers set. */
  function onChannel(index, n) {
    const now = [...channels()];
    now[index] = n;
    if (format === 'hsl') {
      hsl = now;
      [h, s, v] = hslToHsv(...now);
      commit(false);
    } else {
      [h, s, v] = rgbToHsv(...now);
      commit();
    }
  }

  function onOpacity(percent) {
    a = percent / 100;
    commit();
  }

  /** A list kept in this browser; without storage it holds for this opening only. */
  function keep(key, list) {
    try {
      localStorage.setItem(key, JSON.stringify(list));
    } catch {
      // Blocked site data: the list stands in memory until the picker closes.
    }
  }

  /** The format chosen, kept for the next time the picker opens in this browser. */
  function setFormat(id) {
    format = id;
    try {
      localStorage.setItem(FORMAT_KEY, id);
    } catch {
      // Without storage the format holds for this opening only.
    }
  }

  /** The palette's strength, kept for the next time the picker opens in this browser; a strength chosen and a pick from the grid both keep it. */
  function setStrength(id) {
    if (strength !== id) {
      strength = id;
      aimGrid();
    }
    try {
      localStorage.setItem(STRENGTH_KEY, id);
    } catch {
      // Without storage the strength holds for this opening only.
    }
  }

  /** The grid is one stop for the Tab key, on the colour in use or the first; the arrows move across and down, Home and End along the row. */
  let gridAt = $state(0);
  function aimGrid() {
    gridAt = Math.max(0, colourGrid(strength).flat().findIndex((cell) => cell.code === hexText.toLowerCase()));
  }
  function gridKeys(event) {
    const cols = GRID_HUES.length;
    const total = grid.length * cols;
    const moves = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols };
    const next = event.key in moves ? gridAt + moves[event.key]
      : event.key === 'Home' ? gridAt - (gridAt % cols)
        : event.key === 'End' ? gridAt - (gridAt % cols) + cols - 1 : null;
    if (next === null) return;
    event.preventDefault();
    if (next < 0 || next >= total) return;
    gridAt = next;
    event.currentTarget.querySelectorAll('.cp-cell')[next]?.focus();
  }

  /** Eyedropper (the EyeDropper API): pick a color from anywhere on the screen. */
  const hasEyeDropper = typeof window !== 'undefined' && 'EyeDropper' in window;

  async function pickFromScreen() {
    try {
      const result = await new window.EyeDropper().open();
      if (setFromHex(result.sRGBHex)) commit();
    } catch { /* a cancelled eyedropper is perfectly fine */ }
  }

  function pick(hex) {
    if (setFromHex(hex)) commit();
  }

  /** Saved colors: the owner's fixed palette, sharing storage with the canvas color picker. */
  function addSaved() {
    const color = currentColor();
    if (saved.includes(color)) return;
    saved = [color, ...saved].slice(0, 12);
    keep(SAVED_KEY, $state.snapshot(saved));
  }

  /** The colour goes, and the focus to the one that stands in its place, or to «+». */
  function removeSaved(hex) {
    const at = saved.indexOf(hex);
    pressThenHome(() => {
      saved = saved.filter((c) => c !== hex);
      keep(SAVED_KEY, $state.snapshot(saved));
    }, () => {
      const left = rootEl?.querySelectorAll('.cp-saved .cp-token') ?? [];
      return left[Math.min(at, left.length - 1)] ?? saveEl;
    });
  }
</script>

<span class="kit cp" class:in-row={drawn || wide} class:wide bind:this={rootEl}>
  <PopUp width={288} end grows beside={inCard} onopen={prepare} onclose={remember} bind:this={pop}>
    {#snippet trigger(press)}
      {#if drawn}
        {@render drawn({ press, name: linkedToken() ? tokenName(linkedToken()) : ta('cp.tab.custom'), colour: value ? displayHex() : '' })}
      {:else}
        <button type="button" class="cp-swatch pic" class:linked={linkedToken()} data-tip={linkedToken() ? ta('cp.linkedTitle', { label, token: linkedToken() }) : label} aria-label={label}
          {...press} style="background: {value ? displayHex() : 'transparent'}; {press.style ?? ''}"></button>
      {/if}
    {/snippet}
    <div class="cp-card">
      {#if none}<Button start icon={ICONS.cross} onclick={() => { none.pick(); pop?.close(); }}>{none.label}</Button>{/if}
      <Tabs small {label} tabs={tabs.map((id) => [id, ta(`cp.tab.${id}`)])} value={tab} onpick={setTab} idOf={(id) => `${uid}-tab-${id}`} controls="{uid}-pane" />
      <div class="cp-pane" id="{uid}-pane" role="tabpanel" aria-labelledby="{uid}-tab-{tab}">
        {#if tab === 'theme'}
          <!-- The theme's colours by name: a pick stores the name, so the colour follows the theme -->
          <div class="cp-theme">
            {#each tokens as [name, hex] (name)}
              <button type="button" class="cp-tile" class:active={value === name} aria-pressed={value === name}
                data-tip={ta('cp.tokenTitle', { name: tokenName(name) })} onclick={() => pickToken(name, hex)}>
                <span class="cp-tile-colour pic" style="background: {hex}">{#if value === name}<ChosenTick />{/if}</span>
                <span class="cp-tile-name">{tokenName(name)}</span>
              </button>
            {/each}
          </div>
        {:else if tab === 'custom'}
          <div class="cp-sv"
            style="background-image: linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent); background-color: hsl({h}, 100%, 50%)"
            onpointerdown={svDown}>
            <span class="cp-cursor" style="left: {s * 100}%; top: {(1 - v) * 100}%"></span>
          </div>
          <input class="cp-hue" type="range" min="0" max="360" step="1" value={h} aria-label={ta('cp.hue')}
            oninput={(e) => { h = Number(e.target.value); commit(); }} />
          {#if !opaque}
            <span class="cp-row">
              <input class="cp-alpha" type="range" min="0" max="100" step="1" value={Math.round(a * 100)}
                data-tip={ta('cp.opacity')} aria-label={ta('cp.opacity')}
                style="background: linear-gradient(to right, transparent, {currentHex()}), repeating-conic-gradient(rgb(255 255 255 / 35%) 0 25%, rgb(0 0 0 / 35%) 0 50%) 0 0 / 10px 10px"
                oninput={(e) => onOpacity(Number(e.target.value))} />
              <NumberField min={0} max={100} unit="%" value={Math.round(a * 100)} label={ta('cp.opacity')} onchange={onOpacity} />
            </span>
          {/if}
          <!-- The eyedropper beside the format, then the code or the three numbers in the format chosen -->
          <span class="cp-row">
            {#if hasEyeDropper}<IconButton icon={adminIcon('eyedropper')} label={ta('cp.eyedropper')} onclick={pickFromScreen} />{/if}
            <Segments fill label={ta('cp.format')} value={format} options={FORMATS.map((id) => [id, ta(`cp.format.${id}`)])} onchange={setFormat} />
          </span>
          <span class="cp-row cp-values">
            {#if format === 'hex'}
              <TextField class="cp-hex" value={hexText} spellcheck="false" aria-label={ta('cp.format.hex')} onchange={onHexInput} />
            {:else}
              {@const letters = ta(`cp.channels.${format}`).split(' ')}
              {@const names = ta(`cp.channelNames.${format}`).split(', ')}
              {#each channels() as n, i (i)}
                <NumberField wide letter={letters[i]} min={0} max={CHANNEL_MAX[format][i]} value={n} label={names[i]} onchange={(next) => onChannel(i, next)} />
              {/each}
            {/if}
          </span>
        {:else}
          {#if making}
            <ColourSetMaker inUse={currentColor()} onmake={madeSet} onclose={() => (making = false)} />
          {:else}
          <!-- The palette: the strength over the grid, the grey and twelve hues across and light to dark down; a pick stores the colour's code -->
          <Segments wrap label={ta('cp.strength')} value={strength} options={GRID_STRENGTHS.map((id) => [id, ta(`cp.strength.${id}`)])} onchange={setStrength} />
          <!-- The group moves the focus among its cells with the arrows, as the tab list does -->
          <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
          <div class="cp-palette" role="group" aria-label={ta(`cp.strength.${strength}`)} onkeydown={gridKeys}>
            {#each grid as row, step (step)}
              {#each row as cell, col (cell.hue)}
                {@const name = ta('cp.cell', { hue: ta(`cp.hues.${cell.hue}`), step: cell.step, code: cell.code })}
                {@const at = step * row.length + col}
                <button type="button" class="cp-cell pic" class:active={hexText.toLowerCase() === cell.code} style="background: {cell.code}"
                  data-tip={name} aria-label={name} aria-pressed={hexText.toLowerCase() === cell.code} tabindex={at === gridAt ? 0 : -1}
                  onfocus={() => (gridAt = at)} onclick={() => { setStrength(strength); pick(cell.code); }}>{#if hexText.toLowerCase() === cell.code}<ChosenTick small />{/if}</button>
              {/each}
            {/each}
          </div>
          {#if ed?.siteDraft}
            <!-- The site's sets: «On this site» first, the site's own after it, and a new set at the end; the one pressed slides open under the row -->
            <div class="cp-sets" role="group" aria-label={ta('cp.sets')}>
              <Button pressed={showing === LIVE} data-tip={ta('tip.cp.onSite')} bind:el={liveChip} onclick={() => toggleSet(LIVE)}>{ta('cp.onSite')}</Button>
              {#each sets as set (set.id)}
                <Button pressed={showing === set.id} onclick={() => toggleSet(set.id)}>{set.name}</Button>
              {/each}
              {#if newSets}
                <Button kind="outlined" icon={ICONS.plus} disabled={sets.length >= SET_LIMITS.sets} onclick={() => (making = true)}>{ta('cp.newSet')}</Button>
              {/if}
            </div>
            {#if showing === LIVE}
              <div class="cp-set-open" transition:rowMotion>
                {#if onSite.length}
                  <div class="cp-set-row">
                    {#each onSite as c (c.code)}
                      <button type="button" class="cp-cell pic" class:active={hexText.toLowerCase() === c.code} style="background: {c.code}"
                        data-tip={c.code} aria-label={c.code} aria-pressed={hexText.toLowerCase() === c.code} onclick={() => pick(c.code)}>{#if hexText.toLowerCase() === c.code}<ChosenTick small />{/if}</button>
                    {/each}
                  </div>
                {:else}
                  <span class="cp-set-none">{ta('cp.onSiteNone')}</span>
                {/if}
              </div>
            {:else if opened}
              <div class="cp-set-open" transition:rowMotion>
                <div class="cp-set-head">
                  {#if changing}
                    <TextField bind:el={nameField} value={nameText} aria-label={ta('cp.setName')} maxlength="40"
                      oninput={(e) => { nameText = e.currentTarget.value; ed.renameColourSet(opened.id, nameText); }} onkeydown={nameKey}
                      onchange={() => { nameText = opened.name; }} />
                  {:else}
                    <span class="cp-set-title">{opened.name}</span>
                  {/if}
                  <IconButton bind:el={pencil} pressed={changing} icon={ICONS.pencil} label={ta('cp.changeSet')} onclick={() => startChanging(!changing)} />
                  <IconButton disabled={!canAdd} icon={ICONS.plus} label={ta('cp.addToSet')} onclick={() => ed.addSetColour(opened.id, currentColor())} />
                  <IconButton danger icon={ICONS.bin} label={ta('cp.deleteSet', { name: opened.name })} onclick={() => deleteSet(opened)} />
                </div>
                <div class="cp-set-row">
                  {#each opened.colors as c, i (i)}
                    {@const name = c.name ? `${c.name}: ${c.code}` : c.code}
                    <span class="cp-set-cell">
                      <button type="button" class="cp-cell pic" class:active={hexText.toLowerCase() === c.code} style="background: {c.code}"
                        data-tip={name} aria-label={name} aria-pressed={hexText.toLowerCase() === c.code} onclick={() => pick(c.code)}>{#if hexText.toLowerCase() === c.code}<ChosenTick small />{/if}</button>
                      {#if changing}
                        <button type="button" class="cp-cell-del danger" data-tip={ta('cp.takeOut', { name: c.name || c.code })} aria-label={ta('cp.takeOut', { name: c.name || c.code })}
                          onclick={() => takeOut(opened, i)}>{@html ICONS.bin}</button>
                      {/if}
                    </span>
                  {/each}
                </div>
              </div>
            {/if}
          {/if}
          {/if}
        {/if}
      </div>
      <div class="cp-sep"></div>
      <span class="cp-label cp-label-row">{ta('cp.saved')}
        <IconButton quiet icon={ICONS.plus} label={ta('cp.saveTitle')} onclick={addSaved} bind:el={saveEl} />
      </span>
      {#if saved.length}
        <span class="cp-tokens">
          {#each saved as hex (hex)}
            <span class="cp-saved">
              <button type="button" class="cp-token pic" style="background: {hex}"
                data-tip={hex} aria-label={hex} onclick={() => pick(hex)}></button>
              <button type="button" class="cp-del danger" data-tip={ta('cp.removeSaved')} aria-label={ta('cp.removeSaved')}
                onclick={() => removeSaved(hex)}>{@html ICONS.bin}</button>
            </span>
          {/each}
        </span>
      {/if}
      {#if recent.length}
        <span class="cp-label">{ta('common.recent')}</span>
        <span class="cp-tokens">
          {#each recent as hex (hex)}
            <button type="button" class="cp-token pic" style="background: {hex}"
              data-tip={hex} aria-label={hex} onclick={() => pick(hex)}></button>
          {/each}
        </span>
      {/if}
    </div>
  </PopUp>
</span>

<style>
  .cp {
    position: relative;
    display: inline-flex;
    align-items: center;
    gap: 4px;
  }

  .cp.in-row {
    display: block;
  }

  .cp-swatch,
  .cp-tile-colour,
  .cp-cell,
  .cp-token {
    --pic-edge: 1px;
  }

  .cp-swatch {
    width: 3rem;
    height: var(--urd-control);
    padding: 0;
    border: 1px solid var(--urd-color-edge);
    border-radius: var(--urd-radius-control);
    cursor: pointer;
  }

  .cp.wide > .cp-swatch {
    width: 100%;
  }

  .cp-card {
    display: grid;
    /* One column never wider than the card */
    grid-template-columns: minmax(0, 1fr);
    gap: 8px;
    padding: 4px;
  }

  .cp-sv {
    position: relative;
    height: 130px;
    border-radius: min(var(--urd-radius-control), 12px);
    cursor: crosshair;
    touch-action: none;
  }

  /* What shows a colour keeps it in forced colours */
  @media (forced-colors: active) {
    .cp-sv,
    .cp-hue,
    .cp-alpha {
      forced-color-adjust: none;
    }
  }

  .cp-cursor {
    position: absolute;
    width: 12px;
    height: 12px;
    transform: translate(-50%, -50%);
    border: 2px solid #fff;
    border-radius: 50%;
    box-shadow: 0 0 0 1px rgb(0 0 0 / 60%);
    pointer-events: none;
  }

  .cp-hue {
    appearance: none;
    width: 100%;
    height: 12px;
    border-radius: 999px;
    background: linear-gradient(to right,
      #f00 0%, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, #f00 100%);
    cursor: pointer;
  }

  .cp-hue::-webkit-slider-thumb {
    appearance: none;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: #fff;
    border: 1px solid rgb(0 0 0 / 40%);
  }

  .cp-hue::-moz-range-thumb {
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: #fff;
    border: 1px solid rgb(0 0 0 / 40%);
  }

  /* The keyboard's focus: the thumb of either slider grows, which neither the pointer nor a drag makes it do */
  :is(.cp-hue, .cp-alpha):focus-visible {
    outline: none !important;
  }

  :is(.cp-hue, .cp-alpha):focus-visible::-webkit-slider-thumb {
    transform: scale(1.55);
  }

  :is(.cp-hue, .cp-alpha):focus-visible::-moz-range-thumb {
    transform: scale(1.55);
  }

  /* The alpha slider: checkerboard + color gradient are set inline (they follow the color) */
  .cp-alpha {
    appearance: none;
    width: 100%;
    height: 12px;
    border-radius: 999px;
    cursor: pointer;
  }

  .cp-alpha::-webkit-slider-thumb {
    appearance: none;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: #fff;
    border: 1px solid rgb(0 0 0 / 40%);
  }

  .cp-alpha::-moz-range-thumb {
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: #fff;
    border: 1px solid rgb(0 0 0 / 40%);
  }

  .cp-row {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .cp-values {
    gap: 6px;
  }

  .cp-pane {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 8px;
  }

  /* Theme: the theme's colours as named tiles, two to a row, the one in use framed in the accent with a tick */
  .cp-theme {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 6px;
  }

  .cp-tile {
    display: grid;
    gap: 5px;
    padding: 5px;
    text-align: left;
    color: inherit;
    font-family: inherit;
    font-size: var(--urd-text-small);
    line-height: 1.25;
    background: transparent;
    border: 0;
    border-radius: min(var(--urd-radius-control), 12px);
    cursor: pointer;
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }

  .cp-tile:hover {
    background: var(--urd-wash-2);
  }

  .cp-tile.active .cp-tile-name {
    font-weight: 600;
  }

  .cp-tile-colour {
    height: 26px;
    border-radius: min(var(--urd-radius-control), 5px);
    border: 1px solid var(--urd-wash-4);
  }

  .cp :global(.cp-hex) {
    font-family: var(--urd-font-mono);
    font-variant-numeric: tabular-nums;
    text-transform: lowercase;
  }

  /* Palette: the grey and twelve hues across, light to dark down, the colour in use framed with a tick */
  .cp-palette {
    display: grid;
    grid-template-columns: repeat(13, minmax(0, 1fr));
    gap: 2px;
  }

  .cp-cell {
    aspect-ratio: 1;
    min-width: 0;
    padding: 0;
    border: 1px solid var(--urd-wash-4);
    border-radius: 3px;
    cursor: pointer;
  }

  .cp-cell:hover {
    border-color: var(--urd-color-quiet);
  }

  /* The colour in use stands over its neighbours, its frame wider than the gap between them */
  .cp-cell.active {
    z-index: 1;
  }

  /* The site's sets under the grid: a row of chips, the open set's head with its tools, and its colours in the grid's columns */
  .cp-sets {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
  }

  .cp-set-open {
    display: grid;
    gap: 8px;
  }

  .cp-set-head {
    display: flex;
    align-items: center;
    gap: 4px;
  }

  .cp-set-title {
    flex: 1;
    min-width: 0;
    font-size: var(--urd-text-small);
    font-weight: 600;
    letter-spacing: var(--urd-small-track);
    color: var(--urd-color-quiet);
    overflow-wrap: anywhere;
    word-spacing: var(--urd-small-word);
  }

  .cp-set-row {
    display: grid;
    grid-template-columns: repeat(13, minmax(0, 1fr));
    gap: 2px;
  }

  .cp-set-cell {
    position: relative;
    display: grid;
  }

  /* A colour of a set being changed: the bin on the removal's red of every removal, on its corner */
  .cp-cell-del {
    --urd-line: currentColor;
    --urd-line-in: -3px;
    --urd-icon: 7px;
    position: absolute;
    top: -5px;
    right: -5px;
    z-index: 1;
    width: 13px;
    height: 13px;
    display: grid;
    place-items: center;
    padding: 0;
    border: 1px solid var(--urd-color-danger-edge);
    border-radius: 50%;
    background: var(--urd-color-danger);
    color: var(--urd-color-on-danger);
    cursor: pointer;
  }

  .cp-cell-del:hover {
    background: var(--urd-color-danger-hover);
  }

  .cp-set-none {
    font-size: var(--urd-text-small);
    color: var(--urd-color-quiet);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }

  .cp-sep {
    height: 1px;
    background: var(--urd-wash-3);
  }

  .cp-tokens {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  .cp-token {
    width: 22px;
    height: 22px;
    padding: 0;
    border: 1px solid var(--urd-color-edge);
    border-radius: 50%;
    cursor: pointer;
  }

  .cp-token:hover {
    border-color: var(--urd-color-quiet);
  }

  .cp-swatch.linked {
    outline: 2px solid var(--urd-wash-7);
    outline-offset: -3px;
  }

  .cp-label {
    font-size: var(--urd-text-small);
    color: var(--urd-color-quiet);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }

  .cp-label-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .cp-saved {
    position: relative;
    display: inline-flex;
  }

  /* A saved colour's deletion: the bin on the removal's red every deletion draws, small on the swatch's corner */
  .cp-del {
    --urd-line: currentColor;
    --urd-line-in: -3px;
    --urd-icon: 9px;
    position: absolute;
    top: -6px;
    right: -6px;
    width: 16px;
    height: 16px;
    min-height: 0;
    display: none;
    align-items: center;
    justify-content: center;
    padding: 0;
    border: 1px solid var(--urd-color-danger-edge);
    border-radius: 50%;
    background: var(--urd-color-danger);
    color: var(--urd-color-on-danger);
    font-size: var(--urd-text-small);
    line-height: 1;
    cursor: pointer;
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
  }

  .cp-del:hover {
    background: var(--urd-color-danger-hover);
    border-color: var(--urd-color-danger-edge-hover);
  }

  .cp-saved:is(:hover, :focus-within) .cp-del {
    display: flex;
  }
</style>
