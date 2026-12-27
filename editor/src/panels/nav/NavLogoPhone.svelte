<script>
  /* The logo picture's height on the phone, empty for the desktop's; the same row in the Logo fold and among the logo's phone settings. */
  import { getContext } from 'svelte';
  import NumberRow from '../../lib/kit/NumberRow.svelte';
  import { ta } from '$engine/i18n.js';
  import { LOGO_SIZE } from '../../lib/nav-size.js';
  const ed = getContext('urd-editor');
  const siteDraft = $derived(ed.siteDraft);
  /** The row's name: short beside the logo's other sizes, whole where it stands alone. */
  let { label = ta('lbl.onMobile') } = $props();

  function setMobileSize(size) {
    ed.siteMutate('edit:nav-logo', () => {
      siteDraft.nav.logo = { type: 'text', value: '', ...siteDraft.nav.logo, mobileSize: size ?? undefined };
    });
  }
</script>

<NumberRow {label} title={ta('tip.nav.logoHeightMobile')} value={siteDraft.nav.logo?.mobileSize} min={LOGO_SIZE.min} max={LOGO_SIZE.max} unit="px" empty={ta('lbl.navSameAsDesktop')}
  onchange={setMobileSize} />
