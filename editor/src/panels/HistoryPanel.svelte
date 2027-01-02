<script>
  /* The History panel: what waits to be published («Not published yet», with «Discard drafts»), the published commits and the revert of the last. */
  import { getContext } from 'svelte';
  import { ta, taApiError, adminLang as currentAdminLang } from '$engine/i18n.js';
  import { ICONS } from '../lib/icons.js';
  import { cancelWaitingDrafts } from '../lib/draftStore.js';
  import Button from '../lib/kit/Button.svelte';
  import EmptyState from '../lib/kit/EmptyState.svelte';
  import ErrorLine from '../lib/kit/ErrorLine.svelte';
  import Fold from '../lib/kit/Fold.svelte';
  import SubHeading from '../lib/kit/SubHeading.svelte';
  import UnpublishedRows from '../lib/UnpublishedRows.svelte';
  const ed = getContext('urd-editor');
  const activePanel = $derived(ed.activePanel);
  const auth = $derived(ed.auth);
  const historyError = $derived(ed.historyError);
  const historyList = $derived(ed.historyList);
  const siteDraft = $derived(ed.siteDraft);
  const { askConfirm, loadHistory, refreshBaseSha, setStatus } = ed;
  /** A line about the revert, which takes the place of the one before it about a publish or the revert. */
  const sayRevert = (words, kind) => setStatus(words, kind, null, { about: 'publish' });

  let historyBusy = $state(false);

  // The dates follow the admin language, falling back to the browser's format for a code Intl rejects.
  const historyDate = (() => {
    const opts = { dateStyle: 'short', timeStyle: 'short' };
    try {
      return new Intl.DateTimeFormat(currentAdminLang(), opts);
    } catch {
      return new Intl.DateTimeFormat(undefined, opts);
    }
  })();

  async function revertLast() {
    const last = historyList?.[0];
    if (!last || historyBusy) return;
    const ok = await askConfirm({
      title: ta('confirm.revert.title'),
      lines: [
        `«${last.message}»`,
        ta('confirm.revert.body'),
        ...(ed.savedCount ? [ta(ed.savedCount === 1 ? 'confirm.discardSavedLine.one' : 'confirm.discardSavedLine', { n: ed.savedCount })] : []),
      ],
      okLabel: ta('confirm.revert.ok'),
      cancelLabel: ta('confirm.cancel'),
    });
    if (!ok) return;
    historyBusy = true;
    sayRevert(ta('status.reverting'), 'busy');
    ed.silenceDeploy();
    try {
      // A sign-in falling due is renewed first, so its planned renewal does not end it in the middle of the revert's calls.
      await ed.renewIfDue();
      const pointsReverted = await ed.beforeRevert(last.sha);
      const res = await fetch('/api/github/revert', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ expect: last.sha }),
      });
      if (res.ok) {
        const { sha } = await res.json().catch(() => ({}));
        if (sha) ed.baseSha = sha;
        else refreshBaseSha();
        ed.revertedSinceLoad = true;
        ed.dropPublishedLine();
        pointsReverted().catch((err) => console.error('Urd: the saved points did not follow the undo', err));
        sayRevert(ta('status.revertDone'), 'busy');
        awaitRevertDeploy();
      } else if (res.status === 409) {
        sayRevert(ta('status.revertConflict'), 'error');
      } else {
        sayRevert(taApiError(await res.json().catch(() => null)) ?? ta('status.revertFailed'), 'error');
      }
    } catch {
      sayRevert(ta('status.publishLayerUnreachable'), 'error');
    }
    historyBusy = false;
    loadHistory();
  }

  /**
   * After a revert: polls the content files until the deploy is out, then discards the drafts and reloads; past the deadline it reports an error.
   */
  async function awaitRevertDeploy() {
    const paths = ['/content/site.json', ...siteDraft.pages.map((p) => `/${p.file}`)];
    const snap = async () => {
      const out = {};
      for (const path of paths) {
        try {
          const res = await fetch(path, { cache: 'no-store' });
          out[path] = res.ok ? await res.text() : null;
        } catch {
          out[path] = null;
        }
      }
      return out;
    };
    const before = await snap();
    for (let attempt = 0; attempt < 18; attempt++) {
      await new Promise((resolve) => setTimeout(resolve, 10_000));
      const now = await snap();
      if (paths.some((path) => now[path] !== null && before[path] !== null && now[path] !== before[path])) {
        sayRevert(ta('status.revertDeployed'), 'ok');
        // The drafts describe the state before the revert, so they go, the person's own saved ones too (ADR-0032).
        await ed.discardSaved();
        cancelWaitingDrafts();
        for (const key of Object.keys(localStorage).filter((k) => k.startsWith('urd-draft-'))) {
          localStorage.removeItem(key);
        }
        await new Promise((resolve) => setTimeout(resolve, 800));
        location.reload();
        return;
      }
    }
    sayRevert(ta('status.revertDeployTimeout'), 'warn');
  }
</script>

<div class="panel-body">
  <!-- What a publish will write, as the Publish menu's rows, and the discard at the foot -->
  {#if ed.savedRows.length}
    <Fold id="unpublished" surface="history" title={ta('history.unpublished')} tip={ta('tip.history.unpublished')} value={String(ed.savedRows.length)} defaultOpen>
      <UnpublishedRows parts={ed.savedRows} steps={ed.steps.undo} publishedAt={ed.publishedAtOf} onpick={(part) => ed.goToUnpublished(part)}
        bands={ed.savedAvailable} onuse={(part) => ed.useSaved(part.part)} whenSaved={ed.whenSaved}
        later={ed.draftsLater} forced={ed.publishForced} ontick={ed.toggleLater} />
      <Button kind="danger" icon={ICONS.restore} onclick={() => ed.askDiscard()}>{ta('ui.discard')}</Button>
    </Fold>
    <SubHeading text={ta('history.published')} />
  {/if}
  {#if historyList === null}
    <EmptyState text={ta('hint.history.loading')} />
  {:else}
    {#if historyError}
      <ErrorLine text={historyError} />
    {/if}
    {#if historyList.length > 0}
      <!-- Undoing a publish takes the live site back, so it stands on the removal's red -->
      <Button kind="danger" icon={ICONS.undo} onclick={revertLast} disabled={historyBusy || !auth?.allowed}
        data-tip={auth?.allowed ? ta('tip.history.revert') : ta('tip.history.needsAccess')}>{ta('ui.revertLast')}</Button>
      {#each historyList as c, i (c.sha)}
        <div class="history-row" class:head={i === 0}>
          <span class="history-msg" data-tip={c.sha}>{c.message}</span>
          <span class="history-meta">
            {c.author}{c.date ? ` · ${historyDate.format(new Date(c.date))}` : ''}
          </span>
        </div>
      {/each}
    {/if}
  {/if}
</div>
