<script>
  /* Add's Sections tab: Urd's section templates in their groups, the plugins' and the owner's own, each added under the section at work or at the page's foot. */
  import { getContext } from 'svelte';
  import { ta } from '$engine/i18n.js';
  import { makeId, registerSectionPresets } from '$engine/sections/presets.js';
  import { presetThumb } from '$engine/preset-thumb.js';
  import { cloneSectionForInsert } from '$engine/templates-model.js';
  import SubHeading from '../lib/rows/SubHeading.svelte';
  const ed = getContext('urd-editor');

  /** Urd's templates by id, read once from the engine's own list, each with its picture. */
  const PRESETS = (() => {
    const defs = [];
    registerSectionPresets({ sections: { define: (id, def) => defs.push([id, def]) } });
    return defs.map(([id, def]) => ({ id, def, picture: presetThumb(def.create()) }));
  })();

  /** The templates the page can take, in their groups and order: a shop's only while the shop's blocks are listed, none made for a page of its own. */
  const groups = $derived.by(() => {
    const shop = ed.shopBlocksOn();
    const out = new Map();
    for (const preset of PRESETS) {
      if ((preset.def.shop && !shop) || preset.def.pageOnly) continue;
      const key = preset.def.groupKey ?? '';
      if (!out.has(key)) out.set(key, []);
      out.get(key).push(preset);
    }
    return [...out];
  });

  /** The plugins' section templates, as the preview reports them, a shop's only while the shop's blocks are listed. */
  const fromPlugins = $derived(ed.pluginSections.filter((p) => p?.section && (!p.shop || ed.shopBlocksOn())));

  /** The owner's own section templates, newest first as the store lists them. */
  const own = $derived(ed.templateIds.filter((id) => ed.templateStores[id]?.data?.mal?.kind === 'section'));

  /** Adds a section under the one at work, or at the page's foot. */
  function addSection(section) {
    const sections = ed.store?.data.sections ?? [];
    const at = sections.findIndex((s) => s.id === ed.activeSectionId);
    ed.handleAddSection({ index: at >= 0 ? at + 1 : sections.length, section });
  }
</script>

<div class="panel-body sections-panel">
  {#each groups as [key, presets] (key)}
    {#if key}<SubHeading text={ta(key)} />{/if}
    <div class="section-tiles">
      {#each presets as preset (preset.id)}
        <button type="button" class="section-tile" onclick={() => addSection(preset.def.create())}>
          <span class="section-pic">{@html preset.picture}</span>
          <span class="section-name">{preset.def.labelKey ? ta(preset.def.labelKey) : preset.def.label}</span>
        </button>
      {/each}
    </div>
  {/each}
  {#if fromPlugins.length}
    <SubHeading text={ta('panel.plugins')} />
    <div class="section-tiles">
      {#each fromPlugins as entry (entry.id)}
        <button type="button" class="section-tile" data-tip={entry.plugin ? ta('tip.blocks.fromPlugin', { plugin: entry.plugin }) : undefined}
          onclick={() => addSection(cloneSectionForInsert(entry.section, makeId))}>
          <span class="section-pic">{@html presetThumb(entry.section)}</span>
          <span class="section-name">{entry.label}</span>
        </button>
      {/each}
    </div>
  {/if}
  {#if own.length}
    <SubHeading text={ta('sections.own')} />
    <div class="section-tiles">
      {#each own as id (id)}
        {@const tpl = ed.templateStores[id].data}
        <button type="button" class="section-tile" onclick={() => addSection(cloneSectionForInsert($state.snapshot(tpl.section), makeId))}>
          <span class="section-pic">{@html presetThumb($state.snapshot(tpl.section))}</span>
          <span class="section-name">{tpl.mal.name}</span>
        </button>
      {/each}
    </div>
  {/if}
</div>

<style>
  .section-tiles {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
    margin-bottom: 12px;
  }

  .section-tile {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    gap: 6px;
    padding: 6px;
    border: 1px solid var(--urd-color-edge);
    border-radius: var(--urd-radius-control);
    background: var(--urd-color-fill);
    color: inherit;
    font: inherit;
    text-align: start;
    cursor: pointer;
  }

  .section-tile:hover {
    background: var(--urd-color-fill-hover);
  }

  .section-pic :global(svg) {
    display: block;
    width: 100%;
    height: auto;
    border-radius: min(var(--urd-radius-control), 4px);
  }

  .section-name {
    font-size: var(--urd-text-small);
    letter-spacing: var(--urd-small-track);
    word-spacing: var(--urd-small-word);
    overflow-wrap: anywhere;
  }
</style>
