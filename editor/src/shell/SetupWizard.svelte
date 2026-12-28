<script>
  /* The setup wizard: the site's name and two colours on the first visit of a fresh clone. */
  import { getContext } from 'svelte';
  import Button from '../lib/kit/Button.svelte';
  import TextRow from '../lib/kit/TextRow.svelte';
  import ColourRow from '../lib/kit/ColourRow.svelte';
  import { ta } from '$engine/i18n.js';
  import { ICONS } from '../lib/icons.js';
  const ed = getContext('urd-editor');
</script>

{#if ed.showSetup}
  <!-- Setup wizard: first visit on a fresh clone -->
  <div class="setup-overlay">
    <div class="setup-card">
      <h2>{ta('setup.title')}</h2>
      <p class="dialog-line">{ta('setup.intro')}</p>
      <TextRow label={ta('setup.nameLabel')} title={ta('tip.site.name')} value={ed.setupName} oninput={(e) => (ed.setupName = e.target.value)} placeholder={ta('ph.setup.name')}
        onkeydown={(e) => e.key === 'Enter' && ed.applySetup()} />
      <ColourRow label={ta('setup.accentLabel')} title={ta('tip.setup.accent')} value={ed.setupAccent} onchange={(hex) => (ed.setupAccent = hex)} />
      <ColourRow label={ta('setup.bgLabel')} title={ta('tip.setup.bg')} value={ed.setupBg} onchange={(hex) => (ed.setupBg = hex)} />
      <p class="dialog-line">{ta('setup.outro')}</p>
      <span class="setup-actions">
        <!-- The editor's keys stand in the shortcut sheet, one press away -->
        <Button kind="quiet" icon={ICONS.keyboard} class="setup-keys" data-tip={ta('tip.shortcuts.open')} onclick={ed.openShortcuts}>{ta('shortcuts.title')}</Button>
        <Button onclick={ed.closeSetup}>{ta('setup.skip')}</Button>
        <Button kind="accent" onclick={ed.applySetup} disabled={!ed.setupName.trim()}>{ta('setup.start')}</Button>
      </span>
    </div>
  </div>
{/if}
