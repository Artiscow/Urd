<script>
  /* The site's contact details (site.contact), the Legal panel's «Who you are»: the country, the names and numbers, the address and its point, and the contacts. */
  import { getContext } from 'svelte';
  import Button from '../../lib/kit/Button.svelte';
  import DropdownRow from '../../lib/kit/DropdownRow.svelte';
  import TextRow from '../../lib/kit/TextRow.svelte';
  import SwitchRow from '../../lib/kit/SwitchRow.svelte';
  import ErrorLine from '../../lib/kit/ErrorLine.svelte';
  import SubHeading from '../../lib/kit/SubHeading.svelte';
  import IconButton from '../../lib/kit/IconButton.svelte';
  import CardList from '../../lib/kit/CardList.svelte';
  import Row from '../../lib/kit/Row.svelte';
  import { ta, taApiError, adminLang } from '$engine/i18n.js';
  import { normaliseId, validateId, formatId } from '$engine/contact-model.js';
  import { COUNTRY_CODES, profileOf, countryForLanguage } from '$engine/contact-profiles.js';
  import { ICONS } from '../../lib/icons.js';
  const ed = getContext('urd-editor');
  const siteDraft = $derived(ed.siteDraft);
  const { siteMutate } = ed;

  /** The details the law asks for that are still empty (lib/legal-model.js whoMissing), each marked at its field. */
  let { missing = [] } = $props();
  const need = $derived(Object.fromEntries(['legalName', 'email', 'street', 'city'].map((key) => [key, missing.includes(key) ? ta('tip.legal.needed') : ''])));

  /** The contact details' country: the stored one, else the site language's suggestion, else «Other». */
  const contactCountry = $derived(siteDraft.site.contact?.country ?? countryForLanguage(siteDraft.site.lang) ?? 'XX');

  const contactProfile = $derived(profileOf(contactCountry));

  /** The countries by their names in the admin language, and «Other» last. */
  const countryOptions = $derived.by(() => {
    let names = null;
    try { names = new Intl.DisplayNames([adminLang()], { type: 'region' }); } catch { /* no names: the codes stand */ }
    const named = COUNTRY_CODES.map((code) => [code, names?.of(code) ?? code]).sort((a, b) => a[1].localeCompare(b[1], adminLang()));
    return [...named, ['XX', ta('site.countryOther')]];
  });

  /** The profile's ids as rows: a plain id, or one choice among alternatives (the German registers, the UK charity registers). */
  const contactRows = $derived.by(() => {
    const rows = [];
    for (const def of contactProfile.ids) {
      if (!def.choice) { rows.push({ def }); continue; }
      if (rows.some((r) => r.choice === def.choice)) continue;
      rows.push({ choice: def.choice, members: contactProfile.ids.filter((d) => d.choice === def.choice) });
    }
    return rows;
  });

  /** The alternative picked in each choice before anything is typed in it. */
  let choicePicked = $state({});

  /** The alternative a choice shows: the one holding a number, else the one picked, else the first. */
  function chosen(row) {
    const ids = siteDraft.site.contact?.ids ?? {};
    return row.members.find((d) => ids[d.key]) ?? row.members.find((d) => d.key === choicePicked[row.choice]) ?? row.members[0];
  }

  /** Picks another alternative: the number, court and register of the others go. */
  function pickChoice(row, key) {
    choicePicked = { ...choicePicked, [row.choice]: key };
    const others = row.members.filter((d) => d.key !== key).map((d) => d.key);
    if (!others.some((k) => siteDraft.site.contact?.ids?.[k])) return;
    idState = {};
    contactMutate('legal', (contact) => {
      for (const map of ['ids', 'extras', 'registers']) {
        if (!contact[map]) continue;
        const next = { ...contact[map] };
        for (const k of others) delete next[k];
        contact[map] = next;
      }
    });
  }

  /** The outcome of each number's check as typed: a failed check shows under the field, and a refused number is not stored. */
  let idState = $state({});

  /** Writes the contact details through fn, storing the country shown with the first field, so the group keeps its country from then on. */
  function contactMutate(key, fn) {
    siteMutate(key, () => {
      const contact = { country: contactCountry, ...(siteDraft.site.contact ?? {}) };
      fn(contact);
      for (const k of ['ids', 'extras', 'registers', 'vat', 'address']) {
        if (contact[k] && !Object.keys(contact[k]).length) delete contact[k];
      }
      // A group that already stores its country keeps it; before the first field there is nothing to store.
      if (siteDraft.site.contact?.country || Object.keys(contact).some((k) => k !== 'country')) siteDraft.site.contact = contact;
      else delete siteDraft.site.contact;
    });
  }

  /** A text field of the contact details: an empty value removes the field. */
  function setContact(key, value) {
    const clean = value.trim();
    contactMutate(`edit:legal-contact-${key}`, (contact) => {
      if (clean) contact[key] = clean;
      else delete contact[key];
    });
  }

  /** The country: the numbers of the old country go with it, and a chosen country is kept even with nothing else filled. */
  function setContactCountry(code) {
    if (code === siteDraft.site.contact?.country) return;
    idState = {};
    siteMutate('legal', () => {
      const contact = { ...(siteDraft.site.contact ?? {}), country: code };
      for (const k of ['ids', 'extras', 'registers', 'label']) delete contact[k];
      if (contact.vat) {
        contact.vat = { ...contact.vat };
        delete contact.vat.number;
        if (!Object.keys(contact.vat).length) delete contact.vat;
      }
      siteDraft.site.contact = contact;
    });
  }

  /** One field of a map under the contact details (ids, extras, registers, address): an empty value removes the field. */
  function setContactMap(map, key, value) {
    contactMutate(`edit:legal-contact-${map}-${key}`, (contact) => {
      const next = { ...(contact[map] ?? {}) };
      if (value === '' || value === false || value === undefined) delete next[key];
      else next[key] = value;
      contact[map] = next;
    });
  }

  /** One line of the address, which drops the point found on the map for the address as it stood. */
  function setContactAddress(key, value) {
    contactMutate(`edit:legal-contact-address-${key}`, (contact) => {
      const next = { ...(contact.address ?? {}) };
      if (value) next[key] = value;
      else delete next[key];
      contact.address = next;
      delete contact.geo;
    });
    geoStatus = null;
  }

  /** The address as the map lookup gets it: the street, then the postcode and the town. */
  const contactAddressText = $derived([siteDraft.site.contact?.address?.street, [siteDraft.site.contact?.address?.postalCode, siteDraft.site.contact?.address?.city].filter(Boolean).join(' ')].filter(Boolean).join(', '));
  let geoStatus = $state(null);
  let geoBusy = $state(false);

  /** Finds the address through /api/geocode, which needs a signed-in session, and stores the point the contact block's map design shows. */
  async function findContactOnMap() {
    const query = contactAddressText;
    if (!query) return;
    geoBusy = true;
    geoStatus = { text: ta('props.place.searching'), err: false };
    try {
      const res = await fetch(`/api/geocode?q=${encodeURIComponent(query)}`);
      const data = await res.json().catch(() => null);
      // An address changed while the lookup ran is not the one the point belongs to.
      if (query !== contactAddressText) {
        geoStatus = null;
        return;
      }
      if (res.ok && Number.isFinite(data?.lat) && Number.isFinite(data?.lon)) {
        const round = (n) => Math.round(n * 1e6) / 1e6;
        contactMutate('edit:legal-contact-geo', (contact) => { contact.geo = { lat: round(data.lat), lon: round(data.lon) }; });
        geoStatus = null;
      } else {
        geoStatus = { text: taApiError(data) ?? ta('props.place.notFound'), err: true };
      }
    } catch {
      geoStatus = { text: ta('props.place.failed'), err: true };
    } finally {
      geoBusy = false;
    }
  }

  function clearContactGeo() {
    contactMutate('edit:legal-contact-geo', (contact) => { delete contact.geo; });
  }

  /** The contact points by role, as stored. */
  const contactPoints = $derived(Array.isArray(siteDraft.site.contact?.points) ? siteDraft.site.contact.points : []);

  /** The contact point whose card stands open, by its place in the list; the place follows a card that is moved. */
  let openPoint = $state(-1);

  function movePoint(from, to) {
    pointsMutate('legal', (points) => points.splice(to, 0, ...points.splice(from, 1)));
    if (openPoint === from) openPoint = to;
    else if (openPoint > from && openPoint <= to) openPoint -= 1;
    else if (openPoint < from && openPoint >= to) openPoint += 1;
  }

  function removePoint(i) {
    pointsMutate('legal', (points) => points.splice(i, 1));
    openPoint = -1;
  }

  function addPoint() {
    pointsMutate('legal', (points) => points.push({}));
    openPoint = contactPoints.length - 1;
  }

  /** Writes the contact points through fn; an empty list removes the field. */
  function pointsMutate(key, fn) {
    contactMutate(key, (contact) => {
      const points = (Array.isArray(contact.points) ? contact.points : []).map((p) => ({ ...p }));
      fn(points);
      if (points.length) contact.points = points;
      else delete contact.points;
    });
  }

  /** One field of a contact point: an empty value removes the field. */
  function setPointField(i, key, value) {
    const clean = value.trim();
    pointsMutate(`edit:legal-contact-point-${i}-${key}`, (points) => {
      if (!points[i]) return;
      if (clean) points[i][key] = clean;
      else delete points[i][key];
    });
  }

  /** A number: normalised and checked by its profile; refused when it fails a verified check, saved with a warning when the register publishes no rule. */
  function setContactId(def, value) {
    const clean = normaliseId(def, value);
    const state = validateId(def, clean);
    idState = { ...idState, [def.key]: clean ? state : 'ok' };
    if (state === 'bad' || state === 'form') return;
    setContactMap('ids', def.key, clean);
  }

  /** The VAT status and, for a country with a separate VAT number, the number. */
  function setContactVat(patch) {
    contactMutate('legal', (contact) => {
      const next = { ...(contact.vat ?? {}), ...patch };
      if (next.registered !== true) delete next.registered;
      if (!next.number) delete next.number;
      contact.vat = next;
    });
  }

  /** What a number's field says of its check: refused in red, or kept and to be looked at, in the mark's colour. */
  function checkedAs(state = 'ok') {
    if (state === 'form') return { error: ta('site.formBad') };
    if (state === 'bad') return { error: ta('site.checkBad') };
    return state === 'warn' ? { missing: ta('site.checkWarn') } : {};
  }

  function setContactVatNumber(value) {
    const def = contactProfile.vat;
    const clean = normaliseId(def, value);
    const state = validateId(def, clean);
    idState = { ...idState, vat: clean ? state : 'ok' };
    if (state === 'bad' || state === 'form') return;
    setContactVat({ number: clean });
  }
