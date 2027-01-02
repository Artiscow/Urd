<script>
  /* The text tools, in the strip over the canvas and in the box over the text: each is sent to the preview as a command on the selection there. */
  // `words` says how they stand (text-strip.js wordsAt), `more` which stand in «⋯», and `mark` leaves «Writing mode» its mark alone.
  import { getContext, tick } from 'svelte';
  import { ta, adminLang } from '$engine/i18n.js';
  import { fontChoices } from '$engine/fonts.js';
  import { SIZE_MIN, SIZE_MAX, LINE_HEIGHTS } from '$engine/text-typo.js';
  import { GLYPH_CATEGORIES, readRecentGlyphs, saveRecentGlyph } from '$engine/glyphs.js';
  import { adminIcon } from '$engine/admin-icons.js';
  import BarTool from './kit/BarTool.svelte';
  import Button from './kit/Button.svelte';
  import ColorPicker from './kit/ColorPicker.svelte';
  import Coming from './kit/Coming.svelte';
  import Menu from './kit/Menu.svelte';
  import MenuDivider from './kit/MenuDivider.svelte';
  import MenuRow from './kit/MenuRow.svelte';
  import NumberField from './kit/NumberField.svelte';
  import PopUp from './kit/PopUp.svelte';
  import SubHeading from './kit/SubHeading.svelte';
  import SubMenu from './kit/SubMenu.svelte';
  import { faceName, nameSize } from './text-strip.js';
  import { textBarState as bar } from '../state/text-bar.svelte.js';

  let { words, more = [], mark = false } = $props();
  const ed = getContext('urd-editor');

  const LOOKS = 'v0.8';
  const SOON = 'v0.7.43';
  const levels = [['p', ta('tt.paragraph')], ...[1, 2, 3, 4, 5, 6].map((n) => [`h${n}`, ta('tt.headingN', { n })])];
  const faces = fontChoices(ta);
  const lines = LINE_HEIGHTS.filter(([value]) => value);
  const MARKS = [['bold', 'tt.bold', 'bold'], ['italic', 'tt.italic', 'italic'], ['underline', 'tt.underline', 'underline'], ['strikeThrough', 'tt.strike', 'strike']];
  const SCRIPTS = [['subscript', 'tt.subscript', 'subscript'], ['superscript', 'tt.superscript', 'superscript']];
  const ALIGNS = [['justifyLeft', 'tt.alignLeft', 'textLeft'], ['justifyCenter', 'tt.alignCenter', 'textCentre'], ['justifyRight', 'tt.alignRight', 'textRight'], ['justifyFull', 'tt.alignJustify', 'textJustify']];
  const LISTS = [['insertUnorderedList', 'tt.ul', 'bullets'], ['insertOrderedList', 'tt.ol', 'numbers']];
  /** The marks and the lists that go into «⋯», each a row that is pressed there as on the strip, and the group of tools that can go whole. */
  const TOGGLES = { strike: MARKS[3], bullets: LISTS[0], numbers: LISTS[1] };
  const LINES = ['align', 'bullets', 'numbers', 'indents', 'quote'];
  const decimal = new Intl.NumberFormat(adminLang(), { maximumFractionDigits: 2 });

  let recent = $state(readRecentGlyphs());
  let fileEl = $state(null);
  /** The highlight last picked here, which the picker opens on and the mark shows where the words have none. */
  let ownHighlight = $state('#ffe066');

  const sel = $derived(bar.selection);
  const away = (tool) => words.away.includes(tool);
  const on = (cmd) => Boolean(sel?.marks?.[cmd]);
  const press = (cmd) => bar.run('mark', cmd, true);
  const aligned = $derived(ALIGNS.find(([cmd]) => on(cmd)) ?? ALIGNS[0]);
  const spacing = $derived(sel?.spacing ?? { line: null, ownLine: '', tracking: 0, ownTracking: null });
  const looks = $derived(sel?.looks ?? {});
  const largest = $derived(Math.max(0, ...Object.values(looks).map((look) => look.size)));
  /** The face the theme gives the level at the caret. */
  const themeFace = $derived(faceName(looks[sel?.level]?.font, faces));
  /** A colour as it is drawn: a theme colour by its name, else its own code. */
  const drawn = (value) => ed.themeSwatches().find(([token]) => token === value)?.[1] ?? value;

  /** The site's own look on a level's name, in the menu's ink. */
  const lookOf = (level) => {
    const look = looks[level];
    return look ? `font-family: ${look.font}; font-size: ${nameSize(look.size, largest)}px; font-weight: ${look.weight}; font-style: ${look.style}; font-variant-caps: ${look.caps}; text-transform: ${look.transform}; line-height: 1.2` : '';
  };

  /** The text's own step in the undo history, which what the preview hands back next does not join. */
  const ownStep = () => ed.ownStepNext(`edit:${sel.step || `${ed.viewMode === 'mobile' ? 'phone-words-' : ''}${bar.blockId}`}`);

  /** The size typed; an emptied one is a step of its own, so that one undo brings the size back. */
  function setSize(n) {
    if (n === null) ownStep();
    bar.run('size', n ?? '');
  }

  function glyph(value) {
    bar.run('glyph', value, true);
    saveRecentGlyph(value);
    recent = readRecentGlyphs();
  }

  function rule() {
    ownStep();
    bar.run('rule', null, true);
  }

  /** The picture chosen for a new image block. */
  function pickedImage(event) {
    const files = [...(event.currentTarget.files ?? [])];
    event.currentTarget.value = '';
    if (files.length) bar.run('block', { kind: 'image', files });
  }

  /** Whether the focus stands in the tools, where a step by the keys leaves it; an arrow pressed with the mouse leaves it in the text. */
  let rowsEl = $state(null);
  const inTools = () => Boolean(rowsEl?.contains(document.activeElement));
  /** The arrow to the right opens the picker beside its row and goes into it, as it does a menu's; Escape goes back. */
  function intoPicker(event) {
    if (event.key !== 'ArrowRight' || event.target !== event.currentTarget) return;
    event.preventDefault();
    const row = event.currentTarget;
    if (row.getAttribute('aria-expanded') !== 'true') row.click();
    tick().then(() => row.parentElement.querySelector(':scope > .pop button:not(:disabled, [tabindex="-1"])')?.focus());
  }

  /** The focus back to the text, for the owner to go on typing. */
  const toText = () => bar.run('focus', null, true);
