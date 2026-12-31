<script>
  /* The Access panel: who can publish the site, how that list is changed, who owns the repository, and how the site is handed over. It only reads. */
  import { getContext } from 'svelte';
  import { ta, adminLang } from '$engine/i18n.js';
  import { ICONS } from '../lib/icons.js';
  import { CLOUDFLARE_URL, faultOf, githubLinks, lastKey } from '../lib/access-model.js';
  import { handoverUrl } from '../lib/help-links.js';
  import { dayWords } from '../lib/time-ago.js';
  import Button from '../lib/kit/Button.svelte';
  import Coming from '../lib/kit/Coming.svelte';
  import EmptyState from '../lib/kit/EmptyState.svelte';
  import ErrorLine from '../lib/kit/ErrorLine.svelte';
  import Fold from '../lib/kit/Fold.svelte';
  import HelpMark from '../lib/kit/HelpMark.svelte';
  import PersonMark from '../lib/kit/PersonMark.svelte';
  import Row from '../lib/kit/Row.svelte';
  import SubHeading from '../lib/kit/SubHeading.svelte';
  const ed = getContext('urd-editor');
  const access = $derived(ed.access);
  const failed = $derived(ed.accessError);
  const links = $derived(access ? githubLinks(access) : null);
  const byPerson = $derived(access?.owner.kind === 'person');
  const LATER = 'v0.7.43';

  const lastWords = (person) => ta(lastKey(person, access.whole), person.last ? { day: dayWords(Date.parse(person.last), adminLang()) } : {});
</script>

{#snippet opens(href, words)}<Button {href} icon={ICONS.external} target="_blank" rel="noopener">{words}</Button>{/snippet}

<div class="panel-body">
  {#if ed.accessLocal}
    <ErrorLine tone="note" text={ta('access.local')} />
  {:else if failed}
    <ErrorLine tone={failed.tone} text={failed.words} action={failed.again ? ta('update.retry') : undefined} onaction={ed.retryAccess} />
  {:else if !access}
    <EmptyState text={ta('access.reading')} />
  {:else}
    <section>
      <SubHeading text={ta('access.canPublish')}>{#snippet aside()} <HelpMark title={ta('access.canPublish')} lines={[ta('hint.access.1'), ta('hint.access.2'), ta('hint.access.3', { n: access.kept })]} />{/snippet}</SubHeading>
      {#if access.logins.length === 1 && access.logins[0].standing !== 'reads'}<ErrorLine tone="warn" text={ta('access.alone')} />{/if}
      <ul>
        {#each access.logins as person (person.login)}
          {@const fault = faultOf(person)}
          <li class="who" class:marked={fault}>
            <PersonMark name={person.login} />
            <span class="names"><strong>{person.login}</strong><span class="quiet">{lastWords(person)}</span></span>
            <div class="more">
              {#if fault}<ErrorLine polite tone={fault.tone} text={ta(fault.key, { login: person.login })} />
              {:else}<Coming small name={ta('access.twoStep')} version={LATER} />{/if}
            </div>
          </li>
        {/each}
      </ul>
    </section>
    <Fold id="how" surface="access" title={ta('access.how')} defaultOpen>
      <ol>
        <li><span>{ta('access.how.1')}</span>{@render opens(CLOUDFLARE_URL, ta('access.openCloudflare'))}</li>
        <li><span>{ta('access.how.2')}</span>{@render opens(links.people, ta('access.openGitHub'))}</li>
        <li><span>{ta('access.how.3')}</span></li>
      </ol>
      <ErrorLine tone="warn" text={ta('access.lastLogin')} />
    </Fold>
    <Coming strong name={ta('access.canContribute')} version={LATER} />
    <section>
      <SubHeading text={ta('access.owns')} />
      <div class="who" class:marked={byPerson} class:beside={ed.phoneLayout}>
        <span class="mark" aria-hidden="true">{@html byPerson ? ICONS.person : ICONS.organisation}</span>
        <span class="names"><strong>{access.owner.login}</strong><span class="quiet">{ta(byPerson ? 'access.aPerson' : 'access.anOrganisation')}</span></span>
        {#if byPerson}<div class="more"><ErrorLine polite tone="warn" text={ta('access.personOwns')} /></div>{/if}
        <div class="open">{@render opens(links.repo, ta('access.openOnGitHub'))}</div>
      </div>
      <Row raised label={ta('access.log')} value={ta('access.logAt')} href={links.log} />
    </section>
    <section>
      <SubHeading text={ta('access.handOver')} />
      <Row raised label={ta('access.howHandOver')} value={ta('access.theGuide')} href={handoverUrl(ed.pluginEngine, adminLang())} />
      <Coming strong name={ta('access.checklist')} version={LATER} />
    </section>
  {/if}
</div>

<style>
  section,
  ul,
  ol {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 6px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  section + :global(*),
  section {
    margin-top: 6px;
  }

  .who {
    --urd-color-quiet: var(--urd-color-quiet-field);
    display: grid;
    grid-template-columns: 26px minmax(0, 1fr);
    align-items: center;
    gap: 6px 10px;
    padding: 8px 10px;
    font-size: var(--urd-text-body);
    line-height: 1.35;
    background: var(--urd-color-raised);
    border: 1px solid transparent;
    border-radius: var(--urd-radius-control);
    box-shadow: var(--urd-shadow-raised);
  }

  .who.marked {
    border-color: var(--urd-color-mark);
  }

  .names {
    display: grid;
    overflow-wrap: anywhere;
  }

  .quiet {
    font-size: var(--urd-text-small);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    color: var(--urd-color-quiet);
  }

  .more,
  .open {
    grid-column: 1 / -1;
    justify-self: start;
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .mark {
    display: grid;
    place-items: center;
    color: var(--urd-color-quiet);
  }

  .who.beside {
    grid-template-columns: 26px minmax(0, 1fr) auto;
  }

  .who.beside > .open {
    grid-area: 1 / 3;
  }

  ol {
    gap: 10px;
    padding: 0 2px;
    counter-reset: step;
  }

  ol > li {
    display: grid;
    grid-template-columns: 22px minmax(0, 1fr);
    justify-items: start;
    gap: 6px 10px;
    font-size: var(--urd-text-body);
    line-height: 1.4;
    counter-increment: step;
  }

  ol > li::before {
    --urd-color-quiet: var(--urd-color-quiet-chosen);
    display: grid;
    place-items: center;
    width: 22px;
    height: 22px;
    font-size: var(--urd-text-small);
    font-weight: 600;
    line-height: 1;
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    content: counter(step);
    background: var(--urd-color-chosen);
    border-radius: 50%;
  }

  ol > li > :global(.btn) {
    grid-column: 2;
  }
</style>
