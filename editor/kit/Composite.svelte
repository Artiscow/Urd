<script>
  /* The kit's third level: what is built from the controls and the rows, the menus, the pickers, the search's list and the frames of panels and windows among them. */
  import { setContext } from 'svelte';
  import { adminIcon } from '$engine/admin-icons.js';
  import nb from '$engine/locales/admin/nb.js';
  import { ICONS } from '../src/lib/icons.js';
  import { blockDesigns, lookFamilies, toTopDesignSource } from '../src/lib/design-sources.js';
  import Button from '../src/lib/kit/Button.svelte';
  import ChosenTick from '../src/lib/kit/ChosenTick.svelte';
  import BesidePicker from '../src/lib/kit/BesidePicker.svelte';
  import ChoiceRow from '../src/lib/kit/ChoiceRow.svelte';
  import BarTool from '../src/lib/kit/BarTool.svelte';
  import ColorPicker from '../src/lib/kit/ColorPicker.svelte';
  import Swatches from '../src/lib/kit/Swatches.svelte';
  import ColourSetMaker from '../src/lib/kit/ColourSetMaker.svelte';
  import Coming from '../src/lib/kit/Coming.svelte';
  import DatePicker from '../src/lib/kit/DatePicker.svelte';
  import Dialog from '../src/lib/kit/Dialog.svelte';
  import EmptyState from '../src/lib/kit/EmptyState.svelte';
  import ErrorLine from '../src/lib/kit/ErrorLine.svelte';
  import FoldTab from '../src/lib/kit/FoldTab.svelte';
  import GlyphPicker from '../src/lib/kit/GlyphPicker.svelte';
  import HelpMark from '../src/lib/kit/HelpMark.svelte';
  import IconButton from '../src/lib/kit/IconButton.svelte';
  import LookGroups from '../src/lib/kit/LookGroups.svelte';
  import MarkPicker from '../src/lib/kit/MarkPicker.svelte';
  import Menu from '../src/lib/kit/Menu.svelte';
  import MenuDivider from '../src/lib/kit/MenuDivider.svelte';
  import MenuRow from '../src/lib/kit/MenuRow.svelte';
  import Panel from '../src/lib/kit/Panel.svelte';
  import PanelHead from '../src/lib/kit/PanelHead.svelte';
  import Pill from '../src/lib/kit/Pill.svelte';
  import PopUp from '../src/lib/kit/PopUp.svelte';
  import RemoveRow from '../src/lib/kit/RemoveRow.svelte';
  import Dropdown from '../src/lib/kit/Dropdown.svelte';
  import Row from '../src/lib/kit/Row.svelte';
  import ScrollArea from '../src/lib/kit/ScrollArea.svelte';
  import SearchField from '../src/lib/kit/SearchField.svelte';
  import SearchList from '../src/lib/kit/SearchList.svelte';
  import Sheet from '../src/lib/kit/Sheet.svelte';
  import SheetTip from '../src/lib/kit/SheetTip.svelte';
  import StatusLine from '../src/lib/kit/StatusLine.svelte';
  import SubMenu from '../src/lib/kit/SubMenu.svelte';
  import SwitchRow from '../src/lib/kit/SwitchRow.svelte';
  import Tabs from '../src/lib/kit/Tabs.svelte';
  import TextField from '../src/lib/kit/TextField.svelte';
  import TextRow from '../src/lib/kit/TextRow.svelte';
  import Window from '../src/lib/kit/Window.svelte';
  import Piece from './Piece.svelte';
  import State from './State.svelte';
  import { SWATCHES } from './stand-in.svelte.js';

  setContext('kit-level', 'composite');

  const nothing = () => {};
  const CONTACT = lookFamilies(blockDesigns('contact'));
  const HELP = { title: 'Collections', lines: ['A collection is a list of entries, such as news, products or events, each with the same fields. Blocks on any page show a collection, and an entry can have a page of its own.'] };
  const DENSITY = { title: 'Density', lines: ['Density sets how tall the rows in the panels, menus and lists are. Comfortable gives every row more room, which makes it easier to read and to hit. Compact fits more settings on the screen, so you scroll less. The words keep their size; only the space around them changes.'] };
  const LONG_HELP = { title: 'Space', lines: ['The room between the edge of the section and what stands in it.', 'On a phone it is never more than a sixth of the width.'] };
  const CONTENT_TABS = [['collections', 'Collections'], ['media', 'Media'], ['calendars', 'Calendars']];
  const ELEMENT_TABS = [['settings', 'Settings'], ['layout', 'Layout']];
  const LONG_TABS = ['all', 'setting', 'page', 'add', 'action'].map((id) => [id, nb.strings[`search.tab.${id}`]]);
  const SEARCH_TABS = [['all', 'All'], ['settings', 'Settings'], ['pages', 'Pages'], ['add', 'Add'], ['actions', 'Actions']];
  const RECENT = [
    { id: 'recent', name: 'Recent', rows: [{ id: 'design', name: 'Button', kind: 'Design', pinned: false }, { id: 'about', name: 'Om oss', kind: 'Page', pinned: false }, { id: 'form', name: 'Contact form', kind: 'Add', pinned: false }] },
    { id: 'selected', name: 'For the selected button', rows: [{ id: 'change', name: 'Change design', kind: 'Action' }, { id: 'colours', name: 'Colours', kind: 'Setting' }, { id: 'goes', name: 'Goes to', kind: 'Setting' }] },
  ];
  const PAGES = [{ id: 'pages', rows: [{ id: 'dugnad', name: 'Dugnad', kind: 'Page', pinned: false }] }];
  const KINDS = [['textBox', 'News', 'Stories with a date, the newest first'], ['notice', 'Notices', 'Short messages with a date, such as a change or a cancellation'], ['terms', 'Publications', 'Articles, reports and minutes with a date'], ['product', 'Products', 'Things to sell, each with a price'], ['bullets', 'Custom', 'A list of your own, such as a timeline or a list of links']];
  const FOUND = [{ id: 'found', rows: [{ id: 'contact', name: 'Kontakt', kind: 'Page', pinned: true }, { id: 'strength', name: 'Strength', kind: 'Menu › Design', note: 'Once «Glow» is on' }, { id: 'nav', name: 'Menu', via: 'header', kind: 'Design' }, { id: 'more:setting', name: 'See all', quiet: true }] }];
  const SHARED = [{ id: 'shortcuts', name: 'Shared shortcuts', rows: [{ id: 'kalender', name: 'Kalender', kind: 'Page', pinned: true }, { id: 'image', name: 'Image', kind: 'Add', pinned: true }] }, ...RECENT];
  const ACCENTS = [['#15b39a', 'Well'], ['#1a6fa8', 'Ocean'], ['#7c3aed', 'Plum'], ['#b04a63', 'Rose']].map(([colour, name]) => ({ colour, name }));
