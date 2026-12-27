<script>
  /* The kit's second level: a label beside a control, and the lists of rows and cards. */
  import { setContext } from 'svelte';
  import { ICONS } from '../src/lib/icons.js';
  import ActionRow from '../src/lib/rows/ActionRow.svelte';
  import Capability from '../src/lib/rows/Capability.svelte';
  import CardList from '../src/lib/rows/CardList.svelte';
  import ColourRow from '../src/lib/rows/ColourRow.svelte';
  import ColoursRow from '../src/lib/rows/ColoursRow.svelte';
  import Fold from '../src/lib/rows/Fold.svelte';
  import LinkField from '../src/lib/LinkField.svelte';
  import ListEditor from '../src/lib/rows/ListEditor.svelte';
  import LookChoice from '../src/lib/rows/LookChoice.svelte';
  import LookRows from '../src/lib/rows/LookRows.svelte';
  import NumberRow from '../src/lib/rows/NumberRow.svelte';
  import PanelLinkRow from '../src/lib/rows/PanelLinkRow.svelte';
  import PictureRow from '../src/lib/rows/PictureRow.svelte';
  import SelectRow from '../src/lib/rows/SelectRow.svelte';
  import Setting from '../src/lib/rows/Setting.svelte';
  import SliderRow from '../src/lib/rows/SliderRow.svelte';
  import SubHeading from '../src/lib/rows/SubHeading.svelte';
  import SwitchRow from '../src/lib/rows/SwitchRow.svelte';
  import { folds } from '../src/lib/folds.svelte.js';
  import Piece from './Piece.svelte';
  import State from './State.svelte';
  import Within from './Within.svelte';
  import { SWATCHES, standInBlock } from './stand-in.svelte.js';

  setContext('kit-level', 'rows');

  const FONTS = [['', 'From theme'], ['georgia', 'Georgia'], ['courier', 'Courier New'], ['trebuchet', 'Trebuchet MS']];
  const PEOPLE = [{ id: 'a', name: 'Chair', who: 'Kari Dahl' }, { id: 'b', name: 'Treasurer', who: 'Ola Berg' }, { id: 'c', name: 'Secretary', who: '' }];
  /** A list with one of its items moved. */
  const moved = (list, from, to) => list.toSpliced(from, 1).toSpliced(to, 0, list[from]);
  const without = (list, i) => list.toSpliced(i, 1);
  const added = (list) => [...list, { id: `n${Date.now()}`, name: 'New role', who: '' }];
  const card = (person) => ({ name: person.name, detail: person.who, warn: person.who ? undefined : 'Nobody has this role' });
  const designPicture = (id) => `/admin/designs/block-contact-${id}.webp`;
  const DESIGN = designPicture('card');
  const DESIGNS = [['card', 'Card'], ['lines', 'Lines'], ['tiles', 'Tiles'], ['strip', 'Strip']].map(([id, name]) => ({ id, name, picture: designPicture(id) }));

  /** The place a group's card stands in: the settings of a block that uses it. */
  const settingsOf = (block, page) => ({ 'urd-editor': standInBlock(block, page) });
  const LINKED = { sections: [{ id: 's', blocks: [{ id: 'link', type: 'button', props: { text: 'Opening hours', target: 'hours' } }] }] };
  // A card is folded by its group's name, so the page draws each group once, and each starts as its state is named.
  for (const id of ['text-box', 'link-target', 'sticky']) folds.set('cap-folded', id, id === 'sticky');
  // The browser keeps which folds stand open, so each starts as its state is named.
  for (const id of ['closed', 'open', 'reset']) folds.set('kit', id, id !== 'closed');
</script>

