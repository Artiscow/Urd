<script>
  /* The kit's first level: the smallest pieces, each holding one value or doing one action. */
  import { setContext } from 'svelte';
  import { ICONS } from '../src/lib/icons.js';
  import Choice from '../src/lib/Choice.svelte';
  import Dropdown from '../src/lib/Dropdown.svelte';
  import StepField from '../src/lib/StepField.svelte';
  import ErrorLine from '../src/lib/rows/ErrorLine.svelte';
  import Fold from '../src/lib/rows/Fold.svelte';
  import IconButton from '../src/lib/rows/IconButton.svelte';
  import SearchField from '../src/lib/rows/SearchField.svelte';
  import Slider from '../src/lib/rows/Slider.svelte';
  import { folds } from '../src/lib/folds.svelte.js';
  import DestTabs from '../src/shell/DestTabs.svelte';
  import Piece from './Piece.svelte';
  import State from './State.svelte';

  setContext('kit-level', 'controls');

  const WIDTHS = [['narrow', 'Narrow'], ['normal', 'Normal'], ['wide', 'Wide']];
  const WITH_NOTES = [['all', 'Everyone', 'The page is in the menu and the search engines find it.'], ['link', 'Those with the link', 'The page is in no menu and asks not to be found.']];
  const FONTS = [['georgia', 'Georgia', undefined, { font: 'Georgia, serif' }], ['courier', 'Courier New', undefined, { font: '"Courier New", monospace' }]];
  const partly = (box) => { box.indeterminate = true; };
  // The browser keeps which folds stand open, so each starts as its state is named.
  folds.set('kit', 'closed', false);
  folds.set('kit', 'open', true);
  folds.set('kit', 'reset', true);
</script>

<Piece name="Button" from="app.css">
  <State name="Plain"><button type="button" class="ghost action">Edit columns</button></State>
  <State name="Plain, with an icon"><button type="button" class="ghost action">{@html ICONS.plus}Add column</button></State>
  <State name="Plain, disabled"><button type="button" class="ghost action" disabled>Edit columns</button></State>
  <State name="In a list"><button type="button" class="ghost">Opening hours</button></State>
  <State name="On the accent"><button type="button" class="primary">Publish</button></State>
  <State name="On the accent, disabled"><button type="button" class="primary" disabled>Publish</button></State>
  <State name="A removal"><button type="button" class="ghost action danger">{@html ICONS.bin}Delete section</button></State>
  <State name="A removal, disabled"><button type="button" class="ghost action danger" disabled>{@html ICONS.bin}Delete section</button></State>
</Piece>

