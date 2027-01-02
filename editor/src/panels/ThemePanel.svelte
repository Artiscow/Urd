<script>
  /* The Theme panel: a summary of the site's look, then the presets and the few choices that hold for the whole site. */
  import { getContext } from 'svelte';
  import ChoiceRow from '../lib/kit/ChoiceRow.svelte';
  import DropdownRow from '../lib/kit/DropdownRow.svelte';
  import Group from '../lib/kit/Group.svelte';
  import HelpMark from '../lib/kit/HelpMark.svelte';
  import Setting from '../lib/kit/Setting.svelte';
  import SliderRow from '../lib/kit/SliderRow.svelte';
  import { followsLight, modeOf, setFirst, pairOf, setFollows, setMode } from '../lib/theme-modes.js';
  import ThemeAccent from './theme/ThemeAccent.svelte';
  import ThemeColours from './theme/ThemeColours.svelte';
  import ThemePresets from './theme/ThemePresets.svelte';
  import ThemeSummary from './ThemeSummary.svelte';
  import { ta } from '$engine/i18n.js';
  import { FONT_STACKS, fontChoices } from '$engine/fonts.js';
  const ed = getContext('urd-editor');
  const theme = $derived(ed.siteDraft.theme);
  const mode = $derived(modeOf(theme));

  /** A change to the theme, one undo step. */
  const change = (fn) => ed.siteMutate('theme', () => fn(ed.siteDraft.theme));

  // The colours a press takes away are kept for this visit, so trying a mode, or «Follow light», loses none.
  const keep = () => { pair = pairOf($state.snapshot(ed.siteDraft.theme), pair); };
  function setSiteMode(v) {
    keep();
    change((t) => setMode(t, v, pair));
  }
  function setSiteFollows(follows) {
    if (follows) keep();
    change((t) => setFollows(t, follows, pair));
  }

  /** The font dropdown's options: known stacks + any current custom one, each drawn in its own face. */
  function fontOptions(which) {
    const cur = theme.tokens.font[which];
    return fontChoices(ta, FONT_STACKS.some(([, v]) => v === cur) ? [] : [[cur, ta('opt.customFont'), null, { font: cur }]]);
  }

  /** The site's long words (`theme.words`): kept whole, the standard, which takes the field away, or hyphenated. */
  const setWords = (value) => change((t) => {
    if (value === 'hyphenate') t.words = 'hyphenate';
    else delete t.words;
  });

  const px = (name) => parseInt(theme.tokens.radius[name], 10) || 0;
  const setCorners = (name, n) => change((t) => { t.tokens.radius[name] = `${n}px`; });
</script>

<script module>
  /** Both modes as the site last had them (pairOf). */
  let pair = null;
</script>

{#snippet firstHelp()}<HelpMark title={ta('lbl.shownFirst')} lines={[ta('hint.theme.shownFirst.1'), ta('hint.theme.shownFirst.2')]} />{/snippet}
{#snippet darkHelp()}<HelpMark title={ta('lbl.darkColors')} lines={[ta('hint.theme.darkColors.1'), ta('hint.theme.darkColors.2')]} />{/snippet}
{#snippet wordsHelp()}<HelpMark title={ta('lbl.longWords')} lines={[ta('tip.theme.longWords')]} />{/snippet}
{#snippet smallHelp()}<HelpMark title={ta('lbl.smallCorners')} lines={[ta('tip.theme.radiusSm')]} />{/snippet}
{#snippet largeHelp()}<HelpMark title={ta('lbl.largeCorners')} lines={[ta('tip.theme.radiusMd')]} />{/snippet}

<div class="panel-body">
  <ThemeSummary />

  <Group id="presets" title={ta('lbl.themePresets')}><ThemePresets /></Group>

  <!-- The modes the site has, and with both, the one a new visitor sees first and where the dark colours come from -->
  <Group bare id="modes" title={ta('lbl.dualMode')}>
    <ChoiceRow label={ta('lbl.dualMode')} value={mode} options={[['light', ta('lbl.light')], ['dark', ta('lbl.dark')], ['both', ta('opt.mode.both'), ta('tip.theme.dualMode')]]}
      onchange={setSiteMode} />
    {#if mode === 'both'}
      <ChoiceRow label={ta('lbl.shownFirst')} aside={firstHelp} value={theme.first ?? 'device'} options={[['device', ta('opt.first.device')], ['light', ta('lbl.light')], ['dark', ta('lbl.dark')]]}
        onchange={(v) => change((t) => setFirst(t, v))} />
      <ChoiceRow label={ta('lbl.darkColors')} aside={darkHelp} value={followsLight(theme) ? 'follow' : 'own'} options={[['follow', ta('opt.dark.follow')], ['own', ta('opt.dark.own')]]}
        onchange={(v) => setSiteFollows(v === 'follow')} />
    {/if}
  </Group>

  <Group bare id="accent" title={ta('palette.accent')}><ThemeAccent /></Group>

  <Group id="typography" title={ta('theme.fonts')}>
    <DropdownRow inline label={ta('lbl.headings')} title={ta('tip.theme.headingFont')} value={theme.tokens.font.heading} options={fontOptions('heading')}
      onchange={(v) => change((t) => { t.tokens.font.heading = v; })} />
    <DropdownRow inline label={ta('lbl.bodyText')} title={ta('tip.theme.bodyFont')} value={theme.tokens.font.body} options={fontOptions('body')}
      onchange={(v) => change((t) => { t.tokens.font.body = v; })} />
    <!-- Long words in the site's texts: kept whole, the standard, or hyphenated (ADR-0034); a text block can have its own -->
    <Setting own={theme.words === 'hyphenate'} reset={() => setWords('whole')}>
      <ChoiceRow label={ta('lbl.longWords')} aside={wordsHelp} value={theme.words === 'hyphenate' ? 'hyphenate' : 'whole'}
        options={[['whole', ta('opt.longWords.whole')], ['hyphenate', ta('opt.longWords.hyphenate')]]} onchange={setWords} />
    </Setting>
  </Group>

  <Group id="shape" title={ta('group.shape')}>
    <SliderRow label={ta('lbl.smallCorners')} aside={smallHelp} value={px('sm')} min={0} max={24} step={1} unit="px" oninput={(v) => setCorners('sm', v)} />
    <SliderRow label={ta('lbl.largeCorners')} aside={largeHelp} value={px('md')} min={0} max={40} step={1} unit="px" oninput={(v) => setCorners('md', v)} />
  </Group>

  <Group bare id="colours" title={ta('theme.allColours')}><ThemeColours /></Group>
</div>