</script>

  <DropdownRow label={ta('lbl.country')} title={ta('tip.site.country')} value={contactCountry} options={countryOptions} onchange={(v) => setContactCountry(v)} />
  <TextRow label={ta('lbl.legalName')} title={ta('tip.site.legalName')} value={siteDraft.site.contact?.legalName ?? ''} need={need.legalName} aria-required="true"
    oninput={(e) => setContact('legalName', e.target.value)} />
  {#snippet idField(def)}
    {#if def.status}
      <SwitchRow label={def.label} title={ta('tip.site.idStatus')} checked={siteDraft.site.contact?.ids?.[def.key] === true}
        onchange={(on) => setContactMap('ids', def.key, on)} />
    {:else}
      {#if def.ownLabel}
        <TextRow label={ta('lbl.ownLabel')} title={ta('tip.site.ownLabel')} value={siteDraft.site.contact?.label ?? ''}
          oninput={(e) => setContact('label', e.target.value)} />
      {/if}
      <TextRow label={def.ownLabel ? ta('lbl.idNumber') : def.label} title={ta('tip.site.idNumber')} value={formatId(def, siteDraft.site.contact?.ids?.[def.key] ?? '')} spellcheck="false" {...checkedAs(idState[def.key])}
        onchange={(e) => setContactId(def, e.target.value)} />
      <!-- What the number is written with, and the register it stands in, only once the number is there -->
      {#if siteDraft.site.contact?.ids?.[def.key]}
        {#if def.extra}
          <TextRow label={ta(`lbl.extra.${def.extra}`)} title={ta('tip.site.idExtra')} value={siteDraft.site.contact?.extras?.[def.key] ?? ''}
            oninput={(e) => setContactMap('extras', def.key, e.target.value.trim())} />
        {/if}
        {#if def.registers}
          <DropdownRow label={ta('lbl.register')} title={ta('tip.site.register')} value={siteDraft.site.contact?.registers?.[def.key] ?? ''} options={[['', ta('site.registerNone')], ...def.registers.map((r) => [r, r])]}
            onchange={(v) => setContactMap('registers', def.key, v)} />
        {/if}
      {/if}
    {/if}
  {/snippet}
  {#each contactRows as row (row.choice ?? row.def.key)}
    {#if row.choice}
      {@const def = chosen(row)}
      <!-- Alternatives an organisation holds one of: the kind is picked, and only its field shows -->
      <DropdownRow label={ta('lbl.idKind')} title={ta('tip.site.idKind')} value={def.key} options={row.members.map((d) => [d.key, d.label])} onchange={(v) => pickChoice(row, v)} />
      {@render idField(def)}
    {:else}
      {@render idField(row.def)}
    {/if}
  {/each}
  {#if contactProfile.vat.kind !== 'none'}
    <SwitchRow label={contactProfile.vat.kind === 'status' ? contactProfile.vat.label : ta('lbl.vatRegistered')} title={ta('tip.site.vat')}
      checked={siteDraft.site.contact?.vat?.registered === true} onchange={(on) => setContactVat({ registered: on })} />
    {#if contactProfile.vat.kind === 'separate' && siteDraft.site.contact?.vat?.registered}
      <TextRow label={contactProfile.vat.label ?? ta('lbl.vatNumber')} title={ta('tip.site.vatNumber')} value={siteDraft.site.contact?.vat?.number ?? ''} spellcheck="false" {...checkedAs(idState.vat)}
        onchange={(e) => setContactVatNumber(e.target.value)} />
    {/if}
  {/if}
  <TextRow label={ta('lbl.representative')} title={ta('tip.site.representative')} value={siteDraft.site.contact?.representative ?? ''}
    oninput={(e) => setContact('representative', e.target.value)} />
  <TextRow label={ta('lbl.street')} title={ta('tip.site.street')} value={siteDraft.site.contact?.address?.street ?? ''} need={need.street} autocomplete="off" aria-required="true"
    oninput={(e) => setContactAddress('street', e.target.value.trim())} />
  <div class="pair">
    <TextRow label={ta('lbl.postalCode')} title={ta('tip.site.postalCode')} value={siteDraft.site.contact?.address?.postalCode ?? ''} autocomplete="off"
      oninput={(e) => setContactAddress('postalCode', e.target.value.trim())} />
    <TextRow label={ta('lbl.city')} title={ta('tip.site.city')} value={siteDraft.site.contact?.address?.city ?? ''} need={need.city} autocomplete="off" aria-required="true"
      oninput={(e) => setContactAddress('city', e.target.value.trim())} />
  </div>
  {#if contactAddressText}
    <!-- The address's point on the map, which the contact block's map design shows -->
    {#if siteDraft.site.contact?.geo}
      <div class="point">
        <Row label={ta('site.onMap', { lat: siteDraft.site.contact.geo.lat, lon: siteDraft.site.contact.geo.lon })}>
          <IconButton icon={ICONS.bin} danger label={ta('tip.clearGeo')} onclick={clearContactGeo} />
        </Row>
      </div>
    {:else}
      <Button data-tip={ta('tip.site.findOnMap')} disabled={geoBusy} onclick={findContactOnMap}>{ta('ui.findOnMap')}</Button>
    {/if}
    {#if geoStatus}
      <ErrorLine tone={geoStatus.err ? 'error' : 'note'} text={geoStatus.text} />
    {/if}
  {/if}
  <TextRow label={ta('lbl.phone')} title={ta('tip.site.phone')} type="tel" value={siteDraft.site.contact?.phone ?? ''} autocomplete="off"
    oninput={(e) => setContact('phone', e.target.value)} />
  <TextRow label={ta('lbl.email')} title={ta('tip.site.email')} type="email" value={siteDraft.site.contact?.email ?? ''} need={need.email} autocomplete="off" spellcheck="false" aria-required="true"
    oninput={(e) => setContact('email', e.target.value)} />
  <!-- The contact points by role (site.contact.points): the contact block's By role design and the JSON-LD's ContactPoint entries -->
  <SubHeading text={ta('lbl.contactPoints')} title={ta('tip.site.contactPoints')} />
  <CardList items={contactPoints} label={ta('lbl.contactPoints')} key={(point, i) => i} card={(point) => ({ name: point.role || ta('lbl.contactRole'), detail: point.email ?? point.phone ?? '' })}
    isOpen={(i) => openPoint === i} ontoggle={(i) => (openPoint = openPoint === i ? -1 : i)}
    onmove={movePoint} onremove={removePoint} onadd={addPoint} addLabel={ta('ui.addContactPoint')}>
    {#snippet body(point, i)}
      <TextRow label={ta('lbl.contactRole')} title={ta('tip.contact.role')} value={point.role ?? ''} placeholder={ta('ph.contactRole')} autocomplete="off"
        oninput={(e) => setPointField(i, 'role', e.target.value)} />
      <TextRow label={ta('lbl.email')} title={ta('tip.contact.email')} type="email" value={point.email ?? ''} autocomplete="off" spellcheck="false"
        oninput={(e) => setPointField(i, 'email', e.target.value)} />
      <TextRow label={ta('lbl.phone')} title={ta('tip.contact.phone')} type="tel" value={point.phone ?? ''} autocomplete="off"
        oninput={(e) => setPointField(i, 'phone', e.target.value)} />
      <TextRow label={ta('lbl.contactNote')} title={ta('tip.contact.note')} value={point.note ?? ''} placeholder={ta('ph.contactNote')} autocomplete="off"
        oninput={(e) => setPointField(i, 'note', e.target.value)} />
    {/snippet}
  </CardList>

<style>
  /* The postcode beside the town, one space between the two fields */
  .pair {
    display: grid;
    grid-template-columns: calc(6rem + 16px) minmax(0, 1fr);
  }

  .pair > :global(.row + .row) {
    padding-inline-start: 0;
  }

  /* The point found is said, not set: its words are quiet */
  .point {
    --urd-color-text: var(--urd-color-quiet);
  }
</style>