</script>

{#snippet warning()}The news list on <b>Hjem</b> will be left empty. You can restore it from «Deleted» until you publish.{/snippet}
{#snippet kebab(press, label = 'More')}<IconButton quiet icon={ICONS.kebab} {label} {...press} />{/snippet}

<Piece name="Menu" from="lib/kit/Menu.svelte">
  <State name="In a panel, from a row's ⋮">
    <Row label="Nyheter" hint="News" onpress={nothing}>{#snippet lead()}{@html adminIcon('textBox')}{/snippet}
      <Menu label="Nyheter" end>
        {#snippet trigger(press)}{@render kebab(press, 'More for Nyheter')}{/snippet}
        <MenuRow icon={ICONS.external} href="https://example.org/nyheter/">Open page</MenuRow>
        <MenuRow icon={ICONS.gear}>Settings</MenuRow>
        <MenuRow icon={ICONS.download}>Export CSV</MenuRow>
        <MenuRow icon={ICONS.upload}>Import CSV</MenuRow>
        <MenuDivider />
        <RemoveRow label="Delete" sure="Delete Nyheter" {warning} onremove={nothing} />
      </Menu>
    </Row>
  </State>
  <State name="A removal that asks for a second press, and has nothing to warn of">
    <Row label="Before the new theme" onpress={nothing}>
      <Menu label="Before the new theme" end>
        {#snippet trigger(press)}{@render kebab(press, 'More for Before the new theme')}{/snippet}
        <MenuRow icon={ICONS.pencil}>Rename</MenuRow>
        <RemoveRow label="Delete" sure="Delete point" onremove={nothing} />
      </Menu>
    </Row>
  </State>
  <State name="Over the page, from a right-click">
    <Menu label="Button" width={230} overPage>
      {#snippet trigger(press)}<Button {...press}>Button</Button>{/snippet}
      <MenuRow>Settings</MenuRow>
      <MenuDivider />
      <MenuRow keys="Ctrl+X">Cut</MenuRow>
      <MenuRow keys="Ctrl+C">Copy</MenuRow>
      <MenuRow keys="Ctrl+V">Paste</MenuRow>
      <MenuRow keys="Ctrl+D">Duplicate</MenuRow>
      <MenuDivider />
      <SubMenu label="Style"><MenuRow>Copy style</MenuRow><MenuRow>Paste style</MenuRow></SubMenu>
      <SubMenu label="Align">
        {#each ['Left', 'Centre', 'Right'] as place (place)}<MenuRow>{place}</MenuRow>{/each}
        <MenuDivider />
        {#each ['Top', 'Middle', 'Bottom'] as place (place)}<MenuRow>{place}</MenuRow>{/each}
        <MenuDivider />
        <Coming name="To other blocks" version="v0.8" />
      </SubMenu>
      <SubMenu label="Order">
        {#each ['Bring to front', 'Bring forward', 'Send backward', 'Send to back'] as way (way)}<MenuRow>{way}</MenuRow>{/each}
      </SubMenu>
      <SubMenu label="On phone">
        {#each ['Hide', 'Only on phones', 'Group', 'Pin here'] as way (way)}<MenuRow>{way}</MenuRow>{/each}
      </SubMenu>
      <MenuDivider />
      <MenuRow>Save as template</MenuRow>
      <Coming name="Lock" version="v0.7.47" />
      <MenuRow>Help</MenuRow>
      <MenuDivider />
      <RemoveRow label="Delete" keys="Delete" onremove={nothing} />
    </Menu>
  </State>
  <State name="With a row that cannot be used, and why">
    <Row label="Produkter" hint="Products" onpress={nothing}>{#snippet lead()}{@html adminIcon('product')}{/snippet}
      <Menu label="Produkter" end>
        {#snippet trigger(press)}{@render kebab(press, 'More for Produkter')}{/snippet}
        <MenuRow icon={ICONS.external} reason="No page shows this collection">Open page</MenuRow>
        <MenuRow icon={ICONS.gear}>Settings</MenuRow>
        <MenuRow icon={ICONS.download}>Export CSV</MenuRow>
        <MenuRow icon={ICONS.upload}>Import CSV</MenuRow>
        <MenuDivider />
        <RemoveRow label="Delete" onremove={nothing} />
      </Menu>
    </Row>
  </State>
  <State name="What is in use ticked at the left, in a bar of tools" value="justifyLeft">
    {#snippet children(at, set)}
      <Menu label="Alignment" width={0} ticks>
        {#snippet trigger(press)}<BarTool arrow icon={adminIcon('textLeft')} label="Alignment" {...press} />{/snippet}
        {#each [['justifyLeft', 'Align left', 'textLeft'], ['justifyCenter', 'Centre', 'textCentre'], ['justifyRight', 'Align right', 'textRight']] as [id, name, icon] (id)}
          <MenuRow icon={adminIcon(icon)} chosen={at === id} onclick={() => set(id)}>{name}</MenuRow>
        {/each}
      </Menu>
    {/snippet}
  </State>
</Piece>

<Piece name="Row that opens a menu beside it" from="lib/kit/SubMenu.svelte">
  <State name="In a menu">
    <Row label="Nyheter" hint="News">
      <Menu label="Nyheter" end>
        {#snippet trigger(press)}{@render kebab(press, 'More for Nyheter')}{/snippet}
        <SubMenu label="Open page" icon={ICONS.external} width={150}><MenuRow>Hjem</MenuRow><MenuRow>Nyheter</MenuRow></SubMenu>
        <MenuRow icon={ICONS.gear}>Settings</MenuRow>
        <MenuRow icon={ICONS.download}>Export CSV</MenuRow>
        <MenuRow icon={ICONS.upload}>Import CSV</MenuRow>
        <MenuDivider />
        <RemoveRow label="Delete" onremove={nothing} />
      </Menu>
    </Row>
  </State>
</Piece>

<Piece name="Divider in a menu" from="lib/kit/MenuDivider.svelte">
  <State name="Between two groups of rows"><MenuRow icon={ICONS.copy}>Duplicate</MenuRow><MenuDivider /><MenuRow icon={ICONS.gear}>Settings</MenuRow></State>
  <State name="With words in it"><MenuRow icon={ICONS.fit} end="12:09">Moved Hero</MenuRow><MenuDivider>Published 12:02</MenuDivider><MenuRow icon={ICONS.plus} end="11:58">Added Kontakt</MenuRow></State>
</Piece>

<Piece name="Removal in a menu" from="lib/kit/RemoveRow.svelte">
  <State name="With a warning at the first press"><RemoveRow label="Delete" sure="Delete Nyheter" {warning} onremove={nothing} /></State>
  <State name="Without a question, with its key"><RemoveRow label="Delete" keys="Delete" onremove={nothing} /></State>
</Piece>

<Piece name="Mark in words" from="lib/kit/Pill.svelte">
  <State name="What holds for a group"><span><Pill icon={adminIcon('globe')} tip="Stored in the site">Shared</Pill></span></State>
  <State name="What holds for a setting"><span><Pill icon={adminIcon('browser')} tip="Kept in this browser alone">This browser</Pill></span></State>
</Piece>

<Piece name="What comes later" from="lib/kit/Coming.svelte">
  <State name="In its place, with its version"><Coming name="People, events and documents" version="v0.8" /></State>
  <State name="On a card"><Coming small name="Two-step sign-in" version="v0.7.43" /></State>
  <State name="As a destination in the tablet layout's rail"><div class="rail-width"><Coming icon={adminIcon('destShop', 20)} name="Store" version="v1.1" /></div></State>
  <State name="Its icon before its name, as a menu's row"><Coming beside icon={adminIcon('footnote')} name="Footnote" version="v0.8" /></State>
  <State name="Its mark alone, in a bar of tools"><Coming alone icon={adminIcon('writing')} name="Writing mode" version="v0.7.43" /></State>
</Piece>

<Piece name="Head of a panel" from="lib/kit/PanelHead.svelte">
  <State name="At the left, folding to the left">
    <PanelHead name="Om oss" detail="Page settings" onfold={nothing}>
      {#snippet tools()}{@render kebab({}, 'More for Om oss')}{/snippet}
    </PanelHead>
  </State>
  <State name="Of the settings at the right, folding to the right"><PanelHead side="right" name="Button" detail="Changes this button" onfold={nothing} /></State>
  <State name="With its name alone, and a «?»"><PanelHead name="Content" help={HELP} onfold={nothing} /></State>
  <State name="Over the page, to be kept open"><PanelHead name="Content" help={HELP} onkeep={nothing} /></State>
  <State name="Over the page, to be kept open or folded"><PanelHead name="Content" help={HELP} onkeep={nothing} onfold={nothing} /></State>
  <State name="With the way back"><PanelHead name="Nyheter" detail="News" back={{ name: 'Collections', go: nothing }} onfold={nothing}>{#snippet tools()}{@render kebab({}, 'More for Nyheter')}{/snippet}</PanelHead></State>
  <State name="With the way back, its name chosen from a list" value="news">{#snippet children(id, set)}<PanelHead name="Nyheter" back={{ name: 'Collections', go: nothing }} onfold={nothing}>
    {#snippet picker()}<Dropdown compact fit value={id} options={[['news', 'Nyheter'], ['shop', 'Butikk']]} title="Another collection" onchange={set} />{/snippet}
    {#snippet tools()}{@render kebab({}, 'More for Nyheter')}{/snippet}
  </PanelHead>{/snippet}</State>
  <State name="Beside the page in the phone layout, closed by its cross"><PanelHead name="Content" help={HELP} onclose={nothing} /></State>
  <State name="Over the page in the tablet layout, closed by «Close»"><PanelHead name="Content" help={HELP} onclose={nothing} inWords /></State>
  <State name="As high as the top bar beside it"><PanelHead bar name="Settings" onclose={nothing} inWords /></State>
  <State name="As high as the top bar, with the way back"><PanelHead bar name="Size" back={{ name: 'Settings', go: nothing }} /></State>
</Piece>

<Piece name="Tab of a folded column" from="lib/kit/FoldTab.svelte">
  <State name="At the window's right edge, the whole strip pressed"><div style="display: flex; justify-content: end; height: 160px"><FoldTab label="Show settings" onclick={nothing} /></div></State>
  <State name="Low under the top bar, for a strip"><div style="height: 32px"><FoldTab low label="Show text tools" onclick={nothing} /></div></State>
</Piece>

<Piece name="Tip of a sheet" from="lib/kit/SheetTip.svelte">
  <State name="At the top, pulled down to close and up for a taller sheet" value={0}>{#snippet children(by, set)}<SheetTip label="Pull down to close, up for a taller sheet" onpull={set} onend={() => set(0)} /><Row label="Pulled" value={`${Math.round(by)} px`} />{/snippet}</State>
  <State name="At the foot of one that comes down from the top"><SheetTip foot label="Push up to close" onpull={nothing} onend={nothing} /></State>
</Piece>

<Piece name="Sheet" from="lib/kit/Sheet.svelte">
  <State name="Over a phone's lower half, following the finger on its tip" value={{ down: 0, held: false }}>
    {#snippet children(v, set)}
      <div class="phone">
        <Sheet tip="Pull down to close, up for a taller sheet" height={300} down={v.down} held={v.held} onpull={(by) => set({ down: Math.max(0, by), held: true })} onend={() => set({ down: 0, held: false })} aria-label="Content">
          <PanelHead name="Content" help={HELP} />
          <ScrollArea class="sheet-body">
            {#each ['Nyheter', 'Produkter', 'Styret', 'Sponsorer', 'Kamper', 'Dokumenter'] as name (name)}
              <Row label={name} onpress={nothing} arrow />
            {/each}
          </ScrollArea>
        </Sheet>
      </div>
    {/snippet}
  </State>
  <State name="At the page's left in a wide window">
    <div class="phone wide"><Sheet from="left" aria-label="Content"><PanelHead name="Content" help={HELP} onclose={nothing} /><ScrollArea class="sheet-body"><Row label="Nyheter" onpress={nothing} arrow /></ScrollArea></Sheet></div>
  </State>
  <State name="Over the page beside the tablet layout's rail">
    <div class="phone wide"><Sheet from="left" over aria-label="Content"><PanelHead name="Content" help={HELP} onclose={nothing} inWords /><ScrollArea class="sheet-body"><Row label="Nyheter" onpress={nothing} arrow /></ScrollArea></Sheet></div>
  </State>
  <State name="In the page's place beside the tablet layout's rail">
    <div class="phone wide"><Sheet from="left" over fill as="section" aria-label="Settings"><PanelHead bar name="Settings" onclose={nothing} inWords /><ScrollArea class="sheet-body"><Row raised bold arrow label="Look" onpress={nothing} press={{ 'aria-current': 'true' }} /></ScrollArea></Sheet></div>
  </State>
  <State wide name="At its right">
    <div class="phone wide end"><Sheet from="right" aria-label="Publish"><PanelHead name="Publish" /><ScrollArea class="sheet-body"><Row label="Every publish" onpress={nothing} arrow /></ScrollArea></Sheet></div>
  </State>
  <State name="Down from the window's top, over all else" value={false}>
    {#snippet children(open, set)}
      <Button onclick={() => set(true)}>Search</Button>
      {#if open}<Sheet from="top" as="div" tip="Push up to close" onpull={nothing} onend={() => set(false)}><ScrollArea class="sheet-body"><Row label="Colours" onpress={nothing} arrow /></ScrollArea></Sheet>{/if}
    {/snippet}
  </State>
</Piece>

<Piece name="Panel" from="lib/kit/Panel.svelte">
  <State name="At the left, with tabs" value="collections">
    {#snippet children(v, set)}
      <div class="tall">
        <Panel name="Content" help={HELP} onfold={nothing}>
          {#snippet tabs()}<Tabs tabs={CONTENT_TABS} value={v} label="Content" onpick={set} />{/snippet}
          {#each ['Nyheter', 'Produkter', 'Styret', 'Sponsorer', 'Kamper', 'Dokumenter', 'Bilder', 'Referater', 'Kurs'] as name (name)}
            <Row label={name} onpress={nothing} arrow />
          {/each}
        </Panel>
      </div>
    {/snippet}
  </State>
  <State name="At the right, with a row that stays at the foot" value="settings">
    {#snippet children(v, set)}
      <div class="tall">
        <Panel name="Button" side="right" detail="Changes this button" onfold={nothing}>
          {#snippet tabs()}<Tabs tabs={ELEMENT_TABS} value={v} label="Button" onpick={set} />{/snippet}
          <TextRow label="Words" value="Bli medlem" onchange={nothing} />
          <SwitchRow label="Opens in a new tab" checked={false} onchange={nothing} />
          {#snippet foot()}<Row label="Phone" onpress={nothing} arrow />{/snippet}
        </Panel>
      </div>
    {/snippet}
  </State>
</Piece>

<Piece name="Window" from="lib/kit/Window.svelte">
  <State name="Opened by a press, moved by its head" value={{ open: false, place: null, pinned: false }}>
    {#snippet children(v, set)}
      <Button expanded={v.open} onclick={() => set({ ...v, open: !v.open })}>Drafts</Button>
      {#if v.open}
        <Window name="Drafts" place={v.place ?? { left: 340, top: 120 }} onmove={(place) => set({ ...v, place })} onclose={() => set({ ...v, open: false })}>
          {#snippet tools()}<Button kind="quiet" icon={v.pinned ? adminIcon('unpinBlock') : adminIcon('pinBlock')} pressed={v.pinned} onclick={() => set({ ...v, pinned: !v.pinned })}>Pin</Button>{/snippet}
          {#each ['Om oss', 'Kontakt', 'Site settings'] as name (name)}<Row label={name} hint="Saved on Office laptop, 2 hours ago" onpress={nothing} arrow />{/each}
        </Window>
      {/if}
    {/snippet}
  </State>
  <State name="Over a phone's whole screen" value={false}>
    {#snippet children(open, set)}
      <Button expanded={open} onclick={() => set(!open)}>Drafts</Button>
      {#if open}
        <Window full name="Drafts" onclose={() => set(false)}>
          {#each ['Om oss', 'Kontakt', 'Site settings'] as name (name)}<Row label={name} hint="Saved on Office laptop, 2 hours ago" onpress={nothing} arrow />{/each}
        </Window>
      {/if}
    {/snippet}
  </State>
</Piece>

<Piece name="Picker beside the settings" from="lib/kit/BesidePicker.svelte">
  <State name="Opened by a row of the settings" value={{ open: false, v: 'wave', was: 'wave' }}>
    {#snippet children(s, set)}
      <div class="panel" style="width: 280px">
        <Row arrow label="Bottom edge" value={s.v} expanded={s.open} press={{ 'aria-haspopup': 'dialog' }} onpress={() => set({ ...s, open: !s.open, was: s.v })} />
        {#if s.open}
          <BesidePicker name="Bottom edge" oncancel={() => set({ ...s, open: false, v: s.was })} ondone={() => set({ ...s, open: false })}>
            <ChoiceRow label="Shape" value={s.v} options={[['none', 'None'], ['wave', 'Wave'], ['tilt', 'Tilt']]} onchange={(v) => set({ ...s, v })} />
            <SwitchRow label="Mirror" checked={false} onchange={nothing} />
          </BesidePicker>
        {/if}
      </div>
    {/snippet}
  </State>
</Piece>

<Piece name="Window over the whole admin" from="lib/kit/Dialog.svelte">
  <State name="Opened by a press" value={false}>
    {#snippet children(v, set)}
      <Button expanded={v} onclick={() => set(true)}>New page</Button>
      {#if v}
        <Dialog name="New page" width={480} onclose={() => set(false)}>
          <TextRow label="Name" value="Dugnad" onchange={nothing} />
          <ErrorLine tone="warn" text="The site has a page with this name." />
          {#snippet foot()}<Button onclick={() => set(false)}>Cancel</Button><Button kind="accent" onclick={() => set(false)}>Create page</Button>{/snippet}
        </Dialog>
      {/if}
    {/snippet}
  </State>
</Piece>

<Piece name="Search's list" from="lib/kit/SearchList.svelte">
  <State name="With nothing typed" value={{ words: '', tab: 'all' }}>
    {#snippet children(v, set)}
      <SearchList label="Search" value={v.words} tabs={SEARCH_TABS} tab={v.tab} groups={v.words ? PAGES : RECENT} oninput={(words) => set({ ...v, words })} ontab={(tab) => set({ ...v, tab })} onpick={nothing} onpin={nothing} onclose={nothing} />
    {/snippet}
  </State>
  <State name="With words typed, under «Pages»" value={{ words: 'dugnad', tab: 'pages' }}>
    {#snippet children(v, set)}
      <SearchList label="Search" value={v.words} tabs={SEARCH_TABS} tab={v.tab} groups={v.words ? PAGES : []} empty="Nothing found." coming={{ name: 'Search text on all pages', version: 'v0.7.49' }} oninput={(words) => set({ ...v, words })} ontab={(tab) => set({ ...v, tab })} onpick={nothing} onpin={nothing} onclose={nothing} />
    {/snippet}
  </State>
  <State name="Closed in the bar, and open at a press" value={{ words: '', tab: 'all', open: false }}>
    {#snippet children(v, set)}
      <SearchList label="Search" hint="Ctrl K" open={v.open} value={v.words} tabs={SEARCH_TABS} tab={v.tab} groups={SHARED} oninput={(words) => set({ ...v, words, open: true })} ontab={(tab) => set({ ...v, tab })} onpick={nothing} onpin={nothing} onopen={() => set({ ...v, open: true })} onclose={() => set({ ...v, open: false })} />
    {/snippet}
  </State>
  <State name="In the phone's sheet, no row marked" value={{ words: '', tab: 'all' }}>
    {#snippet children(v, set)}
      <SearchList within marks={false} label="Search" value={v.words} tabs={SEARCH_TABS} tab={v.tab} groups={SHARED} oninput={(words) => set({ ...v, words })} ontab={(tab) => set({ ...v, tab })} onpick={nothing} onpin={nothing} onclose={nothing} />
    {/snippet}
  </State>
  <State name="In a pop-up, with «Close» beside the field" value={{ words: '', tab: 'all' }}>
    {#snippet children(v, set)}
      <SearchList within label="Search" value={v.words} tabs={SEARCH_TABS} tab={v.tab} groups={RECENT} oninput={(words) => set({ ...v, words })} ontab={(tab) => set({ ...v, tab })} onpick={nothing} onpin={nothing} onclose={nothing}>
        {#snippet after()}<Button kind="outlined" onclick={nothing}>Close</Button>{/snippet}
      </SearchList>
    {/snippet}
  </State>
  <State wide name="With longer words, a row already pinned, one that waits for a choice, one found by another name, and the way to its tab" value={{ words: 'ko', tab: 'all' }}>
    {#snippet children(v, set)}
      <SearchList label="Search" value={v.words} tabs={LONG_TABS} tab={v.tab} groups={v.words ? FOUND : []} empty="Nothing found." oninput={(words) => set({ ...v, words })} ontab={(tab) => set({ ...v, tab })} onpick={nothing} onpin={nothing} onclose={nothing} />
    {/snippet}
  </State>
</Piece>

<Piece name="What scrolls" from="lib/kit/ScrollArea.svelte">
  <State name="With more below, under a fade">
    <ScrollArea style="max-height: 150px">{#each ['Hjem', 'Om oss', 'Lag', 'Aktiviteter', 'Butikk', 'Kontakt', 'Personvern'] as name (name)}<Row label={name} onpress={nothing} arrow />{/each}</ScrollArea>
  </State>
</Piece>

<Piece name="Pop-up" from="lib/kit/PopUp.svelte">
  <State name="Under its control">
    <PopUp width={240}>
      {#snippet trigger(press)}<Button {...press}>Open</Button>{/snippet}
      <SwitchRow label="Show grid" checked onchange={nothing} />
      <Row label="Guides" onpress={nothing} arrow />
    </PopUp>
  </State>
  <State name="Under a bar, one of its rows opening its own view inside it, a step back on Escape" value="more">
    {#snippet children(view, set)}
      <PopUp width={280} max={320} fades bar stepBack={() => { const inside = view !== 'more'; set('more'); return inside; }}>
        {#snippet trigger(press)}<IconButton quiet icon={adminIcon('destMore')} label="More" {...press} />{/snippet}
        <div class="pop-in">
          {#if view === 'zoom'}<PanelHead name="Zoom" back={{ name: 'More', go: () => set('more') }} />{/if}
          <ScrollArea class="pop-body">
            {#if view === 'zoom'}{#each ['100%', '75%', '50%'] as size (size)}<MenuRow chosen={size === '75%'} onclick={nothing}>{size}</MenuRow>{/each}
            {:else}{#each ['Preview', 'Drafts', 'Steps', 'Help'] as name (name)}<Row label={name} onpress={nothing} arrow />{/each}<Row label="Zoom" value="75%" onpress={() => set('zoom')} arrow />{/if}
          </ScrollArea>
        </div>
      </PopUp>
    {/snippet}
  </State>
  <State name="Under a bar, opened with the caret in its field">
    <PopUp width={280} fades bar caret>
      {#snippet trigger(press)}<Button kind="field" icon={ICONS.search} {...press}>Search</Button>{/snippet}
      <div class="pop-in"><SearchField value="" label="Search" placeholder="Search" autofocus /><ScrollArea class="pop-body"><Row label="Colours" onpress={nothing} arrow /></ScrollArea></div>
    </PopUp>
  </State>
</Piece>

<Piece name="Date picker" from="lib/kit/DatePicker.svelte">
  <State name="With no date" value="">{#snippet children(v, set)}<DatePicker value={v} onchange={set} />{/snippet}</State>
  <State name="With a date" value="2026-12-05">{#snippet children(v, set)}<DatePicker value={v} onchange={set} />{/snippet}</State>
  <State name="With a date and a time" value="2026-12-05T18:00">{#snippet children(v, set)}<DatePicker time value={v} onchange={set} />{/snippet}</State>
</Piece>

<Piece name="Ready colours" from="lib/kit/Swatches.svelte">
  <State name="One of them chosen" value="#15b39a">{#snippet children(v, set)}<Swatches label="Accent" value={v} swatches={ACCENTS} onchange={set} />{/snippet}</State>
  <State name="A colour of the owner's own" value="#c81d25">{#snippet children(v, set)}<Swatches label="Accent" value={v} swatches={ACCENTS} onchange={set} />{/snippet}</State>
  <State name="On a ground of its own, with a word" value="#b04a63">{#snippet children(v, set)}<Swatches label="Accent, dark" word="Dark" sunk value={v} swatches={ACCENTS} onchange={set} />{/snippet}</State>
</Piece>

<Piece name="Colour picker" from="lib/kit/ColorPicker.svelte">
  <State name="With a colour from the theme" value="accent">{#snippet children(v, set)}<span><ColorPicker value={v} tokens={SWATCHES} label="Background" onchange={set} /></span>{/snippet}</State>
  <State name="With a colour of its own" value="#c81d25">{#snippet children(v, set)}<span><ColorPicker value={v} tokens={SWATCHES} label="Background" onchange={set} /></span>{/snippet}</State>
  <State name="As wide as the place it stands in" value="#1a6fa8">{#snippet children(v, set)}<ColorPicker wide value={v} label="Background" onchange={set} />{/snippet}</State>
  <State name="With a way to take the colour away" value="#ffe066">{#snippet children(v, set)}<span><ColorPicker value={v} tokens={SWATCHES} label="Highlight" none={{ label: 'Remove highlighting', pick: () => set('') }} onchange={set} /></span>{/snippet}</State>
</Piece>

<Piece name="Maker of colour sets" from="lib/kit/ColourSetMaker.svelte">
  <State name="From a colour, in the colour picker's «Palette»"><ColourSetMaker inUse="#0b3954" onmake={nothing} onclose={nothing} /></State>
</Piece>

<Piece name="Icon and character picker" from="lib/kit/GlyphPicker.svelte">
  <State name="With a character" value={{ glyph: '★' }}>{#snippet children(v, set)}<GlyphPicker value={v.glyph ?? '★'} icon={v.icon ?? null} label="Icon" onpick={(glyph) => set({ glyph })} onicon={(icon) => set({ icon })} />{/snippet}</State>
  <State name="With an icon" value={{ icon: 'calendar' }}>{#snippet children(v, set)}<GlyphPicker value={v.glyph ?? '★'} icon={v.icon ?? null} label="Icon" onpick={(glyph) => set({ glyph })} onicon={(icon) => set({ icon })} />{/snippet}</State>
</Piece>

<Piece name="Mark picker" from="lib/kit/MarkPicker.svelte">
  <State name="With an icon" value="calendar">
    {#snippet children(v, set)}<span><MarkPicker iconsOnly icon={v} label="Icon" onpick={(mark) => set(mark.icon)} /></span>{/snippet}
  </State>
  <State name="With no icon" value="">
    {#snippet children(v, set)}<span><MarkPicker iconsOnly icon={v} label="Icon" onpick={(mark) => set(mark.icon)} /></span>{/snippet}
  </State>
  <State name="A tile, the mark over its name" value="calendar">
    {#snippet children(v, set)}<span><MarkPicker iconsOnly icon={v} name="Calendar" label="Icon" onpick={(mark) => set(mark.icon)} /></span>{/snippet}
  </State>
  <State name="A button with words" value="calendar">
    {#snippet children(v, set)}<span><MarkPicker iconsOnly icon={v} label="Icon" onpick={(mark) => set(mark.icon)}>Change the mark</MarkPicker></span>{/snippet}
  </State>
</Piece>

<Piece name="Designs in their groups" from="lib/kit/LookGroups.svelte">
  <State name="Two side by side, with their names" value="lines">{#snippet children(v, set)}<LookGroups families={CONTACT} current={v} onpick={set} />{/snippet}</State>
  <State name="Closer, as in the gallery" value={null}>{#snippet children(v, set)}<LookGroups fill families={lookFamilies(toTopDesignSource())} current={v} onpick={set} />{/snippet}</State>
</Piece>

<Piece name="Tick on what is chosen" from="lib/kit/ChosenTick.svelte">
  <State name="On a picture, and on a small one">
    <span class="ticked"><span class="pic" style="width: 120px; height: 68px"><ChosenTick /></span><span class="pic" style="width: 26px; height: 26px"><ChosenTick small /></span></span>
  </State>
</Piece>

<Piece name="Tooltip" from="tip.js, in the engine">
  <State name="With its shortcut"><IconButton icon={ICONS.undo} label="Undo (Ctrl+Z)" /></State>
  <State name="On a worded button, its shortcut alone"><Button data-tip="Ctrl+S">Save to drafts</Button></State>
  <State name="As wide as it gets"><Button data-tip="The page follows the colours of the site again, and its own colours are gone.">Follow site</Button></State>
</Piece>

<Piece name="«?» and its help card" from="lib/kit/HelpMark.svelte">
  <State name="After a name"><Row label="Density">{#snippet aside()}<HelpMark {...DENSITY} />{/snippet}</Row></State>
  <State name="With more than one point"><Row label="Space">{#snippet aside()}<HelpMark {...LONG_HELP} />{/snippet}</Row></State>
</Piece>

<Piece name="Empty state" from="lib/kit/EmptyState.svelte">
  <State name="With words alone"><EmptyState text="Nothing is waiting to be published." /></State>
  <State name="With the button that adds the first"><EmptyState text="No entries yet" action="Import CSV" icon={ICONS.upload} onaction={nothing} /></State>
  <State name="With starting points"><EmptyState text="No collections yet. Start with one of these:">{#each KINDS as [icon, name, about] (name)}<Row raised label={name} hint={about} onpress={nothing}>{#snippet lead()}{@html adminIcon(icon)}{/snippet}</Row>{/each}<Coming strong name="People, events and documents" version="v0.8" /></EmptyState></State>
</Piece>

<Piece name="Error line" from="lib/kit/ErrorLine.svelte">
  <State name="With the way out"><ErrorLine polite text="The collections could not be read." action="Reload" onaction={nothing} /></State>
  <State name="Under a field"><TextField value="/om-oss" aria-label="Address" invalid /><ErrorLine polite text="The address is used by another page. Choose another." /></State>
  <State name="A warning"><ErrorLine tone="warn" text="The page is hidden, so the link opens nothing." /></State>
  <State name="A note"><ErrorLine tone="note" text="The change shows once the site is published." /></State>
</Piece>

<Piece name="Status line" from="lib/kit/StatusLine.svelte">
  <State name="Done"><div class="fit"><StatusLine kind="ok" words="Saved to drafts 14:02" /></div></State>
  <State name="Under way"><div class="fit"><StatusLine kind="busy" words="Publishing…" /></div></State>
  <State name="A note"><div class="fit"><StatusLine words="Nothing to save" /></div></State>
  <State name="With a button"><div class="fit"><StatusLine icon={ICONS.panel_pages} words="1 draft saved on another device" action="Show" onaction={nothing} onclose={nothing} /></div></State>
  <State name="A warning"><div class="fit"><StatusLine kind="warn" words="The publish is saved, but the build is taking its time" /></div></State>
  <State name="An error"><div class="fit"><StatusLine kind="error" words="Wait until the update has been deployed before publishing" /></div></State>
  <State name="In a narrow room"><div class="narrow"><StatusLine kind="ok" words="Imported: 12 new products and 3 changed products" action="Undo" onaction={nothing} onclose={nothing} /></div></State>
</Piece>

<style>
  .fit {
    width: fit-content;
  }

  .narrow {
    width: 300px;
  }

  .tall {
    display: flex;
    height: 340px;
  }

  .phone {
    position: relative;
    display: flex;
    justify-content: space-between;
    width: 390px;
    max-width: 100%;
    height: 420px;
    overflow: clip;
  }

  .phone.wide {
    width: 100%;
    height: 180px;
  }

  .phone.end {
    justify-content: flex-end;
  }

  .rail-width {
    width: 68px;
  }

  .ticked {
    display: flex;
    align-items: flex-start;
    gap: 12px;
  }

  .ticked > .pic {
    background: var(--urd-color-accent);
    border-radius: 6px;
  }
</style>
