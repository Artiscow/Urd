<script>
  /* Links the space above a section's blocks with the one below them, or parts them. */
  import { ta } from '$engine/i18n.js';
  import Link from '../lib/kit/Link.svelte';
  let { space } = $props();
</script>

<Link plain onclick={space.link} data-tip={space.linked ? ta('ui.spaceUnlink') : undefined}
  aria-label={space.linked ? `${ta('ui.spaceLinked')}: ${ta('ui.spaceUnlink')}` : undefined}>{ta(space.linked ? 'ui.spaceLinked' : 'ui.spaceLink')}</Link>
