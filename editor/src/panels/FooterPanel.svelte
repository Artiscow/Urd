<script>
  /* Design's Footer tab: each part of the footer a fold of the kit. */
  import Button from '../lib/kit/Button.svelte';
  import { getContext } from 'svelte';
  import { FOLD_VALUES, footerAlignDefault, footerSharedParts } from '../lib/fold-values.js';
  import Fold from '../lib/kit/Fold.svelte';
  import TextRow from '../lib/kit/TextRow.svelte';
  import TextField from '../lib/kit/TextField.svelte';
  import Setting from '../lib/kit/Setting.svelte';
  import LookChoice from '../lib/kit/LookChoice.svelte';
  import { pickFooterPreset } from '../menu/design-choice.js';
  import { pictureList, footerPresetSource } from '../lib/design-sources.js';
  import ChoiceRow from '../lib/kit/ChoiceRow.svelte';
  import SliderRow from '../lib/kit/SliderRow.svelte';
  import SwitchRow from '../lib/kit/SwitchRow.svelte';
  import SubHeading from '../lib/kit/SubHeading.svelte';
  import HelpMark from '../lib/kit/HelpMark.svelte';
  import IconButton from '../lib/kit/IconButton.svelte';
  import ListEditor from '../lib/kit/ListEditor.svelte';
  import CardList from '../lib/kit/CardList.svelte';
  import PanelLinkRow from '../lib/kit/PanelLinkRow.svelte';
  import { siteGroup } from '../lib/site-groups.js';
  import { squareBeside } from '../lib/square-beside.js';
  import { ta } from '$engine/i18n.js';
  import { siteContact, contactParts, legalParts } from '$engine/contact-model.js';
  import { ICONS } from '../lib/icons.js';
  import BackgroundEditor from '../section/BackgroundEditor.svelte';
  import LinkRow from '../lib/kit/LinkRow.svelte';
  import { linkOf, setLinkOn } from '../lib/link-edit.js';
  const ed = getContext('urd-editor');
  const pageId = $derived(ed.pageId);
  const siteDraft = $derived(ed.siteDraft);
  const { compressOrTrim, footerBgCtx, footerMutate, imageErrorText, setStatus } = ed;

  function setFooterBrand(field, value) {
    footerMutate(`edit:footer-brand-${field}`, (f) => {
      f.brand ??= {};
      if (value.trim()) f.brand[field] = value; else delete f.brand[field];
      if (!f.brand.title && !f.brand.tagline && !f.brand.logo) delete f.brand;
    });
  }

  /* The footer logo: text, logo or both, as the nav logo has it; uploaded as webp and written to media/ on publish. */
  function setFooterBrandMode(value) {
    footerMutate('footer', (f) => {
      f.brand ??= {};
      if (value === 'image' || value === 'both') f.brand.mode = value; else delete f.brand.mode;
    });
  }

  async function uploadFooterLogo(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const img = await compressOrTrim(file, 'image');
      ed.openPicture({ kind: 'logo', place: 'footer', fresh: true, source: { src: img.dataUrl } });
    } catch (err) {
      setStatus(imageErrorText(err, 'status.imageReadErrorSvg'), 'error');
    }
  }

  function removeFooterLogo() {
    footerMutate('footer', (f) => {
      if (!f.brand) return;
      delete f.brand.logo; delete f.brand.logoSource; delete f.brand.mode; delete f.brand.logoHeight;
      if (!f.brand.title && !f.brand.tagline) delete f.brand;
    });
  }

  function setFooterLogoHeight(value) {
    footerMutate('edit:footer-logo-height', (f) => {
      f.brand ??= {};
      const n = Number(value);
      if (Number.isFinite(n)) f.brand.logoHeight = Math.min(160, Math.max(16, Math.round(n)));
    });
  }

  function setFooterCopyright(value) {
    footerMutate('edit:footer-copyright', (f) => {
      if (value.trim()) f.copyright = value; else delete f.copyright;
    });
  }

  /* Link handlers for the flat lists of the bottom line (baseline) and the doormat row (linkRow). */
  function addFooterListLink(field) {
    footerMutate('footer', (f) => {
      f[field] ??= [];
      f[field].push(siteDraft.pages[0] ? { label: ta('seed.link'), page: siteDraft.pages[0].id } : { label: ta('seed.link'), href: 'https://' });
    });
  }

  function removeFooterListLink(field, i) {
    footerMutate('footer', (f) => { f[field].splice(i, 1); if (!f[field].length) delete f[field]; });
  }

  /** Moves a link of the link row or the bottom line from one place to another, as the list editor's drag and keys do. */
  function moveFooterListLink(field, from, to) {
    footerMutate('footer', (f) => { f[field].splice(to, 0, ...f[field].splice(from, 1)); });
  }

  function setFooterListLinkLabel(field, i, value) {
    footerMutate(`edit:footer-${field}-label-${i}`, (f) => { f[field][i].label = value; });
  }

  /** A bottom-line or link-row link from the link editor. */
  function setFooterListLink(field, i, link) {
    footerMutate('footer', (f) => setLinkOn(f[field][i], link));
  }

  /** Column alignment: the heading of a wide (two-part) column. */
  function setFooterColumnsAlign(value) {
    footerMutate('footer', (f) => { if (value === 'center') f.columnsAlign = 'center'; else delete f.columnsAlign; });
  }

  /* Call to action (CTA): a button (link) or newsletter (email field). */
  function enableFooterCta(on) {
    footerMutate('footer', (f) => { if (on) f.cta ??= { kind: 'button', label: ta('seed.join') }; else delete f.cta; });
  }

  function setFooterCtaField(field, value) {
    footerMutate(`edit:footer-cta-${field}`, (f) => {
      f.cta ??= {};
      if (value === '' || value == null || value === false) delete f.cta[field];
      else f.cta[field] = value;
    });
  }

  /** The call to action's link from the link editor. */
  function setFooterCtaLink(link) {
    footerMutate('footer', (f) => {
      f.cta ??= {};
      setLinkOn(f.cta, link);
    });
  }

  /** Per-page visibility: the footer shows on all pages except those in hideOn (the page's settings share it). */
  const toggleFooterOnPage = ed.toggleFooterOnPage;

  function addFooterColumn() {
    footerMutate('footer', (f) => {
      f.columns ??= [];
      f.columns.push({ title: ta('seed.column'), links: [{ label: ta('seed.link'), page: siteDraft.pages[0].id }] });
    });
  }

  function removeFooterColumn(ci) {
    footerMutate('footer', (f) => { f.columns.splice(ci, 1); if (!f.columns.length) delete f.columns; });
  }

  /** Moves a column from one place to another, as the list editor's drag and keys do. */
  function moveFooterColumn(from, to) {
    footerMutate('footer', (f) => { f.columns.splice(to, 0, ...f.columns.splice(from, 1)); });
  }

  function setFooterColumnTitle(ci, value) {
    footerMutate(`edit:footer-col-title-${ci}`, (f) => { f.columns[ci].title = value; });
  }

  function addFooterLink(ci) {
    footerMutate('footer', (f) => {
      f.columns[ci].links ??= [];
      f.columns[ci].links.push({ label: ta('seed.link'), page: siteDraft.pages[0].id });
    });
  }

  function removeFooterLink(ci, li) {
    footerMutate('footer', (f) => { f.columns[ci].links.splice(li, 1); });
  }

  /** Moves a column's link from one place to another within the column. */
  function moveFooterLink(ci, from, to) {
    footerMutate('footer', (f) => { f.columns[ci].links.splice(to, 0, ...f.columns[ci].links.splice(from, 1)); });
  }

  function setFooterLinkLabel(ci, li, value) {
    footerMutate(`edit:footer-link-label-${ci}-${li}`, (f) => { f.columns[ci].links[li].label = value; });
  }

  /** A column link from the link editor. */
  function setFooterLink(ci, li, link) {
    footerMutate('footer', (f) => setLinkOn(f.columns[ci].links[li], link));
  }

  /** The groups of settings with a value of their own to go back from. */
  const writeFooter = (name, change) => footerMutate(name, () => change());
  /** The alignment the engine draws without one of its own: a footer of plain lines centred, one with columns or a brand at the left (footer.js). */
  const alignDefault = () => footerAlignDefault(siteDraft);
  const pagesGroup = () => siteGroup(() => siteDraft.footer, writeFooter, 'footer-pages', { hideOn: undefined });
  // A big call to action centres the footer, so its alignment is neither shown nor reset then.
  const lookGroup = () => siteGroup(() => siteDraft.footer, writeFooter, 'footer-look', siteDraft.footer?.cta?.big === true ? {} : { align: alignDefault() });
  const brandGroup = () => siteGroup(() => siteDraft.footer?.brand, writeFooter, 'footer-brand', { mode: 'text', logoHeight: 40 });
  const columnsGroup = () => siteGroup(() => siteDraft.footer, writeFooter, 'footer-columns', { columnsAlign: 'left' });
  const sharedParts = () => footerSharedParts(siteDraft);
  const sharedGroup = () => siteGroup(() => siteDraft.footer, writeFooter, 'footer-shared', Object.fromEntries(sharedParts().map((key) => [key, undefined])));

  const F = 'footer';
  /** Opens the presets with the footer in view on the page, or closes them. */
  function openPresets(event) {
    const open = ed.designPicker?.of === 'footer';
    ed.designPicker = open ? null : { of: 'footer', opener: event.currentTarget };
    if (!open) ed.showFooter();
  }

  /** The column whose card stands open, held as the column itself so the card moves with it; none once an undo or a preset swaps the columns. */
  let openColumn = $state(null);
  const columnAt = (ci) => siteDraft.footer?.columns?.[ci];
