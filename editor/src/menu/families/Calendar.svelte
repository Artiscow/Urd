<script>
  /* The calendar block in the element menu: its Content and Design areas and one of its own calendars, and the settings it writes through the editor handle. */
  import Setting from '../../lib/kit/Setting.svelte';
  import DropdownRow from '../../lib/kit/DropdownRow.svelte';
  import TextRow from '../../lib/kit/TextRow.svelte';
  import AreaFoot from '../AreaFoot.svelte';
  import SwitchRow from '../../lib/kit/SwitchRow.svelte';
  import SliderRow from '../../lib/kit/SliderRow.svelte';
  import NumberRow from '../../lib/kit/NumberRow.svelte';
  import ColourRow from '../../lib/kit/ColourRow.svelte';
  import Entries from '../Entries.svelte';
  import Entry from '../Entry.svelte';
  import PictureRow from '../../lib/kit/PictureRow.svelte';
  import LookChoice from '../../lib/kit/LookChoice.svelte';
  import Row from '../../lib/kit/Row.svelte';
  import SubHeading from '../../lib/kit/SubHeading.svelte';
  import CalShowMore from './CalShowMore.svelte';
  import { pictureList, calendarDesignSource } from '../../lib/design-sources.js';
  import { getContext, tick } from 'svelte';
  import ChoiceRow from '../../lib/kit/ChoiceRow.svelte';
  import MarkPicker from '../../lib/kit/MarkPicker.svelte';
  import Fold from '../../lib/kit/Fold.svelte';
  import AddedGroup from '../../lib/kit/AddedGroup.svelte';
  import Button from '../../lib/kit/Button.svelte';
  import IconButton from '../../lib/kit/IconButton.svelte';
  import { adminIcon } from '$engine/admin-icons.js';
  import PanelLinkRow from '../../lib/kit/PanelLinkRow.svelte';
  import { placeWords } from '../../lib/destinations.js';
  import { CAL_GRID_VIEWS, calShowsWeek } from '../capabilities.js';
  import { calDesign, calView, calOptionDefs, calOptions, calOptionShown, calStripe, calHasExcerpt, calDescription, calSwitcherViews, CAL_SWITCH_VIEWS, CAL_SWITCH_WEEKS, CAL_SWITCH_MONTHS, CAL_FIELDS, CAL_SIZE, calHasTextOverrides, calResetTexts, calCardDesign, calCardDesignDef, calLimitStart } from '$engine/calendar-designs.js';
  import { fontChoices } from '$engine/fonts.js';
  import { ta, adminLang as currentAdminLang } from '$engine/i18n.js';
  import { swatchCss } from '../../lib/swatch.js';
  import LinkRow from '../../lib/kit/LinkRow.svelte';
  import { FOCUSABLE, pressThenHome } from '../../lib/focus-home.js';
  import { ICONS } from '../../lib/icons.js';
  import { calSource } from '../entries.js';
  import Part from '../Part.svelte';
  import { calTexts, calTextPart, calTextValue } from '../parts.js';
  import { linkOf, setLinkOn } from '../../lib/link-edit.js';
  import { menu, showTabs } from '../state.svelte.js';
  const ed = getContext('urd-editor');
  const selectedBlock = $derived(ed.selectedBlock);
  const { mutateBlock, setBlockProp, setBlockProps, siteCalendars, siteCalendarById, addSiteCalendar, themeSwatches } = ed;
  /** The area drawn, or the part of the block that stands open alone; `entry` is the place of the calendar drawn alone, with the area `entry`. */
  let { area, entry = null } = $props();

  /** The heading over each group of designs in the picker: the view the group stands on. */
  const CAL_VIEW_KEYS = { list: 'calendar.viewList', cards: 'calendar.viewCards', month: 'calendar.viewMonth', agenda: 'calendar.viewAgenda', next: 'calendar.viewNext', week: 'calendar.viewWeek', day: 'calendar.viewDay', year: 'calendar.viewYear' };
  /** Writes one of the design's own settings under `options`; the default is stored as nothing. */
  function setCalOption(def, value) {
    const all = { ...(selectedBlock.props.options ?? {}) };
    if (value === def.def || value == null) delete all[def.key];
    else all[def.key] = value;
    setBlockProp('options', Object.keys(all).length ? all : undefined);
  }

  /** The words of a choice option's value: a month name for the year wheel, else the value's own key. */
  function calOptionLabel(def, value) {
    if (def.key === 'firstMonth' && value === 'now') return ta('calendar.opt.firstMonth.now');
    if (def.key === 'firstMonth') return new Intl.DateTimeFormat(currentAdminLang(), { month: 'long' }).format(new Date(2024, Number(value), 1));
    return ta(`${def.labelKey}.${value}`);
  }

  /** The design's colour slots by section, in order; the first section is the plain «Colours» list and gets no heading of its own. */
  function calSlotGroups(def) {
    const groups = [];
    for (const slot of def.slots) {
      const group = groups.find((g) => g.section === slot.section);
      if (group) group.slots.push(slot);
      else groups.push({ section: slot.section, slots: [slot] });
    }
    return groups;
  }
  /** The announcement's own words as plain text, for the fields in its group; the preview stores them as HTML. */
  function calNoticeWords(key) {
    const html = selectedBlock.props.texts?.[key];
    if (typeof html !== 'string') return '';
    return new DOMParser().parseFromString(html.replace(/<br\s*\/?>/gi, '\n'), 'text/html').body.textContent.trim();
  }

  /** The announcement's words from its fields: plain text with its line breaks kept; an emptied field leaves the hint in the preview. */
  function setCalNoticeWords(key, value) {
    const words = value.trim();
    const texts = { ...(selectedBlock.props.texts ?? {}) };
    if (words) texts[key] = words.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\n/g, '<br>');
    else delete texts[key];
    setBlockProp('texts', Object.keys(texts).length ? texts : undefined);
  }


  function setCalColor(key, value) {
    const colors = { ...(selectedBlock.props.colors ?? {}) };
    if (value) colors[key] = value;
    else delete colors[key];
    setBlockProp('colors', Object.keys(colors).length ? colors : undefined);
  }
  /** One of the designs behind the view switcher's Week and Month buttons; undefined goes back to the design's own, and an emptied object is removed. */
  function setSwitcherView(key, value) {
    const views = { ...(selectedBlock.props.switcherViews ?? {}) };
    if (value === undefined) delete views[key];
    else views[key] = value;
    setBlockProp('switcherViews', Object.keys(views).length ? views : undefined);
  }
  /** The edge stripe's own settings; a switch set back to the design's own is no setting of the block's (the switch is its own way back). */
  function setCalStripe(patch) {
    const stripe = { ...(selectedBlock.props.stripe ?? {}), ...patch };
    if (stripe.show === calDesign(selectedBlock.props.design).stripe) delete stripe.show;
    for (const key of Object.keys(stripe)) if (stripe[key] === undefined) delete stripe[key];
    setBlockProp('stripe', Object.keys(stripe).length ? stripe : undefined);
  }
  /** One text's own style, across every event; what is set back to the design's own is stored as nothing. */
  function setCalText(field, patch) {
    const all = { ...(selectedBlock.props.fieldStyle ?? {}) };
    const one = { ...(all[field] ?? {}), ...patch };
    for (const key of Object.keys(one)) if (one[key] === undefined) delete one[key];
    if (Object.keys(one).length) all[field] = one;
    else delete all[field];
    // Each setting of each text is a step of its own in the history.
    setBlockProps(`${calTextPart(field)}:${Object.keys(patch).join()}`, { fieldStyle: Object.keys(all).length ? all : undefined });
  }

  /* The calendar block (Content): the site's calendars it shows, and its own, each a source. */
  const packCalSource = ({ ref, url, name, color }) => (ref ? { calendar: ref } : name || color ? { url, ...(name ? { name } : {}), ...(color ? { color } : {}) } : url);
  /** The ids of the site's calendars this block shows. */
  const calRefs = () => new Set((selectedBlock.props.sources ?? []).map((src) => calSource(src).ref).filter(Boolean));
  function toggleCalendarRef(id, on) {
    // A snapshot: the entries go back into the page data and on to the preview, where a state proxy cannot be cloned.
    const rest = $state.snapshot(selectedBlock.props.sources ?? []).filter((src) => calSource(src).ref !== id);
    setBlockProp('sources', on ? [...rest, { calendar: id }] : rest);
  }
  /** An own address moved into the site's calendars, one of the switches from then on, which takes the focus. */
  async function saveCalendarToSite(i) {
    const list = $state.snapshot(selectedBlock.props.sources ?? []);
    const { url, name, color } = calSource(list[i]);
    const id = addSiteCalendar({ url: url.trim(), ...(name ? { name } : {}), ...(color ? { color } : {}) });
    showTabs();
    setBlockProp('sources', list.map((src, j) => (j === i ? { calendar: id } : src)));
    await tick();
    document.querySelector(`.emenu-root.whole [data-field="cal-${CSS.escape(id)}"]`)?.focus();
  }
  function setCalendarSource(i, patch) {
    mutateBlock(`edit:${selectedBlock.blockId}:source${i}`, (b) => {
      const list = [...(b.props.sources ?? [])];
      list[i] = packCalSource({ ...calSource(list[i]), ...patch });
      b.props.sources = list;
    });
  }
  function addCalendarRow() {
    setBlockProp('sources', [...$state.snapshot(selectedBlock.props.sources ?? []), '']);
  }
  function removeCalendarSource(i) {
    setBlockProp('sources', $state.snapshot(selectedBlock.props.sources ?? []).filter((_, j) => j !== i));
  }
  /** Moves one of the block's own calendars among them; the site's keep their places between. */
  function moveCalendarSource(from, to) {
    const list = $state.snapshot(selectedBlock.props.sources ?? []);
    const places = list.flatMap((src, i) => (calSource(src).ref ? [] : [i]));
    const own = places.map((i) => list[i]);
    own.splice(to, 0, ...own.splice(from, 1));
    places.forEach((i, k) => { list[i] = own[k]; });
    setBlockProp('sources', list);
  }

  /** The references to calendars the site does not have. */
  const lostRefs = $derived([...calRefs()].filter((id) => !siteCalendarById(id)));
  /** A lost one taken out of the block, the focus going to what stands first among the site's. */
  const dropRef = (id) => pressThenHome(() => toggleCalendarRef(id, false), () => document.querySelector('.emenu-root [data-fold="cal-sources"] .fold-rows')?.querySelector(FOCUSABLE));

  /** The calendar's groups in the element menu: what each shows while closed, and its reset when it differs from the defaults (null when it does not). */
  function calMenu() {
    const p = selectedBlock.props;
    const reset = (name, patch) => () => setBlockProps(name, patch);
    // The counts a new calendar starts with (calLimitStart), and three and three in a «Coming up» design.
    const view = calView(p);
    const limit0 = calLimitStart(p);
    const count0 = view === 'next' ? 3 : undefined;
    // What is a capability of its own (menu/capabilities.js) has its own way back, outside this group's reset.
    const viewChanged = p.toolsSize != null || p.description != null || p.showMore === false || (p.limit ?? 6) !== limit0 || p.nextCount !== count0 || p.laterCount !== count0 || p.showCancelled === false || p.structuredData === false;
    const emptyChanged = Boolean(p.emptyText) || (p.emptyIcon != null && p.emptyIcon !== 'calendar');
    const optCount = calOptionDefs(p.design).filter((d) => p.options?.[d.key] != null).length;
    const textCount = Object.keys(p.fieldStyle ?? {}).length;
    return {
      sources: String((p.sources ?? []).filter((src) => { const c = calSource(src); return c.ref ? Boolean(siteCalendarById(c.ref)) : c.url.trim(); }).length),
      view: ta(CAL_VIEW_KEYS[calView(p)]),
      viewReset: viewChanged ? reset('cal-view', { toolsSize: undefined, description: undefined, showMore: undefined, limit: limit0, nextCount: count0, laterCount: count0, showCancelled: undefined, structuredData: undefined }) : null,
      empty: p.emptyText || ta('menu.standard'),
      emptyReset: emptyChanged ? reset('cal-empty', { emptyText: undefined, emptyIcon: undefined }) : null,
      opts: optCount ? ta('menu.changed', { n: optCount }) : ta('menu.standard'),
      optsReset: optCount ? reset('cal-opts', { options: undefined }) : null,
      texts: textCount ? ta('menu.changed', { n: textCount }) : ta('part.sameAsDesign'),
      textsReset: textCount ? reset('cal-fields', { fieldStyle: undefined }) : null,
    };
  }
