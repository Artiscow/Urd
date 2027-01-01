<script>
  /* The sign-in window, alone on the admin's ground: «Log in with GitHub», or «Open Cloudflare» where nobody can sign in yet, and the way to the site. */
  import { getContext } from 'svelte';
  import { ta, taApiError } from '$engine/i18n.js';
  import { CLOUDFLARE_URL } from '../lib/access-model.js';
  import { ICONS } from '../lib/icons.js';
  import CoverArt from '../lib/CoverArt.svelte';
  import Button from '../lib/kit/Button.svelte';
  import Link from '../lib/kit/Link.svelte';
  const ed = getContext('urd-editor');

  /** What keeps anyone from signing in (api/github/me.js): nobody on the list, or a variable missing at Cloudflare. */
  const unready = $derived(ed.auth?.empty ? ta('signIn.empty') : ed.auth?.setup ? taApiError(ed.auth.setup) : '');
  const says = $derived(unready || (ed.signInRefused ? ta('status.signInRefused') : ''));
</script>

<div class="ground">
  <section class="sign-in-window" aria-labelledby="sign-in-name">
    <CoverArt />
    <!-- The focus starts on the name, so a screen reader says where the admin stands, also after «Log out» -->
    <h1 id="sign-in-name" tabindex="-1" {@attach (node) => node.focus({ preventScroll: true })}>{ta('signIn.title')}</h1>
    {#if unready}
      <Button kind="accent" icon={ICONS.external} href={CLOUDFLARE_URL} target="_blank" rel="noopener" aria-describedby="sign-in-says">{ta('access.openCloudflare')}</Button>
    {:else}
      <Button kind="accent" href={ed.SIGN_IN_URL} aria-describedby={says ? 'sign-in-says' : undefined}>{ta('signIn.withGitHub')}</Button>
    {/if}
    {#if says}<p id="sign-in-says" role="alert">{says}</p>{/if}
    <Link href="/">{ta('publish.viewLive')}</Link>
  </section>
</div>

<style>
  /* How far the circle is drawn, a number of its own so that it can grow; without the feature the circle stands finished */
  @property --p {
    syntax: '<number>';
    inherits: true;
    initial-value: 1;
  }

  .ground {
    display: grid;
    place-items: center;
    min-height: calc(100dvh / var(--urd-zoom-here));
    box-sizing: border-box;
    padding: 16px;
    background: radial-gradient(color-mix(in srgb, var(--urd-color-text) 12%, transparent) 1px, transparent 1.4px) 0 0 / 16px 16px var(--urd-color-bg);
  }

  .sign-in-window {
    --urd-control: 40px;
    --urd-color-stage-accent: var(--urd-color-accent);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
    width: min(360px, 100%);
    box-sizing: border-box;
    padding: 28px 28px 24px;
    font-size: var(--urd-text-body);
    color: var(--urd-color-text);
    background: var(--urd-color-surface);
    border: 1px solid var(--urd-wash-3);
    border-radius: var(--urd-radius-float);
    box-shadow: var(--urd-shadow-window);
    animation: circle-drawn 1.6s ease-out both;
  }

  :global([data-admin-touch='on']) .sign-in-window {
    --urd-control: 44px;
  }

  @keyframes circle-drawn {
    from { --p: 0.2; }
  }

  .sign-in-window > :global(.cc-art) {
    width: 108px;
  }

  .sign-in-window > :global(.btn) {
    width: 100%;
  }

  h1 {
    margin: 0;
    font-size: var(--urd-text-title);
    font-weight: 600;
    text-align: center;
    outline: none;
  }

  p {
    width: 100%;
    box-sizing: border-box;
    margin: 0;
    padding: 10px 12px;
    line-height: 1.45;
    text-align: center;
    overflow-wrap: anywhere;
    color: var(--urd-color-mark);
    border: 1px solid currentColor;
    border-radius: var(--urd-radius-control);
  }

  @media (prefers-reduced-motion: reduce) {
    .sign-in-window {
      animation: none;
    }
  }
</style>
