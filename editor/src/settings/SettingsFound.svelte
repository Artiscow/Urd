<script>
  /* What «Find a setting» finds, each with its name, what it does and its place, a press leading to it there. */
  import { ta } from '$engine/i18n.js';
  import Coming from '../lib/kit/Coming.svelte';
  import Row from '../lib/kit/Row.svelte';

  let { groups, nameOf, onpick } = $props();
  const all = $derived(groups.flatMap((group) => group.settings.map((s) => ({ s, place: [group.shared ? '' : ta('settings.you'), ta(group.labelKey)].filter(Boolean).join(' › ') }))));
  const found = $derived(all.filter(({ s }) => !s.coming));
  const coming = $derived(all.filter(({ s }) => s.coming));
</script>

<ul class="st-found">
  {#each found as { s, place } (s.id)}
    <li>
      <Row bold label={ta(s.labelKey)} where={s.whereKey ? ta(s.whereKey) : ''} onpress={() => onpick(s.id)}>
        {#snippet hint()}{#if s.tipKey}<span class="st-about">{ta(s.tipKey)}</span>{/if}{place}{/snippet}
      </Row>
    </li>
  {/each}
  {#each coming as { s } (s.id)}<li class="st-later"><Coming name={nameOf(s)} version={s.coming} /></li>{/each}
</ul>

<style>
  /* The rows go to the window's edges, a line between them */
  .st-found {
    margin: 0 -12px;
    padding: 0;
    list-style: none;
  }

  .st-found > li {
    padding: 4px 8px;
    border-bottom: 1px solid var(--urd-wash-2);
  }

  .st-found > .st-later {
    padding: 6px 12px 0;
    border: 0;
  }

  .st-about {
    display: block;
    margin-bottom: 2px;
    font-size: var(--urd-text-body);
    line-height: 1.4;
    letter-spacing: normal;
    word-spacing: normal;
  }
</style>
