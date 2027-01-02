<script>
  /* The Plugins panel: the installed plugins, the ones found in the repo, their CSP needs against the live headers, and adding one by id. */
  import { getContext } from 'svelte';
  import { ta, adminLang as currentAdminLang } from '$engine/i18n.js';
  import { ICONS } from '../lib/icons.js';
  import Button from '../lib/kit/Button.svelte';
  import CardList from '../lib/kit/CardList.svelte';
  import Row from '../lib/kit/Row.svelte';
  import TextRow from '../lib/kit/TextRow.svelte';
  import SubHeading from '../lib/kit/SubHeading.svelte';
  import EmptyState from '../lib/kit/EmptyState.svelte';
  import ErrorLine from '../lib/kit/ErrorLine.svelte';
  const ed = getContext('urd-editor');
  const activePanel = $derived(ed.activePanel);
  const liveCsp = $derived(ed.liveCsp);
  const pluginDiscovery = $derived(ed.pluginDiscovery);
  const pluginEngine = $derived(ed.pluginEngine);
  const pluginInfo = $derived(ed.pluginInfo);
  const pluginsView = $derived(ed.pluginsView);
  const { knownPlugins, loadPluginInfo, removePlugin, setPluginEnabled } = ed;

  let newPluginId = $state('');

  let pluginError = $state('');

  /** The manifest's CSP needs missing from the live CSP, the only ones the instructions show. */
  function cspMissing(csp) {
    const need = [
      ...(csp.scriptSrc ?? []).map((host) => ['script-src', host]),
      ...(csp.connectSrc ?? []).map((host) => ['connect-src', host]),
      ...(csp.frameSrc ?? []).map((host) => ['frame-src', host]),
    ];
    if (!liveCsp || liveCsp.unknown) return [];
    const present = { 'script-src': liveCsp.scriptSrc, 'connect-src': liveCsp.connectSrc, 'frame-src': liveCsp.frameSrc };
    return need.filter(([dir, host]) => !present[dir]?.has(host)).map(([dir, host]) => `${dir} ${host}`);
  }

  async function addPlugin() {
    pluginError = '';
    const id = newPluginId.trim().toLowerCase();
    if (!/^[a-z0-9][a-z0-9-]*$/.test(id)) {
      pluginError = ta('plugin.invalidId');
      return;
    }
    if (knownPlugins().includes(id)) {
      pluginError = ta('plugin.alreadyListed');
      return;
    }
    await loadPluginInfo(id);
    if (pluginInfo[id].errors.length) {
      pluginError = ta('plugin.invalidManifest', { errors: pluginInfo[id].errors.join('; ') });
      return;
    }
    setPluginEnabled(id, true);
    newPluginId = '';
  }

  /** The installed plugin whose card stands open. */
  let openPlugin = $state(null);

  const pluginName = (id) => pluginInfo[id]?.names?.[currentAdminLang()] ?? pluginInfo[id]?.name ?? id;
  const versionOf = (id) => pluginInfo[id]?.version ?? '';

  /** What keeps a plugin from working, in words: a manifest that cannot be read, an engine too old, or hosts the live headers leave out. */
  function pluginNeeds(info) {
    if (!info) return '';
    if (info.errors?.length) return info.errors.join('; ');
    if (!info.satisfied) return ta('plugin.engineMismatch', { required: info.requiresEngine, current: pluginEngine });
    const hosts = info.csp ? cspMissing(info.csp) : [];
    return hosts.length ? ta('plugin.cspNeeded', { list: hosts.join(', ') }) : '';
  }

  /** An installed plugin's card: its name, its version, what it needs, and its switch. */
  function pluginCard(id) {
    const on = (pluginsView?.enabled ?? []).includes(id);
    return {
      name: pluginName(id), tag: versionOf(id), needs: pluginNeeds(pluginInfo[id]),
      on, off: Boolean(pluginInfo[id]?.errors?.length), switchTip: ta(on ? 'tip.plugins.on' : 'tip.plugins.off'),
    };
  }

  function addFoundPlugin(id) {
    ed.pluginsFound = ed.pluginsFound.filter((x) => x !== id);
    setPluginEnabled(id, true);
  }
</script>

<div class="panel-body">
  {#if ed.pluginsUnavailable}
    <ErrorLine text={ta('status.pluginsUnreadable')} />
  {:else if !knownPlugins().length}
    <EmptyState text={ta('plugins.none')} title={ta('hint.plugins.empty')} />
  {/if}
  {#if knownPlugins().length}
    <!-- Each plugin a card with its version and its switch; open, what it brings, and its removal at the foot -->
    <CardList items={knownPlugins()} label={ta('panel.plugins')} key={(id) => id} card={pluginCard}
      isOpen={(i) => openPlugin === knownPlugins()[i]} ontoggle={(i) => (openPlugin = openPlugin === knownPlugins()[i] ? null : knownPlugins()[i])}
      onswitch={(i, on) => setPluginEnabled(knownPlugins()[i], on)}
      onremove={(i) => removePlugin(knownPlugins()[i])} removeTip={ta('tip.plugins.remove')}>
      {#snippet body(id)}
        {@const languages = pluginInfo[id]?.languages ?? []}
        {#if languages.length}
          <ErrorLine tone="note" text={ta('plugin.languages', { list: languages.map((l) => l.name).join(', ') })} />
        {/if}
      {/snippet}
    </CardList>
  {/if}
  {#if ed.pluginsFound.length}
    <SubHeading text={ta('lbl.pluginsFound')} title={ta('hint.plugins.autoDiscover')} />
    <div class="found">
      {#each ed.pluginsFound as id (id)}
        <Row raised label={pluginName(id)} value={versionOf(id)}>
          {#snippet end()}<Button icon={ICONS.plus} data-tip={ta('tip.plugins.addFound')} onclick={() => addFoundPlugin(id)}>{ta('shell.add')}</Button>{/snippet}
        </Row>
      {/each}
    </div>
  {/if}
  {#if pluginDiscovery === 'ok'}
    {#if !ed.pluginsFound.length}
      <EmptyState text={ta('plugins.noneFound')} title={ta('hint.plugins.autoDiscover')} />
    {/if}
  {:else if !ed.pluginsUnavailable}
    <!-- Fallback when repo discovery is unavailable (local server / not logged in) -->
    <TextRow label={ta('lbl.pluginFolder')} placeholder={ta('ph.plugins.folder')} value={newPluginId} oninput={(e) => (newPluginId = e.target.value)} error={pluginError}
      onkeydown={(e) => e.key === 'Enter' && addPlugin()} />
    <Button icon={ICONS.plus} onclick={addPlugin} disabled={!newPluginId.trim()}>{ta('ui.addPlugin')}</Button>
  {/if}
</div>

<style>
  .found {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 6px;
  }

  .found :global(.row-label) {
    font-weight: 600;
  }
</style>
