<script>
  /* «The whole text»: the level and the look every line of a text has in common, each choice set on all of them at once (lib/whole-text.js). */
  // On the terms of sale the size and the font stand alone.
  import { getContext } from 'svelte';
  import ChoiceRow from '../lib/kit/ChoiceRow.svelte';
  import ColourRow from '../lib/kit/ColourRow.svelte';
  import Coming from '../lib/kit/Coming.svelte';
  import Dropdown from '../lib/kit/Dropdown.svelte';
  import DropdownRow from '../lib/kit/DropdownRow.svelte';
  import ExtraRows from '../lib/kit/ExtraRows.svelte';
  import Group from '../lib/kit/Group.svelte';
  import HelpMark from '../lib/kit/HelpMark.svelte';
  import MenuDivider from '../lib/kit/MenuDivider.svelte';
  import NumberField from '../lib/kit/NumberField.svelte';
  import NumberRow from '../lib/kit/NumberRow.svelte';
  import Row from '../lib/kit/Row.svelte';
  import Setting from '../lib/kit/Setting.svelte';
  import SliderRow from '../lib/kit/SliderRow.svelte';
  import { pinnedNow } from './pinned.js';
  import { ta } from '$engine/i18n.js';
  import { textDesign } from '$engine/doc-designs.js';
  import { fontChoices } from '$engine/fonts.js';
  import { SIZE_MIN, SIZE_MAX } from '$engine/text-typo.js';
  import { LEVELS, levelStyle, readWhole, shownHtml } from '../lib/whole-text.js';
  import { faceName } from '../lib/text-strip.js';
  import { historyState } from '../state/history.svelte.js';
  import { textLooksState } from '../state/text-looks.svelte.js';
  const ed = getContext('urd-editor');
  const block = $derived(ed.selectedBlock);
  const { setBlockProp, setBlockProps } = ed;
  const pinned = pinnedNow();
  let { terms = false } = $props();

  const LATER = 'v0.8';
  const MIXED = 'mixed';
  const LINE = { min: 0.5, max: 4, step: 0.05 };
  const TRACKING = { min: -2, max: 10, step: 0.1 };
  const MORE_LATER = ['coming.textLetters', 'coming.textLinks', 'coming.textEffects', 'coming.textLines'];

  // The page is asked how it draws each level when the text, the view or a change of the draft may have given another answer.
  $effect(() => {
    void ed.viewMode;
    void ed.edits;
    void ed.restores;
    return textLooksState.ask(block.blockId);
  });
  const looks = $derived(textLooksState.of(block.blockId));
  const whole = $derived(readWhole(shownHtml(block, ed.viewMode), looks));

  const faces = fontChoices(ta, [['', ta('tt.fromTheme')]]);
  const levels = $derived(LEVELS.map((id, i) => [id, i ? ta('tt.headingN', { n: i }) : ta('tt.paragraph'), undefined, { look: levelStyle(looks, id) }]));

  /** A style on every line; one taken away is an undo step of its own, as a way back is. */
  function set(style) {
    if (Object.values(style).some((value) => value !== null)) ed.setWholeText(style);
    else historyState.asOwnStep(() => ed.setWholeText(style));
  }
  /** What a number's field shows: every line's own number, «Mixed», or the theme's in grey; the arrows start at the first line's while the lines differ. */
  function field({ value, mixed, own, first }, write, { min, max, step = 1 }) {
    const from = Number.isFinite(first) ? first : 0;
    return {
      min, max, step, value: own && !mixed ? value : null, empty: mixed ? ta('tt.mixed') : String(value ?? ''), strong: mixed,
      onchange: write, onstep: mixed ? (times) => write(Math.min(max, Math.max(min, Math.round((from + times * step) * 100) / 100))) : undefined,
    };
  }
  const size = $derived(field(whole.size, (px) => set({ fontSize: px === null ? null : `${px}px` }), { min: SIZE_MIN, max: SIZE_MAX }));
  const line = $derived(field(whole.line, (n) => set({ lineHeight: n === null ? null : String(n) }), LINE));
  const tracking = $derived(field(whole.tracking, (px) => set({ letterSpacing: px === null ? null : `${px}px` }), TRACKING));
  const colour = $derived(whole.color.mixed ? '' : whole.color.value || 'text');

  const plain = $derived(textDesign(block.props.design) === 'plain');
  const aligned = $derived((block.props.align ?? 'left') !== 'left');
  const moreOwn = $derived(whole.tracking.own || aligned || Boolean(block.props.words) || (plain && Boolean(block.props.columns)));
  const changed = $derived(moreOwn || [whole.size, whole.font, whole.color, whole.line].some(({ own }) => own));
  const count = $derived(2 + (pinned.has('align') ? 0 : 1) + (plain ? 1 : 0));
  /** Every look back to the site's and the block's own settings back to the standard; the levels stay, since they are what the lines are. */
  const reset = () => historyState.asOwnStep(() => ed.setWholeText({ fontSize: null, fontFamily: null, color: null, lineHeight: null, letterSpacing: null },
    { align: 'left', words: null, columns: null, columnGap: null }));
  const resetTerms = () => historyState.asOwnStep(() => ed.setWholeText({ fontSize: null, fontFamily: null }));
  const setColumns = (n) => (n > 1 ? setBlockProp('columns', n) : setBlockProps('columns', { columns: null, columnGap: null }));
  const uid = $props.id();