{#snippet space(n, set)}<Setting key="kit" own={n !== 24} reset={() => set(24)}><SliderRow label="Space" value={n} min={0} max={100} unit="px" oninput={set} /></Setting>{/snippet}
{#snippet roleField(person)}<input type="text" style="width: 100%" value={person.name} aria-label="Role" />{/snippet}
{#snippet holder(person)}<input type="text" value={person.who} placeholder="Name" aria-label="Who is {person.name}" />{/snippet}

<Piece name="Setting" from="lib/rows/Setting.svelte">
  <State name="At its default" value={24}>{#snippet children(n, set)}{@render space(n, set)}{/snippet}</State>
  <State name="With a value of its own" value={64}>{#snippet children(n, set)}{@render space(n, set)}{/snippet}</State>
</Piece>

<Piece name="Switch row" from="lib/rows/SwitchRow.svelte">
  <State name="Off" value={false}>{#snippet children(on, set)}<SwitchRow label="Show in menu" checked={on} onchange={set} />{/snippet}</State>
  <State name="On" value={true}>{#snippet children(on, set)}<SwitchRow label="Show in menu" checked={on} onchange={set} />{/snippet}</State>
  <State name="Disabled"><SwitchRow label="Show in menu" checked={false} disabled onchange={() => {}} /></State>
</Piece>

<Piece name="Slider row" from="lib/rows/SliderRow.svelte">
  <State name="Its label over it" value={70}>{#snippet children(n, set)}<SliderRow label="Opacity" value={n} min={0} max={100} unit="%" oninput={set} />{/snippet}</State>
  <State name="On one line" value={12}>{#snippet children(n, set)}<SliderRow inline label="Corner size" value={n} min={0} max={100} oninput={set} />{/snippet}</State>
  <State name="On one line, from the middle" value={-15}>{#snippet children(n, set)}<SliderRow inline label="Warmth" value={n} min={-100} max={100} oninput={set} />{/snippet}</State>
</Piece>

<Piece name="Number row" from="lib/rows/NumberRow.svelte">
  <State name="With a value" value={3}>{#snippet children(n, set)}<NumberRow label="Columns" value={n} min={1} max={12} onchange={set} />{/snippet}</State>
  <State name="With a unit" value={24}>{#snippet children(n, set)}<NumberRow label="Space between columns" value={n} min={0} max={200} unit="px" onchange={set} />{/snippet}</State>
</Piece>

<Piece name="Dropdown row" from="lib/rows/SelectRow.svelte">
  <State name="Its label over it" value="">{#snippet children(v, set)}<SelectRow label="Font" value={v} options={FONTS} onchange={set} />{/snippet}</State>
  <State name="On one line" value="georgia">{#snippet children(v, set)}<SelectRow inline label="Font" value={v} options={FONTS} onchange={set} />{/snippet}</State>
  <State name="Disabled"><SelectRow label="Font" value="georgia" options={FONTS} disabled /></State>
</Piece>

<Piece name="Colour row" from="lib/rows/ColourRow.svelte">
  <State name="With no colour" value="">{#snippet children(v, set)}<ColourRow label="Background" value={v} tokens={SWATCHES} allowClear onchange={set} />{/snippet}</State>
  <State name="With a colour from the theme" value="accent">{#snippet children(v, set)}<ColourRow label="Background" value={v} tokens={SWATCHES} allowClear onchange={set} />{/snippet}</State>
  <State name="With a colour of its own" value="#c81d25">{#snippet children(v, set)}<ColourRow label="Background" value={v} tokens={SWATCHES} allowClear onchange={set} />{/snippet}</State>
</Piece>

<Piece name="Colours row" from="lib/rows/ColoursRow.svelte">
  <State name="Several colours of one thing" value={{ text: 'text', line: '#ff6663' }}>
    {#snippet children(v, set)}
      <ColoursRow label="Colours" tokens={SWATCHES} items={[
        { key: 'text', name: 'Text colour', caption: 'Text', value: v.text, onchange: (c) => set({ ...v, text: c }) },
        { key: 'line', name: 'Line colour', caption: 'Line', value: v.line, onchange: (c) => set({ ...v, line: c }) },
      ]} />
    {/snippet}
  </State>
</Piece>

<Piece name="Link row" from="lib/LinkField.svelte">
  <State name="With a page"><LinkField label="Link" value={{ page: 'contact' }} /></State>
  <State name="With no link"><LinkField label="Link" /></State>
  <State name="To a page that is gone"><LinkField label="Link" value={{ page: 'stalls' }} /></State>
</Piece>

<Piece name="Picture row" from="lib/rows/PictureRow.svelte">
  <State name="With the picture of the design in use"><PictureRow label="Design" value="Card" picture={DESIGN} /></State>
  <State name="With no picture"><PictureRow label="Design" value="Card" /></State>
</Piece>

<Piece name="Look choice" from="lib/rows/LookChoice.svelte">
  <State name="As a row that opens the picker"><LookChoice label="Design" value="Card" picture={DESIGN} /></State>
  <State name="As pictures in place, one chosen" value="card">
    {#snippet children(v, set)}
      <Within is={{ 'menu-only': { only: 'look:design' } }}><LookChoice label="Design" current={v} designs={() => DESIGNS} onpick={set} onopen={() => {}} /></Within>
    {/snippet}
  </State>
</Piece>

<Piece name="Look choices together" from="lib/rows/LookRows.svelte">
  <State name="Two side by side">
    <LookRows pins={['design']}><LookChoice label="Design" value="Card" picture={DESIGN} /><LookChoice label="On a phone" value="Lines" picture={designPicture('lines-phone')} /></LookRows>
  </State>
</Piece>

<Piece name="Fold" from="lib/rows/Fold.svelte">
  <State name="Closed, with its value"><Fold surface="kit" id="closed" title="Shadow" value="Soft">Its settings</Fold></State>
  <State name="Open"><Fold surface="kit" id="open" title="Shadow" value="Soft">Its settings</Fold></State>
  <State name="Open, with «Reset this group» at its foot"><Fold surface="kit" id="reset" title="Shadow" value="Soft" reset={() => {}}>Its settings</Fold></State>
</Piece>

<Piece name="Card of a group" from="lib/rows/Capability.svelte">
  <State name="Open">
    <Within is={settingsOf({ props: { box: true } })}><Capability id="text-box"><SwitchRow label="Shadow" checked={true} onchange={() => {}} /></Capability></Within>
  </State>
  <State name="Folded, with its value">
    <Within is={settingsOf({ sticky: { offset: 16, until: null } })}><Capability id="sticky"><NumberRow label="Space above" value={16} min={0} max={200} unit="px" /></Capability></Within>
  </State>
  <State name="With one switch">
    <Within is={settingsOf({ decor: true })}><Capability id="decor" /></Within>
  </State>
  <State name="One that cannot be removed">
    <Within is={settingsOf({ anchor: 'hours' }, LINKED)}><Capability id="link-target"><input type="text" value="hours" aria-label="Link name" /></Capability></Within>
  </State>
</Piece>

<Piece name="Row to another panel" from="lib/rows/PanelLinkRow.svelte">
  <State name="At rest"><PanelLinkRow label="Site links" to="Site" /></State>
  <State name="With a value">
    <PanelLinkRow label="Site links" to="Site">{#snippet value()}<span>4 links</span>{/snippet}</PanelLinkRow>
  </State>
</Piece>

<Piece name="Row of actions" from="lib/rows/ActionRow.svelte">
  <State name="With one that cannot be used, and a removal in two presses">
    <ActionRow label="Section" actions={[
      { id: 'copy', icon: ICONS.copy, label: 'Duplicate', run() {} },
      { id: 'up', icon: ICONS.up, label: 'Move up', disabled: true, run() {} },
      { id: 'down', icon: ICONS.down, label: 'Move down', run() {} },
      { id: 'delete', icon: ICONS.bin, label: 'Delete', arm: 'Press again to delete', danger: true, run() {} },
    ]} />
  </State>
</Piece>

<Piece name="Heading over rows" from="lib/rows/SubHeading.svelte">
  <State name="At rest"><SubHeading text="On a phone" /><SwitchRow label="Show in menu" checked={true} onchange={() => {}} /></State>
</Piece>

<Piece name="List of rows" from="lib/rows/ListEditor.svelte">
  <State name="With rows" value={PEOPLE}>
    {#snippet children(list, set)}
      <ListEditor items={list} label="Roles" {card} row={roleField} onmove={(from, to) => set(moved(list, from, to))} onremove={(i) => set(without(list, i))} onadd={() => set(added(list))} addLabel="Add role" />
    {/snippet}
  </State>
  <State name="Empty" value={[]}>
    {#snippet children(list, set)}
      <ListEditor items={list} label="Roles" {card} row={roleField} onmove={(from, to) => set(moved(list, from, to))} onremove={(i) => set(without(list, i))} onadd={() => set(added(list))} addLabel="Add role" />
    {/snippet}
  </State>
</Piece>

<Piece name="List of cards" from="lib/rows/CardList.svelte">
  <State name="Closed, one with a warning" value={{ list: PEOPLE, open: null }}>{#snippet children(v, set)}{@render cards(v, set)}{/snippet}</State>
  <State name="One open" value={{ list: PEOPLE, open: 'b' }}>{#snippet children(v, set)}{@render cards(v, set)}{/snippet}</State>
</Piece>

{#snippet cards(v, set)}
  <CardList items={v.list} label="Roles" {card} body={holder} isOpen={(i) => v.list[i]?.id === v.open} ontoggle={(i) => set({ ...v, open: v.list[i].id === v.open ? null : v.list[i].id })}
    onmove={(from, to) => set({ ...v, list: moved(v.list, from, to) })} onremove={(i) => set({ ...v, list: without(v.list, i) })} removeLabel="Delete role" />
{/snippet}
