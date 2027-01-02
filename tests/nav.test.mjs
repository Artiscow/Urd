/**
 * Contract tests for the nav's pure logic (nav-model.js): lookups against
 * the page registry, kind classification of menu items with submenus and
 * the appearance computation. DOM rendering (nav.js) is tested manually.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { engineImport, readStyles } from './_engine.mjs';
const { resolveLink, linkAttrs, LINK_RELS, resolveItem, navItems, navClasses, navSurface, navSubSurface, navLayerVeil, hostClasses, clampSideWidth, clampBorderWidth, navScrollState, scrollClear, hashTarget, samePageHash, jumpOnArrival, isAnchorName, navSizeVars, NAV_SIZE_BOUNDS, subOpenMode, mobileMenuMode, mobileSubMode, sideSubMode, phoneMenuModel, MOBILE_ALIGNS, effectiveNav, TOOLS_ALIGNS, sheetMotion, SHEET_MOTIONS, announcementModel, launcherModel, launcherVars, LAUNCHER_SIZES, LAUNCHER_BOUNDS, LAUNCHER_VIEWS, clampLauncherMax, toolOrder, TOOL_IDS, isSafeImage, burgerModel, BURGER_ICONS, navHidden, announcementHidden, subGrouped, hideMode, HIDE_MODES, tabModel, logoParts, NAV_PRESSES, NAV_PHONE_LOGOS } = await engineImport('nav-model.js');

// Deliberately Norwegian page titles and slugs: user data stays Norwegian (ADR-0021).
const PAGES = [
  { id: 'hjem', title: 'Hjem', path: '/' },
  { id: 'om-oss', title: 'Om oss', path: '/om-oss' },
];

test('resolveItem: page is resolved to its path in the page registry', () => {
  assert.deepEqual(resolveItem({ label: 'Om oss', page: 'om-oss' }, PAGES), {
    label: 'Om oss', href: '/om-oss', external: false, missing: false,
  });
});

test('resolveItem: unknown page gives # with the missing flag', () => {
  const item = resolveItem({ label: 'Borte', page: 'finnes-ikke' }, PAGES);
  assert.equal(item.href, '#');
  assert.equal(item.missing, true);
  assert.equal(item.external, false);
});

test('resolveItem: href is an external link', () => {
  assert.deepEqual(resolveItem({ label: 'Ut', href: 'https://eksempel.no' }, PAGES), {
    label: 'Ut', href: 'https://eksempel.no', external: true, missing: false,
  });
  // mailto/tel are safe schemes too.
  assert.equal(resolveItem({ label: 'Send', href: 'mailto:a@b.no' }, PAGES).external, true);
});

test('resolveItem: unsafe href is rejected to # with missing', () => {
  for (const bad of ['javascript:alert(1)', 'data:text/html,x', 'example.no', '  ', '', '//ond.no/x', '/\\ond.no']) {
    const item = resolveItem({ label: 'Farlig', href: bad }, PAGES);
    assert.equal(item.href, '#', bad);
    assert.equal(item.external, false, bad);
    assert.equal(item.missing, true, bad);
  }
});

test('resolveItem: site-internal paths and anchors are valid targets without external', () => {
  for (const ok of ['#kontakt', '#s-abc123', '/om-oss#kontakt', '/om-oss']) {
    const item = resolveItem({ label: 'Til seksjon', href: ok }, PAGES);
    assert.equal(item.href, ok, ok);
    assert.equal(item.external, false, ok);
    assert.equal(item.missing, false, ok);
  }
});

// Shared image guard for favicon, nav/footer logo, icon block and the image
// layers: the source ends up in img.src and in CSS url(), so anything outside
// the two known forms is rejected.
test('isSafeImage: media paths and base64 data URLs are accepted', () => {
  for (const ok of ['/media/logo.webp', '/media/styret/leder.webp', '/', 'data:image/png;base64,iVBORw0KGgo=']) {
    assert.equal(isSafeImage(ok), true, ok);
  }
});

test('isSafeImage: external hosts, protocol-relative paths and url() breakouts are rejected', () => {
  const bad = [
    'https://ond.no/x.png', '//ond.no/x.png', 'javascript:alert(1)',
    'data:text/html,<script>', 'media/logo.webp', '/media/logo.webp") ; background: url("x',
    '/media/a"b.webp', '', '  /media/logo.webp', null, undefined, 42, {},
  ];
  for (const value of bad) assert.equal(isSafeImage(value), false, String(value));
});

test('navItems: items without a submenu are kind link', () => {
  const site = { pages: PAGES, nav: { items: [{ label: 'Hjem', page: 'hjem' }] } };
  const [item] = navItems(site);
  assert.equal(item.kind, 'link');
  assert.deepEqual(item.children, []);
});

test('navItems: own target + submenu gives kind split', () => {
  const site = {
    pages: PAGES,
    nav: { items: [{ label: 'Om', page: 'om-oss', children: [{ label: 'Hjem', page: 'hjem' }] }] },
  };
  const [item] = navItems(site);
  assert.equal(item.kind, 'split');
  assert.equal(item.href, '/om-oss');
  assert.deepEqual(item.children, [{ label: 'Hjem', href: '/', external: false, missing: false, kind: 'link', children: [], description: '', look: '' }]);
});

test('navItems: submenu only gives kind toggle without an own target', () => {
  const site = {
    pages: PAGES,
    nav: { items: [{ label: 'Mer', children: [{ label: 'Ut', href: 'https://eksempel.no' }] }] },
  };
  const [item] = navItems(site);
  assert.equal(item.kind, 'toggle');
  assert.equal(item.href, '');
  assert.equal(item.missing, false);
  assert.equal(item.children[0].external, true);
});

test('navItems: empty submenu counts as a plain link', () => {
  const site = { pages: PAGES, nav: { items: [{ label: 'Hjem', page: 'hjem', children: [] }] } };
  assert.equal(navItems(site)[0].kind, 'link');
});

test('navItems: a child carries a second and a third level, and anything deeper is ignored (0.7.13.21, 0.7.30.6)', () => {
  const site = {
    pages: PAGES,
    nav: { items: [{ label: 'Mer', children: [{ label: 'Hjem', page: 'hjem', children: [{ label: 'Dypt', page: 'om-oss', children: [{ label: 'Dypere', page: 'hjem', children: [{ label: 'Dypest', page: 'om-oss' }] }] }] }] }] },
  };
  const [item] = navItems(site);
  assert.equal(item.children.length, 1);
  const child = item.children[0];
  assert.equal(child.kind, 'split');
  assert.equal(child.children.length, 1);
  assert.equal(child.children[0].href, '/om-oss');
  assert.equal(child.children[0].kind, 'split');
  const third = child.children[0].children[0];
  assert.equal(third.href, '/');
  assert.equal(third.kind, 'link');
  assert.deepEqual(third.children, []);
  // A child with its own items and no link is the second level's opener.
  const opener = navItems({ pages: PAGES, nav: { items: [{ label: 'Mer', children: [{ label: 'Gruppe', children: [{ label: 'Hjem', page: 'hjem' }] }] }] } })[0].children[0];
  assert.equal(opener.kind, 'toggle');
  assert.equal(opener.href, '');
  assert.equal(opener.missing, false);
});

test('navItems: the description and the button look travel with the item, the look at the top level only', () => {
  const site = {
    pages: PAGES,
    nav: { items: [
      { label: 'Bli med', page: 'hjem', look: 'button', description: '  Gratis  ' },
      { label: 'Mer', look: 'odd', children: [{ label: 'Hjem', page: 'hjem', look: 'button', description: 7 }] },
    ] },
  };
  const [cta, more] = navItems(site);
  assert.equal(cta.look, 'button');
  assert.equal(cta.description, 'Gratis');
  assert.equal(more.look, '');
  assert.equal(more.children[0].look, '');
  assert.equal(more.children[0].description, '');
});

test('burgerModel: the lines by default, the bare drawing only beside the word, the word trimmed', () => {
  assert.deepEqual(burgerModel(), { icon: 'lines', showLabel: false, label: '' });
  assert.deepEqual(burgerModel({ burger: { icon: 'dots' } }), { icon: 'dots', showLabel: false, label: '' });
  assert.deepEqual(burgerModel({ burger: { icon: 'odd', label: 'Meny' } }), { icon: 'lines', showLabel: false, label: '' });
  assert.deepEqual(burgerModel({ burger: { icon: 'none' } }), { icon: 'lines', showLabel: false, label: '' });
  assert.deepEqual(burgerModel({ burger: { icon: 'none', showLabel: true, label: ' Oversikt ' } }), { icon: 'none', showLabel: true, label: 'Oversikt' });
  assert.deepEqual(burgerModel({ burger: { icon: 'grid', showLabel: true } }), { icon: 'grid', showLabel: true, label: '' });
});

test('burgerModel: the schema and the engine agree on the drawings', async () => {
  const { readFileSync } = await import('node:fs');
  const schema = JSON.parse(readFileSync(new URL('../schema/site.schema.json', import.meta.url), 'utf-8'));
  assert.deepEqual(schema.properties.nav.properties.style.properties.burger.properties.icon.enum, BURGER_ICONS);
});

test('navHidden: only a listed page id keeps the menu off, and only when the page is known', () => {
  assert.equal(navHidden({ hideOn: ['kampanje'] }, 'kampanje'), true);
  assert.equal(navHidden({ hideOn: ['kampanje'] }, 'hjem'), false);
  assert.equal(navHidden({ hideOn: ['kampanje'] }, undefined), false);
  assert.equal(navHidden({ hideOn: 'kampanje' }, 'kampanje'), false);
  assert.equal(navHidden({}, 'kampanje'), false);
  assert.equal(navHidden(undefined, 'kampanje'), false);
});

test('announcementHidden and announcementModel: the strip has a page list of its own, apart from the menu\'s', () => {
  const announcement = { show: true, text: 'Nyhet', hideOn: ['checkout'] };
  assert.equal(announcementHidden(announcement, 'checkout'), true);
  assert.equal(announcementHidden(announcement, 'hjem'), false);
  assert.equal(announcementHidden(announcement, undefined), false);
  assert.equal(announcementHidden({ hideOn: 'checkout' }, 'checkout'), false);
  assert.equal(announcementModel(announcement, [], 'checkout'), null, 'off the listed page');
  assert.equal(announcementModel(announcement, [], 'hjem').text, 'Nyhet', 'on the others');
  assert.equal(announcementModel(announcement, []).text, 'Nyhet', 'with no page named, as the reset of a dismissal reads it');
});

test('hideMode: hidden by default, the three reveals allowlisted, and the schema agrees', async () => {
  assert.equal(hideMode({}), 'hidden');
  assert.equal(hideMode(undefined), 'hidden');
  assert.equal(hideMode({ hideMode: 'tab' }), 'tab');
  assert.equal(hideMode({ hideMode: 'ghost' }), 'ghost');
  assert.equal(hideMode({ hideMode: 'odd' }), 'hidden');
  const { readFileSync } = await import('node:fs');
  const schema = JSON.parse(readFileSync(new URL('../schema/site.schema.json', import.meta.url), 'utf-8'));
  assert.deepEqual(schema.properties.nav.properties.hideMode.enum, HIDE_MODES);
});

test('tabModel: the default tab without fields, the owner\'s mark, word and colours otherwise, unsafe images dropped', () => {
  assert.deepEqual(tabModel({}), { custom: false, icon: '', image: '', label: '', bg: '', color: '' });
  assert.equal(tabModel({ tab: { label: ' Meny ' } }).label, 'Meny');
  assert.equal(tabModel({ tab: { label: 'Meny' } }).custom, true);
  assert.equal(tabModel({ tab: { icon: 'home' } }).icon, 'home');
  assert.equal(tabModel({ tab: { image: '/media/tab.webp' } }).image, '/media/tab.webp');
  assert.equal(tabModel({ tab: { image: 'https://evil.example/x.png' } }).image, '');
  assert.equal(tabModel({ tab: { image: 'https://evil.example/x.png' } }).custom, false);
  assert.equal(tabModel({ tab: { color: '#112233' } }).bg, '#112233');
  assert.match(tabModel({ tab: { textColor: 'accent' } }).color, /accent/);
});

test('subGrouped/navClasses: columns or the flyout draw a second level as a headed group', () => {
  assert.equal(subGrouped({}), false);
  assert.equal(subGrouped({ subColumns: 1 }), false);
  assert.equal(subGrouped({ subColumns: 2 }), true);
  assert.equal(subGrouped({ subStyle: 'flyout' }), true);
  assert.equal(subGrouped({ subStyle: 'pills' }), false);
  assert.match(navClasses({ nav: { style: { subColumns: 3 } } }), /urd-nav-sub-grouped/);
  assert.doesNotMatch(navClasses({ nav: { style: { subStyle: 'card' } } }), /urd-nav-sub-grouped/);
});

test('navClasses: default layout is right', () => {
  assert.equal(navClasses({ nav: {} }), 'urd-nav urd-nav-right urd-nav-inset');
  assert.equal(navClasses({ nav: { layout: 'center' } }), 'urd-nav urd-nav-center urd-nav-inset');
});

test('navClasses: floating variant and hover style give their own classes', () => {
  assert.equal(
    navClasses({ nav: { variant: 'floating', style: { hover: 'underline' } } }),
    'urd-nav urd-nav-right urd-nav-var-floating urd-nav-hover-underline',
  );
});

test('navClasses: the defaults bar and standard give no extra classes', () => {
  assert.equal(navClasses({ nav: { variant: 'bar', style: { hover: 'standard' } } }), 'urd-nav urd-nav-right urd-nav-inset');
});

test('navClasses: lift without glow is its own hover style', () => {
  assert.equal(navClasses({ nav: { style: { hover: 'lift-plain' } } }), 'urd-nav urd-nav-right urd-nav-hover-lift-plain urd-nav-inset');
});

test('navClasses: glow only as an option on the floating pill', () => {
  assert.equal(
    navClasses({ nav: { variant: 'floating', style: { glow: true } } }),
    'urd-nav urd-nav-right urd-nav-var-floating urd-nav-glow',
  );
  // Without the glow flag: no glow; glow without floating: no effect
  assert.equal(
    navClasses({ nav: { variant: 'floating' } }),
    'urd-nav urd-nav-right urd-nav-var-floating',
  );
  assert.equal(navClasses({ nav: { style: { glow: true } } }), 'urd-nav urd-nav-right urd-nav-inset');
});

test('navSurface: without style the CSS defaults apply', () => {
  assert.deepEqual(navSurface(), {});
  assert.deepEqual(navSurface({}), {});
});

test('navSurface: theme token with opacity gives color-mix over the CSS variable', () => {
  assert.equal(
    navSurface({ bg: 'accent', bgOpacity: 0.5 }).bg,
    'color-mix(in srgb, var(--urd-pick-accent, var(--urd-color-accent)) 50%, transparent)',
  );
});

test('navSurface: the blur switch is carried both ways', () => {
  assert.equal(navSurface({ blur: true }).blur, true);
  assert.equal(navSurface({ blur: false }).blur, false);
  assert.equal(navSurface({ bg: 'accent' }).blur, undefined);
});

test('navSurface: raw color is used unchanged in the mix', () => {
  assert.equal(
    navSurface({ bg: '#102030' }).bg,
    'color-mix(in srgb, #102030 85%, transparent)',
  );
});

test('navSurface: opacity alone gives the surface token as default color', () => {
  assert.equal(
    navSurface({ bgOpacity: 1 }).bg,
    'color-mix(in srgb, var(--urd-pick-surface, var(--urd-color-surface)) 100%, transparent)',
  );
});

test('navSurface: blur off and custom text color', () => {
  const out = navSurface({ blur: false, textColor: 'text' });
  assert.equal(out.blur, false);
  assert.equal(out.color, 'var(--urd-pick-text, var(--urd-color-text))');
  assert.equal(out.bg, undefined);
});

test('navSurface: background image gets the default veil over it', () => {
  assert.equal(
    navSurface({ image: '/media/meny-abc.webp' }).bg,
    'linear-gradient(color-mix(in srgb, var(--urd-pick-surface, var(--urd-color-surface)) 85%, transparent), '
      + 'color-mix(in srgb, var(--urd-pick-surface, var(--urd-color-surface)) 85%, transparent)), '
      + 'url("/media/meny-abc.webp") 50% 50% / cover',
  );
});

test('navSurface: image strength below 1 gives its own tint layer under the veil', () => {
  const bg = navSurface({ image: '/media/meny-abc.webp', imageOpacity: 0.4 }).bg;
  // The tint layer uses the background color at 60% (1 - 0.4) opacity
  assert.ok(bg.includes('color-mix(in srgb, var(--urd-pick-surface, var(--urd-color-surface)) 60%, transparent)'));
  // Full strength gives NO extra layer (two gradients would double the veil)
  const full = navSurface({ image: '/media/meny-abc.webp', imageOpacity: 1 }).bg;
  assert.equal(full.split('linear-gradient').length - 1, 1);
});

test('navSurface: vertical image crop is clamped to 0-100', () => {
  assert.ok(navSurface({ image: '/media/m.webp', imageY: 20 }).bg.endsWith('url("/media/m.webp") 50% 20% / cover'));
  assert.ok(navSurface({ image: '/media/m.webp', imageY: 150 }).bg.endsWith('50% 100% / cover'));
  assert.ok(navSurface({ image: '/media/m.webp', imageY: -5 }).bg.endsWith('50% 0% / cover'));
});

test('navSurface: invalid image is ignored (guard against url() breakouts and external hosts)', () => {
  // Unencoded SVG data URL with characters that would break url("...")
  const svg = 'data:image/svg+xml,<svg xmlns="http://x"></svg>';
  assert.equal(navSurface({ image: svg }).bg, undefined);
  // External URL is not let into the CSS
  assert.equal(navSurface({ image: 'https://evil.example/x.png' }).bg, undefined);
  // The veil survives even when the image is discarded
  assert.equal(
    navSurface({ image: svg, bg: 'accent', bgOpacity: 0.4 }).bg,
    'color-mix(in srgb, var(--urd-pick-accent, var(--urd-color-accent)) 40%, transparent)',
  );
});

test('navSurface: image with custom color and opacity in the veil', () => {
  assert.equal(
    navSurface({ image: 'data:image/webp;base64,AA==', bg: 'accent', bgOpacity: 0.3 }).bg,
    'linear-gradient(color-mix(in srgb, var(--urd-pick-accent, var(--urd-color-accent)) 30%, transparent), '
      + 'color-mix(in srgb, var(--urd-pick-accent, var(--urd-color-accent)) 30%, transparent)), '
      + 'url("data:image/webp;base64,AA==") 50% 50% / cover',
  );
});

test('navClasses: pill without top gap gets the flush class', () => {
  assert.equal(
    navClasses({ nav: { variant: 'floating', style: { topGap: false } } }),
    'urd-nav urd-nav-right urd-nav-var-floating urd-nav-flush',
  );
  // topGap outside floating has no effect
  assert.equal(navClasses({ nav: { style: { topGap: false } } }), 'urd-nav urd-nav-right urd-nav-inset');
});

test('hostClasses: the variants control the host and body classes', () => {
  assert.deepEqual(hostClasses({ nav: {} }), { host: [], body: [] });
  assert.deepEqual(hostClasses({ nav: { variant: 'floating' } }), { host: ['urd-nav-float'], body: [] });
  assert.deepEqual(hostClasses({ nav: { variant: 'side-left' } }),
    { host: ['urd-nav-side-host', 'urd-nav-side-host-left'], body: ['urd-side-left'] });
  assert.deepEqual(hostClasses({ nav: { variant: 'side-right' } }),
    { host: ['urd-nav-side-host', 'urd-nav-side-host-right'], body: ['urd-side-right'] });
});

test('hostClasses: transparent at the top is a host class for bar and floating, never the column', () => {
  const style = { atTop: 'clear' };
  assert.deepEqual(hostClasses({ nav: { style } }), { host: ['urd-nav-clear'], body: [] });
  assert.deepEqual(hostClasses({ nav: { overlay: true, style } }), { host: ['urd-nav-overlay', 'urd-nav-clear'], body: [] });
  assert.deepEqual(hostClasses({ nav: { variant: 'floating-tab', style } }), { host: ['urd-nav-float', 'urd-nav-clear'], body: [] });
  assert.deepEqual(hostClasses({ nav: { variant: 'side-left', style } }),
    { host: ['urd-nav-side-host', 'urd-nav-side-host-left'], body: ['urd-side-left'] });
  // Any other value, or none, leaves the surface always drawn.
  assert.deepEqual(hostClasses({ nav: { style: { atTop: 'solid' } } }), { host: [], body: [] });
});

test('hostClasses: overlay applies only to bar, not floating/side', () => {
  // Bar (default) with overlay: the host is taken out of the flow.
  assert.deepEqual(hostClasses({ nav: { overlay: true } }), { host: ['urd-nav-overlay'], body: [] });
  // Floating and side already sit outside the flow: the overlay flag adds no class.
  assert.deepEqual(hostClasses({ nav: { variant: 'floating', overlay: true } }), { host: ['urd-nav-float'], body: [] });
  assert.deepEqual(hostClasses({ nav: { variant: 'side-left', overlay: true } }),
    { host: ['urd-nav-side-host', 'urd-nav-side-host-left'], body: ['urd-side-left'] });
  // Without the flag: no overlay.
  assert.deepEqual(hostClasses({ nav: { overlay: false } }), { host: [], body: [] });
});

test('navClasses/hostClasses: the square variant is floating without rounding', () => {
  assert.equal(
    navClasses({ nav: { variant: 'floating-square', style: { glow: true } } }),
    'urd-nav urd-nav-right urd-nav-var-floating urd-nav-square urd-nav-glow',
  );
  assert.deepEqual(hostClasses({ nav: { variant: 'floating-square' } }), { host: ['urd-nav-float'], body: [] });
});

test('navClasses/hostClasses: the tab variant is floating with only the lower corners rounded', () => {
  assert.equal(
    navClasses({ nav: { variant: 'floating-tab' } }),
    'urd-nav urd-nav-right urd-nav-var-floating urd-nav-tab',
  );
  // Glow/gap are inherited from the floating base, as for pill and square.
  assert.equal(
    navClasses({ nav: { variant: 'floating-tab', style: { glow: true, topGap: false } } }),
    'urd-nav urd-nav-right urd-nav-var-floating urd-nav-tab urd-nav-glow urd-nav-flush',
  );
  assert.deepEqual(hostClasses({ nav: { variant: 'floating-tab' } }), { host: ['urd-nav-float'], body: [] });
});

test('navClasses: size gives a class only outside the default (md)', () => {
  assert.equal(navClasses({ nav: { style: { size: 'sm' } } }), 'urd-nav urd-nav-right urd-nav-size-sm urd-nav-inset');
  assert.equal(navClasses({ nav: { style: { size: 'xl' } } }), 'urd-nav urd-nav-right urd-nav-size-xl urd-nav-inset');
  assert.equal(navClasses({ nav: { style: { size: 'md' } } }), 'urd-nav urd-nav-right urd-nav-inset');
  // Free-form strings are allowlisted away - class names are never built from raw data
  assert.equal(navClasses({ nav: { style: { size: 'evil injection' } } }), 'urd-nav urd-nav-right urd-nav-inset');
});

test('navClasses: text alignment and submenu design give allowlisted classes', () => {
  assert.equal(navClasses({ nav: { style: { sideAlign: 'center' } } }), 'urd-nav urd-nav-right urd-nav-salign-center urd-nav-inset');
  assert.equal(navClasses({ nav: { style: { sideAlign: 'left' } } }), 'urd-nav urd-nav-right urd-nav-inset');
  assert.equal(navClasses({ nav: { style: { subStyle: 'flyout' } } }), 'urd-nav urd-nav-right urd-nav-sub-flyout urd-nav-sub-grouped urd-nav-inset');
  assert.equal(navClasses({ nav: { style: { subStyle: 'card' } } }), 'urd-nav urd-nav-right urd-nav-inset');
  assert.equal(navClasses({ nav: { style: { subStyle: 'x"y' } } }), 'urd-nav urd-nav-right urd-nav-inset');
});

test('navClasses: column placement is its own field with top as the default', () => {
  assert.equal(navClasses({ nav: { style: { sidePlacement: 'middle' } } }), 'urd-nav urd-nav-right urd-nav-splace-middle urd-nav-inset');
  assert.equal(navClasses({ nav: { style: { sidePlacement: 'bottom' } } }), 'urd-nav urd-nav-right urd-nav-splace-bottom urd-nav-inset');
  assert.equal(navClasses({ nav: { style: { sidePlacement: 'top' } } }), 'urd-nav urd-nav-right urd-nav-inset');
  // layout does not affect the column's vertical placement; older sites
  // with layout: left therefore get top as the default, not bottom
  assert.equal(navClasses({ nav: { layout: 'left', style: {} } }), 'urd-nav urd-nav-left urd-nav-inset');
  assert.equal(navClasses({ nav: { style: { sidePlacement: 'evil injection' } } }), 'urd-nav urd-nav-right urd-nav-inset');
});

test('navSurface: horizontal image crop is clamped to 0-100', () => {
  assert.ok(navSurface({ image: '/media/m.webp', imageX: 20 }).bg.endsWith('url("/media/m.webp") 20% 50% / cover'));
  assert.ok(navSurface({ image: '/media/m.webp', imageX: 150 }).bg.endsWith('100% 50% / cover'));
  assert.ok(navSurface({ image: '/media/m.webp', imageX: -5, imageY: 80 }).bg.endsWith('0% 80% / cover'));
});

test('navSubSurface: the submenu gets only the veil, never the image, by default', () => {
  // Without style: the CSS default applies (undefined)
  assert.equal(navSubSurface(), undefined);
  assert.equal(navSubSurface({ image: '/media/m.webp' }), undefined);
  // With custom colors: the veil alone
  assert.equal(
    navSubSurface({ image: '/media/m.webp', bg: 'accent', bgOpacity: 0.4 }),
    'color-mix(in srgb, var(--urd-pick-accent, var(--urd-color-accent)) 40%, transparent)',
  );
  // subImage: true gives the full background with the image layers
  const withImage = navSubSurface({ image: '/media/m.webp', subImage: true });
  assert.ok(withImage.includes('url("/media/m.webp")'));
  // An invalid image does not slip through even with subImage
  assert.equal(navSubSurface({ image: 'https://evil.example/x.png', subImage: true }), undefined);
});

test('navLayerVeil: the color layers are flattened to one veil, image/gradient kept out', () => {
  // Without color layers: null, the CSS default applies
  assert.equal(navLayerVeil(), null);
  assert.equal(navLayerVeil([]), null);
  assert.equal(navLayerVeil([{ type: 'gradient', props: {} }, { type: 'image', props: {} }]), null);
  // One color layer with strength: the veil with the layer's opacity
  assert.equal(
    navLayerVeil([{ type: 'color', props: { value: 'surface', opacity: 0.45 } }]),
    'color-mix(in srgb, var(--urd-pick-surface, var(--urd-color-surface)) 45%, transparent)',
  );
  // Multiple color layers are mixed in paint order (later layers over earlier)
  assert.equal(
    navLayerVeil([
      { type: 'color', props: { value: 'bg', opacity: 1 } },
      { type: 'gradient', props: {} },
      { type: 'color', props: { value: 'accent', opacity: 0.2 } },
    ]),
    'color-mix(in srgb, var(--urd-pick-accent, var(--urd-color-accent)) 20%, color-mix(in srgb, var(--urd-pick-bg, var(--urd-color-bg)) 100%, transparent))',
  );
  // Strength 0 and missing props are tolerated (opacity without value = 1, value without color = bg)
  assert.equal(navLayerVeil([{ type: 'color', props: { value: 'text', opacity: 0 } }]), null);
  assert.equal(navLayerVeil([{ type: 'color' }]), 'color-mix(in srgb, var(--urd-pick-bg, var(--urd-color-bg)) 100%, transparent)');
});

test('clampSideWidth: clamped to 180-400, garbage gives the default 250', () => {
  assert.equal(clampSideWidth(300), 300);
  assert.equal(clampSideWidth(100), 180);
  assert.equal(clampSideWidth(900), 400);
  assert.equal(clampSideWidth(249.6), 250);
  assert.equal(clampSideWidth(undefined), 250);
  assert.equal(clampSideWidth('tull'), 250);
});

test('navScrollState: without a mode the menu is always normal and visible', () => {
  assert.deepEqual(navScrollState(undefined, 0, 500, true), { compact: false, hidden: false, scrolled: true, anchor: 500 });
  assert.deepEqual(navScrollState('tull', 0, 500, true), { compact: false, hidden: false, scrolled: true, anchor: 500 });
});

test('navScrollState: scrolled says whether the page has left the top zone, in every mode', () => {
  assert.equal(navScrollState(undefined, 0, 80, false).scrolled, false);
  assert.equal(navScrollState(undefined, 0, 81, false).scrolled, true);
  assert.equal(navScrollState('hide', 200, 100, true).scrolled, true);
  assert.equal(navScrollState('hide', 200, 10, true).scrolled, false);
});

test('navScrollState: shrink is compact only after the top zone', () => {
  assert.deepEqual(navScrollState('shrink', 0, 40, false), { compact: false, hidden: false, scrolled: false, anchor: 40 });
  assert.deepEqual(navScrollState('shrink', 40, 200, false), { compact: true, hidden: false, scrolled: true, anchor: 200 });
  // Shrink never hides, regardless of direction.
  assert.equal(navScrollState('shrink', 500, 300, false).hidden, false);
});

test('navScrollState: hide hides on scroll down and shows on scroll up', () => {
  assert.deepEqual(navScrollState('hide', 100, 200, false), { compact: false, hidden: true, scrolled: true, anchor: 200 });
  assert.deepEqual(navScrollState('hide', 200, 100, true), { compact: false, hidden: false, scrolled: true, anchor: 100 });
});

test('navScrollState: hide is always visible in the top zone', () => {
  assert.deepEqual(navScrollState('hide', 200, 50, true), { compact: false, hidden: false, scrolled: false, anchor: 50 });
  assert.deepEqual(navScrollState('hide', 0, 0, true), { compact: false, hidden: false, scrolled: false, anchor: 0 });
});

test('navScrollState: small movements below the jitter guard keep the state', () => {
  assert.equal(navScrollState('hide', 200, 202, true).hidden, true);
  assert.equal(navScrollState('hide', 200, 198, false).hidden, false);
});

test('navScrollState: hiding asks for a real travel down, showing for a short one up', () => {
  // Measured from the anchor: 95 px down keeps the menu, 96 takes it away.
  assert.equal(navScrollState('hide', 200, 295, false).hidden, false);
  assert.equal(navScrollState('hide', 200, 296, false).hidden, true);
  // Back up again: 15 px is not enough, 16 is.
  assert.equal(navScrollState('hide', 300, 285, true).hidden, true);
  assert.equal(navScrollState('hide', 300, 284, true).hidden, false);
});

test('navScrollState: the anchor follows the furthest point in the current direction', () => {
  // Hidden and going deeper: the anchor follows, so the way back is always
  // measured from where the page turned.
  assert.deepEqual(navScrollState('hide', 300, 900, true), { compact: false, hidden: true, scrolled: true, anchor: 900 });
  // A short scroll up from there brings it back, however far down the page is.
  assert.equal(navScrollState('hide', 900, 884, true).hidden, false);
  // Visible and going up: the anchor follows the page up, so the next
  // hide is measured from the highest point reached.
  assert.deepEqual(navScrollState('hide', 500, 300, false), { compact: false, hidden: false, scrolled: true, anchor: 300 });
  assert.equal(navScrollState('hide', 300, 395, false).hidden, false);
  assert.equal(navScrollState('hide', 300, 396, false).hidden, true);
  // Between the two thresholds nothing moves, and the anchor stays put.
  assert.deepEqual(navScrollState('hide', 300, 350, false), { compact: false, hidden: false, scrolled: true, anchor: 300 });
});

test('navClasses: inset only for the top bar, and on unless boolean false', () => {
  const site = (nav) => ({ nav: { items: [], ...nav } });
  assert.ok(navClasses(site({ style: { inset: true } })).includes('urd-nav-inset'));
  assert.ok(navClasses(site({ variant: 'bar', style: { inset: true } })).includes('urd-nav-inset'));
  assert.ok(!navClasses(site({ variant: 'floating', style: { inset: true } })).includes('urd-nav-inset'));
  assert.ok(!navClasses(site({ variant: 'side-left', style: { inset: true } })).includes('urd-nav-inset'));
  // The default since schemaVersion 4: an omitted field, and anything that
  // is not the boolean false, insets the bar.
  assert.ok(navClasses(site({ style: { inset: 'yes' } })).includes('urd-nav-inset'));
  assert.ok(navClasses(site({})).includes('urd-nav-inset'));
  assert.ok(!navClasses(site({ style: { inset: false } })).includes('urd-nav-inset'));
  assert.ok(!navClasses(site({ variant: 'floating' })).includes('urd-nav-inset'));
});

test('navClasses: the logo shrink class only on boolean true', () => {
  const site = (style) => ({ nav: { items: [], style } });
  assert.ok(navClasses(site({ shrinkLogo: true })).includes('urd-nav-shrink-logo'));
  assert.ok(!navClasses(site({ shrinkLogo: 'true' })).includes('urd-nav-shrink-logo'));
  assert.ok(!navClasses(site({})).includes('urd-nav-shrink-logo'));
});

test('navClasses: border side and shadow strength are allowlisted, the shadow is bar-only', () => {
  const site = (nav) => ({ nav: { items: [], ...nav } });
  assert.ok(navClasses(site({ style: { border: { side: 'bottom' } } })).includes('urd-nav-border-bottom'));
  assert.ok(navClasses(site({ variant: 'floating', style: { border: { side: 'all', width: 2 } } })).includes('urd-nav-border-all'));
  assert.ok(!navClasses(site({ style: { border: { side: 'left' } } })).includes('urd-nav-border-'));
  assert.ok(!navClasses(site({ style: { border: 'bottom' } })).includes('urd-nav-border-'));
  assert.ok(!navClasses(site({ variant: 'side-left', style: { border: { side: 'bottom' } } })).includes('urd-nav-border-'));
  assert.ok(!navClasses(site({ variant: 'side-right', style: { border: { side: 'all' } } })).includes('urd-nav-border-'));
  assert.ok(navClasses(site({ style: { shadow: 'soft' } })).includes('urd-nav-shadow-soft'));
  assert.ok(navClasses(site({ variant: 'bar', style: { shadow: 'strong' } })).includes('urd-nav-shadow-strong'));
  assert.ok(!navClasses(site({ variant: 'floating', style: { shadow: 'soft' } })).includes('urd-nav-shadow-'));
  assert.ok(!navClasses(site({ style: { shadow: 'huge' } })).includes('urd-nav-shadow-'));
  assert.equal(clampBorderWidth(3), 3);
  assert.equal(clampBorderWidth(0), 1);
  assert.equal(clampBorderWidth(99), 8);
  assert.equal(clampBorderWidth('tull'), 1);
});

test('navSizeVars: an empty style gives empty vars and the default logo size', () => {
  assert.deepEqual(navSizeVars(), { vars: {}, logoSize: 32, logoTextSize: undefined });
  assert.deepEqual(navSizeVars({}, {}, { mobile: true }), { vars: {}, logoSize: 32, logoTextSize: undefined });
  assert.deepEqual(navSizeVars(null, null).vars, {});
});

test('navSizeVars: every field lands in its variable, clamped at both ends', () => {
  const full = navSizeVars({ padY: 12, textSize: 18, padX: 40, gap: 8, pillWidth: 900, shrinkTo: 0.6 }, { size: 48 });
  assert.deepEqual(full.vars, {
    '--urd-nav-pad-y': '12px',
    '--urd-nav-pad-x': '40px',
    '--urd-nav-gap': '8px',
    '--urd-nav-pill-w': '900px',
    '--urd-nav-shrink-to': '0.6',
    '--urd-nav-text-size': '18px',
  });
  assert.equal(full.logoSize, 48);
  const high = navSizeVars({ padY: 999, textSize: 99, padX: 999, gap: 999, pillWidth: 99999, shrinkTo: 5 }, { size: 999 });
  assert.equal(high.vars['--urd-nav-pad-y'], `${NAV_SIZE_BOUNDS.padY[1]}px`);
  assert.equal(high.vars['--urd-nav-pad-x'], `${NAV_SIZE_BOUNDS.padX[1]}px`);
  assert.equal(high.vars['--urd-nav-gap'], `${NAV_SIZE_BOUNDS.gap[1]}px`);
  assert.equal(high.vars['--urd-nav-pill-w'], `${NAV_SIZE_BOUNDS.pillWidth[1]}px`);
  assert.equal(high.vars['--urd-nav-shrink-to'], String(NAV_SIZE_BOUNDS.shrinkTo[1]));
  assert.equal(high.vars['--urd-nav-text-size'], `${NAV_SIZE_BOUNDS.textSize[1]}px`);
  assert.equal(high.logoSize, NAV_SIZE_BOUNDS.logoSize[1]);
  const low = navSizeVars({ padY: -3, textSize: 1, padX: -1, gap: -1, pillWidth: 10, shrinkTo: 0 }, { size: 1 });
  assert.equal(low.vars['--urd-nav-pad-y'], '0px');
  assert.equal(low.vars['--urd-nav-pill-w'], `${NAV_SIZE_BOUNDS.pillWidth[0]}px`);
  assert.equal(low.vars['--urd-nav-shrink-to'], String(NAV_SIZE_BOUNDS.shrinkTo[0]));
  assert.equal(low.vars['--urd-nav-text-size'], `${NAV_SIZE_BOUNDS.textSize[0]}px`);
  assert.equal(low.logoSize, NAV_SIZE_BOUNDS.logoSize[0]);
  // Garbage (deliberately Norwegian) is ignored, never written as a variable.
  assert.deepEqual(navSizeVars({ padY: 'tull', textSize: '', pillWidth: 'bred' }).vars, {});
});

test('navSizeVars: the shrink duration is a clamped ms variable, omitted when empty', () => {
  assert.equal(navSizeVars({ shrinkMs: 400 }).vars['--urd-nav-shrink-ms'], '400ms');
  assert.equal(navSizeVars({ shrinkMs: 9999 }).vars['--urd-nav-shrink-ms'], `${NAV_SIZE_BOUNDS.shrinkMs[1]}ms`);
  assert.equal(navSizeVars({ shrinkMs: -50 }).vars['--urd-nav-shrink-ms'], '0ms');
  assert.equal('--urd-nav-shrink-ms' in navSizeVars({}).vars, false);
  assert.equal('--urd-nav-shrink-ms' in navSizeVars({ shrinkMs: 'sakte' }).vars, false);
});

test('navScrollState: the shrink has its own distance, the top zone when unset', () => {
  const at = (y, shrinkAt) => navScrollState('shrink', 0, y, false, { shrinkAt }).compact;
  assert.equal(at(80, undefined), false);
  assert.equal(at(81, undefined), true);
  assert.equal(at(200, 240), false);
  assert.equal(at(241, 240), true);
  // Zero shrinks from the first pixel; an out-of-range value is clamped.
  assert.equal(at(1, 0), true);
  assert.equal(at(401, 9999), true, 'clamped to the upper bound');
  assert.equal(at(50, 'straks'), false, 'garbage falls back to the top zone');
  assert.equal(at(200, 'straks'), true);
});

test('navSizeVars: the rounding is a clamped px variable, omitted when empty', () => {
  assert.equal(navSizeVars({ radius: 24 }).vars['--urd-nav-radius'], '24px');
  assert.equal(navSizeVars({ radius: 200 }).vars['--urd-nav-radius'], '64px');
  assert.equal(navSizeVars({ radius: -3 }).vars['--urd-nav-radius'], '0px');
  assert.equal('--urd-nav-radius' in navSizeVars({}).vars, false);
  assert.equal('--urd-nav-radius' in navSizeVars({ radius: '' }).vars, false);
});

test('navSizeVars: the pill width is a px value or the content width, never at the breakpoint', () => {
  assert.equal(navSizeVars({ pillWidth: 'content' }).vars['--urd-nav-pill-w'], 'min(var(--urd-canvas-w, 100%), calc(100% - 2 * var(--urd-canvas-gutter-desktop, 0px)))');
  assert.equal(navSizeVars({ pillWidth: 'content' }, {}, { mobile: true }).vars['--urd-nav-pill-w'], undefined);
  assert.equal(navSizeVars({ pillWidth: 1200 }, {}, { mobile: true }).vars['--urd-nav-pill-w'], undefined);
  assert.equal(navSizeVars({ pillWidth: 'wide' }).vars['--urd-nav-pill-w'], undefined);
});

// The schema is what the panel writes against and effectiveNav is what the
// engine reads; a key in one and not the other is a setting that silently
// does nothing.
test('effectiveNav: the schema and the engine agree on which keys the phone may override', async () => {
  const { readFileSync } = await import('node:fs');
  const schema = JSON.parse(readFileSync(new URL('../schema/site.schema.json', import.meta.url), 'utf-8'));
  const inSchema = Object.keys(schema.properties.nav.properties.style.properties.mobile.properties).sort();
  // padY and textSize are resolved by navSizeVars, logo and press by navClasses, the rest by effectiveNav.
  const handled = ['padY', 'textSize', 'size', 'layout', 'inset', 'overlay', 'tools', 'border', 'logo', 'press'].sort();
  assert.deepEqual(inSchema, handled);
  const nav = { items: [], style: { mobile: Object.fromEntries(inSchema.map((k) => [k, k === 'border' ? { side: 'none' } : k === 'tools' ? { side: 'start' } : 'x'])) } };
  const m = effectiveNav(nav, { mobile: true });
  for (const key of ['size', 'inset', 'overlay', 'tools', 'border']) {
    const where = key === 'overlay' ? m : m.style;
    assert.notEqual(where[key], undefined, `${key} is not read by effectiveNav`);
  }
  assert.notEqual(m.layout, undefined);
});

test('effectiveNav: the mobile overrides replace only the keys they name', () => {
  const nav = {
    layout: 'left', overlay: false, items: [],
    style: { size: 'lg', inset: true, hover: 'underline', tools: { side: 'end' }, border: { side: 'bottom', width: 3 },
      mobile: { size: 'sm', layout: 'center', border: { side: 'none' } } },
  };
  // Above the breakpoint nothing is merged, and the object is the one given.
  assert.equal(effectiveNav(nav, { mobile: false }), nav);
  assert.equal(effectiveNav(nav), nav);
  const m = effectiveNav(nav, { mobile: true });
  assert.equal(m.style.size, 'sm');
  assert.equal(m.layout, 'center');
  assert.deepEqual(m.style.border, { side: 'none' });
  assert.equal(m.style.inset, true, 'a key the override does not name keeps the desktop value');
  assert.equal(m.style.hover, 'underline');
  assert.deepEqual(m.style.tools, { side: 'end' });
  assert.equal(m.overlay, false, 'overlay is only replaced when the override names it');
  assert.notEqual(m, nav, 'the original is never mutated');
  assert.equal(nav.style.size, 'lg');
});

test('effectiveNav: a missing or malformed override leaves the nav alone', () => {
  const nav = { items: [], style: { size: 'lg' } };
  assert.equal(effectiveNav(nav, { mobile: true }), nav);
  assert.equal(effectiveNav({ items: [], style: { size: 'lg', mobile: 'tull' } }, { mobile: true }).style.size, 'lg');
  assert.equal(effectiveNav({ items: [] }, { mobile: true }).style, undefined);
});

test('effectiveNav: the resolved nav is what navClasses reads at the breakpoint', () => {
  const nav = { items: [], layout: 'left', style: { size: 'lg', border: { side: 'bottom' }, mobile: { size: 'sm', border: { side: 'none' } } } };
  const desktop = navClasses({ nav: effectiveNav(nav, { mobile: false }) });
  const mobile = navClasses({ nav: effectiveNav(nav, { mobile: true }) });
  assert.ok(desktop.includes('urd-nav-size-lg') && desktop.includes('urd-nav-border-bottom'));
  assert.ok(mobile.includes('urd-nav-size-sm'), mobile);
  assert.ok(!mobile.includes('urd-nav-border'), 'side none removes the border on mobile only');
});

test('navSizeVars: the mobile overrides are chosen at the breakpoint and fall back to desktop', () => {
  const style = { padY: 20, textSize: 18, padX: 30, mobile: { padY: 6, textSize: 15 } };
  const logo = { size: 48, mobileSize: 28 };
  const desktop = navSizeVars(style, logo, { mobile: false });
  assert.equal(desktop.vars['--urd-nav-pad-y'], '20px');
  assert.equal(desktop.vars['--urd-nav-text-size'], '18px');
  assert.equal(desktop.logoSize, 48);
  const mobile = navSizeVars(style, logo, { mobile: true });
  assert.equal(mobile.vars['--urd-nav-pad-y'], '6px');
  assert.equal(mobile.vars['--urd-nav-pad-x'], '30px', 'the side padding has no mobile override');
  assert.equal(mobile.vars['--urd-nav-text-size'], '15px');
  assert.equal(mobile.logoSize, 28);
  const partial = navSizeVars({ padY: 20, mobile: { textSize: 14 } }, { size: 40 }, { mobile: true });
  assert.equal(partial.vars['--urd-nav-pad-y'], '20px', 'a missing mobile field falls back to desktop');
  assert.equal(partial.vars['--urd-nav-text-size'], '14px');
  assert.equal(partial.logoSize, 40);
  assert.equal(navSizeVars({ mobile: 'tull' }, {}, { mobile: true }).vars['--urd-nav-pad-y'], undefined);
});

test('subOpenMode: hover by default, stay keeps hover opening only, click disables hover', () => {
  assert.deepEqual(subOpenMode(), { hoverOpens: true, hoverCloses: true });
  assert.deepEqual(subOpenMode({}), { hoverOpens: true, hoverCloses: true });
  assert.deepEqual(subOpenMode({ subOpen: 'hover' }), { hoverOpens: true, hoverCloses: true });
  assert.deepEqual(subOpenMode({ subOpen: 'stay' }), { hoverOpens: true, hoverCloses: false });
  assert.deepEqual(subOpenMode({ subOpen: 'click' }), { hoverOpens: false, hoverCloses: false });
  assert.deepEqual(subOpenMode({ subOpen: 'nonsense' }), { hoverOpens: true, hoverCloses: true });
});

test('base.css: the underline hover is revealed with clip-path, and the clear surface hides the surface until scrolled', async () => {
  const css = readStyles();
  const underline = css.slice(css.indexOf('.urd-nav-hover-underline .urd-nav-list a::after'), css.indexOf('.urd-nav-hover-pill'));
  assert.match(underline, /clip-path: inset\(0 100% 0 0\)/);
  assert.match(underline, /clip-path: inset\(0\)/);
  assert.doesNotMatch(underline, /scaleX/);
  assert.match(css, /\.urd-nav-clear:not\(\.urd-nav-scrolled\) \.urd-nav \{[^}]*background: transparent/);
  assert.match(css, /\.urd-nav-var-floating \{[^}]*border-radius: var\(--urd-nav-radius, 999px\)/);
});

test('mobileMenuMode: sheet is the only alternative to the dropdown', () => {
  assert.equal(mobileMenuMode(), 'dropdown');
  assert.equal(mobileMenuMode({}), 'dropdown');
  assert.equal(mobileMenuMode({ mobileMenu: 'dropdown' }), 'dropdown');
  assert.equal(mobileMenuMode({ mobileMenu: 'sheet' }), 'sheet');
  // Unknown values never reach the DOM as a mode.
  assert.equal(mobileMenuMode({ mobileMenu: 'drawer' }), 'dropdown');
  assert.equal(mobileMenuMode(undefined), 'dropdown');
});

test('mobileSubMode: collapsed is the default, expanded the alternative', () => {
  assert.equal(mobileSubMode(), 'collapsed');
  assert.equal(mobileSubMode({ mobileSubs: 'collapsed' }), 'collapsed');
  assert.equal(mobileSubMode({ mobileSubs: 'expanded' }), 'expanded');
  assert.equal(mobileSubMode({ mobileSubs: 'tap' }), 'collapsed');
});

test('phoneMenuModel: left text, the arrow and the tools in the bar are the defaults, unknown values fall back to them', () => {
  assert.deepEqual(phoneMenuModel(), { align: 'left', arrow: true, barTools: true });
  assert.deepEqual(phoneMenuModel({ mobileAlign: 'justify', mobileSubArrow: 'no', sheetBarTools: 0 }), { align: 'left', arrow: true, barTools: true });
  for (const align of MOBILE_ALIGNS) assert.equal(phoneMenuModel({ mobileAlign: align }).align, align);
  assert.equal(phoneMenuModel({ mobileSubArrow: false }).arrow, false);
  assert.equal(MOBILE_ALIGNS[0], 'left');
});

test('navClasses: the phone\'s own placement places the burger and its buttons at the breakpoint alone, and the edge needs no class', () => {
  const site = (layout) => ({ nav: { style: { mobile: { layout } } } });
  assert.equal(navClasses(site('left'), { mobile: true }), 'urd-nav urd-nav-right urd-nav-inset urd-nav-mplace-left');
  assert.equal(navClasses(site('center'), { mobile: true }), 'urd-nav urd-nav-right urd-nav-inset urd-nav-mplace-center');
  assert.equal(navClasses(site('right'), { mobile: true }), 'urd-nav urd-nav-right urd-nav-inset');
  assert.equal(navClasses(site('left')), 'urd-nav urd-nav-right urd-nav-inset');
  assert.equal(navClasses(site('middle'), { mobile: true }), 'urd-nav urd-nav-right urd-nav-inset');
});

test('phoneMenuModel: the tools leave the bar only beside the full-screen menu, which has a foot to take them', () => {
  assert.equal(phoneMenuModel({ mobileMenu: 'sheet', sheetBarTools: false }).barTools, false);
  assert.equal(phoneMenuModel({ sheetBarTools: false }).barTools, true);
  assert.equal(phoneMenuModel({ mobileMenu: 'dropdown', sheetBarTools: false }).barTools, true);
});

test('navClasses: the phone menu\'s alignment, arrow and bare bar give their classes at every width, and a nav without them none', () => {
  const site = (style) => ({ nav: { style } });
  assert.equal(navClasses(site({})), 'urd-nav urd-nav-right urd-nav-inset');
  assert.equal(navClasses(site({ mobileAlign: 'left', mobileSubArrow: true, sheetBarTools: true })), 'urd-nav urd-nav-right urd-nav-inset');
  assert.equal(navClasses(site({ mobileAlign: 'center' })), 'urd-nav urd-nav-right urd-nav-inset urd-nav-malign-center');
  assert.equal(navClasses(site({ mobileAlign: 'right' }), { mobile: true }), 'urd-nav urd-nav-right urd-nav-inset urd-nav-malign-right');
  assert.equal(navClasses(site({ mobileSubArrow: false })), 'urd-nav urd-nav-right urd-nav-inset urd-nav-msub-arrow-off');
  assert.equal(navClasses(site({ mobileMenu: 'sheet', sheetBarTools: false })), 'urd-nav urd-nav-right urd-nav-inset urd-nav-sheet-bar-bare');
  assert.equal(navClasses(site({ sheetBarTools: false })), 'urd-nav urd-nav-right urd-nav-inset');
  assert.equal(navClasses(site({ mobileAlign: 'center" onclick="x' })), 'urd-nav urd-nav-right urd-nav-inset');
});

test('sheetMotion: the six entrances are allowlisted, the slide from the top is the default', () => {
  assert.equal(sheetMotion(), 'top');
  for (const m of SHEET_MOTIONS) assert.equal(sheetMotion({ sheetMotion: m }), m);
  assert.equal(sheetMotion({ sheetMotion: 'spin' }), 'top');
  assert.equal(SHEET_MOTIONS[0], 'top');
});

test('navClasses: the tool cluster at the start is a class, end is the default', () => {
  assert.ok(navClasses({ nav: { style: { tools: { side: 'start' } } } }).includes('urd-nav-tools-start'));
  assert.ok(!navClasses({ nav: { style: { tools: { side: 'end' } } } }).includes('urd-nav-tools-start'));
  assert.ok(!navClasses({ nav: {} }).includes('urd-nav-tools-start'));
});

test('announcementModel: null unless shown with text, defaults otherwise', () => {
  assert.equal(announcementModel(undefined), null);
  assert.equal(announcementModel({ show: true, text: '   ' }), null);
  assert.equal(announcementModel({ text: 'Open late' }), null);
  assert.deepEqual(announcementModel({ show: true, text: ' Open late ' }),
    { text: 'Open late', href: null, link: null, sticky: true, dismiss: true, followNav: false, place: 'nav', bg: '', color: '' });
});

test('announcementModel: followNav is off unless set true, so the strip stays while the menu hides', () => {
  assert.equal(announcementModel({ show: true, text: 'x' }).followNav, false);
  assert.equal(announcementModel({ show: true, text: 'x', followNav: false }).followNav, false);
  assert.equal(announcementModel({ show: true, text: 'x', followNav: 'yes' }).followNav, false);
  assert.equal(announcementModel({ show: true, text: 'x', followNav: true }).followNav, true);
});

test('hostClasses: the column carries its submenu mode, the arrow and the tools alignment', () => {
  const side = (style) => hostClasses({ nav: { variant: 'side-left', style } }).host;
  assert.deepEqual(side({}), ['urd-nav-side-host', 'urd-nav-side-host-left']);
  assert.deepEqual(side({ sideSubs: 'expanded' }), ['urd-nav-side-host', 'urd-nav-side-host-left', 'urd-nav-side-subs-open']);
  assert.deepEqual(side({ sideSubs: 'expanded', sideSubArrow: true, tools: { align: 'spread' } }),
    ['urd-nav-side-host', 'urd-nav-side-host-left', 'urd-nav-side-subs-open', 'urd-nav-side-sub-arrow', 'urd-nav-tools-align-spread']);
  assert.deepEqual(side({ sideSubArrow: true, tools: { align: 'sideways' } }), ['urd-nav-side-host', 'urd-nav-side-host-left', 'urd-nav-side-sub-arrow']);
  assert.deepEqual(hostClasses({ nav: { variant: 'bar', style: { sideSubs: 'expanded', tools: { align: 'end' } } } }).host, []);
  assert.equal(sideSubMode({ sideSubs: 'expanded' }), 'expanded');
  assert.equal(sideSubMode({}), 'collapsed');
  assert.deepEqual(TOOLS_ALIGNS, ['start', 'center', 'end', 'spread']);
});

test('announcementModel: place is nav, page or content, anything else nav', () => {
  assert.equal(announcementModel({ show: true, text: 'x' }).place, 'nav');
  assert.equal(announcementModel({ show: true, text: 'x', place: 'page' }).place, 'page');
  assert.equal(announcementModel({ show: true, text: 'x', place: 'content' }).place, 'content');
  assert.equal(announcementModel({ show: true, text: 'x', place: 'sideways' }).place, 'nav');
});

test('announcementModel: a page resolves through the register, a free link passes the guard', () => {
  const pages = [{ id: 'contact', path: '/kontakt' }];
  assert.equal(announcementModel({ show: true, text: 'x', page: 'contact' }, pages).href, '/kontakt');
  assert.equal(announcementModel({ show: true, text: 'x', page: 'gone' }, pages).href, null);
  assert.equal(announcementModel({ show: true, text: 'x', href: 'https://example.com/a' }).href, 'https://example.com/a');
  assert.equal(announcementModel({ show: true, text: 'x', href: 'javascript:alert(1)' }).href, null);
  const m = announcementModel({ show: true, text: 'x', sticky: false, dismiss: false, color: 'accent', textColor: '#fff' });
  assert.equal(m.sticky, false);
  assert.equal(m.dismiss, false);
  assert.equal(m.bg, 'var(--urd-pick-accent, var(--urd-color-accent))');
  assert.equal(m.color, '#fff');
});

const LAUNCHER = {
  show: true,
  links: [
    { label: 'Kaker', href: '/kaker', icon: 'gift' },
    { label: '  ', href: '/tom' },
    { label: 'Uten mal' },
    { label: 'Farlig', href: 'javascript:alert(1)' },
    { label: 'Instagram', href: ' https://instagram.com ', image: '/media/insta-1a2b3c4d.webp' },
  ],
};

test('launcherModel and announcementModel: nothing leads to a hidden page', () => {
  const pages = [{ id: 'kaker', path: '/kaker', hidden: true }, { id: 'shop', path: '/shop' }];
  const row = (label, page) => ({ label, page });
  assert.deepEqual(launcherModel({ show: true, links: [row('Kaker', 'kaker'), row('Butikk', 'shop'), row('Borte', 'borte')] }, pages).links.map((l) => [l.label, l.href]), [['Butikk', '/shop'], ['Borte', '#']]);
  assert.equal(launcherModel({ show: true, links: [row('Kaker', 'kaker')] }, pages), null, 'nothing left to show');
  assert.deepEqual(launcherModel({ show: true, links: [] }, pages).links, [], 'an empty one stands for the owner to fill');
  const strip = announcementModel({ show: true, text: 'Nyhet', page: 'kaker' }, pages);
  assert.equal(strip.text, 'Nyhet', 'the strip still says its words');
  assert.equal(strip.href, null);
  assert.equal(strip.link, null);
  assert.equal(announcementModel({ show: true, text: 'Nyhet', page: 'shop' }, pages).href, '/shop');
});

test('launcherModel: every row is drawn, an unusable target points at # and is flagged', () => {
  const { links } = launcherModel(LAUNCHER);
  assert.deepEqual(links.map((l) => l.label), ['Kaker', '', 'Uten mal', 'Farlig', 'Instagram']);
  assert.equal(links[0].external, false);
  assert.equal(links[0].icon, 'gift');
  assert.equal(links[0].image, '');
  assert.equal(links[0].missing, false);
  // No target, and a target the link guard rejects: the tile stands, going nowhere.
  assert.deepEqual(links.filter((l) => l.missing).map((l) => l.label), ['Uten mal', 'Farlig']);
  assert.deepEqual(links.filter((l) => l.missing).map((l) => l.href), ['#', '#']);
  const insta = links.at(-1);
  assert.equal(insta.external, true);
  assert.equal(insta.href, 'https://instagram.com');
  assert.equal(insta.image, '/media/insta-1a2b3c4d.webp');
});

test('launcherModel: a long name is cut unless the owner chose to fold it', () => {
  assert.equal(launcherModel(LAUNCHER).longNames, 'cut');
  assert.equal(launcherModel({ ...LAUNCHER, longNames: 'wrap' }).longNames, 'wrap');
  assert.equal(launcherModel({ ...LAUNCHER, longNames: 'scroll' }).longNames, 'cut', 'an unknown value is the default');
});

test('launcherModel: one size for the panel, the marks and the names, and each part on its own within its bounds', () => {
  const plain = launcherModel(LAUNCHER);
  assert.equal(plain.size, 'md');
  assert.deepEqual([plain.width, plain.iconSize, plain.textSize], [null, null, null]);
  assert.deepEqual(launcherVars(plain), { '--urd-launcher-s': '1' }, 'without values of its own every part follows the size');
  const own = launcherModel({ ...LAUNCHER, size: 'lg', width: 1000, iconSize: 40, textSize: 3 });
  assert.equal(own.size, 'lg');
  assert.equal(own.width, LAUNCHER_BOUNDS.width.max, 'a width past the bound is held at it');
  assert.equal(own.textSize, LAUNCHER_BOUNDS.textSize.min);
  assert.deepEqual(launcherVars(own), { '--urd-launcher-s': String(LAUNCHER_SIZES.lg), '--urd-launcher-w': '640px', '--urd-launcher-icon': '40px', '--urd-launcher-text': '10px' });
  assert.equal(launcherModel({ ...LAUNCHER, size: 'huge', iconSize: '40' }).size, 'md', 'an unknown size is the default');
  assert.equal(launcherModel({ ...LAUNCHER, iconSize: '40' }).iconSize, null, 'a value that is no number is left out');
});

test('launcherModel: the switch alone decides, and an empty list is a launcher too', () => {
  assert.equal(launcherModel(undefined), null);
  assert.equal(launcherModel({}), null);
  assert.equal(launcherModel({ ...LAUNCHER, show: false }), null);
  // Switched on before the first shortcut exists: the button is still there.
  assert.deepEqual(launcherModel({ show: true }).links, []);
  assert.deepEqual(launcherModel({ show: true, links: 'nope' }).links, []);
  assert.equal(launcherModel({ show: true, links: [null, 7] }).links.length, 2);
});

test('toolOrder: the owner\'s order first, the rest in the default order, each tool once', () => {
  assert.deepEqual(TOOL_IDS, ['launcher', 'cart', 'theme', 'links']);
  assert.deepEqual(toolOrder(), ['launcher', 'cart', 'theme', 'links']);
  assert.deepEqual(toolOrder({}), ['launcher', 'cart', 'theme', 'links']);
  assert.deepEqual(toolOrder({ tools: { order: ['theme', 'cart', 'launcher'] } }), ['theme', 'cart', 'launcher', 'links']);
  // One named tool pulls ahead; the others keep their order behind it.
  assert.deepEqual(toolOrder({ tools: { order: ['theme'] } }), ['theme', 'launcher', 'cart', 'links']);
  // Unknown ids and repeats never add or drop a tool.
  assert.deepEqual(toolOrder({ tools: { order: ['cart', 'cart', 'burger', 42] } }), ['cart', 'launcher', 'theme', 'links']);
  assert.deepEqual(toolOrder({ tools: { order: 'theme' } }), ['launcher', 'cart', 'theme', 'links']);
});

test('launcherModel: the mobile design falls back to the desktop one, both allowlisted', () => {
  assert.deepEqual(LAUNCHER_VIEWS, ['grid', 'list', 'cover']);
  const dflt = launcherModel(LAUNCHER);
  assert.equal(dflt.view, 'grid');
  assert.equal(dflt.mobileView, 'grid');
  const own = launcherModel({ ...LAUNCHER, view: 'cover', mobileView: 'list' });
  assert.equal(own.view, 'cover');
  assert.equal(own.mobileView, 'list');
  const follows = launcherModel({ ...LAUNCHER, view: 'list' });
  assert.equal(follows.mobileView, 'list');
  const junk = launcherModel({ ...LAUNCHER, view: 'carousel', mobileView: 'carousel' });
  assert.equal(junk.view, 'grid');
  assert.equal(junk.mobileView, 'grid');
});

test('launcherModel: the heading is on with the default word, off or the owner\'s own', () => {
  assert.equal(launcherModel(LAUNCHER).titleShow, true);
  assert.equal(launcherModel(LAUNCHER).title, '');
  assert.equal(launcherModel({ ...LAUNCHER, showTitle: false }).titleShow, false);
  assert.equal(launcherModel({ ...LAUNCHER, title: '  Mine sider  ' }).title, 'Mine sider');
});

test('launcherModel: the button mark is an own image, else an icon, and unsafe images are dropped', () => {
  assert.equal(launcherModel({ ...LAUNCHER, image: '/media/m-1a2b3c4d.webp' }).image, '/media/m-1a2b3c4d.webp');
  assert.equal(launcherModel({ ...LAUNCHER, image: 'https://evil.example/x.png' }).image, '');
  assert.equal(launcherModel({ ...LAUNCHER, icon: 'globe' }).icon, 'globe');
});

test('clampLauncherMax: the mobile count stays inside its bounds, six by default', () => {
  assert.equal(clampLauncherMax(undefined), 6);
  assert.equal(clampLauncherMax('nine'), 6);
  assert.equal(clampLauncherMax(0), 1);
  assert.equal(clampLauncherMax(99), 24);
  assert.equal(clampLauncherMax(4.6), 5);
  assert.equal(launcherModel(LAUNCHER).mobileMax, 6);
  assert.equal(launcherModel({ ...LAUNCHER, mobileMax: 3 }).mobileMax, 3);
});

test('navScrollState: a jump holds a hiding menu in view and measures the travel from where it ends', () => {
  // Hidden mid-page, a jump starts: the menu comes back and the anchor follows the jump down.
  assert.deepEqual(navScrollState('hide', 900, 1000, true, { hold: true }), { compact: false, hidden: false, scrolled: true, anchor: 1000 });
  assert.deepEqual(navScrollState('hide', 1000, 2400, false, { hold: true }), { compact: false, hidden: false, scrolled: true, anchor: 2400 });
  // Once the hold ends, a short scroll down from the landing keeps it, a long one hides it.
  assert.equal(navScrollState('hide', 2400, 2450, false).hidden, false);
  assert.equal(navScrollState('hide', 2400, 2500, false).hidden, true);
  // The hold changes nothing for the shrink: it follows the scroll as before.
  assert.deepEqual(navScrollState('shrink', 0, 500, false, { hold: true }), navScrollState('shrink', 0, 500, false));
});

test('scrollClear: a sticky bar leaves its own height, a menu that scrolls away nothing, the side column only a strip across the page', () => {
  assert.equal(scrollClear({ sticky: true, side: false, height: 72.4 }), 72);
  assert.equal(scrollClear({ sticky: false, side: false, height: 72 }), 0);
  assert.equal(scrollClear({ sticky: true, side: true, height: 0, pageStrip: 40 }), 40);
  assert.equal(scrollClear({ sticky: true, side: true, height: 0 }), 0);
  assert.equal(scrollClear({ sticky: true, side: false, height: Number.NaN }), 0);
  assert.equal(scrollClear({ sticky: true, side: false, height: -4 }), 0);
});

test('hashTarget: the id a fragment names, decoded as the browser reads it', () => {
  assert.equal(hashTarget('#priser'), 'priser');
  assert.equal(hashTarget('#sec-4c908354'), 'sec-4c908354');
  assert.equal(hashTarget('priser'), 'priser');
  assert.equal(hashTarget('#bl%C3%A5b%C3%A6r'), 'blåbær');
  assert.equal(hashTarget('#%E0%A4%A'), '%E0%A4%A', 'a malformed escape is read as written');
  assert.equal(hashTarget('#'), null);
  assert.equal(hashTarget(''), null);
  assert.equal(hashTarget(undefined), null);
});

test('samePageHash: only a fragment on the page the visitor is on, with or without its trailing slash', () => {
  const here = { href: 'https://urd.example/kaker' };
  const inPlace = (hash) => ({ hash, inPlace: true });
  assert.deepEqual(samePageHash('#priser', here), inPlace('#priser'));
  assert.deepEqual(samePageHash('/kaker#priser', here), inPlace('#priser'));
  assert.deepEqual(samePageHash('https://urd.example/kaker#priser', here), inPlace('#priser'));
  // The site serves a page at /kaker/ too: the same page, which the browser would load again.
  assert.deepEqual(samePageHash('/kaker/#priser', here), { hash: '#priser', inPlace: false });
  assert.deepEqual(samePageHash('/kaker#priser', { href: 'https://urd.example/kaker/' }), { hash: '#priser', inPlace: false });
  assert.deepEqual(samePageHash('#priser', { href: 'https://urd.example/kaker/' }), inPlace('#priser'));
  assert.deepEqual(samePageHash('/#om', { href: 'https://urd.example/' }), inPlace('#om'));
  assert.equal(samePageHash('/om-oss#kontakt', here), null, 'another page loads');
  assert.equal(samePageHash('/#kontakt', here), null, 'the front page is another page');
  assert.equal(samePageHash('/kaker?x=1#priser', here), null, 'another query loads');
  assert.equal(samePageHash('https://andre.example/kaker#priser', here), null, 'another site');
  assert.equal(samePageHash('/kaker', here), null, 'no fragment');
  assert.equal(samePageHash('#', here), null, 'an empty fragment');
  assert.deepEqual(samePageHash('#priser', { href: 'https://urd.example/kaker?page=kaker' }), inPlace('#priser'), 'the query of the page itself is kept');
  assert.equal(samePageHash('http://[bad', here), null);
});

test('jumpOnArrival: a visit with a fragment jumps, a return through the history or a reload does not', () => {
  assert.equal(jumpOnArrival({ hash: '#priser', navigationType: 'navigate', scrollY: 0 }), true);
  assert.equal(jumpOnArrival({ hash: '#priser', navigationType: 'reload', scrollY: 0 }), false, 'a reload keeps the place the browser restores');
  assert.equal(jumpOnArrival({ hash: '#priser', navigationType: undefined, scrollY: 0 }), true);
  assert.equal(jumpOnArrival({ hash: '#priser', navigationType: 'back_forward', scrollY: 0 }), false);
  assert.equal(jumpOnArrival({ hash: '#priser', navigationType: 'reload', scrollY: 640 }), false, 'a place already restored stays');
  assert.equal(jumpOnArrival({ hash: '', navigationType: 'navigate', scrollY: 0 }), false);
  assert.equal(jumpOnArrival({ hash: '#', navigationType: 'navigate', scrollY: 0 }), false);
});

test('isAnchorName: lower-case letters, digits and inner hyphens, at most 40, never an engine prefix', () => {
  for (const ok of ['priser', 'a', '2026', 'meld-deg-inn', 'a'.repeat(40), 'section-1', 'blkx']) assert.equal(isAnchorName(ok), true, ok);
  for (const bad of ['', 'Priser', '-a', 'a-', 'a b', 'å', 'a'.repeat(41), 'sec-1', 'blk-a', 'urd-nav', 'a_b', null, undefined, 12]) {
    assert.equal(isAnchorName(bad), false, String(bad));
  }
});

test('download: a file on the site is saved rather than opened, anywhere else the wish is left out', () => {
  assert.deepEqual(resolveLink({ href: '/media/meny-1a2b3c4d.pdf', download: true }), { href: '/media/meny-1a2b3c4d.pdf', external: false, missing: false, download: true });
  assert.deepEqual(linkAttrs(resolveLink({ href: '/media/meny-1a2b3c4d.pdf', download: true, newTab: true })), { href: '/media/meny-1a2b3c4d.pdf', target: '_blank', rel: 'noopener', download: '' });
  assert.equal(resolveLink({ href: 'https://x.no/meny.pdf', download: true }).download, undefined, 'another origin');
  assert.equal(resolveLink({ page: 'om-oss', download: true }, PAGES).download, undefined, 'a page');
  assert.equal(resolveLink({ href: '#kontakt', download: true }).download, undefined, 'a spot');
  assert.equal(resolveLink({ href: 'data:application/pdf;base64,JVBERi0', download: true }).href, '#', 'a PDF not yet published is no live link');
});

test('the plugin shell /assets/urd/links.js offers the resolver a link field is drawn with', async () => {
  const shell = await import(new URL('../template/assets/urd/links.js', import.meta.url));
  assert.deepEqual(Object.keys(shell).sort(), ['linkAttrs', 'resolveLink']);
  assert.equal(shell.resolveLink, resolveLink, 'the same function the engine draws with');
  assert.deepEqual(shell.linkAttrs(shell.resolveLink({ page: 'om-oss', target: 'kontakt' }, PAGES)), { href: '/om-oss#kontakt' });
});

test('resolveLink: one link shape for every host (0.7.27.3)', () => {
  const pages = [{ id: 'hjem', path: '/' }, { id: 'kaker', path: '/kaker' }];
  const at = (link) => resolveLink(link, pages);
  assert.deepEqual(at({ page: 'kaker' }), { href: '/kaker', external: false, missing: false });
  assert.deepEqual(at({ page: 'kaker', target: 'sec-4c908354' }), { href: '/kaker#sec-4c908354', external: false, missing: false });
  assert.deepEqual(at({ page: 'hjem', target: 'priser' }), { href: '/#priser', external: false, missing: false });
  assert.deepEqual(at({ target: 'blk-1' }), { href: '#blk-1', external: false, missing: false }, 'a spot on this page');
  assert.deepEqual(at({ page: 'kaker', href: 'https://x.no' }), { href: '/kaker', external: false, missing: false }, 'page wins over href');
  assert.deepEqual(at({ page: 'borte' }), { href: '#', external: false, missing: true });
  assert.deepEqual(resolveLink({ page: 'ute' }, [{ id: 'ute', path: '//evil.no' }]), { href: '#', external: false, missing: true }, 'a page path that would leave the site');
  assert.deepEqual(at({ page: 'kaker', target: 'Not valid!' }), { href: '/kaker', external: false, missing: false }, 'a malformed target is left out');
  assert.deepEqual(at({ href: ' https://x.no ' }), { href: 'https://x.no', external: true, missing: false });
  assert.deepEqual(at({ href: 'tel:+4790000000' }), { href: 'tel:+4790000000', external: true, missing: false });
  assert.deepEqual(at({ href: '/kaker#sec-1' }), { href: '/kaker#sec-1', external: false, missing: false }, 'an old link stays as it is');
  for (const bad of ['javascript:alert(1)', '/\\evil.no', '//evil.no', '', 'kaker']) {
    assert.deepEqual(at({ href: bad }), { href: '#', external: false, missing: true }, bad);
  }
  assert.deepEqual(at(null), { href: '#', external: false, missing: true });
  assert.deepEqual(at({ href: 'https://x.no', newTab: true, rel: ['sponsored', 'ugc', 'nofollow'] }),
    { href: 'https://x.no', external: true, missing: false, newTab: true, rel: ['nofollow', 'sponsored'] });
  assert.deepEqual(at({ href: 'mailto:a@b.no', rel: ['nofollow'] }), { href: 'mailto:a@b.no', external: true, missing: false }, 'rel only on a link that leaves for the web');
  assert.deepEqual(at({ page: 'kaker', newTab: true, rel: ['nofollow'] }), { href: '/kaker', external: false, missing: false, newTab: true });
  assert.deepEqual(LINK_RELS, ['nofollow', 'sponsored']);
});

test('linkAttrs: the host\'s words for a link that leaves the site, noopener for a new tab, the owner\'s words last', () => {
  assert.deepEqual(linkAttrs({ href: '/kaker', external: false }), { href: '/kaker' });
  assert.deepEqual(linkAttrs({ href: 'https://x.no', external: true }), { href: 'https://x.no', rel: 'noopener' });
  assert.deepEqual(linkAttrs({ href: 'https://x.no', external: true }, ['noopener', 'noreferrer']), { href: 'https://x.no', rel: 'noopener noreferrer' });
  assert.deepEqual(linkAttrs({ href: '/kaker', external: false, newTab: true }), { href: '/kaker', target: '_blank', rel: 'noopener' });
  assert.deepEqual(linkAttrs({ href: 'https://x.no', external: true, newTab: true, rel: ['sponsored'] }, ['noopener', 'noreferrer']),
    { href: 'https://x.no', target: '_blank', rel: 'noopener noreferrer sponsored' });
});

test('resolveItem, the launcher and the announcement carry the link shape', () => {
  const pages = [{ id: 'kaker', path: '/kaker' }];
  assert.deepEqual(resolveItem({ label: 'Priser', page: 'kaker', target: 'priser', newTab: true }, pages),
    { label: 'Priser', href: '/kaker#priser', external: false, missing: false, newTab: true });
  const launcher = launcherModel({ show: true, links: [{ label: 'Kaker', page: 'kaker', target: 'sec-1' }, { label: 'Ut', href: 'https://x.no', newTab: true }] }, pages);
  assert.equal(launcher.links[0].href, '/kaker#sec-1');
  assert.equal(launcher.links[1].newTab, true);
  const strip = announcementModel({ show: true, text: 'Nytt', page: 'kaker', target: 'priser' }, pages);
  assert.equal(strip.href, '/kaker#priser');
  assert.equal(strip.link.href, '/kaker#priser');
  assert.equal(announcementModel({ show: true, text: 'Nytt', page: 'borte' }, pages).link, null);
  const items = navItems({ pages, nav: { items: [{ label: 'Her', target: 'priser' }] } });
  assert.equal(items[0].href, '#priser');
  assert.equal(items[0].kind, 'link');
});


test('navItems: an item to a hidden page is left out, and one with a submenu keeps the submenu as an opener', () => {
  const site = {
    pages: [
      { id: 'hjem', path: '/' },
      { id: 'kaker', path: '/kaker', hidden: true },
      { id: 'shop', path: '/shop' },
    ],
    nav: {
      items: [
        { label: 'Hjem', page: 'hjem' },
        { label: 'Kaker', page: 'kaker' },
        { label: 'Butikk', page: 'kaker', children: [{ label: 'Shop', page: 'shop' }, { label: 'Kaker', page: 'kaker' }] },
      ],
    },
  };
  const items = navItems(site);
  assert.deepEqual(items.map((i) => [i.label, i.kind]), [['Hjem', 'link'], ['Butikk', 'toggle']]);
  assert.deepEqual(items[1].children.map((c) => c.label), ['Shop']);
});

test('navItems: an item to a hidden page whose submenu leads only to hidden pages is left out, its spot and its deepest children too', () => {
  const site = {
    pages: [
      { id: 'hjem', path: '/' },
      { id: 'kaker', path: '/kaker', hidden: true },
      { id: 'arkiv', path: '/arkiv', hidden: true },
      { id: 'shop', path: '/shop' },
    ],
    nav: {
      items: [
        { label: 'Kaker', page: 'kaker', children: [{ label: 'Arkiv', page: 'arkiv' }] },
        { label: 'Priser', page: 'kaker', target: 'priser' },
        { label: 'Tom', page: 'kaker', children: [] },
        { label: 'Meny', children: [{ label: 'Under', page: 'shop', children: [{ label: 'Dypt', page: 'arkiv' }] }] },
      ],
    },
  };
  const items = navItems(site);
  assert.deepEqual(items.map((i) => i.label), ['Meny']);
  assert.deepEqual(items[0].children.map((c) => [c.label, c.children.length]), [['Under', 0]]);
});

test('the logo can be taken out of the bar, and the bar keeps its other parts in their places', async () => {
  const { readFileSync } = await import('node:fs');
  const schema = JSON.parse(readFileSync(new URL('../schema/site.schema.json', import.meta.url), 'utf-8'));
  assert.deepEqual(schema.properties.nav.properties.logo.properties.show, { type: 'boolean', default: true, description: schema.properties.nav.properties.logo.properties.show.description });
  const ENGINE = JSON.parse(readFileSync(new URL('../template/urd.json', import.meta.url), 'utf8')).engine;
  const nav = readFileSync(new URL(`../template/assets/engine/${ENGINE}/nav.js`, import.meta.url), 'utf8');
  assert.match(nav, /const showLogo = logoDef\.show !== false;\s*if \(showLogo\) nav\.insertBefore\(logo, keptSheet\);\s*nav\.classList\.toggle\('urd-nav-no-logo', !showLogo\);/);
  assert.match(nav, /logo: showLogo && site\.nav\.style\?\.sheetLogo === true \? logo : null/, 'nor does the sheet take it in');
  const css = readStyles();
  assert.match(css, /body\.urd-mobile \.urd-nav-no-logo:not\(\.urd-nav-tools-start\) \.urd-nav-tools,\s*\.urd-nav-mobile\.urd-nav-no-logo:not\(\.urd-nav-tools-start\) \.urd-nav-tools \{\s*margin-left: auto;/, 'the burger keeps its edge on the phone');
  // The panel's switch leaves the default out of the file, and the fold holds the switch alone while it is off.
  const panel = readFileSync(new URL('../editor/src/panels/nav/NavLogo.svelte', import.meta.url), 'utf8');
  assert.match(panel, /if \(on\) delete siteDraft\.nav\.logo\.show;\s*else siteDraft\.nav\.logo\.show = false;/);
  assert.match(readFileSync(new URL('../editor/src/panels/NavPanel.svelte', import.meta.url), 'utf8'), /<Fold id="logo"[^>]*rows=\{siteDraft\.nav\?\.logo\?\.show === false \? 1 : undefined\}>/);
});

test('the phone\'s own menu: the logo\'s place in the bar and a link\'s answer to a touch are classes at the mobile breakpoint only', async () => {
  const site = { nav: { logo: { type: 'text', value: 'Urd' }, style: { mobile: { logo: 'center', press: 'tint' } } } };
  assert.ok(!/urd-nav-logo-|urd-nav-press-/.test(navClasses(site)), 'the desktop draws neither');
  const phone = navClasses(site, { mobile: true });
  assert.ok(phone.includes('urd-nav-logo-center') && phone.includes('urd-nav-press-tint'), phone);
  assert.ok(navClasses({ nav: { style: { mobile: { logo: 'hidden' } } } }, { mobile: true }).includes('urd-nav-logo-off'));
  assert.ok(!navClasses({ nav: { logo: { type: 'text', value: 'Urd', show: false }, style: { mobile: { logo: 'center' } } } }, { mobile: true }).includes('urd-nav-logo-center'), 'a bar without a logo has none to centre');
  // The values are allowlisted: a class is never built from a free string.
  assert.ok(!/urd-nav-press-|urd-nav-logo-/.test(navClasses({ nav: { style: { mobile: { logo: 'x y', press: 'x y' } } } }, { mobile: true })));
  for (const press of NAV_PRESSES) assert.ok(navClasses({ nav: { style: { mobile: { press } } } }, { mobile: true }).includes(`urd-nav-press-${press}`));
  assert.deepEqual(NAV_PHONE_LOGOS, ['center', 'hidden']);
  // The stylesheet has a rule for every class the model can give.
  const css = readStyles();
  for (const name of ['urd-nav-logo-center', 'urd-nav-logo-off', ...NAV_PRESSES.map((press) => `urd-nav-press-${press}`)]) assert.ok(css.includes(`.${name} `), name);
});

test('the logo on the phone: its words have a size of their own there, and a logo of both shows the part chosen', () => {
  assert.equal(navSizeVars({}, { textSize: 20 }).logoTextSize, 20);
  assert.equal(navSizeVars({}, { textSize: 20, mobileTextSize: 14 }).logoTextSize, 20, 'the desktop keeps its own');
  assert.equal(navSizeVars({}, { textSize: 20, mobileTextSize: 14 }, { mobile: true }).logoTextSize, 14);
  assert.equal(navSizeVars({}, { textSize: 20 }, { mobile: true }).logoTextSize, 20, 'omitted on the phone = the desktop\'s');
  assert.equal(navSizeVars({}, {}, { mobile: true }).logoTextSize, undefined, 'no size of its own = the bar\'s');
  assert.equal(navSizeVars({}, { mobileTextSize: 500 }, { mobile: true }).logoTextSize, NAV_SIZE_BOUNDS.logoTextSize[1]);
  assert.equal(logoParts({ type: 'both', mobileParts: 'image' }), 'both');
  assert.equal(logoParts({ type: 'both', mobileParts: 'image' }, { mobile: true }), 'image');
  assert.equal(logoParts({ type: 'both', mobileParts: 'text' }, { mobile: true }), 'text');
  assert.equal(logoParts({ type: 'both', mobileParts: 'nonsense' }, { mobile: true }), 'both');
  assert.equal(logoParts(undefined, { mobile: true }), 'both');
});

test('keepsSheet: an open full-screen menu is kept through a render only while it stays the full-screen menu, in its bar, in the phone state', async () => {
  const { keepsSheet } = await engineImport('nav-model.js');
  const kept = { sheetOpen: true, sameHost: true, mode: 'sheet', phoneState: true };
  assert.equal(keepsSheet(kept), true);
  assert.equal(keepsSheet({ ...kept, sheetOpen: false }), false, 'a closed menu is drawn anew');
  assert.equal(keepsSheet({ ...kept, sameHost: false }), false, 'a bar moved to another host');
  assert.equal(keepsSheet({ ...kept, mode: 'dropdown' }), false, 'the render wants another kind of menu');
  assert.equal(keepsSheet({ ...kept, phoneState: false }), false, 'the phone state ended: it closes');
});

test('subsAfterRender: the submenus open before open again, and with every one open from the start, one closed by hand stays closed', async () => {
  const { subsAfterRender } = await engineImport('nav-model.js');
  const ids = ['m1', 'm2', 'm3'];
  assert.deepEqual(subsAfterRender(ids, { subs: ['m2'], expanded: false }, false), [['m2', true]], 'only the open one is set again');
  assert.deepEqual(subsAfterRender(ids, { subs: ['m1', 'm3'], expanded: true }, true), [['m1', true], ['m2', false], ['m3', true]], 'every one set, m2 kept closed');
  assert.deepEqual(subsAfterRender(ids, { subs: ['m1'], expanded: true }, false), [['m1', true]], 'no longer open from the start: the rest stand as the render draws them');
  assert.deepEqual(subsAfterRender(['m1'], { subs: ['gone'], expanded: false }, false), [], 'a submenu this render does not hold is left out');
  assert.deepEqual(subsAfterRender(ids, null, true), [], 'nothing left by a previous render');
  const { ENGINE_DIR } = await import('./_engine.mjs');
  const nav = (await import('node:fs')).readFileSync(new URL('nav.js', ENGINE_DIR), 'utf8');
  assert.match(nav, /const keep = keepsSheet\(\{/);
  assert.match(nav, /new Map\(subsAfterRender\(subs\.filter\(\(entry\) => !isFixed\(entry\)\)\.map\(idOf\), was, expandedSubs\(\)\)\)/);
});


test('each choice for the bar on a phone starts on «Same», which writes nothing, and writes a value only once the owner sets one', async () => {
  await import('./_svelte-loader.mjs');
  const { readFileSync } = await import('node:fs');
  const { parse } = await import(new URL('../editor/node_modules/svelte/src/compiler/index.js', import.meta.url).href);
  const { navActions } = await import('../editor/src/panels/nav/nav-actions.js');
  const { PAD_Y, TEXT_SIZE, SIZE_IDS, clampRange } = await import('../editor/src/lib/nav-size.js');
  const source = readFileSync(new URL('../editor/src/panels/nav/NavMobile.svelte', import.meta.url), 'utf8');
  const text = (node) => source.slice(node.start, node.end);
  /** One of the script's helpers as its own text, a derived value as the value it derives. */
  const helper = (name) => {
    const start = source.search(new RegExp(`\\n {2}(?:const ${name} = |function ${name}\\()`)) + 1;
    assert.ok(start > 0, `${name} is found`);
    const line = source.slice(start, source.indexOf('\n', start));
    if (line.endsWith('{')) return source.slice(start, source.indexOf(line.startsWith('  function') ? '\n  }\n' : '\n  };\n', start) + 4);
    return line.replace(/= \$derived\((.*)\);$/, '= $1;');
  };
  // The controls of the bar's part, each with the expressions it is drawn and changed by.
  const bar = parse(source, { modern: true }).fragment.nodes.find((n) => n.type === 'IfBlock' && text(n.test) === "part === 'all' || part === 'bar'");
  assert.ok(bar, 'the bar\'s part');
  const controls = [];
  const walk = (node) => {
    if (!node || typeof node !== 'object') return;
    if (Array.isArray(node)) return node.forEach(walk);
    if (node.type === 'Component' && ['ChoiceRow', 'DropdownRow', 'NumberRow'].includes(node.name)) {
      const attrs = Object.fromEntries(node.attributes.filter((a) => a.type === 'Attribute' && a.value?.type === 'ExpressionTag').map((a) => [a.name, text(a.value.expression)]));
      if (attrs.onchange) controls.push({ number: node.name === 'NumberRow', ...attrs });
    }
    for (const key of ['fragment', 'nodes', 'consequent', 'alternate']) walk(node[key]);
  };
  walk(bar.consequent);
  const helpers = ['sameOnOff', 'phoneLayoutShown', 'navMobileFlag', 'setNavMobileFlag', 'setNavMobileBorder'].map(helper).join('\n');
  const drawn = controls.map((c) => `{ about: ${JSON.stringify(c.onchange)}, number: ${c.number}, value: () => (${c.value}), options: () => (${c.options ?? 'null'}), empty: () => (${c.empty ?? 'null'}), change: ${c.onchange} }`);
  const site = { nav: { items: [], style: {} } };
  const calls = [];
  const draw = new Function('siteDraft', 'ta', 'setNavMobile', 'SIZE_IDS', 'PAD_Y', 'TEXT_SIZE', 'clampRange', `${helpers}\nreturn [${drawn.join(',\n')}];`);
  const SAME = 'lbl.navSameAsDesktop';
  const same = draw(site, (key) => key, (key, value) => calls.push([key, value]), SIZE_IDS, PAD_Y, TEXT_SIZE, clampRange)
    .filter((c) => (c.number ? c.empty() === SAME : c.options()?.[0]?.join() === `,${SAME}`));
  assert.ok(same.length >= 8, `the bar's choices with «Same» are read (${same.length})`);
  for (const c of same) {
    assert.equal(c.value() ?? '', '', `${c.about}: starts on «Same»`);
    calls.length = 0;
    c.change(c.number ? null : '');
    assert.ok(calls.length > 0 && calls.every(([, value]) => value === undefined), `${c.about}: «Same» writes nothing`);
    calls.length = 0;
    c.change(c.number ? 20 : c.options()[1][0]);
    assert.ok(calls.length > 0 && calls.every(([, value]) => value !== undefined), `${c.about}: a value set is written`);
  }
  // The phone's own settings leave the file once none is left.
  const { setNavMobile } = navActions({ siteDraft: site, siteMutate: (key, change) => change() });
  setNavMobile('size', undefined);
  assert.equal('mobile' in site.nav.style, false);
  setNavMobile('size', 'lg');
  assert.deepEqual(site.nav.style.mobile, { size: 'lg' });
  setNavMobile('size', undefined);
  assert.equal('mobile' in site.nav.style, false, 'back to «Same», the phone stores nothing');
});