</script>

{#snippet font()}
  <Setting source="theme" own={whole.font.own} reset={() => set({ fontFamily: null })}>
    <DropdownRow inline label={ta('tt.font')} value={whole.font.mixed ? MIXED : whole.font.value} options={faces}
      other={whole.font.mixed ? ta('tt.mixed') : faceName(whole.font.value, faces)} onchange={(stack) => set({ fontFamily: stack || null })} />
  </Setting>
{/snippet}

{#key block.blockId}
  {#if terms}
    <Group id="whole-text" title={ta('group.wholeText')} reset={whole.size.own || whole.font.own ? resetTerms : null}>
      <Setting source="theme" own={whole.size.own} reset={() => set({ fontSize: null })}>
        <NumberRow label={ta('lbl.textSize')} unit="px" {...size} />
      </Setting>
      {@render font()}
    </Group>
  {:else}
    <Group id="whole-text" title={ta('group.wholeText')} reset={changed ? reset : null}>
      <Coming strong name={ta('coming.textStyle')} version={LATER} />
      <Setting source="theme" own={whole.size.own} reset={() => set({ fontSize: null })}>
        <Row over label={ta('lbl.levelSize')} labelId="{uid}-level">
          <div class="level-size">
            <Dropdown labelledby="{uid}-level" value={whole.level.mixed ? MIXED : whole.level.value} options={levels} other={ta('tt.mixed')} onchange={(level) => set({ level })}>
              {#snippet foot()}<MenuDivider /><Coming name={ta('tt.looks')} version={LATER} />{/snippet}
            </Dropdown>
            <NumberField class="in-row" label={ta('tt.size')} unit="px" {...size} />
          </div>
        </Row>
      </Setting>
      {@render font()}
      <Setting source="theme" own={whole.color.own} reset={() => set({ color: null })}>
        <ColourRow label={ta('lbl.colour')} value={colour} tokens={ed.themeSwatches()} none={ta('tt.mixed')}
          onchange={(picked) => set({ color: /^[a-z][a-z0-9-]*$/i.test(picked) ? `var(--urd-color-${picked})` : picked })} />
      </Setting>
      <Setting source="theme" own={whole.line.own} reset={() => set({ lineHeight: null })}>
        <NumberRow label={ta('tt.lineHeight')} decimals={2} {...line} />
      </Setting>
      <ExtraRows id="whole-text" {count} own={moreOwn}>
        <Setting source="theme" own={whole.tracking.own} reset={() => set({ letterSpacing: null })}>
          <NumberRow label={ta('tt.letterSpacing')} unit="px" decimals={1} {...tracking} />
        </Setting>
        <Setting pin="align" own={aligned} reset={() => setBlockProp('align', 'left')}>
          <ChoiceRow label={ta('lbl.align')} title={ta('tip.text.align')} value={block.props.align ?? 'left'}
            options={[['left', ta('common.left')], ['center', ta('common.center')], ['right', ta('common.right')]]}
            onchange={(v) => setBlockProp('align', v)} />
        </Setting>
        <!-- Long words: the theme's, hyphenated, or kept whole (ADR-0034) -->
        <Setting source="theme" own={Boolean(block.props.words)} reset={() => setBlockProp('words', null)}>
          <DropdownRow label={ta('lbl.longWords')} title={ta('tip.text.longWords')} value={block.props.words ?? ''}
            options={[['', ta('opt.longWords.theme')], ['whole', ta('opt.longWords.whole')], ['hyphenate', ta('opt.longWords.hyphenate')]]}
            onchange={(v) => setBlockProp('words', v || null)} />
        </Setting>
        {#if plain}
          <!-- Text in columns, and the space between them while there is more than one -->
          <Setting own={Boolean(block.props.columns)} reset={() => setColumns(1)}>
            <NumberRow label={ta('lbl.columns')} min={1} max={4} value={block.props.columns ?? 1} onchange={setColumns}>
              {#snippet aside()}<HelpMark title={ta('lbl.columns')} lines={[ta('tip.text.columns')]} />{/snippet}
            </NumberRow>
          </Setting>
          {#if block.props.columns > 1}
            <Setting own={block.props.columnGap != null} reset={() => setBlockProp('columnGap', null)}>
              <SliderRow label={ta('lbl.columnGap')} value={block.props.columnGap ?? 32} min={8} max={96} step={4} unit="px" oninput={(v) => setBlockProp('columnGap', v)} />
            </Setting>
          {/if}
        {/if}
        {#each MORE_LATER as key (key)}<Coming strong name={ta(key)} version={LATER} />{/each}
        {#snippet folded()}<Coming strong name={ta('coming.textMore')} version={LATER} />{/snippet}
      </ExtraRows>
    </Group>
    <Coming strong name={ta('coming.textCount')} version={LATER} />
  {/if}
{/key}

<style>
  .level-size {
    display: flex;
    gap: 6px;
  }
</style>