</script>

{#snippet sep()}<span class="tt-sep" aria-hidden="true"></span>{/snippet}

{#snippet glyphs(list)}
  <div class="tt-glyphs">{#each list as g, i (`${g}-${i}`)}<Button kind="quiet" onclick={() => glyph(g)}>{g}</Button>{/each}</div>
{/snippet}

{#snippet fontRows()}
  <MenuRow chosen={!sel.font} end={themeFace} onclick={() => bar.run('font', '', true)}>{ta('tt.fromTheme')}</MenuRow>
  <MenuDivider />
  {#each faces as [stack, name, , face] (stack)}
    <MenuRow chosen={stack === sel.font} end={face.sample} onclick={() => bar.run('font', stack, true)}><span style:font-family={face.sample ? undefined : face.font}>{name}</span></MenuRow>
  {/each}
{/snippet}

{#snippet lineRows()}
  <MenuRow chosen={!spacing.ownLine} onclick={() => bar.run('lineHeight', '', true)}>{ta('tt.fromTheme')}</MenuRow>
  <MenuDivider />
  {#each lines as [value] (value)}
    <MenuRow chosen={value === spacing.ownLine} onclick={() => bar.run('lineHeight', value, true)}>{decimal.format(Number(value))}</MenuRow>
  {/each}
{/snippet}

{#snippet tracking(named)}
  <div class="tt-tracking">
    {#if named}<span>{ta('tt.letterSpacing')}</span>{/if}
    <NumberField wide={!named} min={-2} max={10} step={0.1} decimals={1} unit="px" empty={ta('tt.fromTheme')} value={spacing.ownTracking} label={ta('tt.letterSpacingTitle')}
      onchange={(n) => bar.run('letterSpacing', n ?? '')} onenter={toText} />
  </div>
{/snippet}

{#snippet scriptRows()}
  {#each SCRIPTS as [cmd, key, icon] (cmd)}<MenuRow icon={adminIcon(icon)} chosen={on(cmd)} onclick={() => press(cmd)}>{ta(key)}</MenuRow>{/each}
{/snippet}

{#snippet alignRows()}
  {#each ALIGNS as [cmd, key, icon] (cmd)}<MenuRow icon={adminIcon(icon)} chosen={cmd === aligned[0]} onclick={() => press(cmd)}>{ta(key)}</MenuRow>{/each}
{/snippet}

{#snippet indentRows()}
  <MenuRow icon={adminIcon('outdent')} onclick={() => bar.run('indent', -1, true)}>{ta('tt.outdent')}</MenuRow>
  <MenuRow icon={adminIcon('indent')} onclick={() => bar.run('indent', 1, true)}>{ta('tt.indent')}</MenuRow>
{/snippet}

{#snippet insertRows()}
  <MenuRow icon={adminIcon('image')} style="min-width: 188px" onclick={() => fileEl.click()}>{ta('blocks.image')}</MenuRow>
  <MenuRow icon={adminIcon('table')} onclick={() => bar.run('block', { kind: 'table' })}>{ta('blocks.table')}</MenuRow>
  <Coming beside icon={adminIcon('footnote')} name={ta('tt.footnote')} version={LOOKS} />
  <MenuRow icon={adminIcon('rule')} disabled={!sel.ruled} onclick={rule}>{ta('tt.rule')}</MenuRow>
  <MenuDivider />
  <SubMenu icon={adminIcon('characters')} label={ta('tt.characters')} width={316}>
    <div class="tt-characters">
      {#if recent.length}<SubHeading text={ta('common.recent')} />{@render glyphs(recent)}{/if}
      {#each GLYPH_CATEGORIES as [name, list] (name)}<SubHeading text={ta(name)} />{@render glyphs(list.split(' '))}{/each}
    </div>
  </SubMenu>
  <MenuDivider />
  <MenuRow icon={adminIcon('plus')} onclick={() => bar.run('blockMenu', null, true)}>{ta('tt.aBlock')}</MenuRow>
{/snippet}

{#snippet highlight(trigger)}
  <ColorPicker value={sel.highlight ?? ownHighlight} tokens={ed.themeSwatches()} label={ta('tt.highlight')} onchange={(v) => { ownHighlight = v; bar.run('highlight', v); }}
    none={sel.highlight ? { label: ta('tt.hlNone'), pick: () => bar.run('highlight', '', true) } : undefined} {trigger} />
{/snippet}

{#snippet moreRow(tool)}
  {#if tool === 'font'}<SubMenu icon={adminIcon('letter')} label={ta('tt.font')} width={250}>{@render fontRows()}</SubMenu>
  {:else if tool === 'align'}<SubMenu icon={adminIcon(aligned[2])} label={ta('tt.align')}>{@render alignRows()}</SubMenu>
  {:else if tool === 'highlight'}{@render highlight(highlightRow)}
  {:else if tool === 'insert'}<SubMenu icon={adminIcon('insert')} label={ta('tt.insert')} width={224} ticks={false}>{@render insertRows()}</SubMenu>
  {:else if tool === 'line'}<SubMenu icon={adminIcon('lineHeight')} label={ta('tt.lineHeight')} width={170}>{@render lineRows()}</SubMenu>
  {:else if tool === 'spacing'}<SubMenu icon={adminIcon('letterSpacing')} label={ta('tt.letterSpacing')} width={170}>{@render tracking(false)}</SubMenu>
  {:else if tool === 'scripts'}<SubMenu icon={adminIcon('superscript')} label={ta('tt.scripts')}>{@render scriptRows()}</SubMenu>
  {:else if tool === 'indents'}<SubMenu icon={adminIcon('indent')} label={ta('tt.indents')} ticks={false}>{@render indentRows()}</SubMenu>
  {:else if tool === 'quote'}<MenuRow icon={adminIcon('blockquote')} chosen={Boolean(sel.quote)} onclick={() => bar.run('quote', null, true)}>{ta('tt.quote')}</MenuRow>
  {:else if tool === 'clear'}<MenuRow icon={adminIcon('clearFormat')} onclick={() => bar.run('clear', null, true)}>{ta('tt.clearFormat')}</MenuRow>
  {:else}
    {@const [cmd, key, icon] = TOGGLES[tool]}
    <MenuRow icon={adminIcon(icon)} chosen={on(cmd)} onclick={() => press(cmd)}>{ta(key)}</MenuRow>
  {/if}
{/snippet}

{#snippet arrowRight()}{@html adminIcon('chevronRight')}{/snippet}
{#snippet highlightRow({ press: held })}
  <MenuRow icon={adminIcon('highlighter')} stays end={arrowRight} {...held} onkeydown={intoPicker}
    onclickcapture={(event) => event.currentTarget.focus({ focusVisible: false })} style="{held.style ?? ''}; --urd-icon-ink: {drawn(sel.highlight ?? ownHighlight)}">{ta('tt.highlight')}</MenuRow>
{/snippet}
{#snippet highlightTool({ press: held })}
  <BarTool icon={adminIcon('highlighter')} label={ta('tt.highlight')} hidden={away('highlight')} {...held} style="{held.style ?? ''}; --urd-icon-ink: {drawn(sel.highlight ?? ownHighlight)}" />
{/snippet}

<div class="text-tools" class:cut={words.cut} class:rows={words.rows} class:wraps={words.wraps} bind:this={rowsEl}>
  <div class="tt-row">
    <Menu label={ta('tt.level')} width={0} ticks overPage>
      {#snippet trigger(held)}<BarTool arrow cut label={ta('tt.level')} words={levels.find(([id]) => id === sel.level)?.[1]} {...held} />{/snippet}
      <SubHeading text={ta('tt.levelHead')} />
      {#each levels as [id, name] (id)}
        <MenuRow chosen={id === sel.level && !sel.quote} style="min-width: 202px" onclick={() => bar.run('level', id, true)}><span style={lookOf(id)}>{name}</span></MenuRow>
      {/each}
      <MenuDivider />
      <Coming name={ta('tt.looks')} version={LOOKS} />
      <Coming name={ta('tt.styles')} version={LOOKS} />
    </Menu>
    <Menu label={ta('tt.font')} width={0} ticks overPage>
      {#snippet trigger(held)}<BarTool arrow cut label={ta('tt.font')} words={faces.find(([stack]) => stack === sel.font)?.[1] ?? ta('tt.fromTheme')} hidden={away('font')} {...held} />{/snippet}
      {@render fontRows()}
    </Menu>
    <NumberField flat min={SIZE_MIN} max={SIZE_MAX} unit="px" empty={ta('tt.mixed')} value={sel.size} label={ta('tt.size')}
      onchange={setSize} onstep={(n) => bar.run('sizeStep', n, !inTools())} onenter={toText} />
    <span class="tt-lead">
      {#if !away('line')}{@render sep()}{/if}
      <Menu label={ta('tt.lineHeight')} width={0} ticks overPage>
        {#snippet trigger(held)}<BarTool arrow label={ta('tt.lineHeight')} icon={words.line ? '' : adminIcon('lineHeight')} name={words.line ? ta('tt.line') : ''} words={words.line && spacing.line ? decimal.format(spacing.line) : ''} hidden={away('line')} {...held} />{/snippet}
        {@render lineRows()}
      </Menu>
    </span>
    <PopUp overPage>
      {#snippet trigger(held)}<BarTool arrow label={ta('tt.letterSpacing')} icon={words.spacing ? '' : adminIcon('letterSpacing')} name={words.spacing ? ta('tt.spacingWord') : ''} words={words.spacing ? decimal.format(spacing.tracking) : ''} hidden={away('spacing')} {...held} />{/snippet}
      {@render tracking(true)}
    </PopUp>
  </div>
  {#if !words.rows}{@render sep()}{/if}
  <div class="tt-row">
    {#each MARKS as [cmd, key, icon] (cmd)}<BarTool icon={adminIcon(icon)} label={ta(key)} pressed={on(cmd)} hidden={icon === 'strike' && away('strike')} onclick={() => press(cmd)} />{/each}
    <Menu label={ta('tt.scripts')} width={0} ticks overPage>
      {#snippet trigger(held)}<BarTool arrow icon={adminIcon(on('subscript') ? 'subscript' : 'superscript')} label={ta('tt.scripts')} pressed={on('subscript') || on('superscript')} hidden={away('scripts')} {...held} />{/snippet}
      {@render scriptRows()}
    </Menu>
    <span class="tt-lead">
      {@render sep()}
      <ColorPicker value={sel.colour ?? 'text'} tokens={ed.themeSwatches()} label={ta('tt.textColour')} onchange={(v) => bar.run('colour', v)}>
        {#snippet trigger({ press: held })}<BarTool icon={adminIcon('textInk')} label={ta('tt.textColour')} {...held} style="{held.style ?? ''}; --urd-icon-ink: {drawn(sel.colour) ?? 'currentColor'}" />{/snippet}
      </ColorPicker>
    </span>
    {@render highlight(highlightTool)}
    <BarTool icon={adminIcon('link')} label={ta('tt.link')} disabled={!sel.linkable} onclick={() => bar.run('link')} />
    <span class="tt-lead">
      {#if !LINES.every(away)}{@render sep()}{/if}
      <Menu label={ta('tt.align')} width={0} ticks overPage>
        {#snippet trigger(held)}<BarTool arrow icon={adminIcon(aligned[2])} label={ta('tt.align')} hidden={away('align')} {...held} />{/snippet}
        {@render alignRows()}
      </Menu>
    </span>
    {#each LISTS as [cmd, key, icon] (cmd)}<BarTool icon={adminIcon(icon)} label={ta(key)} pressed={on(cmd)} hidden={away(icon)} onclick={() => press(cmd)} />{/each}
    <Menu label={ta('tt.indents')} width={0} overPage>
      {#snippet trigger(held)}<BarTool arrow icon={adminIcon('indent')} label={ta('tt.indents')} hidden={away('indents')} {...held} />{/snippet}
      {@render indentRows()}
    </Menu>
    <BarTool icon={adminIcon('blockquote')} label={ta('tt.quote')} pressed={Boolean(sel.quote)} hidden={away('quote')} onclick={() => bar.run('quote', null, true)} />
    <span class="tt-lead">
      {@render sep()}
      <Menu label={ta('tt.insert')} width={0} overPage>
        {#snippet trigger(held)}<BarTool arrow light icon={adminIcon('insert')} label={ta('tt.insert')} words={words.insert ? ta('tt.insert') : ''} hidden={away('insert')} {...held} />{/snippet}
        {@render insertRows()}
      </Menu>
    </span>
    <BarTool icon={adminIcon('clearFormat')} label={ta('tt.clearFormat')} hidden={away('clear')} onclick={() => bar.run('clear', null, true)} />
    <Menu label={ta('tt.more')} width={0} ticks overPage>
      {#snippet trigger(held)}<BarTool icon={adminIcon('moreAcross')} label={ta('tt.more')} hidden={!words.away.length} {...held} />{/snippet}
      {#each more as tool (tool)}{@render moreRow(tool)}{/each}
    </Menu>
    <span class="tt-lead">
      {@render sep()}
      <Coming beside={!mark && words.writing} alone={mark || !words.writing} bar icon={adminIcon('writing')} name={ta('tt.writing')} version={SOON} />
    </span>
  </div>
  <input type="file" accept="image/*" hidden bind:this={fileEl} onchange={pickedImage} />
</div>

<style>
  .text-tools {
    flex: none;
    display: flex;
    align-items: center;
    width: max-content;
    white-space: nowrap;
    font-size: var(--urd-text-body);
    font-variant-numeric: tabular-nums;
  }

  .tt-row {
    display: contents;
  }

  /* The level's and the font's names take the room the other tools leave, down to three letters and the ellipsis */
  .text-tools.cut {
    --bar-name-least: 5.35em;
    width: 100%;
  }

  .text-tools.rows {
    display: grid;
    gap: 4px;
  }

  /* Narrower still, the tools run on from line to line */
  .text-tools.wraps {
    display: flex;
    flex-wrap: wrap;
    column-gap: 0;
    width: auto;
    min-width: 0;
  }

  .rows > .tt-row {
    display: flex;
    align-items: center;
    row-gap: 4px;
  }

  .wraps > .tt-row {
    display: contents;
  }

  .tt-lead {
    display: flex;
    align-items: center;
  }

  /* Each divider stands a pixel out to the left of its tool, so one that opens a line is clipped away */
  .wraps {
    overflow-x: clip;
  }

  .wraps .tt-sep {
    margin: 0 0 0 -1px;
  }

  .wraps .tt-lead:last-child {
    gap: 3px;
  }

  .tt-sep {
    flex: none;
    width: 1px;
    height: 20px;
    margin: 0 3px;
    background: var(--urd-wash-4);
  }

  .tt-tracking {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 2px 4px;
    font-size: var(--urd-text-body);
  }

  .tt-characters {
    max-height: 340px;
    overflow-y: auto;
    overscroll-behavior: contain;
  }

  .tt-glyphs {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(38px, 1fr));
    gap: 2px;
  }
</style>
