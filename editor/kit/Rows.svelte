<script>
  /* The kit's second level: a label beside a control, and the lists of rows and cards. */
  import { setContext } from 'svelte';
  import { ICONS } from '../src/lib/icons.js';
  import ActionRow from '../src/lib/kit/ActionRow.svelte';
  import AddedGroup from '../src/lib/kit/AddedGroup.svelte';
  import CardList from '../src/lib/kit/CardList.svelte';
  import ChoiceRow from '../src/lib/kit/ChoiceRow.svelte';
  import ColourRow from '../src/lib/kit/ColourRow.svelte';
  import DropdownRow from '../src/lib/kit/DropdownRow.svelte';
  import ExtraRows from '../src/lib/kit/ExtraRows.svelte';
  import Fold from '../src/lib/kit/Fold.svelte';
  import Group from '../src/lib/kit/Group.svelte';
  import GroupHead from '../src/lib/kit/GroupHead.svelte';
  import HelpMark from '../src/lib/kit/HelpMark.svelte';
  import LinkRow from '../src/lib/kit/LinkRow.svelte';
  import ListCard from '../src/lib/kit/ListCard.svelte';
  import ListEditor from '../src/lib/kit/ListEditor.svelte';
  import LookChoice from '../src/lib/kit/LookChoice.svelte';
  import LookTile from '../src/lib/kit/LookTile.svelte';
  import Link from '../src/lib/kit/Link.svelte';
  import NumberRow from '../src/lib/kit/NumberRow.svelte';
  import OpenList from '../src/lib/kit/OpenList.svelte';
  import OpenRow from '../src/lib/kit/OpenRow.svelte';
  import PanelLinkRow from '../src/lib/kit/PanelLinkRow.svelte';
  import PictureRow from '../src/lib/kit/PictureRow.svelte';
  import Row from '../src/lib/kit/Row.svelte';
  import Setting from '../src/lib/kit/Setting.svelte';
  import SliderRow from '../src/lib/kit/SliderRow.svelte';
  import ResetTwice from '../src/lib/kit/ResetTwice.svelte';
  import SubHeading from '../src/lib/kit/SubHeading.svelte';
  import SwitchRow from '../src/lib/kit/SwitchRow.svelte';
  import TextField from '../src/lib/kit/TextField.svelte';
  import TextRow from '../src/lib/kit/TextRow.svelte';
  import { folds } from '../src/lib/folds.svelte.js';
  import { settingPicture } from '../src/lib/settings-pictures.js';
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
  /** More designs than stand in place, which «See all» leads to. */
  const many = (length) => Array.from({ length }, (_, i) => ({ ...DESIGNS[i % 4], id: i ? `${DESIGNS[i % 4].id}${i}` : 'card' }));

  /** The place an added group stands in: the settings of a block that uses it. */
  const settingsOf = (block, page) => ({ 'urd-editor': standInBlock(block, page) });
  const LINKED = { sections: [{ id: 's', blocks: [{ id: 'link', type: 'button', props: { text: 'Opening hours', target: 'hours' } }] }] };
  // A group is folded by its name, so the page draws each group once, and each starts as its state is named.
  for (const id of ['text-box', 'link-target', 'sticky']) folds.set('cap-folded', id, id === 'text-box');
  // The browser keeps which folds stand open, so each starts as its state is named.
  for (const id of ['closed', 'marked', 'open', 'reset', 'twice', 'long']) folds.set('kit', id, !['closed', 'marked'].includes(id));
</script>