</script>

{#snippet calText(field)}
  {@const style = selectedBlock.props.fieldStyle?.[field] ?? {}}
  <Part id={calTextPart(field)} value={calTextValue(style)} group={{ reset: Object.keys(style).length ? () => setCalText(field, Object.fromEntries(Object.keys(style).map((key) => [key, undefined]))) : null }}>
    <Setting own={style.font != null} reset={() => setCalText(field, { font: undefined })}>
      <DropdownRow label={ta('calendar.fieldFont')} title={ta('tip.calendar.fieldFont')} value={style.font ?? ''}
        options={fontChoices(ta, [['', ta('part.sameAsDesign')]])}
        onchange={(v) => setCalText(field, { font: v || undefined })} />
    </Setting>
    <Setting own={style.size != null} reset={() => setCalText(field, { size: undefined })}>
      <NumberRow label={ta('lbl.size')} title={ta('tip.calendar.fieldSize')} min={CAL_SIZE.min} max={CAL_SIZE.max} unit="px" value={style.size} empty={ta('part.theDesigns')}
        onchange={(v) => setCalText(field, { size: v ?? undefined })} />
    </Setting>
    <Setting own={style.bold != null} reset={() => setCalText(field, { bold: undefined })}>
      <ChoiceRow label={ta('calendar.fieldWeight')} value={style.bold === true ? 'bold' : style.bold === false ? 'normal' : ''}
        options={[['', ta('part.theDesigns')], ['bold', ta('format.bold')], ['normal', ta('calendar.fieldNormal')]]}
        onchange={(v) => setCalText(field, { bold: v === 'bold' ? true : v === 'normal' ? false : undefined })} />
    </Setting>
    <Setting own={style.italic === true || style.underline === true} reset={() => setCalText(field, { italic: undefined, underline: undefined })}>
      <Row label={ta('calendar.fieldStyles')}>
        <IconButton quiet icon={adminIcon('italic')} label={ta('format.italic')} pressed={style.italic === true} onclick={() => setCalText(field, { italic: style.italic === true ? undefined : true })} />
        <IconButton quiet icon={adminIcon('underline')} label={ta('calendar.fieldUnderline')} pressed={style.underline === true} onclick={() => setCalText(field, { underline: style.underline === true ? undefined : true })} />
      </Row>
    </Setting>
    <Setting own={style.color != null} reset={() => setCalText(field, { color: undefined })}>
      <ColourRow label={ta('calendar.fieldColor')} value={style.color ?? ''} tokens={themeSwatches()} allowClear none={ta('part.theDesigns')} onchange={(v) => setCalText(field, { color: v || undefined })} />
    </Setting>
  </Part>
{/snippet}

{#if area === 'content'}
  <!-- The calendar's content as groups, each showing its value while closed and a reset when it differs from the defaults -->
  {@const cm = calMenu()}
  {#snippet calSources()}
  <!-- The site's calendars, a switch each, and one that is gone from the site; then the block's own, each opened in the whole column -->
  <SubHeading text={ta('calendar.siteSources')} title={ta('tip.calendar.siteSources')} />
  {#each siteCalendars() as reg (reg.id)}
    <SwitchRow label={reg.name || reg.url} title={`${ta('tip.calendar.useSource')}${reg.url ? `\n${reg.url}` : ''}`} field="cal-{reg.id}" checked={calRefs().has(reg.id)} onchange={(on) => toggleCalendarRef(reg.id, on)}>
      {#snippet lead()}<span class="swatch" style:background={swatchCss(reg.color)}></span>{/snippet}
    </SwitchRow>
  {/each}
  {#each lostRefs as id (id)}
    <Row faint label={ta('calendar.refMissing')}>
      {#snippet lead()}<span class="swatch lost"></span>{/snippet}
      <IconButton icon={ICONS.bin} danger label={`${ta('ui.remove')}: ${ta('calendar.refMissing')}`} onclick={() => dropRef(id)} />
    </Row>
  {/each}
  {#if !siteCalendars().length && !lostRefs.length}
    <span class="field-note">{ta('calendar.siteSourcesNone')}</span>
  {/if}
  <PanelLinkRow label={ta('group.siteCalendars')} to={placeWords('site', ta)} onclick={() => ed.openPanel('site', { calendars: true })} />
  <SubHeading text={ta('entry.own')} />
  <Entries label={ta('entry.own')} onmove={moveCalendarSource} onadd={addCalendarRow} addLabel={ta('ui.addCalendar')} />
  {/snippet}
  {#snippet calViewGroup()}
  <!-- A design with a view of its own fixes the view -->
  {#if !calDesign(selectedBlock.props.design).view}
    <!-- The view is the calendar's kind, which a new calendar starts with from its place in Blocks, so it stands as a plain row -->
    <DropdownRow label={ta('lbl.view')} title={ta('tip.calendar.view')} value={selectedBlock.props.view ?? 'list'}
      options={[['list', ta('calendar.viewList')], ['cards', ta('calendar.viewCards')], ['month', ta('calendar.viewMonth')], ['agenda', ta('calendar.viewAgenda')], ['next', ta('calendar.viewNext')]]}
      onchange={(v) => setBlockProp('view', v)} />
  {/if}
  <!-- The size of the tools over the events, for the views that list what is coming -->
  {#if CAL_SWITCH_VIEWS.includes(calView(selectedBlock.props))}
    <Setting own={['s', 'l'].includes(selectedBlock.props.toolsSize)} reset={() => setBlockProp('toolsSize', undefined)}>
      <ChoiceRow label={ta('calendar.toolsSize')} title={ta('tip.calendar.toolsSize')} value={['s', 'l'].includes(selectedBlock.props.toolsSize) ? selectedBlock.props.toolsSize : 'm'}
        options={[['s', ta('calendar.toolsSize.s')], ['m', ta('calendar.toolsSize.m')], ['l', ta('calendar.toolsSize.l')]]}
        onchange={(v) => setBlockProp('toolsSize', v === 'm' ? undefined : v)} />
    </Setting>
  {/if}
  <!-- Where the description stands, on the designs with room for it in their rows -->
  {#if calHasExcerpt(selectedBlock.props)}
    <Setting own={selectedBlock.props.description != null} reset={() => setBlockProp('description', undefined)}>
      <ChoiceRow label={ta('calendar.opt.description')} title={ta('tip.calendar.opt.description')} value={calDescription(selectedBlock.props)}
        options={[['rows', ta('calendar.descriptionRows')], ['card', ta('calendar.descriptionCard')]]}
        onchange={(v) => setBlockProp('description', v === 'rows' ? undefined : v)} />
    </Setting>
  {/if}
  {#if ['list', 'cards', 'agenda'].includes(selectedBlock.props.view ?? 'list')}
    {@const limit0 = calLimitStart(selectedBlock.props)}
    <Setting pin="limit" own={(selectedBlock.props.limit ?? 6) !== limit0} reset={() => setBlockProp('limit', limit0)}>
      <NumberRow label={ta('lbl.maxCount')} title={ta('tip.collection.limit')} value={selectedBlock.props.limit ?? 6} min={1} max={50} onchange={(v) => setBlockProp('limit', v)} />
      {#snippet more()}<CalShowMore />{/snippet}
    </Setting>
  {/if}
  <!-- Cancelled events, and the events told to search engines -->
  <Setting own={selectedBlock.props.showCancelled === false} reset={() => setBlockProp('showCancelled', undefined)}>
    <SwitchRow label={ta('calendar.showCancelled')} title={ta('tip.calendar.showCancelled')} checked={selectedBlock.props.showCancelled !== false} onchange={(on) => setBlockProp('showCancelled', on ? undefined : false)} />
  </Setting>
  <Setting own={selectedBlock.props.structuredData === false} reset={() => setBlockProp('structuredData', undefined)}>
    <SwitchRow label={ta('calendar.structuredData')} title={ta('tip.calendar.structuredData')} checked={selectedBlock.props.structuredData !== false} onchange={(on) => setBlockProp('structuredData', on ? undefined : false)} />
  </Setting>
  {#if selectedBlock.props.view === 'next'}
    <!-- The card: how many events in full, and how many more as lines under «Later»; a «Coming up» design starts with three and three (setCalendarDesign) -->
    <Setting own={Number(selectedBlock.props.nextCount) !== 3} reset={() => setBlockProp('nextCount', 3)}>
      <ChoiceRow label={ta('calendar.nextCount')} title={ta('tip.calendar.nextCount')} value={String(Math.min(3, Math.max(1, Number(selectedBlock.props.nextCount) || 1)))}
        options={[['1', '1'], ['2', '2'], ['3', '3']]}
        onchange={(v) => setBlockProp('nextCount', Number(v))} />
    </Setting>
    <Setting own={Number(selectedBlock.props.laterCount) !== 3} reset={() => setBlockProp('laterCount', 3)}>
      <SliderRow label={ta('calendar.laterCount')} title={ta('tip.calendar.laterCount')} value={selectedBlock.props.laterCount ?? 0} min={0} max={10} step={1}
        oninput={(v) => setBlockProp('laterCount', v)} />
    </Setting>
  {/if}
  {/snippet}
  {#snippet calButtons()}
  <Setting pin="subscribe" own={selectedBlock.props.showSubscribe !== false} reset={() => setBlockProp('showSubscribe', false)}>
    <SwitchRow label={ta('calendar.showSubscribe')} title={ta('tip.calendar.subscribe')} checked={selectedBlock.props.showSubscribe !== false} onchange={(on) => setBlockProp('showSubscribe', on)} />
  </Setting>
  <Setting own={selectedBlock.props.showAdd === false} reset={() => setBlockProp('showAdd', undefined)}>
    <SwitchRow label={ta('calendar.showAdd')} title={ta('tip.calendar.showAdd')} checked={selectedBlock.props.showAdd !== false} onchange={(on) => setBlockProp('showAdd', on ? undefined : false)} />
  </Setting>
  <Setting own={selectedBlock.props.showRecurring === true} reset={() => setBlockProp('showRecurring', undefined)}>
    <SwitchRow label={ta('calendar.showRecurring')} title={ta('tip.calendar.showRecurring')} checked={selectedBlock.props.showRecurring === true} onchange={(on) => setBlockProp('showRecurring', on ? true : undefined)} />
  </Setting>
  {#if calDesign(selectedBlock.props.design).program}
    <TextRow label={ta('calendar.programHref')} title={ta('tip.calendar.programHref')} value={selectedBlock.props.programHref ?? ''} placeholder="/program" spellcheck="false"
      onchange={(e) => setBlockProp('programHref', e.target.value.trim() || undefined)} />
  {/if}
  {/snippet}
  {#snippet calSwitcher()}
  <!-- The view switcher: the visitor turns the block to the week or the month; its switch is its own way back, and the designs behind its buttons stand under it -->
  <Setting own={selectedBlock.props.switcher === true} reset={() => setBlockProps('cal-switcher', { switcher: undefined, switcherViews: undefined })}>
    <SwitchRow label={ta('calendar.switcher')} title={ta('tip.calendar.switcher')} checked={selectedBlock.props.switcher === true} onchange={(on) => setBlockProp('switcher', on || undefined)} />
    {#if selectedBlock.props.switcher === true}
      <!-- The designs behind the switcher's Week and Month buttons, directly under the switch they belong to -->
      {@const sw = calSwitcherViews(selectedBlock.props)}
      <Setting own={selectedBlock.props.switcherViews?.week != null} reset={() => setSwitcherView('week', undefined)}>
        <DropdownRow label={ta('calendar.switchWeek')} title={ta('tip.calendar.switchWeek')} value={sw.week}
          options={CAL_SWITCH_WEEKS.map((id) => [id, ta(`calendar.design.${id}`)])}
          onchange={(v) => setSwitcherView('week', v)} />
      </Setting>
      <Setting own={selectedBlock.props.switcherViews?.month != null} reset={() => setSwitcherView('month', undefined)}>
        <DropdownRow label={ta('calendar.switchMonth')} title={ta('tip.calendar.switchMonth')} value={sw.month}
          options={CAL_SWITCH_MONTHS.map((id) => [id, id === 'month' ? ta('calendar.viewMonth') : ta(`calendar.design.${id}`)])}
          onchange={(v) => setSwitcherView('month', v)} />
      </Setting>
    {/if}
  </Setting>
  {/snippet}
  {#snippet calTime()}
  <!-- The clock (24 hours unless set to 12) and the week (the site language's unless set here) -->
  <Setting own={selectedBlock.props.clock === '12'} reset={() => setBlockProp('clock', undefined)}>
    <ChoiceRow label={ta('calendar.clock')} title={ta('tip.calendar.clock')} value={selectedBlock.props.clock === '12' ? '12' : '24'}
      options={[['24', ta('calendar.clock.24')], ['12', ta('calendar.clock.12')]]}
      onchange={(v) => setBlockProp('clock', v === '12' ? '12' : undefined)} />
  </Setting>
  {#if calShowsWeek(selectedBlock.props)}
    <Setting own={['mon', 'sun'].includes(selectedBlock.props.weekStart)} reset={() => setBlockProp('weekStart', undefined)}>
      <ChoiceRow label={ta('calendar.weekStart')} title={ta('tip.calendar.weekStart')} value={['mon', 'sun'].includes(selectedBlock.props.weekStart) ? selectedBlock.props.weekStart : 'auto'}
        options={[['auto', ta('calendar.weekStart.auto')], ['mon', ta('calendar.weekStart.mon')], ['sun', ta('calendar.weekStart.sun')]]}
        onchange={(v) => setBlockProp('weekStart', v === 'auto' ? undefined : v)} />
    </Setting>
  {/if}
  {/snippet}
  {#snippet calFilter()}
  <!-- A design with calendar switches of its own has no chip row to switch -->
  {#if !calDesign(selectedBlock.props.design).ownFilter}
    <Setting own={selectedBlock.props.showCategories === true} reset={() => setBlockProp('showCategories', false)}>
      <SwitchRow label={ta('calendar.showCategories')} title={ta('tip.calendar.showCategories')} checked={selectedBlock.props.showCategories === true} onchange={(on) => setBlockProp('showCategories', on)} />
    </Setting>
  {/if}
  <!-- What a visitor finds events with: a search field, and the events that are over -->
  <Setting own={selectedBlock.props.showSearch === true} reset={() => setBlockProp('showSearch', undefined)}>
    <SwitchRow label={ta('calendar.showSearch')} title={ta('tip.calendar.showSearch')} checked={selectedBlock.props.showSearch === true} onchange={(on) => setBlockProp('showSearch', on ? true : undefined)} />
  </Setting>
  {#if !CAL_GRID_VIEWS.includes(calView(selectedBlock.props))}
    <Setting own={selectedBlock.props.showEarlier === true} reset={() => setBlockProp('showEarlier', undefined)}>
      <SwitchRow label={ta('calendar.showEarlier')} title={ta('tip.calendar.showEarlier')} checked={selectedBlock.props.showEarlier === true} onchange={(on) => setBlockProp('showEarlier', on ? true : undefined)} />
    </Setting>
  {/if}
  {/snippet}
  {#snippet calEmpty()}
  <!-- The empty state: the owner's own words and icon; empty and unset give the defaults -->
  <TextRow label={ta('calendar.emptyText')} title={ta('tip.calendar.emptyText')} value={selectedBlock.props.emptyText ?? ''} placeholder={ta('calendar.emptyPh')}
    onchange={(e) => setBlockProp('emptyText', e.target.value.trim() || undefined)} />
  <!-- The icon: its words and its button on one line, the button alone opening the picker -->
  <Setting own={selectedBlock.props.emptyIcon != null && selectedBlock.props.emptyIcon !== 'calendar'} reset={() => setBlockProp('emptyIcon', undefined)}>
    <Row label={ta('calendar.emptyIcon')}>
      <MarkPicker iconsOnly icon={selectedBlock.props.emptyIcon === 'none' ? '' : (selectedBlock.props.emptyIcon ?? 'calendar')}
        label={ta('tip.calendar.emptyIcon')} onpick={(mark) => setBlockProp('emptyIcon', mark.icon || 'none')} />
    </Row>
  </Setting>
  {/snippet}
  {#snippet calNotice()}
  <!-- The announcement: its switch, and while it is on what belongs to it, one setting row; its way back hides it and keeps its words -->
  <Setting own={selectedBlock.props.notice?.show === true} reset={() => setBlockProp('notice', { ...(selectedBlock.props.notice ?? {}), show: false })}>
    <SwitchRow label={ta('calendar.showNotice')} title={ta('tip.calendar.showNotice')} checked={selectedBlock.props.notice?.show === true} onchange={(on) => setBlockProp('notice', { ...(selectedBlock.props.notice ?? {}), show: on })} />
    {#if selectedBlock.props.notice?.show === true}
      <!-- A design that can draw the announcement as an alert band offers the choice -->
      {#if calDesign(selectedBlock.props.design).noticeBand}
        <Setting own={selectedBlock.props.notice?.as === 'band'} reset={() => setBlockProp('notice', { ...(selectedBlock.props.notice ?? {}), as: undefined })}>
          <ChoiceRow label={ta('calendar.noticeAs')} title={ta('tip.calendar.noticeAs')} value={selectedBlock.props.notice?.as === 'band' ? 'band' : 'note'}
            options={[['note', ta('calendar.noticeAsNote')], ['band', ta('calendar.noticeAsBand')]]}
            onchange={(v) => setBlockProp('notice', { ...(selectedBlock.props.notice ?? {}), as: v === 'band' ? 'band' : undefined })} />
        </Setting>
      {/if}
      <!-- The announcement's own words, also written by clicking them in the preview; the band shows the heading alone -->
      <TextRow label={ta('calendar.noticeHeading')} title={ta('tip.calendar.noticeHeading')} value={calNoticeWords('noticeTitle')} placeholder={ta('calendar.noticeTitleHint')}
        onchange={(e) => setCalNoticeWords('noticeTitle', e.target.value)} />
      {#if selectedBlock.props.notice?.as !== 'band' || !calDesign(selectedBlock.props.design).noticeBand}
        <TextRow label={ta('calendar.noticeBody')} title={ta('tip.calendar.noticeBody')} lines={3} value={calNoticeWords('noticeText')}
          onchange={(e) => setCalNoticeWords('noticeText', e.target.value)} />
      {/if}
      <LinkRow label={ta('calendar.noticeHref')} title={ta('tip.calendar.noticeHref')} value={linkOf(selectedBlock.props.notice)}
        onchange={(link) => ed.mutateBlock(`link:${selectedBlock.blockId}:notice`, (b) => {
          b.props.notice = { ...(b.props.notice ?? {}) };
          setLinkOn(b.props.notice, link);
        })} />
    {/if}
  </Setting>
  {/snippet}
  <Fold id="cal-sources" title={ta('calendar.sources')} value={cm.sources}>{@render calSources()}</Fold>
  <Fold id="cal-view" title={ta('calendar.group.view')} value={cm.view} reset={cm.viewReset}>{@render calViewGroup()}</Fold>
  <!-- What the calendar can show beside its events, each a capability (ADR-0031): a card while the block uses it or was given it this session -->
  <AddedGroup id="cal-switcher">{@render calSwitcher()}</AddedGroup>
  <AddedGroup id="cal-time">{@render calTime()}</AddedGroup>
  <AddedGroup id="cal-buttons">{@render calButtons()}</AddedGroup>
  <AddedGroup id="cal-filter">{@render calFilter()}</AddedGroup>
  <AddedGroup id="cal-signup" />
  <Fold id="cal-empty" title={ta('calendar.group.empty')} value={cm.empty} reset={cm.emptyReset}>{@render calEmpty()}</Fold>
  <!-- The announcement, on the designs that draw one: added from the list, which turns it on, its way back hiding it and keeping its words -->
  <AddedGroup id="cal-notice">{@render calNotice()}</AddedGroup>
  <!-- The design's words are rewritten by clicking them in the preview; this puts the defaults back and the removed lines too, keeping the announcement's own words -->
  {#if calHasTextOverrides(calDesign(selectedBlock.props.design), selectedBlock.props.texts)}
    <AreaFoot><Button data-tip={ta('tip.calendar.resetTexts')} onclick={() => setBlockProp('texts', calResetTexts(selectedBlock.props.texts))}>{ta('calendar.resetTexts')}</Button></AreaFoot>
  {/if}
{:else if area === 'style'}
  {@const calDef = calDesign(selectedBlock.props.design)}
  <!-- The calendar's two looks, each a row that opens its picker, first in Design as every block's design -->
  <!-- The design: a row naming it that opens the picker over the whole menu, or its pictures in place -->
  <Setting pin="design" own={calDef.id !== 'plain'} reset={() => ed.setCalendarDesign('plain')}>
    <LookChoice label={ta('calendar.design')} value={ta(calDef.labelKey)} picture={calendarDesignSource({}).picture(calDef.id)} title={ta('tip.calendar.design')} current={calDef.id}
      designs={() => pictureList(calendarDesignSource({}))} onpick={(id) => ed.setCalendarDesign(id)} onopen={ed.openDesignPicker} />
  </Setting>
  <!-- The card design: how the card that opens at a press looks, the design's own default until the owner picks another -->
  <Setting pin="card" own={selectedBlock.props.card != null} reset={() => setBlockProp('card', undefined)}>
    <PictureRow label={ta('calendar.card')} value={ta(calCardDesignDef(calCardDesign(selectedBlock.props)).labelKey)}
      picture={calendarDesignSource({ mode: 'card' }).picture(calCardDesign(selectedBlock.props))} title={ta('tip.calendar.card')} onclick={ed.openCardPicker} />
  </Setting>
  {@const cm = calMenu()}
  {#snippet calOpts()}
  <!-- The design's own settings, directly under the design they belong to -->
  {#if calOptionDefs(selectedBlock.props.design).length}
    {@const calOpt = calOptions(selectedBlock.props)}
    {#each calOptionDefs(selectedBlock.props.design).filter((def) => calOptionShown(def, calOpt)) as def (def.key)}
      <Setting own={selectedBlock.props.options?.[def.key] != null} reset={() => setCalOption(def, null)}>
      {#if def.kind === 'switch'}
        <SwitchRow label={ta(def.labelKey)} title={def.tipKey ? ta(def.tipKey) : undefined} checked={calOpt[def.key]} onchange={(on) => setCalOption(def, on)} />
      {:else if def.kind === 'hour'}
        <NumberRow label={ta(def.labelKey)} title={ta('tip.calendar.opt.hours')} min={0} max={24} value={calOpt[def.key]} empty={ta('calendar.opt.columns.auto')} onchange={(v) => setCalOption(def, v)} />
      {:else if def.values.length > 4}
        <DropdownRow label={ta(def.labelKey)} value={calOpt[def.key]} options={def.values.map((v) => [v, calOptionLabel(def, v)])} onchange={(v) => setCalOption(def, v)} />
      {:else}
        <ChoiceRow label={ta(def.labelKey)} title={def.tipKey ? ta(def.tipKey) : undefined} value={calOpt[def.key]} options={def.values.map((v) => [v, calOptionLabel(def, v)])} onchange={(v) => setCalOption(def, v)} />
      {/if}
      </Setting>
    {/each}
  {/if}
  {/snippet}
  {#snippet calColours()}
  <!-- The design's colour slots: empty follows the theme -->
  {#each calSlotGroups(calDef) as group, gi (group.section)}
    {#if gi > 0}
      <SubHeading text={ta(`calendar.section.${group.section}`)} />
    {/if}
    {#each group.slots as slot (slot.key)}
      <ColourRow label={ta(slot.labelKey)} title={ta('tip.calendar.slot')} value={selectedBlock.props.colors?.[slot.key] ?? ''} tokens={themeSwatches()} allowClear none={ta('common.inherit')}
        onchange={(v) => setCalColor(slot.key, v || '')} />
    {/each}
  {/each}
  {/snippet}
  {#snippet calStripeGroup()}
  <!-- The edge stripe on the boxes, with its colour directly under its switch -->
  <Setting own={selectedBlock.props.stripe != null} reset={() => setBlockProp('stripe', undefined)}>
    <SwitchRow label={ta('calendar.stripe')} title={ta('tip.calendar.stripe')} checked={calStripe(calDef, selectedBlock.props.stripe).show} onchange={(on) => setCalStripe({ show: on })} />
    {#if calStripe(calDef, selectedBlock.props.stripe).show}
      <Setting own={selectedBlock.props.stripe?.color != null} reset={() => setCalStripe({ color: undefined })}>
        <ColourRow label={ta('calendar.stripeColor')} title={ta('tip.calendar.stripeColor')} value={selectedBlock.props.stripe?.color ?? ''} tokens={themeSwatches()} allowClear none={ta('common.inherit')}
          onchange={(v) => setCalStripe({ color: v || undefined })} />
      </Setting>
    {/if}
  </Setting>
  {/snippet}
  {#if calOptionDefs(selectedBlock.props.design).some((def) => calOptionShown(def, calOptions(selectedBlock.props)))}
    <Fold id="cal-opts" title={ta('calendar.section.options')} value={cm.opts} reset={cm.optsReset}>{@render calOpts()}</Fold>
  {/if}
  <!-- The design's colours and the edge stripe on its boxes, the calendar's colours as a capability (ADR-0031), which a tool of the bar opens -->
  <AddedGroup id="cal-colors">{@render calColours()}{@render calStripeGroup()}</AddedGroup>
  <!-- The events' texts, each a part with its own font, size, weight and colour -->
  <Fold id="cal-fields" defaultOpen title={ta('calendar.fieldStyle')} tip={ta('tip.calendar.fieldStyle')} value={cm.texts} reset={cm.textsReset}>
    {#each calTexts(selectedBlock.props) as field (field)}{@render calText(field)}{/each}
  </Fold>
{:else if CAL_FIELDS.some((field) => calTextPart(field) === area)}
  {@render calText(CAL_FIELDS.find((field) => calTextPart(field) === area))}
{:else if area === 'entry'}
  {@const cal = calSource(selectedBlock.props.sources[entry])}
  <Entry onremove={removeCalendarSource}>
    <TextRow label={ta('calendar.sourceUrl')} value={cal.url} placeholder={ta('calendar.sourcesPh')} spellcheck="false" missing={cal.url.trim() ? '' : ta('entry.noAddress')}
      onchange={(e) => setCalendarSource(entry, { url: e.target.value.trim() })} />
    <TextRow label={ta('calendar.sourceName')} title={ta('tip.calendar.sourceName')} value={cal.name} onchange={(e) => setCalendarSource(entry, { name: e.target.value.trim() })} />
    <Setting own={Boolean(cal.color)} reset={() => setCalendarSource(entry, { color: '' })}>
      <ColourRow label={ta('lbl.color')} title={ta('tip.calendar.sourceColor')} value={cal.color || 'accent'} tokens={themeSwatches()} onchange={(hex) => setCalendarSource(entry, { color: hex ?? '' })} />
    </Setting>
    <div class="acts"><Button data-tip={ta('tip.calendar.saveToSite')} disabled={!cal.url.trim()} onclick={() => saveCalendarToSite(entry)}>{ta('calendar.saveToSite')}</Button></div>
  </Entry>
{/if}

<style>
  .swatch {
    width: 18px;
    height: 18px;
    box-sizing: border-box;
    border: 1px solid var(--urd-color-edge);
    border-radius: min(var(--urd-radius-control), 5px);
  }

  .swatch.lost {
    border-style: dashed;
  }

  .acts {
    display: grid;
    justify-items: start;
    padding: 2px 8px;
  }
</style>
