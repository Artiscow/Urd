<script>
  /* The site's look on one card, at the Theme panel's head: the fonts, the colours in light and dark, two buttons and a card, drawn from the theme as it stands. */
  // A press on a part goes to its setting in the folds under it, a font's list opened.
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { activeTokens, contrastRatio } from '$engine/theme.js';
  import { fontName } from '../lib/fold-values.js';
  const ed = getContext('urd-editor');
  const theme = $derived(ed.siteDraft.theme);
  /** A font's plain name, with nothing in brackets. */
  const plainName = (stack) => fontName(stack).replace(/ \([^()]*\)$/, '');
  const KEYS = ['bg', 'surface', 'text', 'accent', 'accent-text'];

  /** A colour code without its opacity, so what is read against it is measured on what is drawn. */
  const solid = (code) => (/^#(?:[\da-f]{4}|[\da-f]{8})$/i.test(code) ? code.slice(0, code.length === 5 ? 4 : 7) : code);
  /** Black or white on a ground, or `other` where the ground is no colour code. */
  const inkOn = (ground, other) => (contrastRatio(ground, '#ffffff') == null ? other : ed.readableOn(ground));
  /** A palette's five colours as codes; the text on the accent, where the theme has none, as the browser chooses it. */
  function coloursOf(pal) {
    const of = (key) => ed.themeHex(pal[key], pal);
    return KEYS.map((key) => (key === 'accent-text' && !pal[key] ? inkOn(solid(of('accent')), of('bg')) : of(key)));
  }
  const strips = $derived((theme.alt ? ['light', 'dark'] : ['light']).map((mode) => coloursOf(activeTokens(theme, mode).color ?? {})));
  /** The card stands in the colours the page beside it shows now. */
  const now = $derived(coloursOf(ed.previewPalette));
  const ground = $derived(solid(now[0]));
  const look = $derived([...KEYS.map((key, i) => `--look-${key}:${i ? now[i] : ground}`), `--look-ink:${inkOn(ground, now[2])}`,
    `--look-heading:${theme.tokens.font.heading}`, `--look-body:${theme.tokens.font.body}`, `--look-sm:${theme.tokens.radius.sm}`, `--look-md:${theme.tokens.radius.md}`].join(';'));
</script>

<div class="site-look" role="group" aria-label={ta('theme.summary')} style={look}>
  <button type="button" class="look-part font" data-tip={ta('theme.changeHeadingFont')} onclick={() => ed.showHere('typography', ta('lbl.headings'))}>
    <span class="aa" aria-hidden="true">Aa</span>
    <span class="says">{ta('lbl.headings')} · <span class="in-heading">{plainName(theme.tokens.font.heading)}</span></span>
  </button>
  <button type="button" class="look-part font" data-tip={ta('theme.changeBodyFont')} onclick={() => ed.showHere('typography', ta('lbl.bodyText'))}>
    <span class="words" aria-hidden="true">{ta('preview.words')}</span>
    <span class="says">{ta('lbl.bodyText')} · <span class="in-body">{plainName(theme.tokens.font.body)}</span></span>
  </button>
  <button type="button" class="look-part colours" aria-label={ta('theme.changeColours')} data-tip={ta('theme.changeColours')} onclick={() => ed.showHere('colours', ta('theme.allColours'))}>
    {#each strips as colours, i (i)}
      <span class="strip">{#each colours as colour, k (k)}<i style:background={colour}></i>{/each}</span>
    {/each}
    {#if strips.length > 1}<span class="ends"><span>{ta('lbl.light')}</span><span>{ta('lbl.dark')}</span></span>{/if}
  </button>
  <div class="shapes">
    <button type="button" class="look-part buttons" aria-label={ta('theme.changeSmallCorners')} data-tip={ta('theme.changeSmallCorners')} onclick={() => ed.showHere('shape', ta('lbl.smallCorners'))}>
      <span class="filled">{ta('preview.join')}</span><span class="outlined">{ta('preview.more')}</span>
    </button>
    <button type="button" class="look-part" aria-label={ta('theme.changeLargeCorners')} data-tip={ta('theme.changeLargeCorners')} onclick={() => ed.showHere('shape', ta('lbl.largeCorners'))}>
      <span class="surface"><i></i><i></i><i></i></span>
    </button>
  </div>
</div>

<style>
  .site-look {
    display: grid;
    gap: 4px;
    margin-bottom: 8px;
    padding: 8px;
    color: var(--look-ink);
    background: var(--look-bg);
    border: 1px solid transparent;
    border-radius: var(--urd-radius-float);
    box-shadow: var(--urd-shadow-raised);
  }

  .look-part {
    min-width: 0;
    min-height: var(--urd-part);
    padding: 4px;
    font: inherit;
    font-size: var(--urd-text-small);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    text-align: start;
    color: inherit;
    background: transparent;
    border: 0;
    border-radius: min(var(--urd-radius-control), 8px);
    cursor: pointer;
  }

  .look-part:hover {
    background: color-mix(in srgb, var(--look-ink) 8%, transparent);
  }

  /* The keyboard's line stands on the site's own ground */
  .look-part {
    --urd-line: var(--look-ink);
  }

  .font {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 2px 8px;
  }

  .says {
    margin-inline-start: auto;
  }

  .aa {
    font-family: var(--look-heading);
    font-size: max(2.5em, var(--urd-text-small));
    font-weight: 700;
    line-height: 1;
    color: var(--look-text);
  }

  .words {
    font-family: var(--look-body);
    font-size: max(1.25em, var(--urd-text-small));
    line-height: 1.3;
    color: var(--look-text);
  }

  .in-heading {
    font-family: var(--look-heading);
  }

  .in-body {
    font-family: var(--look-body);
  }

  .colours {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    justify-content: stretch;
    gap: 4px;
  }

  .strip {
    display: flex;
    height: 14px;
    overflow: hidden;
    border: 1px solid color-mix(in srgb, var(--look-ink) 30%, transparent);
    border-radius: min(4px, var(--urd-radius-control));
  }

  .strip i {
    flex: 1;
  }

  .ends,
  .shapes {
    display: flex;
    justify-content: space-between;
  }

  .shapes {
    align-items: center;
    gap: 8px;
  }

  .buttons {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: flex-start;
    gap: 8px;
  }

  .filled,
  .outlined {
    padding: 6px 10px;
    font-family: var(--look-heading);
    font-weight: 600;
    border: 1px solid var(--look-accent);
    border-radius: var(--look-sm);
  }

  .filled {
    color: var(--look-accent-text);
    background: var(--look-accent);
  }

  .outlined {
    color: var(--look-accent);
  }

  .surface {
    display: grid;
    align-content: center;
    gap: 4px;
    width: 64px;
    height: 40px;
    box-sizing: border-box;
    padding: 0 12px;
    background: var(--look-surface);
    border: 1px solid color-mix(in srgb, var(--look-text) 45%, var(--look-bg));
    border-radius: var(--look-md);
  }

  /* A heading and two lines of text, so a card in the background's own colour reads as one */
  .surface i {
    height: 2px;
    background: color-mix(in srgb, var(--look-text) 55%, var(--look-surface));
  }

  .surface i:first-child {
    width: 60%;
    height: 4px;
    background: var(--look-text);
  }

  /* What shows the site's colours keeps them in forced colours */
  @media (forced-colors: active) {
    .strip,
    .filled,
    .outlined,
    .surface {
      forced-color-adjust: none;
    }
  }
</style>