{#snippet space(n, set)}<Setting key="kit" own={n !== 24} reset={() => set(24)}><SliderRow label="Space" value={n} min={0} max={100} unit="px" oninput={set} /></Setting>{/snippet}
{#snippet help()}<HelpMark title="Cloudflare" lines={['The page says that the site is served by Cloudflare.']} />{/snippet}
{#snippet columns(n, set)}<Setting key="kit" own={n !== 3} reset={() => set(3)}><NumberRow label="Columns" value={n} min={1} max={12} onchange={set} /></Setting>{/snippet}
{#snippet roleField(person)}<TextField aria-label="Role" value={person.name} />{/snippet}
{#snippet holder(person)}<TextRow label="Name" value={person.who} placeholder="Kari Dahl" missing={person.who ? '' : 'Nobody has this role'} /><TextRow label="Email" value="" placeholder="name@example.no" />{/snippet}

<Piece name="Row" from="lib/kit/Row.svelte">
  <State name="With a value, and a line under its name">
    <Row label="Words on phones" value="Same" /><Row label="Position on phones" value="Same" hint="Drag the block to its position" />
  </State>
  <State name="With a value of its own" value="Row 4">{#snippet children(v, set)}<Row label="Position on phones" value={v} back={v === 'Same' ? undefined : () => set('Same')} />{/snippet}</State>
  <State name="That opens, with a mark before it">
    <Row label="Kakeklubben" onpress={() => {}} arrow>{#snippet lead()}{@html ICONS.stack}{/snippet}</Row>
    <Row label="Website" onpress={() => {}} arrow missing="No address">{#snippet lead()}{@html ICONS.stack}{/snippet}</Row>
  </State>
  <State name="Raised, the one whose place stands open beside the list" value="news">{#snippet children(id, set)}
    {#each [['news', 'Nyheter', 'News · 3 entries'], ['shop', 'Butikk', 'Products · 12 entries']] as [one, name, about] (one)}
      <Row raised label={name} hint={about} arrow onpress={() => set(one)} press={{ 'aria-current': id === one ? 'true' : undefined }} />
    {/each}
  {/snippet}</State>
  <State name="Going to a page elsewhere"><Row label="The guide" href="https://github.com/Artiscow/Urd" /></State>
  <State name="With words on where it acts"><Row label="Search in the bar" where="on a computer" value="In the middle" aside={help} /></State>
  <State name="With a «?» after its name, and a line under it"><Row raised arrow label="Cloudflare" hint="Told on the page" aside={help} onpress={() => {}} /></State>
  <State name="With a «?» after its name"><Row label="Cloudflare" value="Told on the page" aside={help} /></State>
</Piece>

<Piece name="Setting" from="lib/kit/Setting.svelte">
  <State name="At its default" value={24}>{#snippet children(n, set)}{@render space(n, set)}{/snippet}</State>
  <State name="With a value of its own" value={64}>{#snippet children(n, set)}{@render space(n, set)}{/snippet}</State>
  <State name="On one line, with a value of its own" value={4}>{#snippet children(n, set)}{@render columns(n, set)}{/snippet}</State>
</Piece>

<Piece name="Switch row" from="lib/kit/SwitchRow.svelte">
  <State name="Off" value={false}>{#snippet children(on, set)}<SwitchRow label="Hide on phones" checked={on} onchange={set} />{/snippet}</State>
  <State name="On" value={true}>{#snippet children(on, set)}<SwitchRow label="Hide on phones" checked={on} onchange={set} />{/snippet}</State>
  <State name="Disabled"><SwitchRow label="Hide on phones" checked={false} disabled onchange={() => {}} /></State>
</Piece>

<Piece name="Choice row" from="lib/kit/ChoiceRow.svelte">
  <State name="Two parts" value="content">{#snippet children(v, set)}<ChoiceRow label="Height" value={v} options={[['content', 'Follows the content'], ['own', 'Own height']]} onchange={set} />{/snippet}</State>
  <State name="Four parts" value="75">{#snippet children(v, set)}<ChoiceRow label="Width on phones" value={v} options={[['100', 'Full'], ['75', '¾'], ['50', '½'], ['25', '¼']]} onchange={set} />{/snippet}</State>
  <State name="Long parts, under each other" value="section">{#snippet children(v, set)}<ChoiceRow label="Release" value={v} options={[['section', 'Bottom of own section'], ['next', 'Bottom of the next section']]} onchange={set} />{/snippet}</State>
</Piece>

<Piece name="Slider row" from="lib/kit/SliderRow.svelte">
  <State name="Its label over it" value={130}>{#snippet children(n, set)}<SliderRow label="Size" value={n} min={50} max={200} unit="%" oninput={set} />{/snippet}</State>
  <State name="With a «?» after its label" value={8}>{#snippet children(n, set)}<SliderRow label="Small corners" value={n} min={0} max={24} unit="px" aside={help} oninput={set} />{/snippet}</State>
  <State name="On one line" value={12}>{#snippet children(n, set)}<SliderRow inline label="Corner size" value={n} min={0} max={100} oninput={set} />{/snippet}</State>
  <State name="On one line, from the middle" value={-15}>{#snippet children(n, set)}<SliderRow inline label="Warmth" value={n} min={-100} max={100} oninput={set} />{/snippet}</State>
</Piece>

<Piece name="Number row" from="lib/kit/NumberRow.svelte">
  <State name="With a value" value={4}>{#snippet children(n, set)}<NumberRow label="Rows" value={n} min={1} max={12} onchange={set} />{/snippet}</State>
  <State name="With a unit" value={16}>{#snippet children(n, set)}<NumberRow label="Distance from the top" value={n} min={0} max={200} unit="px" onchange={set} />{/snippet}</State>
  <State name="Left out, with the word for it" value={null}>{#snippet children(n, set)}<NumberRow label="Highest number" value={n} min={1} max={100} empty="All" onchange={set} />{/snippet}</State>
  <State name="Set, where it may be left out" value={12}>{#snippet children(n, set)}<NumberRow label="Highest number" value={n} min={1} max={100} empty="All" onchange={set} />{/snippet}</State>
  <State name="With a long name" value={24}>{#snippet children(n, set)}<NumberRow label="Space between the columns on a wide screen" value={n} min={0} max={200} unit="px" onchange={set} />{/snippet}</State>
</Piece>

<Piece name="Dropdown row" from="lib/kit/DropdownRow.svelte">
  <State name="Its label over it" value="georgia">{#snippet children(v, set)}<DropdownRow label="Font" value={v} options={FONTS} onchange={set} />{/snippet}</State>
  <State name="On one line" value="georgia">{#snippet children(v, set)}<DropdownRow inline label="Font" value={v} options={FONTS} onchange={set} />{/snippet}</State>
  <State name="Disabled"><DropdownRow label="Font" value="georgia" options={FONTS} disabled /></State>
</Piece>

<Piece name="Text row" from="lib/kit/TextRow.svelte">
  <State name="With words"><TextRow label="Heading" value="Tabellen" /></State>
  <State name="Waiting to be filled in"><TextRow label="Email" placeholder="name@example.no" missing="Not shown without an address" /></State>
  <State name="That the site needs, with a dot by its name"><TextRow label="Organisation number" need="The law asks for it on the page" /></State>
  <State name="With several lines"><TextRow lines={3} label="Text" value="Kakeklubben meets every Thursday at six, in the hall by the harbour." /></State>
  <State name="With an error"><TextRow label="Email" value="kari@" error="An email address has a name, @ and a place" /></State>
</Piece>

<Piece name="Link row" from="lib/kit/LinkRow.svelte">
  <State name="With a page" value={{ page: 'contact' }}>{#snippet children(v, set)}<LinkRow label="Link" value={v} onchange={set} />{/snippet}</State>
  <State name="With no link" value={null}>{#snippet children(v, set)}<LinkRow label="Link to the whole table" value={v} onchange={set} />{/snippet}</State>
  <State name="Waiting for a link" value={null}>{#snippet children(v, set)}<LinkRow label="Link" value={v} lack="Not shown without an address" onchange={set} />{/snippet}</State>
  <State name="Without its name" value={{ page: 'contact' }}>{#snippet children(v, set)}<LinkRow bare label="Link" value={v} onchange={set} />{/snippet}</State>
  <State name="To a page that is gone" value={{ page: 'stalls' }}>{#snippet children(v, set)}<LinkRow label="Link" value={v} onchange={set} />{/snippet}</State>
</Piece>

<Piece name="Colour row" from="lib/kit/ColourRow.svelte">
  <State name="Colours from the theme" value={{ fill: 'accent', words: 'accent-text' }}>
    {#snippet children(v, set)}
      <ColourRow label="Fill" value={v.fill} tokens={SWATCHES} onchange={(c) => set({ ...v, fill: c })} />
      <ColourRow label="Text colour" value={v.words} tokens={SWATCHES} onchange={(c) => set({ ...v, words: c })} />
    {/snippet}
  </State>
  <State name="With no colour" value="">{#snippet children(v, set)}<ColourRow label="Outline" value={v} tokens={SWATCHES} allowClear onchange={set} />{/snippet}</State>
  <State name="With a colour of its own" value="#0f8f7c">{#snippet children(v, set)}<ColourRow label="Fill under the pointer" value={v} tokens={SWATCHES} allowClear onchange={set} />{/snippet}</State>
</Piece>

<Piece name="Picture row" from="lib/kit/PictureRow.svelte">
  <State name="With the picture of the design in use"><PictureRow label="Phone design" value="Card with portrait" strong picture={DESIGN} /></State>
  <State name="With no picture"><PictureRow label="Phone design" value="Same" /></State>
</Piece>

<Piece name="A design's picture" from="lib/kit/LookTile.svelte">
  <State name="Two, one of them chosen" value="card">
    {#snippet children(v, set)}<div data-looks style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px">{#each DESIGNS.slice(0, 2) as look (look.id)}<LookTile {look} on={look.id === v} onpick={set} />{/each}</div>{/snippet}
  </State>
  <State name="Hard to read where it stands"><LookTile look={DESIGNS[0]} hard onpick={() => {}} /></State>
  <State name="The same as on a computer, in words"><LookTile look={{ id: 'same', name: '', words: ['Same', 'Card'] }} onpick={() => {}} /></State>
</Piece>

<Piece name="Look choice" from="lib/kit/LookChoice.svelte">
  <State name="As pictures in place, one chosen" value="card">
    {#snippet children(v, set)}
      <LookChoice label="Design" current={v} designs={() => DESIGNS} onpick={set} onopen={() => {}} />
    {/snippet}
  </State>
  <State name="With a design of its own, in a setting" value="card">
    {#snippet children(v, set)}
      <Setting key="kit" own={v !== 'list'} reset={() => set('list')}><LookChoice label="Design" current={v} designs={() => DESIGNS} onpick={set} onopen={() => {}} /></Setting>
    {/snippet}
  </State>
  <State name="Seven or more, the first five with «See all»" value="card">
    {#snippet children(v, set)}
      <LookChoice label="Design" current={v} designs={() => many(13)} onpick={set} onopen={() => {}} />
    {/snippet}
  </State>
  <State name="More than thirty, the one in use with «See all»"><LookChoice label="Design" current="card" designs={() => many(31)} onpick={() => {}} onopen={() => {}} note="Chosen for phones only" /></State>
  <State name="With a design that is hard to read" value="card">
    {#snippet children(v, set)}
      <LookChoice label="Design" current={v} designs={() => DESIGNS.slice(0, 2)} hard={['lines']} onpick={set} onopen={() => {}} />
    {/snippet}
  </State>
  <State name="In place, as drawings, whatever the choice is" value="slot">{#snippet children(v, set)}
    <Row over snug label="Moving rows"><LookChoice inPlace heading={false} across={3} label="Moving rows" current={v} designs={() => ['slot', 'line'].map((id) => ({ id, name: id === 'slot' ? 'Slot' : 'Line', drawing: settingPicture('dragMark', id) }))} onpick={set} /></Row>
  {/snippet}</State>
  <State name="As a row that opens the designs"><LookChoice label="Design" value="Card" picture={DESIGN} /></State>
</Piece>

<Piece name="Fold" from="lib/kit/Fold.svelte">
  <State name="Closed, with its value"><Fold surface="kit" id="closed" title="Shadow" value="Soft">{@render inFold()}</Fold></State>
  <State name="Open"><Fold surface="kit" id="open" title="Shadow" value="Soft">{@render inFold()}</Fold></State>
  <State name="Open, with something changed"><Fold surface="kit" id="reset" title="Shadow" value="Soft" reset={() => {}}>{@render inFold()}</Fold></State>
  <State name="Open, with a reset that acts at its second press" value={0}>{#snippet children(v, set)}
    <Fold surface="kit" id="twice" title="Editing" value="Line" reset={v ? null : () => set(1)} twice={{ again: 'Press again to reset', done: Boolean(v), undo: () => set(0) }}>{@render inFold()}</Fold>
  {/snippet}</State>
  <State name="Closed, its value under its name"><Fold surface="kit" id="below" title="Look" value="Neutral grey · System · Medium" below>{@render inFold()}</Fold></State>
  <State name="Closed, with a mark after its name"><Fold surface="kit" id="marked" title="Grid" value="16 px · Snap on" mark={help}>{@render inFold()}</Fold></State>
  <State name="Open, with a long name"><Fold surface="kit" id="long" title="Placement, layer and rotation on the phone" reset={() => {}}>{@render inFold()}</Fold></State>
</Piece>

<Piece name="Reset that acts at its second press" from="lib/kit/ResetTwice.svelte">
  <State name="Under a list of settings" value={false}>{#snippet children(v, set)}<ResetTwice label="Restore defaults" again="Press again to restore defaults" done={v} onreset={() => set(true)} onundo={() => set(false)} />{/snippet}</State>
  <State name="Once it has acted"><ResetTwice label="Restore defaults" again="Press again to restore defaults" done onundo={() => {}} /></State>
  <State name="At the foot of a group's page"><ResetTwice outlined label="Reset group" again="Press again to reset" onreset={() => {}} /></State>
</Piece>

<Piece name="Head of a group" from="lib/kit/GroupHead.svelte">
  <State name="At rest"><GroupHead name="Colours" /></State>
  <State name="With something changed"><GroupHead name="Colours" reset={() => {}} /></State>
</Piece>

{#snippet textRows()}
  <NumberRow label="Line height" value={null} min={0.5} max={4} step={0.05} decimals={2} empty="1.6" onchange={() => {}} />
  <NumberRow label="Letter spacing" value={0.5} min={-2} max={10} step={0.1} decimals={1} unit="px" onchange={() => {}} />
{/snippet}
<Piece name="Group that always stands" from="lib/kit/Group.svelte">
  <State name="At rest"><Group id="kit-group" title="The whole text">{@render textRows()}</Group></State>
  <State name="With something changed"><Group id="kit-group-changed" title="The whole text" reset={() => {}}>{@render textRows()}</Group></State>
  <State name="With a way to link its rows, and what it is for under the pointer"><Group id="kit-group-aside" title="Space" tip="The room over the content and under it" reset={() => {}}>{#snippet aside()}<Link plain onclick={() => {}}>Link top and bottom</Link>{/snippet}{@render textRows()}</Group></State>
  <State name="Without its name, over rows that name themselves"><Group bare id="kit-group-bare" title="The whole text">{@render textRows()}</Group></State>
</Piece>

<Piece name="Group that was added" from="lib/kit/AddedGroup.svelte">
  <State name="With its rows">
    <Within is={settingsOf({ sticky: { offset: 16, until: null } })}><AddedGroup id="sticky"><SwitchRow label="On phones too" checked={false} onchange={() => {}} /><NumberRow label="Distance from the top" value={16} min={0} max={200} unit="px" /></AddedGroup></Within>
  </State>
  <State name="Folded, with its value">
    <Within is={settingsOf({ props: { box: true } })}><AddedGroup id="text-box"><SwitchRow label="Shadow" checked={true} onchange={() => {}} /></AddedGroup></Within>
  </State>
  <State name="Of one switch">
    <Within is={settingsOf({ hideMobile: true })}><AddedGroup id="phone" /></Within>
  </State>
  <State name="One that cannot be removed">
    <Within is={settingsOf({ anchor: 'hours' }, LINKED)}><AddedGroup id="link-target"><TextRow label="Name" value="hours" /></AddedGroup></Within>
  </State>
</Piece>

{#snippet bounds()}
  <NumberRow label="Smallest text" value={14} min={8} max={200} unit="px" />
  <NumberRow label="Largest text" value={24} min={8} max={200} unit="px" />
{/snippet}

<Piece name="Row to another panel" from="lib/kit/PanelLinkRow.svelte">
  <State name="Among settings"><PanelLinkRow label="Site links" to="Site › Site" /></State>
  <State name="Among cards"><PanelLinkRow raised label="Find plugins" to="GitHub and the guide" /></State>
  <State name="With a value">
    <PanelLinkRow label="Privacy page" to="Site › Legal">{#snippet value()}Personvern{/snippet}</PanelLinkRow>
  </State>
</Piece>

<Piece name="Rows behind a count" from="lib/kit/ExtraRows.svelte">
  <State name="At rest"><ExtraRows id="kit-rest" count={2}>{@render bounds()}</ExtraRows></State>
  <State name="Pressed"><ExtraRows id="kit-pressed" count={2} own>{@render bounds()}</ExtraRows></State>
</Piece>

{#snippet width()}
  <ChoiceRow label="Width on phones" value="4" options={[['8', 'Full'], ['6', '¾'], ['4', '½'], ['2', '¼']]} onchange={() => {}} />
{/snippet}
<Piece name="Row that opens in its place" from="lib/kit/OpenRow.svelte">
  <State name="At rest, as the desktop"><OpenRow label="Size on phones" value="Same">{@render width()}</OpenRow></State>
  <State name="At rest, with its own"><OpenRow label="Width on phones" value="½" strong>{@render width()}</OpenRow></State>
  <State name="Pressed"><OpenRow label="Width on phones" value="½" strong open>{@render width()}</OpenRow></State>
</Piece>

<Piece name="Heading over rows" from="lib/kit/SubHeading.svelte">
  <State name="At rest"><SubHeading text="This block's own" /><Row label="Kakeklubben" onpress={() => {}} arrow /></State>
  <State name="With a «?»"><SubHeading text="Can publish" aside={help} /><Row label="Kakeklubben" onpress={() => {}} arrow /></State>
</Piece>

<Piece name="Row of actions" from="lib/kit/ActionRow.svelte">
  <State name="With one that cannot be used, and a removal in two presses">
    <ActionRow label="Section" actions={[
      { id: 'copy', icon: ICONS.copy, label: 'Duplicate', run() {} },
      { id: 'up', icon: ICONS.up, label: 'Move up', disabled: true, run() {} },
      { id: 'down', icon: ICONS.down, label: 'Move down', run() {} },
      { id: 'delete', icon: ICONS.bin, label: 'Delete', arm: 'Press again to delete', danger: true, run() {} },
    ]} />
  </State>
</Piece>

<Piece name="List of rows" from="lib/kit/ListEditor.svelte">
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

<Piece name="List that opens" from="lib/kit/OpenList.svelte">
  <State name="With words before the names, one without a name" value={[{ id: 'a', name: 'Finale i kretscupen', before: '1999' }, { id: 'b', name: 'Event', faint: true, before: '2005' }]}>
    {#snippet children(list, set)}{@render opens(list, set, 'Add event')}{/snippet}
  </State>
  <State name="With icons, and what one of them lacks" value={[{ id: 'a', name: 'Kakeklubben', icon: ICONS.stack }, { id: 'b', name: 'Website', icon: ICONS.stack, needs: 'No address' }]}>
    {#snippet children(list, set)}{@render opens(list, set, 'Add link')}{/snippet}
  </State>
  <State name="With pictures" value={[{ id: 'a', name: 'Kaker på bordet', src: DESIGN }, { id: 'b', name: 'loddsalg-2026.webp', src: DESIGN, lacks: 'No alt text' }]}>
    {#snippet children(list, set)}{@render opens(list, set, 'Add images')}{/snippet}
  </State>
  <State name="With colours, and a value at the right" value={[{ id: 'a', name: 'Nabolaget', swatch: '#7b5aa6', detail: 'Purple' }]}>
    {#snippet children(list, set)}{@render opens(list, set, 'Add calendar')}{/snippet}
  </State>
  <State name="Empty" value={[]}>{#snippet children(list, set)}{@render opens(list, set, 'Add event')}{/snippet}</State>
</Piece>

{#snippet opens(rows, set, addLabel)}
  <OpenList {rows} label={addLabel} onopen={() => {}} onmove={(from, to) => set(moved(rows, from, to))} onadd={() => set(added(rows))} {addLabel} />
{/snippet}

<Piece name="Card of a list" from="lib/kit/ListCard.svelte">
  <State name="With a switch and a tag" value={{ on: true, open: false }}>{#snippet children(v, set)}{@render plugin(v, set, '')}{/snippet}</State>
  <State name="That needs something" value={{ on: true, open: false }}>{#snippet children(v, set)}{@render plugin(v, set, 'Needs a host in the site file')}{/snippet}</State>
  <State name="Open" value={{ on: true, open: true }}>{#snippet children(v, set)}{@render plugin(v, set, '')}{/snippet}</State>
</Piece>

<Piece name="List of cards" from="lib/kit/CardList.svelte">
  <State name="Closed, one with a warning" value={{ list: PEOPLE, open: null }}>{#snippet children(v, set)}{@render cards(v, set, true)}{/snippet}</State>
  <State name="One open" value={{ list: PEOPLE, open: 'b' }}>{#snippet children(v, set)}{@render cards(v, set, true)}{/snippet}</State>
  <State name="That keep their places" value={{ list: PEOPLE, open: 'b' }}>{#snippet children(v, set)}{@render cards(v, set, false)}{/snippet}</State>
</Piece>

{#snippet plugin(v, set, needs)}
  <ListCard card={{ name: 'Svenska', tag: '1.0.0', on: v.on, needs }} open={v.open} ontoggle={() => set({ ...v, open: !v.open })} onswitch={(on) => set({ ...v, on })} onremove={() => {}}>
    <Row label="Folder" value="lang-sv" />
  </ListCard>
{/snippet}

{#snippet inFold()}<SliderRow label="Blur" value={12} min={0} max={40} unit="px" /><ColourRow label="Colour" value="text" tokens={SWATCHES} />{/snippet}

{#snippet cards(v, set, moves)}
  <CardList items={v.list} label="Roles" {card} body={holder} isOpen={(i) => v.list[i]?.id === v.open} ontoggle={(i) => set({ ...v, open: v.list[i].id === v.open ? null : v.list[i].id })}
    onmove={moves ? (from, to) => set({ ...v, list: moved(v.list, from, to) }) : undefined} onremove={(i) => set({ ...v, list: without(v.list, i) })} removeLabel="Remove role"
    onadd={() => set({ ...v, list: added(v.list) })} addLabel="Add role" />
{/snippet}
