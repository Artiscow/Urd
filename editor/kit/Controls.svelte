<script>
  /* The kit's first level: the smallest pieces, each holding one value or doing one action. */
  import { setContext } from 'svelte';
  import { adminIcon } from '$engine/admin-icons.js';
  import { ICONS } from '../src/lib/icons.js';
  import Button from '../src/lib/kit/Button.svelte';
  import Card from '../src/lib/kit/Card.svelte';
  import Dropdown from '../src/lib/kit/Dropdown.svelte';
  import FoldRow from '../src/lib/kit/FoldRow.svelte';
  import BarTool from '../src/lib/kit/BarTool.svelte';
  import IconButton from '../src/lib/kit/IconButton.svelte';
  import Link from '../src/lib/kit/Link.svelte';
  import MenuRow from '../src/lib/kit/MenuRow.svelte';
  import NumberField from '../src/lib/kit/NumberField.svelte';
  import SearchField from '../src/lib/kit/SearchField.svelte';
  import Segments from '../src/lib/kit/Segments.svelte';
  import Slider from '../src/lib/kit/Slider.svelte';
  import Switch from '../src/lib/kit/Switch.svelte';
  import Tabs from '../src/lib/kit/Tabs.svelte';
  import TextField from '../src/lib/kit/TextField.svelte';
  import TickBox from '../src/lib/kit/TickBox.svelte';
  import PersonMark from '../src/lib/kit/PersonMark.svelte';
  import RichLine from '../src/lib/kit/RichLine.svelte';
  import WordsField from '../src/lib/kit/WordsField.svelte';
  import Tile from '../src/lib/kit/Tile.svelte';
  import ErrorLine from '../src/lib/kit/ErrorLine.svelte';
  import Piece from './Piece.svelte';
  import State from './State.svelte';

  setContext('kit-level', 'controls');

  const nothing = () => {};
  const WIDTHS = [['narrow', 'Narrow'], ['normal', 'Normal'], ['wide', 'Wide']];
  const WITH_NOTES = [['all', 'Everyone', 'The page is in the menu and the search engines find it.'], ['link', 'Those with the link', 'The page is in no menu and asks not to be found.']];
  const LEVELS = [['p', 'Paragraph', undefined, { look: 'font-size: 15px' }], ['h1', 'Heading 1', undefined, { look: 'font-size: 26px; font-weight: 700; line-height: 1.2' }], ['h2', 'Heading 2', undefined, { look: 'font-size: 20px; font-weight: 700; line-height: 1.2' }]];
  const FONTS = [['georgia', 'Georgia', undefined, { font: 'Georgia, serif' }], ['courier', 'Courier New', undefined, { font: '"Courier New", monospace' }]];
  const SETTINGS = [['content', 'Content'], ['design', 'Design'], ['placement', 'Placement']];
  const PICKER = [['theme', 'Theme'], ['custom', 'Custom'], ['palette', 'Palette']];
  const KINDS = [['page', 'Page'], ['web', 'Web address'], ['email', 'Email'], ['phone', 'Phone'], ['file', 'File']];
  const REACH = [['page', 'Only this page'], ['group', 'Every page in the group'], ['all', 'Every page on the site']];
</script>

