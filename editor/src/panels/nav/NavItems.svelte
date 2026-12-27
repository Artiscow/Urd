<script>
  /* The Nav panel's menu items: a card per item at every level, one open at a time, moved by the kit's drag as a tree (lib/nav-drop.js) or Alt and the arrows. */
  import { getContext, tick } from 'svelte';
  import { pressThenHome } from '../../lib/focus-home.js';
  import { RowDrag, slotOut } from '../../lib/kit/row-drag.svelte.js';
  import { navRowAt as rowAt, navKeyOf as keyOf, navDropAt, navDropOrNull, canonicalDrop, parentKey } from '../../lib/nav-drop.js';
  import ChoiceRow from '../../lib/kit/ChoiceRow.svelte';
  import Setting from '../../lib/kit/Setting.svelte';
  import SwitchRow from '../../lib/kit/SwitchRow.svelte';
  import ColourRow from '../../lib/kit/ColourRow.svelte';
  import SubHeading from '../../lib/kit/SubHeading.svelte';
  import IconButton from '../../lib/kit/IconButton.svelte';
  import LinkRow from '../../lib/kit/LinkRow.svelte';
  import ListCard from '../../lib/kit/ListCard.svelte';
  import Row from '../../lib/kit/Row.svelte';
  import TextRow from '../../lib/kit/TextRow.svelte';
  import TextField from '../../lib/kit/TextField.svelte';
  import { navActions, isSideNav } from './nav-actions.js';
  import { ta } from '$engine/i18n.js';
  import { NAV_DEPTH } from '$engine/nav-model.js';
  import { ICONS } from '../../lib/icons.js';
  import { linkOf, setLinkOn, linkText } from '../../lib/link-edit.js';
  import { zoomOf } from '../../lib/chrome-zoom.js';
  import { adminIcon } from '$engine/admin-icons.js';
  const ed = getContext('urd-editor');
  const siteDraft = $derived(ed.siteDraft);
  const { addPage, siteMutate, themeSwatches } = ed;
  const { setNavStyle } = navActions(ed);

  /** A row's key is its path ('2', '2.0'); its level is the number of steps under the bar. */
  const navRowAt = (key) => rowAt(siteDraft.nav.items, key);
  const navNode = (key) => navRowAt(key).node;

  /** The item whose card stands open, by its key; one at a time. */
  let navSel = $state('');

  /** The landing place of a dragged row, reckoned on the rows as seen: a row's thirds over it, the nearest midpoint between rows; each place has one name. */
  function reckon(rows, e, dragKey) {
    const items = siteDraft.nav.items;
    const hit = rows.find((r) => e.clientY >= r.rect.top && e.clientY <= r.rect.bottom);
    let drop = null;
    if (hit) {
      // The pointer's distance into the row, on screen, in the row's own px that the step out is counted in.
      drop = navDropAt(items, dragKey, hit.id, (e.clientX - hit.rect.left) / zoomOf(hit.el), (e.clientY - hit.rect.top) / hit.rect.height, NAV_DEPTH);
    } else {
      const next = rows.find((r) => r.rect.top + r.rect.height / 2 > e.clientY);
      const lastTop = [...rows].reverse().find((r) => !r.id.includes('.'));
      if (next) drop = next.id === dragKey ? null : navDropOrNull(items, dragKey, { key: next.id, pos: 'before' }, NAV_DEPTH);
      else if (lastTop) drop = lastTop.id === dragKey ? null : navDropOrNull(items, dragKey, { key: lastTop.id, pos: 'after' }, NAV_DEPTH);
    }
    drop = canonicalDrop(items, drop);
    return drop ? { id: drop.key, pos: drop.pos } : null;
  }

  /** The drop: the row lands before or after the target or as its last child; an emptied submenu is removed, and the landed row's key is returned. */
  function land(from, at) {
    const src = navRowAt(from);
    const tgt = navRowAt(at.id);
    const moving = src.node;
    siteMutate('nav', () => {
      src.list.splice(src.index, 1);
      if (src.parent && src.list.length === 0) {
        // A pure opener left without children has no target and gets the front page, so the item stays valid (the same rule as removeNavAt).
        delete src.parent.children;
        if (!src.parent.page && !src.parent.href) src.parent.page = siteDraft.pages[0].id;
      }
      if (at.pos === 'into') {
        tgt.node.children ??= [];
        tgt.node.children.push(moving);
      } else {
        const idx = tgt.list.indexOf(tgt.node) + (at.pos === 'after' ? 1 : 0);
        tgt.list.splice(idx, 0, moving);
      }
      // A row that becomes a child needs a target of its own (a pure opener has none).
      if (!moving.page && moving.href == null && !moving.children?.length) moving.page = siteDraft.pages[0].id;
    });
    navSel = '';
    return keyOf(siteDraft.nav.items, moving) ?? undefined;
  }

  /** A dragged item's card: its name and where it leads. */
  const card = (key) => {
    const node = navNode(key);
    return node ? { name: node.label || ta('seed.link'), detail: linkText(linkOf(node), { pages: siteDraft.pages }) } : null;
  };

  const drag = new RowDrag(land, card, { reckon });

  function setNavLabel(key, value) {
    siteMutate(`edit:nav-label-${key}`, () => { navNode(key).label = value; });
  }

  /** An emptied name takes the linked page's title, the link's address, or the seed word, so no item is published without a name (the schema's minLength 1). */
  function fillNavLabel(key) {
    const node = navNode(key);
    if (node?.label?.trim()) return;
    const page = node.page ? siteDraft.pages.find((p) => p.id === node.page) : null;
    siteMutate(`edit:nav-label-fill-${key}`, () => { node.label = page?.title || node.href || ta('seed.link'); });
  }

  /** A row's link at any level, from the link editor; an item with a submenu and no link is the submenu's opener. */
  function setNavLink(key, link) {
    siteMutate('nav', () => setLinkOn(navNode(key), link));
  }

  /** The one-line description under an item at any level; an emptied field leaves the file. */
  function setNavDescription(key, value) {
    siteMutate(`edit:nav-desc-${key}`, () => {
      const node = navNode(key);
      if (value.trim()) node.description = value; else delete node.description;
    });
  }

  /** A top-level item's look (item.look): a button, or plain, which leaves the file. */
  function setNavLook(i, look) {
    siteMutate('nav', () => {
      if (look === 'button') siteDraft.nav.items[i].look = 'button'; else delete siteDraft.nav.items[i].look;
    });
  }

  /** A row stepped one place within its list, at any level; the row flashes where it lands, and a screen reader hears where it went. */
  function moveNavAt(key, dir) {
    const { list, index } = navRowAt(key);
    const to = index + dir;
    if (to < 0 || to >= list.length) return;
    // The open card stays with its item, whose key changes with its place.
    const openNode = navSel ? navNode(navSel) : null;
    siteMutate('nav', () => { [list[index], list[to]] = [list[to], list[index]]; });
    if (openNode) navSel = keyOf(siteDraft.nav.items, openNode) ?? '';
    const up = parentKey(key);
    drag.landed(up === null ? `${to}` : `${up}.${to}`);
  }

  /** A row removed at any level; an emptied submenu leaves the file, and a pure opener left without children gets the front page, so the item stays valid. */
  function removeNavAt(key) {
    siteMutate('nav', () => {
      const { list, index, parent } = navRowAt(key);
      list.splice(index, 1);
      if (parent && list.length === 0) {
        delete parent.children;
        if (!parent.page && !parent.href && !parent.target) parent.page = siteDraft.pages[0].id;
      }
    });
  }

  let listEl = $state();
  const headAt = (key) => listEl?.querySelector(`:scope > [data-drag-id="${key}"] .head`);

  /** Alt and an arrow on an item's head move it, the focus going with it. */
  async function moveKeys(e, key) {
    if (!e.altKey || (e.key !== 'ArrowUp' && e.key !== 'ArrowDown')) return;
    e.preventDefault();
    const node = navNode(key);
    moveNavAt(key, e.key === 'ArrowUp' ? -1 : 1);
    await tick();
    headAt(keyOf(siteDraft.nav.items, node))?.focus();
  }

  /** An item goes, and the focus to the head of the item in its place, or of the last. */
  function removeItem(key) {
    const at = [...listEl.children].findIndex((el) => el.dataset.dragId === key);
    pressThenHome(() => { navSel = ''; removeNavAt(key); }, () => {
      const heads = listEl?.querySelectorAll('.head') ?? [];
      return heads[Math.min(at, heads.length - 1)] ?? listEl;
    });
  }

  function addNavItem() {
    siteMutate('nav', () => {
      siteDraft.nav.items.push({ label: ta('seed.link'), page: siteDraft.pages[0].id });
    });
  }

  /** A new item under a row, at any level the menu's depth allows. */
  function addNavChild(key) {
    siteMutate('nav', () => {
      const item = navNode(key);
      item.children ??= [];
      item.children.push({ label: ta('seed.link'), page: siteDraft.pages[0].id });
    });
  }

  /** The title typed for «new page as menu item», and the reason it was turned down, shown as the field's error colour and its tooltip until the next keystroke. */
  let navNewPageTitle = $state('');
  let navNewPageError = $state(null);

  async function addPageAsNavItem() {
    if (!navNewPageTitle.trim()) return;
    ed.newPageTitle = navNewPageTitle;
    ed.newPageTemplate = null;
    // The title stays in the field when the slug is rejected, so it can be corrected rather than typed again.
    navNewPageError = await addPage();
    if (!navNewPageError) navNewPageTitle = '';
  }

  const sideVariant = $derived(isSideNav(siteDraft?.nav));

  /** The submenu designs on offer: the column has no card, flat surface or flyout. */
  const subStyleOptions = $derived(sideVariant
    ? [['card', ta('common.standard')], ['pills', ta('opt.sub.pills')], ['lines', ta('opt.sub.lines')]]
    : [['card', ta('opt.sub.card')], ['flat', ta('opt.sub.flat')], ['pills', ta('opt.sub.pills')], ['lines', ta('opt.sub.lines')], ['flyout', ta('opt.sub.flyout')]]);

  // Drawn tiles for the submenu designs (ADR-0009: drawn SVG, never characters).
  const subSvg = (body) => `<svg width="48" height="34" viewBox="0 0 48 34" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true">${body}</svg>`;
  const SUB_STYLE_ICONS = {
    'card': subSvg('<path d="M14 1h20" stroke-opacity="0.5"/><rect x="10" y="6" width="28" height="24" rx="3" fill="currentColor" fill-opacity="0.18"/><path d="M15 13h18M15 19h14M15 25h16" stroke-opacity="0.8"/>'),
    'flat': subSvg('<path d="M14 1h20" stroke-opacity="0.5"/><rect x="1" y="6" width="46" height="24" fill="currentColor" fill-opacity="0.12" stroke="none"/><path d="M15 13h18M15 19h14M15 25h16" stroke-opacity="0.8"/>'),
    'pills': subSvg('<path d="M14 1h20" stroke-opacity="0.5"/><rect x="10" y="7" width="28" height="6" rx="3" fill="currentColor" fill-opacity="0.35" stroke="none"/><rect x="10" y="16" width="28" height="6" rx="3" fill="currentColor" fill-opacity="0.2" stroke="none"/><rect x="10" y="25" width="28" height="6" rx="3" fill="currentColor" fill-opacity="0.2" stroke="none"/>'),
    'lines': subSvg('<path d="M14 1h20" stroke-opacity="0.5"/><path d="M12 12h24M12 21h24M12 30h24" stroke-opacity="0.8"/>'),
    'flyout': subSvg('<path d="M14 1h20" stroke-opacity="0.5"/><rect x="1" y="6" width="46" height="24" fill="currentColor" fill-opacity="0.12" stroke="none"/><path d="M6 13h10M6 19h8M22 13h10M22 19h8M38 13h6M38 19h4" stroke-opacity="0.8"/>'),
  };

  /** The marks on a closed row: the button look, a description and a submenu. */
  const PILL_ICON = adminIcon('pill');
  const DESC_ICON = adminIcon('lines');
  const SUB_ICON = adminIcon('chevronDown');
