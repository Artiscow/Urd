<script>
  /* «All colours»: a row that says which modes the site has, and opens its five colours in each. */
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { FOLD_VALUES } from '../../lib/fold-values.js';
  import { historyState } from '../../state/history.svelte.js';
  import { COLOUR_KEYS, accentTextAuto, coloursIn, followsLight, modesOf, readableOn, setAccentTextAuto, setColours } from '../../lib/theme-modes.js';
  import ColorPicker from '../../lib/kit/ColorPicker.svelte';
  import PopUp from '../../lib/kit/PopUp.svelte';
  import Row from '../../lib/kit/Row.svelte';
  import SubHeading from '../../lib/kit/SubHeading.svelte';
  import SwitchRow from '../../lib/kit/SwitchRow.svelte';
  const ed = getContext('urd-editor');
  const theme = $derived(ed.siteDraft.theme);
  const WORDS = { bg: 'palette.bg', surface: 'palette.surface', text: 'palette.text', accent: 'palette.accent', 'accent-text': 'palette.accentText' };
  const SHORT = { bg: 'palette.bgShort', surface: 'palette.surfaceShort', text: 'palette.textShort', accent: 'palette.accentShort', 'accent-text': 'palette.accentTextShort' };
  /** A mode's colour as a code; the text on the accent, where the theme has none, as the browser chooses it, and any other as the background. */
  function codeOf(mode, key) {
    const colours = coloursIn(theme, mode);
    const hex = (name) => ed.themeHex(colours[name] ?? colours.bg, colours);
    return key === 'accent-text' && !colours[key] ? readableOn(hex('accent')) : hex(key);
  }
  const nameOf = (mode, key) => (mode === 'dark' ? ta('theme.darkColorLabel', { name: ta(WORDS[key]) }) : ta(WORDS[key]));
</script>

<PopUp width={288} aria-label={ta('theme.allColours')}>
  {#snippet trigger(press)}<Row label={ta('theme.allColours')} value={FOLD_VALUES.theme.colours(ed)} press={{ ...press, 'data-opens-rows': '' }} arrow />{/snippet}
  <div class="all-colours">
    {#each modesOf(theme) as mode (mode)}
      <div class="mode">
        <SubHeading text={ta(`lbl.${mode}`)} title={mode === 'dark' && followsLight(theme) ? ta('hint.theme.autoDark') : undefined} />
        <div class="cells">
          {#each COLOUR_KEYS as key (key)}
            <div class="cell">
              <ColorPicker wide value={codeOf(mode, key)} label={nameOf(mode, key)} onchange={(hex) => ed.siteMutate(`edit:theme-color-${mode}-${key}`, () => setColours(ed.siteDraft.theme, mode, { [key]: hex }))} />
              <span class="name">{ta(SHORT[key])}</span>
              <!-- The code without its hash fits the column -->
              <span class="code">{codeOf(mode, key).replace(/^#/, '')}</span>
            </div>
          {/each}
        </div>
      </div>
    {/each}
    <!-- The text on the accent chosen by the browser, black or white against the accent (contrast-color()), in light and dark alike -->
    <SwitchRow label={ta('lbl.accentTextAuto')} title={ta('tip.theme.accentTextAuto')} checked={accentTextAuto(theme)}
      onchange={(on) => historyState.asOwnStep(() => ed.siteMutate('edit:theme-color-accent-text', () => setAccentTextAuto(ed.siteDraft.theme, on)))} />
  </div>
</PopUp>

<style>
  .all-colours,
  .mode {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 6px;
  }

  .cells {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 6px;
    padding: 0 8px 6px;
  }

  .cell {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    align-content: start;
    gap: 4px;
    min-width: 0;
    font-size: var(--urd-text-small);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    text-align: center;
    color: var(--urd-color-quiet);
  }

  /* A name takes the room between the colours, so a long word stands whole */
  .name {
    margin-inline: -3px;
  }

  .code {
    font-family: var(--urd-font-mono);
    overflow-wrap: anywhere;
  }
</style>