</script>

<div class="panel-body">
  <!-- Whether the site has a footer, and the pages it is kept off (the page's settings share it): the switch alone until the footer is on -->
  <Fold id="pages" surface={F} title={ta('group.showOnPages')} value={FOLD_VALUES.footer.pages(ed)} group={pagesGroup()} rows={siteDraft.footer?.show ? undefined : 1}>
    <SwitchRow label={ta('lbl.showFooter')} title={ta('tip.footer.show')} checked={Boolean(siteDraft.footer?.show)}
      onchange={(on) => footerMutate('footer', (f) => { f.show = on; })} />
    {#if siteDraft.footer?.show}
      <Setting key="hideOn">
        {#each siteDraft.pages ?? [] as pg (pg.id)}
          <SwitchRow label={pg.title || pg.id} title={ta('tip.footer.hideOnPage')} checked={!(siteDraft.footer?.hideOn ?? []).includes(pg.id)}
            onchange={(on) => toggleFooterOnPage(pg.id, on)} />
        {/each}
      </Setting>
    {/if}
  </Fold>

  <!-- The footer's presets by their pictures: each sets the look and the parts shown, keeping the footer's content -->
  <Fold id="presets" surface={F} title={ta('group.footerPresets')} value="">
    <LookChoice label={ta('group.footerPresets')} title={ta('tip.footer.presets')} current={null} heading={false}
      designs={() => pictureList(footerPresetSource())}
      onpick={(id) => pickFooterPreset(ed, id)}
      opened={ed.designPicker?.of === 'footer'} onopen={openPresets} />
  </Fold>

  <Fold id="appearance" surface={F} title={ta('group.appearance')} value={FOLD_VALUES.footer.appearance(ed)} group={lookGroup()}>
    {#if siteDraft.footer?.cta?.big !== true}
      <Setting key="align">
        <ChoiceRow label={ta('lbl.align')} title={ta('tip.footer.align')} value={siteDraft.footer?.align ?? alignDefault()}
          options={[['left', ta('common.left')], ['center', ta('common.center')], ['right', ta('common.right')]]}
          onchange={(v) => footerMutate('footer', (f) => { f.align = v; })} />
      </Setting>
    {/if}
    <SubHeading text={ta('lbl.background')} />
    <BackgroundEditor bg={footerBgCtx} layers={siteDraft.footer?.background?.layers ?? []} />
  </Fold>

  <Fold id="brand" surface={F} title={ta('group.brand')} value={FOLD_VALUES.footer.brand(ed)} group={brandGroup()}>
    <TextRow label={ta('lbl.title')} title={ta('tip.footer.brandTitle')} value={siteDraft.footer?.brand?.title ?? ''} placeholder={ta('ph.footer.brandTitle')}
      oninput={(e) => setFooterBrand('title', e.target.value)} />
    <TextRow label={ta('lbl.tagline')} title={ta('tip.footer.tagline')} value={siteDraft.footer?.brand?.tagline ?? ''}
      oninput={(e) => setFooterBrand('tagline', e.target.value)} />
    <Setting key="mode">
      <ChoiceRow label={ta('lbl.brandMode')} title={ta('tip.footer.brandMode')} value={siteDraft.footer?.brand?.mode ?? 'text'}
        options={[['text', ta('blocks.text')], ['image', ta('opt.brand.image')], ['both', ta('opt.brand.both')]]}
        onchange={(v) => setFooterBrandMode(v)} />
    </Setting>
    {#if (siteDraft.footer?.brand?.mode ?? 'text') !== 'text'}
      {@const logo = siteDraft.footer?.brand?.logo ?? ''}
      <!-- The logo's thumbnail beside its file's row: the name, the way into the image editor and the bin -->
      <div class="logo-pick">
        <span class="logo-thumb" {@attach squareBeside}>{#if logo}<img src={logo} alt="" />{/if}</span>
        <span class="logo-pick-col">
          <Button files={{ accept: 'image/*', onchange: uploadFooterLogo }} data-tip={ta('tip.webpAutoPublish')}>{logo ? ta('ui.changeLogo') : ta('ui.uploadLogo')}</Button>
          {#if logo}
            <span class="toolbar-row">
              <span class="logo-file tb-grow">{logo.startsWith('data:') ? '' : logo.split('/').pop()}</span>
              <IconButton icon={ICONS.pencil} label={ta('tip.logo.edit')}
                onclick={() => ed.openPicture({ kind: 'logo', place: 'footer', source: siteDraft.footer.brand.logoSource?.src ? siteDraft.footer.brand.logoSource : { src: logo } })} />
              <IconButton icon={ICONS.bin} danger label={ta('tip.footer.removeLogo')} onclick={removeFooterLogo} />
            </span>
          {/if}
        </span>
      </div>
      {#if siteDraft.footer?.brand?.logo}
        <Setting key="logoHeight">
          <SliderRow label={ta('lbl.logoHeight')} title={ta('tip.footer.logoHeight')} value={siteDraft.footer?.brand?.logoHeight ?? 40} min={16} max={160} step={2}
            unit="px" oninput={(v) => setFooterLogoHeight(v)} />
        </Setting>
      {/if}
    {/if}
  </Fold>

  <!-- The columns, each with its heading and its links -->
  <Fold id="columns" surface={F} title={ta('group.columns')} value={FOLD_VALUES.footer.columns(ed)} group={columnsGroup()}>
    <!-- Cards like the Nav tab's items: closed, a column's heading and how many links it holds; open, its heading and its links -->
    <CardList items={siteDraft.footer?.columns ?? []} label={ta('group.columns')} key={(col) => col}
      card={(col) => ({ name: col.title || ta('seed.column'), detail: `${(col.links ?? []).length}` })}
      isOpen={(ci) => columnAt(ci) !== undefined && openColumn === columnAt(ci)} ontoggle={(ci) => (openColumn = openColumn === columnAt(ci) ? null : columnAt(ci))}
      onmove={moveFooterColumn} onremove={removeFooterColumn} removeLabel={ta('tip.footer.removeColumn')}
      onadd={() => { addFooterColumn(); openColumn = siteDraft.footer?.columns?.at(-1) ?? null; }} addLabel={ta('ui.addFooterColumn')}>
      {#snippet body(col, ci)}
        <TextRow label={ta('lbl.heading')} title={ta('tip.footer.columnTitle')} value={col.title}
          oninput={(e) => setFooterColumnTitle(ci, e.target.value)} />
        <ListEditor items={col.links ?? []} label={col.title || ta('group.columns')} key={(link, li) => li}
          card={(link) => ({ name: link.label ?? '' })}
          onmove={(from, to) => moveFooterLink(ci, from, to)} onremove={(li) => removeFooterLink(ci, li)} removeLabel={ta('tip.removeLink')}
          onadd={() => addFooterLink(ci)} addLabel={ta('ui.addColumnLink')}>
          {#snippet row(link, li)}
            {@render linkFields(link, (v) => setFooterLinkLabel(ci, li, v), (next) => setFooterLink(ci, li, next))}
          {/snippet}
        </ListEditor>
      {/snippet}
    </CardList>
    <Setting key="columnsAlign">
      {#snippet splitHelp()}
        <HelpMark title={ta('lbl.splitColumnAlign')} lines={[ta('hint.splitColumn')]} />
      {/snippet}
      <ChoiceRow label={ta('lbl.splitColumnAlign')} aside={splitHelp} value={siteDraft.footer?.columnsAlign ?? 'left'}
        options={[['left', ta('common.left')], ['center', ta('common.center')]]}
        onchange={(v) => setFooterColumnsAlign(v)} />
    </Setting>
  </Fold>

  <!-- The site's links, legal line and contact details, each shown here or left out where there is something to leave out -->
  <Fold id="shared" surface={F} title={ta('group.footerShared')} tip={ta('tip.footer.shared')} value={FOLD_VALUES.footer.shared(ed)} group={sharedGroup()}>
    <Setting key="links">
      <SwitchRow label={ta('ui.footerLinks')} title={ta('tip.footer.links')} checked={siteDraft.footer?.links !== false}
        onchange={(on) => footerMutate('footer', (f) => { if (on) delete f.links; else f.links = false; })} />
    </Setting>
    <PanelLinkRow label={ta('group.siteLinks')} to={ta('panel.site')} title={ta('ui.editSiteLinks')} onclick={() => { ed.siteLinksOpen = true; ed.openPanel('site'); }} />
    {#if legalParts(siteContact(siteDraft)).length}
      <Setting key="legal">
        <SwitchRow label={ta('ui.footerLegal')} title={ta('tip.footer.legal')} checked={siteDraft.footer?.legal !== false}
          onchange={(on) => footerMutate('footer', (f) => { if (on) delete f.legal; else f.legal = false; })} />
      </Setting>
    {/if}
    {#if contactParts(siteContact(siteDraft))}
      <Setting key="contact">
        <SwitchRow label={ta('ui.footerContact')} title={ta('tip.footer.contact')} checked={siteDraft.footer?.contact !== false}
          onchange={(on) => footerMutate('footer', (f) => { if (on) delete f.contact; else f.contact = false; })} />
      </Setting>
    {/if}
    <PanelLinkRow label={ta('group.siteContact')} to={ta('panel.legal')} title={ta('ui.editSiteContact')} onclick={() => ed.openPanel('legal', { fold: 'who' })} />
    <!-- The privacy page the footer links to is chosen in the Legal panel: the page chosen shows here, and the row opens the panel at «Privacy» -->
    <PanelLinkRow label={ta('lbl.footerPrivacy')} to={ta('panel.legal')} title={ta('tip.footer.privacy')} onclick={() => ed.openPanel('legal', { fold: 'privacy' })}>
      {#snippet value()}<span>{(siteDraft.pages ?? []).find((p) => p.id === siteDraft.footer?.privacyPage)?.title ?? ta('common.none')}</span>{/snippet}
    </PanelLinkRow>
  </Fold>

  <!-- The call to action: its switch alone until it is on, and a group of what it then holds -->
  <Fold id="cta" surface={F} title={ta('group.cta')} value={FOLD_VALUES.footer.cta(ed)} rows={siteDraft.footer?.cta ? undefined : 1}>
    <SwitchRow label={ta('lbl.showCta')} title={ta('tip.footer.cta')} checked={Boolean(siteDraft.footer?.cta)} onchange={(on) => enableFooterCta(on)} />
    {#if siteDraft.footer?.cta}
      {@const cta = siteDraft.footer.cta}
      <ChoiceRow label={ta('common.type')} title={ta('tip.footer.ctaKind')} value={cta.kind ?? 'button'}
        options={[['button', ta('opt.cta.button')], ['newsletter', ta('opt.cta.newsletter')]]}
        onchange={(v) => setFooterCtaField('kind', v)} />
      <SwitchRow label={ta('lbl.bigCentered')} title={ta('tip.footer.ctaBig')} checked={cta.big === true} onchange={(on) => setFooterCtaField('big', on)} />
      <TextRow label={ta('lbl.heading')} title={ta('tip.footer.ctaHeading')} value={cta.heading ?? ''} placeholder={ta('ph.footer.ctaHeading')}
        oninput={(e) => setFooterCtaField('heading', e.target.value)} />
      <TextRow label={ta('lbl.subText')} title={ta('tip.footer.ctaSub')} value={cta.sub ?? ''}
        oninput={(e) => setFooterCtaField('sub', e.target.value)} />
      <TextRow label={ta('lbl.buttonText')} title={ta('tip.footer.ctaLabel')} value={cta.label ?? ''} placeholder={ta('ph.footer.ctaLabel')}
        oninput={(e) => setFooterCtaField('label', e.target.value)} />
      {#if (cta.kind ?? 'button') === 'button'}
        <LinkRow scope="site" removable={false} label={ta('lbl.buttonTarget')} title={ta('tip.footer.ctaTarget')} value={linkOf(cta)} onchange={setFooterCtaLink} />
      {:else}
        <TextRow label={ta('lbl.newsletterEndpoint')} title={ta('tip.footer.ctaEndpoint')} value={cta.endpoint ?? ''} placeholder={ta('ph.endpoint')}
          onchange={(e) => setFooterCtaField('endpoint', e.target.value)} />
        <TextRow label={ta('lbl.recipientFallback')} title={ta('tip.footer.ctaRecipient')} value={cta.recipient ?? ''} placeholder={ta('ph.email')}
          onchange={(e) => setFooterCtaField('recipient', e.target.value)} />
        <TextRow label={ta('lbl.confirmation')} title={ta('tip.footer.ctaSuccess')} value={cta.success ?? ''} placeholder={ta('ph.footer.ctaSuccess')}
          oninput={(e) => setFooterCtaField('success', e.target.value)} />
      {/if}
    {/if}
  </Fold>

  <!-- The bottom row: a row of links above the bottom line, and the bottom line with the copyright and its own links -->
  <Fold id="bottom" surface={F} title={ta('group.footerBottom')} value={FOLD_VALUES.footer.bottom(ed)}>
    <SubHeading text={ta('group.linkRow')} />
    {@render footerLinkList('linkRow', siteDraft.footer?.linkRow ?? [], ta('ui.addRowLink'))}
    <SubHeading text={ta('group.baseline')} />
    <TextRow label={ta('lbl.copyright')} title={ta('tip.footer.copyright')} value={siteDraft.footer?.copyright ?? ''} placeholder={ta('ph.footer.copyright')}
      oninput={(e) => setFooterCopyright(e.target.value)} />
    {@render footerLinkList('baseline', siteDraft.footer?.baseline ?? [], ta('ui.addBaselineLink'))}
  </Fold>
</div>

{#snippet linkFields(link, setLabel, setLink)}
  <TextField value={link.label} data-tip={ta('tip.linkLabel')} aria-label={ta('tip.linkLabel')} oninput={(e) => setLabel(e.target.value)} />
  <LinkRow bare scope="site" removable={false} value={linkOf(link)} label={ta('tip.linkTarget')} title={ta('tip.linkTarget')} onchange={setLink} />
{/snippet}

{#snippet footerLinkList(field, links, addLabel)}
  <ListEditor items={links} label={ta(field === 'linkRow' ? 'group.linkRow' : 'group.baseline')} key={(link, li) => li}
    card={(link) => ({ name: link.label ?? '' })}
    onmove={(from, to) => moveFooterListLink(field, from, to)} onremove={(li) => removeFooterListLink(field, li)} removeLabel={ta('tip.removeLink')}
    onadd={() => addFooterListLink(field)} {addLabel}>
    {#snippet row(link, li)}
      {@render linkFields(link, (v) => setFooterListLinkLabel(field, li, v), (next) => setFooterListLink(field, li, next))}
    {/snippet}
  </ListEditor>
{/snippet}
