/** What the pieces read of the open site, in place of the admin's state: a site with two pages and a colour set, whose changes reach nowhere. */
import { setsOf, setsAfter } from '../src/lib/colour-sets.js';

/** The theme's colours, as [name, code], which a colour picker offers. */
export const SWATCHES = [['bg', '#0e1512'], ['surface', '#17211d'], ['text', '#eaf1ed'], ['accent', '#22c3a8'], ['accent-text', '#04241d']];

export function standIn() {
  const site = $state({ pages: [{ id: 'home', title: 'Home', path: '/' }, { id: 'contact', title: 'Contact', path: '/contact' }], theme: { colorSets: [{ id: 'kit', name: 'Winter', colors: [{ code: '#0b3954', name: 'Deep' }, { code: '#bfd7ea', name: 'Frost' }, { code: '#ff6663', name: 'Rowan' }] }] } });
  let tab = $state('theme');
  /** One change to the colour sets, as the admin makes it; false where it changes nothing. */
  function changeSets(change) {
    const now = setsOf(site.theme);
    const next = setsAfter(now, change);
    if (next === now) return false;
    site.theme.colorSets = next;
    return true;
  }
  return {
    siteDraft: site,
    themeSwatches: () => SWATCHES,
    readSiteColours: async () => ['#c81d25', '#ff6663', '#bfd7ea'].map((code) => ({ code })),
    readSitePictures: async () => [],
    addColourSet: (set) => changeSets({ kind: 'add', set }),
    renameColourSet: (id, name) => changeSets({ kind: 'rename', id, name }),
    addSetColour: (id, code) => changeSets({ kind: 'addColour', id, code }),
    removeSetColour: (id, index) => changeSets({ kind: 'removeColour', id, index }),
    deleteColourSet: (id) => changeSets({ kind: 'delete', id }),
    // The link editor is a window of the admin, so a press on a link field opens nothing here.
    pageId: 'home',
    RESERVED_SLUGS: [],
    openLink() {},
    // The row of tabs at a panel's top
    activeDestination: 'design',
    destTabs: {},
    panelPinned: false,
    PANEL_LABELS: { theme: 'Theme', nav: 'Menu', footer: 'Footer', phone: 'Phone' },
    loadPanelData() {},
    get activePanel() { return tab; },
    set activePanel(id) { tab = id; },
  };
}

/**
 * The same with a block selected, for the pieces that stand in an element's settings; the block takes the changes a piece makes to it.
 * @param {object} start The block it starts as
 * @param {object} [page] The page it stands on
 */
export function standInBlock(start, page = { sections: [] }) {
  const block = $state({ blockId: 'kit', type: 'text', props: {}, ...start });
  return {
    ...standIn(),
    get selectedBlock() { return block; },
    store: { data: page },
    blockStarts: () => false,
    setBlockProps(_name, values) { Object.assign(block.props, values); },
    setBlockDecor(on) { block.decor = on; },
    mutateBlock(_step, change) { change(block); },
  };
}