<Piece name="Button" from="lib/kit/Button.svelte">
  <State name="Plain"><Button>Edit columns</Button></State>
  <State name="Plain, with an icon"><Button icon={ICONS.plus}>Add column</Button></State>
  <State name="Plain, that opens a menu" value={false}>{#snippet children(open, set)}<Button iconAfter={ICONS.chevronDown} expanded={open} onclick={() => set(!open)}>Home</Button>{/snippet}</State>
  <State name="Plain, pressed" value={true}>{#snippet children(on, set)}<Button icon={ICONS.eye} pressed={on} onclick={() => set(!on)}>Changed</Button>{/snippet}</State>
  <State name="Plain, disabled"><Button icon={ICONS.plus} disabled>Add column</Button></State>
  <State name="On the accent"><Button kind="accent">Publish</Button></State>
  <State name="On the accent, disabled"><Button kind="accent" disabled>Publish</Button></State>
  <State name="A removal"><Button kind="danger" icon={ICONS.bin}>Delete section</Button></State>
  <State name="A removal that waits for its second press"><Button kind="danger" armed icon={ICONS.bin}>Press again to delete</Button></State>
  <State name="A removal, disabled"><Button kind="danger" icon={ICONS.bin} disabled>Delete section</Button></State>
  <State name="Outlined"><Button kind="outlined">Reset group</Button></State>
  <State name="Quiet"><Button kind="quiet" icon={ICONS.undo}>Undo</Button></State>
  <State name="A field's place, whose press opens the search"><Button kind="field" icon={ICONS.search}>Search</Button></State>
  <State name="In a list, its words at the left"><div class="row"><Button start>Opening hours</Button></div></State>
  <State name="With a number, plain and on the accent"><div class="side"><Button count={3}>Redirects</Button><Button kind="accent" count={2} iconAfter={ICONS.chevronDown}>Publish</Button></div></State>
  <State name="With a mark after its words"><Button iconAfter={ICONS.chevronDown}>Desktop{#snippet mark()}<span class="seg-count"><span>2</span></span>{/snippet}</Button></State>
  <State name="Round, with a mark before its icon" value={false}>{#snippet children(open, set)}<div class="side"><Button round iconAfter={ICONS.chevronDown} expanded={open} aria-label="Kari Nordmann" onclick={() => set(!open)}>{#snippet lead()}<PersonMark name="Kari Nordmann" />{/snippet}</Button></div>{/snippet}</State>
  <State name="Small and round, one pressed" value="b">{#snippet children(id, set)}<div class="side">{#each [['a', '16:9'], ['b', '4:3'], ['c', '1:1']] as [one, words] (one)}<Button small round pressed={id === one} onclick={() => set(one)}>{words}</Button>{/each}</div>{/snippet}</State>
  <State name="That picks a file, and that is a link"><div class="side"><Button icon={ICONS.upload} files={{ accept: 'image/*' }} data-tip="An image from this computer">Choose image</Button><Button href="#controls-button" iconAfter={ICONS.external}>Open on GitHub</Button></div></State>
  <State name="Plain and on the accent, side by side"><div class="side"><Button>Cancel</Button><Button kind="accent">Done</Button></div></State>
</Piece>

<Piece name="Icon button" from="lib/kit/IconButton.svelte">
  <State name="At rest"><IconButton icon={ICONS.copy} label="Duplicate" /></State>
  <State name="Pressed" value={true}>{#snippet children(on, set)}<IconButton icon={on ? ICONS.pinOn : ICONS.pin} label="Pin" pressed={on} onclick={() => set(!on)} />{/snippet}</State>
  <State name="Disabled"><IconButton icon={ICONS.up} label="Move up" disabled /></State>
  <State name="Small"><IconButton small icon={ICONS.copy} label="Duplicate" /></State>
  <State name="Quiet"><IconButton icon={ICONS.cross} label="Close" quiet /></State>
  <State name="On the accent, opening a list" value={false}>{#snippet children(open, set)}<IconButton accent icon={ICONS.plus} label="Add a setting" expanded={open} onclick={() => set(!open)} />{/snippet}</State>
  <State name="Quiet, pressed" value={true}>{#snippet children(on, set)}<IconButton icon={on ? ICONS.eyeOff : ICONS.eye} label="Hide" quiet pressed={on} onclick={() => set(!on)} />{/snippet}</State>
  <State name="Quiet, disabled"><IconButton icon={ICONS.redo} label="Redo" quiet disabled /></State>
  <State name="A removal"><IconButton icon={ICONS.bin} label="Delete" danger /></State>
  <State name="A removal that waits for its second press"><IconButton icon={ICONS.bin} label="Press again to delete" danger armed /></State>
  <State name="A removal, disabled"><IconButton icon={ICONS.bin} label="Delete" danger disabled /></State>
  <State name="Round, over the page"><IconButton floats icon={ICONS.layoutFoot} label="Change layout" /></State>
  <State name="A 16 px icon beside a 20 px one"><span class="sizes">{@html adminIcon('pages')}<span class="large">{@html adminIcon('pages', 20)}</span>{@html adminIcon('search')}<span class="large">{@html adminIcon('search', 20)}</span></span></State>
</Piece>

<Piece name="Tool in a bar" from="lib/kit/BarTool.svelte">
  <State name="Its mark alone"><BarTool icon={adminIcon('bold')} label="Bold (Ctrl+B)" /></State>
  <State name="On" value={true}>{#snippet children(on, set)}<BarTool icon={adminIcon('bold')} label="Bold (Ctrl+B)" pressed={on} onclick={() => set(!on)} />{/snippet}</State>
  <State name="A mark that opens a menu" value={false}>{#snippet children(open, set)}<BarTool arrow icon={adminIcon('textLeft')} label="Alignment" expanded={open} onclick={() => set(!open)} />{/snippet}</State>
  <State name="In words"><BarTool arrow label="Text level" words="Heading 1" /></State>
  <State name="What it sets before its value"><BarTool arrow label="Line height" name="Line" words="1.6" /></State>
  <State name="A mark with its word"><BarTool arrow light icon={adminIcon('insert')} label="Insert" words="Insert" /></State>
  <State name="Disabled"><BarTool icon={adminIcon('link')} label="Link (Ctrl+K)" disabled /></State>
</Piece>

<Piece name="Text field" from="lib/kit/TextField.svelte">
  <State name="Empty"><TextField placeholder="Title" aria-label="Title" /></State>
  <State name="With a value"><TextField value="Winter market" aria-label="Title" /></State>
  <State name="With an error">
    <TextField value="winter market" invalid aria-label="Address" aria-describedby="kit-address-error" />
    <ErrorLine id="kit-address-error" polite text="An address has no spaces. Write winter-market." />
  </State>
  <State name="Disabled"><TextField value="Winter market" aria-label="Title" disabled /></State>
  <State name="An address"><TextField mono value="/winter-market" aria-label="Address" /></State>
  <State name="Several lines, empty"><TextField lines={3} placeholder="Description" aria-label="Description" /></State>
  <State name="Several lines, with a value"><TextField lines={3} value="Stalls, music and warm drinks in the square, the first weekend of December." aria-label="Description" /></State>
</Piece>

<Piece name="Field with formatted words" from="lib/kit/RichLine.svelte">
  <State name="Bold in one of the words" value="Winter <b>market</b> on the quay">{#snippet children(html, set)}<RichLine value={html} label="Title" onchange={set} />{/snippet}</State>
</Piece>

<Piece name="Field of several values" from="lib/kit/WordsField.svelte">
  <State name="Empty"><WordsField label="Sizes" placeholder="Add a size" removeLabel="Remove the size" onadd={nothing} onremove={nothing} /></State>
  <State name="With values, one added with Enter" value={['S', 'M', 'L', 'Extra large']}>{#snippet children(all, set)}<WordsField values={all} label="Sizes" placeholder="Add a size" removeLabel="Remove the size" onadd={(words) => set([...all, words])} onremove={(at) => set(all.filter((_, i) => i !== at))} />{/snippet}</State>
</Piece>

<Piece name="Search field" from="lib/kit/SearchField.svelte">
  <State name="Empty"><SearchField label="Search pages" /></State>
  <State name="Empty, with the key that reaches it"><SearchField label="Search settings" hint="/" /></State>
  <State name="With words"><SearchField label="Search pages" value="market" /></State>
  <State name="With words, its key standing on"><SearchField label="Search" value="market" hint="Ctrl K" fixed /></State>
</Piece>

<Piece name="Number" from="lib/kit/NumberField.svelte">
  <State name="With a value" value={3}>{#snippet children(n, set)}<NumberField value={n} min={1} max={12} label="Columns" onchange={set} />{/snippet}</State>
  <State name="With a unit" value={24}>{#snippet children(n, set)}<NumberField value={n} min={0} max={200} unit="px" label="Space" onchange={set} />{/snippet}</State>
  <State name="With decimals" value={1.45}>{#snippet children(n, set)}<NumberField value={n} min={1} max={2} step={0.05} decimals={2} label="Line height" onchange={set} />{/snippet}</State>
  <State name="Two side by side, a letter before each" value={{ w: 320, h: 180 }}>{#snippet children(box, set)}<div class="side"><NumberField wide letter="W" value={box.w} min={1} max={1180} unit="px" label="Width" onchange={(w) => set({ ...box, w })} /><NumberField wide letter="H" value={box.h} min={1} max={2000} unit="px" label="Height" onchange={(h) => set({ ...box, h })} /></div>{/snippet}</State>
  <State name="A mark before it" value={12}>{#snippet children(n, set)}<NumberField icon={ICONS.rotateRight} value={n} min={-180} max={180} unit="°" label="Rotation" onchange={set} />{/snippet}</State>
  <State name="Flat, in a bar of tools" value={34}>{#snippet children(n, set)}<NumberField flat value={n} min={8} max={120} unit="px" label="Size" onchange={set} />{/snippet}</State>
  <State name="Left out, with the word for it" value={null}>{#snippet children(n, set)}<NumberField value={n} min={1} max={100} empty="All" label="Highest number" onchange={set} />{/snippet}</State>
  <State name="Left out, with the theme's number" value={null}>{#snippet children(n, set)}<NumberField value={n} min={8} max={120} unit="px" empty="16" label="Size" onchange={set} />{/snippet}</State>
  <State name="Mixed" value={null}>{#snippet children(n, set)}<NumberField strong value={n} min={8} max={120} unit="px" empty="Mixed" label="Size" onchange={set} />{/snippet}</State>
  <State name="Disabled"><NumberField value={24} min={0} max={200} unit="px" label="Space" disabled /></State>
</Piece>

<Piece name="Dropdown" from="lib/kit/Dropdown.svelte">
  <State name="With a choice" value="normal">{#snippet children(v, set)}<Dropdown value={v} options={WIDTHS} onchange={set} />{/snippet}</State>
  <State name="With nothing chosen">{#snippet children(v, set)}<div style="display: grid; gap: 6px"><span class="mini-label" id="kit-width">Width</span><Dropdown labelledby="kit-width" value={v} options={WIDTHS} onchange={set} /></div>{/snippet}</State>
  <State name="Mixed, each choice in its look" value="mixed">{#snippet children(v, set)}<Dropdown value={v} options={LEVELS} other="Mixed" onchange={set} />{/snippet}</State>
  <State name="Disabled"><Dropdown value="normal" options={WIDTHS} disabled /></State>
  <State name="Choices with a line under them" value="all">{#snippet children(v, set)}<Dropdown value={v} options={WITH_NOTES} onchange={set} />{/snippet}</State>
  <State name="Fonts, each in its own letters" value="georgia">{#snippet children(v, set)}<Dropdown value={v} options={FONTS} onchange={set} />{/snippet}</State>
  <State name="Small, under a name" value="normal">{#snippet children(v, set)}<Dropdown compact value={v} options={WIDTHS} onchange={set} />{/snippet}</State>
</Piece>

<Piece name="Tabs" from="lib/kit/Tabs.svelte">
  <State name="With a tab open" value="design">{#snippet children(id, set)}<Tabs label="Settings" tabs={SETTINGS} value={id} onpick={set} />{/snippet}</State>
  <State name="Small, inside a window" value="custom">{#snippet children(id, set)}<Tabs small label="Colour" tabs={PICKER} value={id} onpick={set} />{/snippet}</State>
  <State name="Views in a bar, two with a menu" wide value={{ on: 'desktop', open: null }}>{#snippet children(now, set)}<div class="side"><Tabs views label="View" tabs={[['desktop', 'Desktop'], ['phone', 'Phone'], ['both', 'Both']]} value={now.on} menus={['desktop', 'phone']} opened={now.open}
    onpick={(id) => set({ on: id, open: id === now.on && id !== 'both' && !now.open ? id : null })}>{#snippet menu(id)}<div class="kit under">{#each id === 'phone' ? ['360', '390', '430'] : ['1280', '1440', '1920'] as size (size)}<Button small round>{size}</Button>{/each}</div>{/snippet}</Tabs></div>{/snippet}</State>
  <State name="Small, that need two rows" value="page">{#snippet children(id, set)}<div style="max-width: 296px"><Tabs small label="Goes to" tabs={KINDS} value={id} onpick={set} /></div>{/snippet}</State>
</Piece>

<Piece name="Segmented choice" from="lib/kit/Segments.svelte">
  <State name="Few and short" value="on">{#snippet children(v, set)}<Segments label="Shadow" value={v} options={[['on', 'On'], ['off', 'Off']]} onchange={set} />{/snippet}</State>
  <State name="Over the whole row" value="normal">{#snippet children(v, set)}<Segments fill label="Width" value={v} options={WIDTHS} onchange={set} />{/snippet}</State>
  <State name="Four that need two rows" value="a">{#snippet children(v, set)}<Segments wrap label="Size" value={v} options={[['a', 'Standard'], ['b', 'Large'], ['c', 'Extra large'], ['d', 'Giga']]} onchange={set} />{/snippet}</State>
  <State name="Too many for one row" value="b">{#snippet children(v, set)}<Segments wrap label="Size" value={v} options={[['a', 'Smallest'], ['b', 'Small'], ['c', 'Normal'], ['d', 'Large'], ['e', 'Largest']]} onchange={set} />{/snippet}</State>
  <State name="Long, under each other" value="page">{#snippet children(v, set)}<Segments vertical label="Show on" value={v} options={REACH} onchange={set} />{/snippet}</State>
  <State name="With nothing chosen">{#snippet children(v, set)}<Segments label="Shadow" value={v} options={[['on', 'On'], ['off', 'Off']]} onchange={set} />{/snippet}</State>
  <State name="Disabled"><Segments label="Shadow" value="on" options={[['on', 'On'], ['off', 'Off']]} onchange={() => {}} disabled /></State>
</Piece>

<Piece name="Switch" from="lib/kit/Switch.svelte">
  <State name="Off"><Switch aria-label="Off" /></State>
  <State name="On"><Switch aria-label="On" checked /></State>
  <State name="Off, disabled"><Switch aria-label="Off" disabled /></State>
  <State name="On, disabled"><Switch aria-label="On" checked disabled /></State>
</Piece>

<Piece name="Tick box" from="lib/kit/TickBox.svelte">
  <State name="Empty"><TickBox aria-label="Empty" /></State>
  <State name="Ticked"><TickBox aria-label="Ticked" checked /></State>
  <State name="Some of its rows ticked"><TickBox aria-label="Some ticked" some /></State>
  <State name="Empty, disabled"><TickBox aria-label="Empty" disabled /></State>
  <State name="Ticked, disabled"><TickBox aria-label="Ticked" checked disabled /></State>
</Piece>

<Piece name="Slider" from="lib/kit/Slider.svelte">
  <State name="With a value" value={40}>{#snippet children(n, set)}<Slider value={n} min={0} max={100} unit="%" label="Opacity" oninput={set} />{/snippet}</State>
  <State name="At its lowest" value={0}>{#snippet children(n, set)}<Slider value={n} min={0} max={100} unit="%" label="Opacity" oninput={set} />{/snippet}</State>
  <State name="Filled from the middle" value={-30}>{#snippet children(n, set)}<Slider fromMiddle value={n} min={-100} max={100} label="Warmth" oninput={set} />{/snippet}</State>
  <State name="Going no farther than a part of its track" value={110}>{#snippet children(n, set)}<Slider value={n} min={100} max={200} reach={120} step={10} unit="%" label="Text size" oninput={set} />{/snippet}</State>
  <State name="Disabled"><Slider value={40} min={0} max={100} unit="%" label="Opacity" disabled /></State>
</Piece>

<Piece name="Link" from="lib/kit/Link.svelte">
  <State name="An act"><span><Link>Reset group</Link></span></State>
  <State name="On a line of its own"><span><Link plain icon={ICONS.plus}>Motion</Link></span></State>
  <State name="To another place"><span><Link href="#controls-link">Site › Legal</Link></span></State>
</Piece>

<Piece name="Menu row" from="lib/kit/MenuRow.svelte">
  <State name="At rest"><MenuRow>Rename</MenuRow></State>
  <State name="With an icon and its shortcut"><MenuRow icon={ICONS.copy} end="Ctrl D">Duplicate</MenuRow></State>
  <State name="With a line under it"><MenuRow note="The page is in no menu and asks not to be found.">Those with the link</MenuRow></State>
  <State name="Chosen"><MenuRow chosen>Medium</MenuRow></State>
  <State name="The change the site stands on"><MenuRow icon={ICONS.fit} end="12:38" current="step">Moved Hero</MenuRow></State>
  <State name="A change taken back"><MenuRow icon={ICONS.fit} end="undone" undone>Moved Hero</MenuRow></State>
  <State name="Disabled"><MenuRow icon={ICONS.paste} disabled>Paste</MenuRow></State>
  <State name="A removal"><MenuRow icon={ICONS.bin} danger>Delete</MenuRow></State>
  <State name="A removal that waits for its second press"><MenuRow icon={ICONS.bin} danger armed>Press again to delete</MenuRow></State>
</Piece>

<Piece name="Fold row" from="lib/kit/FoldRow.svelte">
  <State name="Closed, with its value"><details><FoldRow value="Soft">Shadow</FoldRow><p>Its settings</p></details></State>
  <State name="Open"><details open><FoldRow value="Soft">Shadow</FoldRow><p>Its settings</p></details></State>
  <State name="Its value under its name"><details><FoldRow below value="After a short wait · In the middle">Panels</FoldRow><p>Its settings</p></details></State>
  <State name="No room for its value"><details><FoldRow value="41.11 × 336">Placement, layer and rotation</FoldRow><p>Its settings</p></details></State>
  <State name="The arrow before its name, closed"><details><FoldRow arrow="start">System pages</FoldRow><p>Its pages</p></details></State>
  <State name="The arrow before its name, open"><details open><FoldRow arrow="start">System pages</FoldRow><p>Its pages</p></details></State>
</Piece>

<Piece name="Person's mark" from="lib/kit/PersonMark.svelte">
  <State name="On a button, and large beside the whole name"><div class="side"><PersonMark name="Kari Nordmann" /><PersonMark name="Kari Nordmann" large /></div></State>
  <State name="An icon where there is no name"><div class="side"><PersonMark icon={ICONS.person} /><PersonMark icon={ICONS.person} large /></div></State>
</Piece>

<Piece name="Tile" from="lib/kit/Tile.svelte">
  <State name="In a grid, a long name whole"><div class="tiles">{#each [['Text', 'textLines'], ['Gallery with images', 'gallery'], ['Button', 'button']] as [words, icon] (words)}<Tile icon={adminIcon(icon)}>{words}</Tile>{/each}</div></State>
  <State name="One chosen" value="left">{#snippet children(id, set)}<div class="tiles">{#each [['left', 'Beside'], ['over', 'Over'], ['under', 'Under']] as [one, words] (one)}<Tile icon={ICONS.panel_nav} chosen={id === one} onclick={() => set(one)}>{words}</Tile>{/each}</div>{/snippet}</State>
  <State name="A sample in the icon's place" value="line">{#snippet children(id, set)}<div class="tiles">{#each [['plain', 'Standard', ''], ['line', 'Underline', 'text-decoration: underline; text-underline-offset: 3px'], ['bold', 'Bold', 'font-weight: 700']] as [one, words, style] (one)}<Tile chosen={id === one} onclick={() => set(one)}>{#snippet lead()}<span {style}>Home</span>{/snippet}{words}</Tile>{/each}</div>{/snippet}</State>
  <State name="One that picks a file, and one disabled"><div class="tiles"><Tile icon={ICONS.image} files={{ accept: 'image/*' }} data-tip="An image from this computer">Image</Tile><Tile icon={ICONS.panel_nav} disabled>Menu</Tile></div></State>
</Piece>

<Piece name="Card" from="lib/kit/Card.svelte">
  <State name="At rest"><Card name="Blank page" detail="An empty page to build on" /></State>
  <State name="With an icon"><Card name="Collection" detail="Entries shown as a list">{#snippet lead()}{@html ICONS.panel_collections}{/snippet}</Card></State>
  <State name="Chosen" value={true}>{#snippet children(on, set)}<Card name="Collection" detail="Entries shown as a list" chosen={on} onclick={() => set(!on)}>{#snippet lead()}{@html ICONS.panel_collections}{/snippet}</Card>{/snippet}</State>
  <State name="Disabled"><Card name="Collection" detail="Entries shown as a list" disabled /></State>
</Piece>

<style>
  .side {
    display: flex;
    gap: 8px;
  }

  .row {
    display: grid;
  }

  .tiles {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 6px;
  }

  .under {
    position: absolute;
    z-index: 1;
    top: calc(100% + 6px);
    left: 0;
    display: flex;
    gap: 6px;
    padding: 8px;
    background: var(--urd-color-float);
    border: 1px solid var(--urd-color-edge);
    border-radius: var(--urd-radius-float);
    box-shadow: var(--urd-shadow-float);
  }

  .sizes {
    display: flex;
    align-items: center;
    gap: 14px;
  }

  .large {
    --urd-icon: 20px;
    --urd-icon-line: 1.2;
    display: grid;
  }

  p {
    margin: 8px 10px 0;
  }
</style>
