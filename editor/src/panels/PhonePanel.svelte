<script>
  /* Design's Phone tab: the site's settings for the phone; a section's own stand in its menu. */
  import { getContext } from 'svelte';
  import { FOLD_VALUES } from '../lib/fold-values.js';
  import { ta } from '$engine/i18n.js';
  import { MOBILE_GAP } from '$engine/migrate.js';
  import Fold from '../lib/rows/Fold.svelte';
  import NavMobile from './nav/NavMobile.svelte';
  import NavLauncherPhone from './nav/NavLauncherPhone.svelte';
  import SitePhoneGap from './site/SitePhoneGap.svelte';
  import SiteToTop from './site/SiteToTop.svelte';
  import { toTopOf } from '$engine/totop.js';
  import { navFolds } from './nav/nav-actions.js';
  import { siteGroup } from '../lib/site-groups.js';
  const ed = getContext('urd-editor');
  /** The Nav panel's fold of the menu on the phone: its value while closed and its group of settings to go back from. */
  const navFold = navFolds(ed);
  /** The space between blocks on the phone for every section, with its way back to the standard, as the Site panel's width fold holds it. */
  const gapGroup = () => siteGroup(() => ed.siteDraft.layout, (name, change) => ed.siteMutate(name, () => {
    change();
    if (ed.siteDraft.layout && !Object.keys(ed.siteDraft.layout).length) delete ed.siteDraft.layout;
  }), 'site-phone-gap', { mobileGap: MOBILE_GAP });
  /** «Back to top» on phones (site.layout.toTop): whether they show it, and its size there. */
  const toTopGroup = () => siteGroup(() => ed.siteDraft.layout?.toTop, (name, change) => ed.siteMutate(name, () => {
    change();
    if (ed.siteDraft.layout?.toTop && !Object.keys(ed.siteDraft.layout.toTop).length) delete ed.siteDraft.layout.toTop;
  }), 'site-totop-phone', { phone: true, phoneSize: undefined });
  const toTop = $derived(toTopOf(ed.siteDraft));
  // The tab shows the phone once the owner pins it; one lying over the page on a rest, or the one the admin starts with, leaves the view as it is.
  const atStart = ed.openedAtStart('phone');
  let shown = false;
  $effect(() => {
    if (shown || atStart || !ed.panelPinned) return;
    shown = true;
    if (ed.viewMode !== 'mobile') ed.deviceId = 'mobile';
  });
</script>

<div class="panel-body">
  <Fold id="nav-phone-bar" surface="phone" title={ta('phone.navBar')} tip={ta('tip.nav.mobileSame')} value={FOLD_VALUES.phone['nav-phone-bar'](ed)} group={navFold.phoneBarGroup()}>
    <NavMobile part="bar" />
  </Fold>
  {#if ed.siteDraft.nav?.logo?.show !== false}
    <Fold id="nav-phone-logo" surface="phone" title={ta('lbl.navPhoneLogo')} value={FOLD_VALUES.phone['nav-phone-logo'](ed)} group={navFold.phoneLogoGroup()}>
      <NavMobile part="logo" />
    </Fold>
  {/if}
  <Fold id="nav-phone" surface="phone" title={ta('phone.navGroup')} value={FOLD_VALUES.phone['nav-phone'](ed)} group={navFold.phoneMenuGroup({ launcher: true })}>
    <NavMobile part="menu" />
    {#if ed.siteDraft.nav?.launcher?.show === true}
      <NavLauncherPhone />
    {/if}
  </Fold>
  <Fold id="site-phone" surface="phone" title={ta('phone.siteGap')} value={FOLD_VALUES.phone['site-phone'](ed)} group={gapGroup()}>
    <SitePhoneGap />
  </Fold>
  {#if toTop.show}
    <Fold id="totop-phone" surface="phone" title={ta('group.siteToTop')} value={FOLD_VALUES.phone['totop-phone'](ed)} group={toTopGroup()}>
      <SiteToTop part="phone" />
    </Fold>
  {/if}
</div>

