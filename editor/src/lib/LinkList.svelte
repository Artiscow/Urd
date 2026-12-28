<script>
  /* A list of links with icons, each row an icon or an image, a label and an address; every change goes out through the callbacks. */
  import GlyphPicker from './kit/GlyphPicker.svelte';
  import LinkRow from './kit/LinkRow.svelte';
  import { ta } from '$engine/i18n.js';
  import { iconSvg } from '$engine/icons.js';
  import { ICONS, iconName } from './icons.js';
  import ListEditor from './kit/ListEditor.svelte';
  import IconButton from './kit/IconButton.svelte';
  import TextField from './kit/TextField.svelte';
  /** scope: 'site' for the site's links, 'page' for a links block's own; `onmove(from, to)` gets a row's index before and after a move. */
  let { links = [], scope = 'page', label = '', onchange, onadd, onremove, onmove } = $props();
</script>

<!-- A dragged link's card: its own image or its icon, its label and its address -->
<ListEditor items={links} label={label || ta('group.siteLinks')} key={(link, i) => link.id ?? i} {onmove} {onremove} {onadd} addLabel={ta('ui.addSiteLink')}
  card={(link) => ({ name: link.label || iconName(link.icon), detail: link.url ?? '', src: link.image || '', icon: link.image ? '' : (iconSvg(link.icon) ?? '') })}>
  {#snippet row(link, i)}
    <span class="named">
      <GlyphPicker iconsOnly value="" icon={link.image ? null : (link.icon || null)} image={link.image || null} label={ta('blocks.icon')}
        onicon={(id) => onchange(i, { icon: id, image: '' })}
        onimage={(dataUrl) => onchange(i, { image: dataUrl, icon: '' })} />
      <TextField value={link.label ?? ''} placeholder={iconName(link.icon) || ta('lbl.linkLabel')} data-tip={ta('tip.link.label')} aria-label={ta('tip.link.label')}
        data-link-label={link.id}
        onchange={(e) => onchange(i, { label: e.target.value.trim() })} />
      {#if link.image}
        <IconButton icon={ICONS.bin} danger label={ta('ui.ownIconRemove')} onclick={() => onchange(i, { image: '', icon: 'globe' })} />
      {/if}
    </span>
    <LinkRow bare shape="address" {scope} value={link.url ?? ''} label={ta('tip.link.url')} title={ta('tip.link.url')} onchange={(url) => onchange(i, { url: url ?? '' })} />
  {/snippet}
</ListEditor>

<style>
  .named {
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
  }
</style>