<Piece name="Icon button" from="lib/rows/IconButton.svelte">
  <State name="At rest"><IconButton icon={ICONS.copy} label="Duplicate" /></State>
  <State name="Pressed" value={true}>{#snippet children(on, set)}<IconButton icon={on ? ICONS.pinOn : ICONS.pin} label="Pin" pressed={on} onclick={() => set(!on)} />{/snippet}</State>
  <State name="Disabled"><IconButton icon={ICONS.up} label="Move up" disabled /></State>
  <State name="Quiet"><IconButton icon={ICONS.reset} label="Reset" quiet /></State>
  <State name="Quiet and small"><IconButton icon={ICONS.reset} label="Reset" quiet size="sm" /></State>
  <State name="A removal"><IconButton icon={ICONS.bin} label="Delete" danger /></State>
  <State name="A removal that waits for its second press"><IconButton icon={ICONS.bin} label="Press again to delete" danger class="armed" /></State>
</Piece>

<Piece name="Text field" from="app.css">
  <State name="Empty"><input type="text" placeholder="Title" aria-label="Title" /></State>
  <State name="With a value"><input type="text" value="Winter market" aria-label="Title" /></State>
  <State name="With an error">
    <input type="text" value="winter market" aria-label="Address" aria-invalid="true" aria-describedby="kit-address-error" />
    <ErrorLine id="kit-address-error" polite text="An address has no spaces. Write winter-market." />
  </State>
  <State name="Disabled"><input type="text" value="Winter market" aria-label="Title" disabled /></State>
  <State name="Several lines, empty"><textarea rows="3" placeholder="Description" aria-label="Description"></textarea></State>
  <State name="Several lines, with a value"><textarea rows="3" aria-label="Description">Stalls, music and warm drinks in the square, the first weekend of December.</textarea></State>
</Piece>

<Piece name="Search field" from="lib/rows/SearchField.svelte">
  <State name="Empty" value="">{#snippet children(words, set)}<SearchField menu={false} label="Search pages" get={() => words} {set} />{/snippet}</State>
  <State name="With words" value="market">{#snippet children(words, set)}<SearchField menu={false} label="Search pages" get={() => words} {set} />{/snippet}</State>
</Piece>

<Piece name="Number" from="lib/StepField.svelte">
  <State name="With a value" value={3}>{#snippet children(n, set)}<StepField value={n} min={1} max={12} label="Columns" onchange={set} />{/snippet}</State>
  <State name="With a unit" value={24}>{#snippet children(n, set)}<StepField value={n} min={0} max={200} unit="px" label="Space" onchange={set} />{/snippet}</State>
  <State name="With decimals" value={1.45}>{#snippet children(n, set)}<StepField value={n} min={1} max={2} step={0.05} decimals={2} label="Line height" onchange={set} />{/snippet}</State>
</Piece>

<Piece name="Dropdown" from="lib/Dropdown.svelte">
  <State name="With a choice" value="normal">{#snippet children(v, set)}<Dropdown value={v} options={WIDTHS} onchange={set} />{/snippet}</State>
  <State name="With nothing chosen">{#snippet children(v, set)}<div class="field-stack"><span class="mini-label" id="kit-width">Width</span><Dropdown labelledby="kit-width" value={v} options={WIDTHS} onchange={set} /></div>{/snippet}</State>
  <State name="Disabled"><Dropdown value="normal" options={WIDTHS} disabled /></State>
  <State name="Choices with a line under them" value="all">{#snippet children(v, set)}<Dropdown value={v} options={WITH_NOTES} onchange={set} />{/snippet}</State>
  <State name="Fonts, each in its own letters" value="georgia">{#snippet children(v, set)}<Dropdown value={v} options={FONTS} onchange={set} />{/snippet}</State>
  <State name="Small, under a name" value="normal">{#snippet children(v, set)}<Dropdown compact value={v} options={WIDTHS} onchange={set} />{/snippet}</State>
</Piece>

<Piece name="Tabs" from="shell/DestTabs.svelte">
  <State name="With a tab open"><DestTabs /></State>
</Piece>

<Piece name="Segmented choice" from="lib/Choice.svelte">
  <State name="Few and short" value="on">{#snippet children(v, set)}<Choice label="Shadow" value={v} options={[['on', 'On'], ['off', 'Off']]} onchange={set} />{/snippet}</State>
  <State name="Under its label" value="normal">{#snippet children(v, set)}<Choice label="Width" value={v} options={WIDTHS} onchange={set} />{/snippet}</State>
  <State name="Long, under each other" value="page">{#snippet children(v, set)}<Choice label="Show on" value={v} options={[['page', 'Only this page'], ['group', 'Every page in the group'], ['all', 'Every page on the site']]} onchange={set} />{/snippet}</State>
  <State name="Over the whole row" value="phone">{#snippet children(v, set)}<Choice fill label="View" value={v} options={[['desktop', 'Desktop'], ['phone', 'Phone']]} onchange={set} />{/snippet}</State>
  <State name="With nothing chosen">{#snippet children(v, set)}<Choice label="Shadow" value={v} options={[['on', 'On'], ['off', 'Off']]} onchange={set} />{/snippet}</State>
</Piece>

<Piece name="Switch" from="app.css">
  <State name="Off"><input type="checkbox" role="switch" aria-label="Off" /></State>
  <State name="On"><input type="checkbox" role="switch" aria-label="On" checked /></State>
  <State name="Off, disabled"><input type="checkbox" role="switch" aria-label="Off" disabled /></State>
  <State name="On, disabled"><input type="checkbox" role="switch" aria-label="On" checked disabled /></State>
</Piece>

<Piece name="Tick box" from="app.css">
  <State name="Empty"><input type="checkbox" class="tick-box" aria-label="Empty" /></State>
  <State name="Ticked"><input type="checkbox" class="tick-box" aria-label="Ticked" checked /></State>
  <State name="Some of its rows ticked"><input type="checkbox" class="tick-box" aria-label="Some ticked" {@attach partly} /></State>
  <State name="Disabled"><input type="checkbox" class="tick-box" aria-label="Disabled" checked disabled /></State>
</Piece>

<Piece name="Slider" from="lib/rows/Slider.svelte">
  <State name="With a value" value={40}>{#snippet children(n, set)}<Slider value={n} min={0} max={100} label="Opacity" oninput={(e) => set(Number(e.currentTarget.value))} />{/snippet}</State>
  <State name="At its lowest" value={0}>{#snippet children(n, set)}<Slider value={n} min={0} max={100} label="Opacity" oninput={(e) => set(Number(e.currentTarget.value))} />{/snippet}</State>
  <State name="Filled from the middle" value={-30}>{#snippet children(n, set)}<Slider fromMiddle value={n} min={-100} max={100} label="Warmth" oninput={(e) => set(Number(e.currentTarget.value))} />{/snippet}</State>
</Piece>

<Piece name="Link" from="app.css">
  <State name="At rest"><span><button type="button" class="linkish">Reset group</button></span></State>
</Piece>

<Piece name="Fold" from="lib/rows/Fold.svelte">
  <State name="Closed, with its value"><Fold surface="kit" id="closed" title="Shadow" value="Soft">Its settings</Fold></State>
  <State name="Open"><Fold surface="kit" id="open" title="Shadow" value="Soft">Its settings</Fold></State>
  <State name="Open, with «Reset this group» at its foot"><Fold surface="kit" id="reset" title="Shadow" value="Soft" reset={() => {}}>Its settings</Fold></State>
</Piece>
