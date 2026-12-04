<script>
  /* Design's Phone tab: the site's settings for the phone; a section's own stand in its menu. */
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { MOBILE_GAP, mobileGapOf } from '$engine/migrate.js';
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
  <Fold id="nav-phone-bar" surface="phone" title={ta('phone.navBar')} tip={ta('tip.nav.mobileSame')} value={navFold.phoneBarValue()} group={navFold.phoneBarGroup()}>
    <NavMobile part="bar" />
  </Fold>
  {#if ed.siteDraft.nav?.logo?.show !== false}
    <Fold id="nav-phone-logo" surface="phone" title={ta('lbl.navPhoneLogo')} value={navFold.phoneLogoValue()} group={navFold.phoneLogoGroup()}>
      <NavMobile part="logo" />
    </Fold>
  {/if}
  <Fold id="nav-phone" surface="phone" title={ta('phone.navGroup')} value={navFold.mobileValue()} group={navFold.phoneMenuGroup({ launcher: true })}>
    <NavMobile part="menu" />
    {#if ed.siteDraft.nav?.launcher?.show === true}
      <NavLauncherPhone />
    {/if}
  </Fold>
  <Fold id="site-phone" surface="phone" title={ta('phone.siteGap')} value={`${mobileGapOf(null, ed.siteDraft)} px`} group={gapGroup()}>
    <SitePhoneGap />
  </Fold>
  {#if toTop.show}
    <Fold id="totop-phone" surface="phone" title={ta('group.siteToTop')} value={ta(toTop.phone ? 'opt.showHide.show' : 'opt.showHide.hide')} group={toTopGroup()}>
      <SiteToTop part="phone" />
    </Fold>
  {/if}
</div>