</script>

<!-- The slot where a dragged row lands, set in to the level it would stand at -->
{#snippet slot(level)}<div class="row-drag-slot" style:margin-left="{level * 1.3}rem" {@attach drag.slot} out:slotOut></div>{/snippet}

<!-- One card per item at every level, a step further in for each -->
{#snippet navCard(node, key, level, index, count)}
  <ListCard card={{ name: node.label || ta('seed.link'), detail: linkText(linkOf(node), { pages: siteDraft.pages }) || (node.children?.length ? ta('opt.noLink') : '') }}
    open={navSel === key} ontoggle={() => (navSel = navSel === key ? '' : key)} title={ta('tip.nav.dragItem')} handle={drag.handle(key)} onkeydown={(e) => moveKeys(e, key)}
    onremove={() => removeItem(key)} removeTip={level === 0 ? ta('tip.nav.removeItem') : ta('tip.nav.removeChild')}
    class={drag.drop?.id === key && drag.drop.pos === 'into' ? 'drop-target' : ''} style="margin-left: {level * 1.3}rem"
    data-key={key} data-drag-id={key} data-row-level={level}>
    {#snippet marks()}
      {#if node.look === 'button'}<span class="mark" data-tip={ta('opt.navLook.button')}>{@html PILL_ICON}</span>{/if}
      {#if node.description}<span class="mark" data-tip={node.description}>{@html DESC_ICON}</span>{/if}
      {#if node.children?.length}<span class="mark" data-tip={ta('tip.nav.hasSubmenu')}>{@html SUB_ICON}</span>{/if}
    {/snippet}
    {#snippet foot()}
      <span class="steps">
        <IconButton icon={ICONS.up} label={ta('tip.moveUp')} disabled={index === 0} onclick={() => moveNavAt(key, -1)} />
        <IconButton icon={ICONS.down} label={ta('tip.moveDown')} disabled={index === count - 1} onclick={() => moveNavAt(key, 1)} />
      </span>
    {/snippet}
    <TextRow label={ta('lbl.name')} title={level === 0 ? ta('tip.nav.itemLabel') : ta('tip.nav.childLabel')} value={node.label}
      oninput={(e) => setNavLabel(key, e.target.value)} onblur={() => fillNavLabel(key)} />
    <!-- An item with items under it may have no link and is then their opener -->
    <LinkRow scope="site" label={ta('lbl.link')} value={linkOf(node)} title={ta('tip.linkTarget')} removable={Boolean(node.children?.length)}
      placeholder={node.children?.length ? ta('opt.noLink') : undefined}
      onchange={(link) => setNavLink(key, link)} />
    <TextRow label={ta('ph.nav.itemDescription')} title={ta('tip.nav.itemDescription')} value={node.description ?? ''}
      oninput={(e) => setNavDescription(key, e.target.value)} />
    {#if level === 0}
      <ChoiceRow label={ta('lbl.navItemLook')} title={ta('tip.nav.itemButton')} value={node.look === 'button' ? 'button' : 'plain'}
        options={[['plain', ta('opt.navLook.plain')], ['button', ta('opt.navLook.button')]]}
        onchange={(v) => setNavLook(Number(key), v)} />
    {/if}
    {#if level < NAV_DEPTH}
      <button class="ghost action" onclick={() => addNavChild(key)}>{level === 0 ? ta('ui.addMenuChild') : ta('ui.addMenuGrandchild')}</button>
    {/if}
  </ListCard>
{/snippet}

<!-- The rows of one list, each with its submenu's rows under it, and one slot per place -->
{#snippet navRows(items, above, level)}
  {#each items as node, index (node)}
    {@const key = above === null ? `${index}` : `${above}.${index}`}
    {#if index === 0 && drag.at(key, 'before')}{@render slot(level)}{/if}
    {@render navCard(node, key, level, index, items.length)}
    {#if node.children?.length}{@render navRows(node.children, key, level + 1)}{/if}
    {#if drag.at(key, 'after') || drag.at(key, 'into')}{@render slot(drag.drop?.pos === 'into' ? level + 1 : level)}{/if}
  {/each}
{/snippet}

<div class="items" role="list" aria-label={ta('group.menuItems')} bind:this={listEl} {@attach drag.list}>
  {@render navRows(siteDraft.nav.items, null, 0)}
</div>
<button class="ghost action" onclick={addNavItem}>{ta('ui.addMenuItem')}</button>
<!-- A new blank page that goes straight into the menu -->
<span class="toolbar-row" data-tip={ta('tip.nav.newPageAsItem')}>
  <TextField class="tb-grow" placeholder={ta('ph.nav.newPageTitle')} value={navNewPageTitle} oninput={(e) => { navNewPageTitle = e.target.value; navNewPageError = null; }}
    data-tip={navNewPageError ?? undefined} aria-label={navNewPageError ?? ta('ph.nav.newPageTitle')} invalid={Boolean(navNewPageError)}
    onkeydown={(e) => { if (e.key === 'Enter') addPageAsNavItem(); }} />
  <button class="ghost action" disabled={!navNewPageTitle.trim()} onclick={addPageAsNavItem}>{ta('ui.newPageAsItem')}</button>
</span>
<!-- The submenus' look and behaviour, once an item has a submenu; the side variant offers no card frame, flat surface or flyout -->
{#if siteDraft.nav.items?.some((item) => item.children?.length)}
  <SubHeading text={ta('group.submenu')} />
  <!-- The designs as small drawings of the submenu hanging under its item -->
  <Setting key="subStyle">
    <Row over label={ta('lbl.design')}>
      <div class="tile-grid" class:cols-5={!sideVariant} class:cols-3={sideVariant} role="group" aria-label={ta('lbl.design')}>
        {#each subStyleOptions as [v, text] (v)}
          <button type="button" class="tile" class:on={(siteDraft.nav.style?.subStyle ?? 'card') === v} aria-pressed={(siteDraft.nav.style?.subStyle ?? 'card') === v}
            onclick={() => setNavStyle('subStyle', v === 'card' ? undefined : v)}>{@html SUB_STYLE_ICONS[v]}<span>{text}</span></button>
        {/each}
      </div>
    </Row>
  </Setting>
  {#if sideVariant}
    <!-- The column: accordions, or every submenu open from the start (then the arrow is a choice of its own, off by default) -->
    <Setting key="sideSubs">
      <ChoiceRow label={ta('lbl.sideSubs')} title={ta('tip.nav.sideSubs')} value={siteDraft.nav.style?.sideSubs ?? 'collapsed'}
        options={[['collapsed', ta('opt.mobileSubs.collapsed')], ['expanded', ta('opt.mobileSubs.expanded')]]}
        onchange={(v) => setNavStyle('sideSubs', v === 'collapsed' ? undefined : v)} />
    </Setting>
    {#if siteDraft.nav.style?.sideSubs === 'expanded'}
      <Setting key="sideSubArrow">
        <SwitchRow label={ta('lbl.sideSubArrow')} title={ta('tip.nav.sideSubArrow')} checked={siteDraft.nav.style?.sideSubArrow === true}
          onchange={(on) => setNavStyle('sideSubArrow', on ? true : undefined)} />
      </Setting>
    {/if}
  {/if}
  {#if !sideVariant || siteDraft.nav.style?.sideSubs !== 'expanded'}
    <Setting key="subOpen">
      <ChoiceRow label={ta('lbl.subOpen')} title={ta('tip.nav.subOpen')} value={siteDraft.nav.style?.subOpen ?? 'hover'}
        options={[['hover', ta('opt.subOpen.hover')], ['stay', ta('opt.subOpen.stay')], ['click', ta('opt.subOpen.click')]]}
        onchange={(v) => setNavStyle('subOpen', v === 'hover' ? undefined : v)} />
    </Setting>
  {/if}
  {#if siteDraft.nav.style?.subStyle === 'pills'}
    <Setting key="subPillColor">
      <ColourRow label={ta('lbl.subPillColor')} title={ta('tip.nav.subPillColor')} value={siteDraft.nav.style?.subPillColor ?? 'surface'} tokens={themeSwatches()}
        onchange={(hex) => setNavStyle('subPillColor', hex)} />
    </Setting>
  {/if}
  <Setting key="subColumns">
    <ChoiceRow label={ta('lbl.columns')} title={ta('tip.nav.subColumns')} value={String(siteDraft.nav.style?.subColumns ?? 1)}
      options={[['1', '1'], ['2', '2'], ['3', '3'], ['4', '4']]}
      onchange={(v) => setNavStyle('subColumns', Number(v) > 1 ? Number(v) : undefined)} />
  </Setting>
{/if}

<style>
  .items {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 6px;
    padding-bottom: 14px;
  }

  /* An item the dragged row would land under */
  .items > :global(.drop-target) {
    --urd-color-quiet: var(--urd-color-quiet-chosen);
    background: color-mix(in srgb, var(--urd-color-accent) 18%, transparent);
    outline: 1px dashed var(--urd-color-accent);
    outline-offset: -1px;
  }

  .mark {
    flex: none;
    display: grid;
    color: var(--urd-color-quiet);
  }

  .steps {
    display: flex;
    gap: 6px;
    margin-inline-start: auto;
  }
</style>
