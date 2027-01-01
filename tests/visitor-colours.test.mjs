/**
 * The colours a visitor must be able to read whatever the theme: the red of an error, the words on the form's and the checkout's buttons, and a form's fields.
 * Each pair is read out of the stylesheets and measured on the light and the dark look, in the default theme and in the template's.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { engineImport, ENGINE_DIR } from './_engine.mjs';

const { applySectionTheme, contrastRatio, SECTION_THEMES, sectionVarsOn } = await engineImport('theme.js');
const read = (path) => readFileSync(new URL(path, ENGINE_DIR), 'utf8');
const BASE = readFileSync(new URL('../template/assets/styles/base.css', import.meta.url), 'utf8');
const CHECKOUT = read('blocks/checkout.css');
const { theme } = JSON.parse(readFileSync(new URL('../template/content/site.json', import.meta.url), 'utf8'));

/** One side of the default theme, which base.css writes as light-dark() pairs, beside its accent. */
const defaultSide = (side) => Object.fromEntries([...BASE.matchAll(/--urd-color-(bg|surface|text): light-dark\((#\w+), (#\w+)\)/g)].map((m) => [m[1], m[2 + side]]));
const templateMain = theme.tokens.color;
const templateAlt = { ...templateMain, ...theme.alt.tokens.color };
const LOOKS = {
  'the default theme, light': defaultSide(0),
  'the default theme, dark': defaultSide(1),
  'the template, light': theme.scheme === 'dark' ? templateAlt : templateMain,
  'the template, dark': theme.scheme === 'dark' ? templateMain : templateAlt,
};

/** Two hex colours mixed in sRGB, `share` of the first. */
const mix = (a, b, share) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * share + parseInt(b.slice(i, i + 2), 16) * (1 - share)).toString(16).padStart(2, '0')).join('');

/** A colour as CSS writes it, a hex, a token or two of them mixed, over a look's colours. */
function colourOf(css, look) {
  const token = /^var\(--urd-(?:base|color)-([\w-]+)\)$/.exec(css);
  if (token) return colourOf(look[token[1]], look);
  const mixed = /^color-mix\(in srgb, (.+?) (\d+)%, (.+)\)$/.exec(css);
  if (mixed) return mix(colourOf(mixed[1], look), colourOf(mixed[3], look), Number(mixed[2]) / 100);
  return css.length === 4 ? `#${[...css.slice(1)].map((c) => c + c).join('')}` : css;
}

test('the red of an error reaches 4.5:1 against the page and the surface, on the light and the dark look', () => {
  // Set on each section as well as the root, since a section theme changes the text's colour the red leans to.
  const [, red, share] = /\.urd-section,\n:root \{\n\s*--urd-error: color-mix\(in srgb, (#[0-9a-f]{6}) (\d+)%, var\(--urd-color-text\)\);/.exec(BASE);
  for (const [name, look] of Object.entries(LOOKS)) {
    const words = mix(red, look.text, Number(share) / 100);
    for (const under of ['bg', 'surface']) {
      const ratio = contrastRatio(words, look[under]);
      assert.ok(ratio >= 4.5, `${name}, on ${under}: ${words} is ${ratio.toFixed(2)}:1`);
    }
  }
});

test('an error can be read on every section theme: at 4.5:1, or as well as the section\'s own text', () => {
  const page = /--urd-error: ([^;]+);/.exec(BASE)[1];
  for (const [name, own] of Object.entries(LOOKS)) {
    const look = { accent: '#7c5cff', 'accent-text': '#ffffff', ...own };
    for (const [role, vars] of Object.entries(SECTION_THEMES)) {
      const at = Object.fromEntries(['bg', 'surface', 'text'].map((key) => [key, colourOf(vars[`--urd-color-${key}`] ?? look[key], look)]));
      const words = colourOf(vars['--urd-error'] ?? page, vars['--urd-error'] ? look : { ...look, ...at });
      for (const under of ['bg', 'surface']) {
        const ratio = contrastRatio(words, at[under]);
        const enough = Math.min(4.5, contrastRatio(at.text, at[under]));
        assert.ok(ratio >= enough, `${name}, ${role} on ${under}: ${words} is ${ratio.toFixed(2)}:1`);
      }
    }
  }
});

test('the words on every section theme can be read on its ground, and a form\'s words and a question are written in them', () => {
  for (const [name, own] of Object.entries(LOOKS)) {
    const look = { accent: '#7c5cff', 'accent-text': '#ffffff', ...own };
    const pair = contrastRatio(look['accent-text'], look.accent);
    for (const [role, vars] of Object.entries(SECTION_THEMES)) {
      const host = { style: { setProperty(key, value) { this[key] = value; }, removeProperty(key) { delete this[key]; } } };
      applySectionTheme(host, role);
      // With no colour on the section itself, its words are the page's.
      const own = host.style.color === 'var(--urd-color-text)' ? vars['--urd-color-text'] : undefined;
      const [ground, words] = [vars['--urd-color-bg'] ?? look.bg, own ?? look.text].map((colour) => colourOf(colour, look));
      const ratio = contrastRatio(words, ground);
      assert.ok(ratio >= Math.min(4.5, role === 'accent' ? pair : 4.5), `${name}, ${role}: ${words} on ${ground} is ${ratio.toFixed(2)}:1`);
    }
  }
  // A colour written for them alone would go past the section's own: inherited, or the same token.
  for (const [file, selector] of [['blocks/form.css', '.urd-form-label'], ['blocks/form.css', '.urd-form-input'], ['blocks/faq.css', '.urd-faq-q']]) {
    const css = read(file);
    assert.ok(css.includes(`${selector} {`), `${file} has ${selector}`);
    const colour = /(?:^|[^-])color: ([^;]+);/.exec(css.slice(css.indexOf(`${selector} {`)).split('}')[0])?.[1] ?? 'inherit';
    assert.ok(['inherit', 'var(--urd-color-text)'].includes(colour), `${file} ${selector}: ${colour}`);
  }
});

test('with a colour of the owner\'s over a theme that turns its words, the words, an error and the accent role\'s accent can be read on the ground as it is painted and on the cards', () => {
  const [, red, share] = /--urd-error: color-mix\(in srgb, (#[0-9a-f]{6}) (\d+)%, var\(--urd-color-text\)\);/.exec(BASE);
  for (const [name, own] of Object.entries(LOOKS)) {
    const look = { accent: '#7c5cff', 'accent-text': '#ffffff', ...own };
    for (const role of ['inverse', 'deep', 'accent']) {
      for (const ground of ['#ffffff', '#ffe9a8', '#cfe8ff', '#e07b39', '#8a8a8a', '#767676', '#5a872d', '#2f6fdb', '#b3261e', '#1b2a49', '#101010', 'text', 'accent']) {
        const vars = sectionVarsOn(role, ground);
        const here = (key) => colourOf(vars[key], look);
        const words = here('--urd-color-text');
        // The layer is the owner's pick, and is drawn inside the section.
        const painted = /^#/.test(ground) ? ground : here(`--urd-pick-${ground}`);
        const pair = Math.min(4.5, contrastRatio(words, painted));
        assert.ok(pair >= 4.5 || contrastRatio(words, painted) >= 4.2 || !/^#/.test(ground), `${name}, ${role} under ${ground}: ${words} on ${painted}`);
        // With no red of its own the section has base.css's, which leans to its words.
        const error = '--urd-error' in vars ? here('--urd-error') : mix(red, words, Number(share) / 100);
        const read = { 'the words': words, 'an error': error, ...('--urd-color-accent' in vars ? { 'the accent': here('--urd-color-accent') } : {}) };
        for (const at of [painted, here('--urd-color-surface')]) {
          for (const [what, colour] of Object.entries(read)) {
            const ratio = contrastRatio(colour, at);
            assert.ok(ratio >= pair, `${name}, ${role} under ${ground}: ${what}, ${colour} on ${at}, is ${ratio.toFixed(2)}:1`);
          }
        }
      }
    }
  }
});

test('whatever the owner has coloured has the section\'s own theme, also where a colour over the ground turns it, and words that suit it', () => {
  const [, owned, rule] = /\n:where\(\n {2}\.urd-section\[style\*="--urd-pick-"\] :is\(\n([\s\S]*?)\n {2}\)\n\) \{([^}]*)\}/.exec(BASE);
  const set = [...rule.matchAll(/--urd-color-([\w-]+): var\(--urd-pick-([\w-]+)\);/g)].map((m) => [m[1], m[2]]);
  assert.deepEqual(set, ['bg', 'surface', 'text', 'accent', 'accent-text'].map((name) => [name, name]));
  const word = ':is(.urd-text, [data-urd-rich]) :is([style*="color:"], font[color])';
  const cards = [`:is(.urd-product-card, .urd-collection-card):has(${word})`, '.urd-timeline-alternating[style*="--urd-timeline-accent"] .urd-timeline-item'];
  const others = [
    ':is(.urd-text, [data-urd-rich]) [style*="var(--urd-color-"]', '.urd-text-box:not([style*="srgb, var(--urd-color-surface)"])',
    '.urd-button[style*="--urd-btn-"]', '.urd-share[style*="--urd-share-color"]', '[style*="--urd-doc-card"]',
  ];
  const lines = (text) => text.split('\n').map((line) => line.trim().replace(/,$/, '')).sort();
  assert.deepEqual(lines(owned), [...others, ...cards].sort());
  // A card inherits its words from the section, so these are given the theme's.
  const [, dressed] = /\.urd-section\[style\*="--urd-pick-"\] :is\(\n([^{}]*?)\n\) \{\n {2}color: var\(--urd-pick-text\);\n\}/.exec(BASE);
  assert.deepEqual(lines(dressed), cards.sort());
  // Each mark the rule goes by is written by the code that draws the part.
  for (const [file, mark] of [['blocks/button.js', '--urd-btn-bg'], ['blocks/share.js', '--urd-share-color'], ['blocks/timeline.js', '--urd-timeline-accent'], ['blocks/timeline.js', 'urd-timeline-item'], ['doc-look.js', '--urd-doc-card'], ['sanitize.js', 'dataset.urdRich'], ['blocks/product.js', 'urd-product-card'], ['blocks/collection.js', 'urd-collection-card']]) assert.ok(read(file).includes(mark), `${file}: ${mark}`);
});

test('every error a visitor reads takes that red, and no sheet writes one of its own', () => {
  const rules = {
    'blocks/form.css': ['.urd-form-error'],
    'blocks/checkout.css': ['.urd-checkout-error'],
    'blocks/cart.css': ['.urd-cart-emptyyes'],
    'blocks/product.css': ['.urd-product-need'],
    'footer.css': ['.urd-footer-nl-status.error'],
  };
  const body = (css, selector) => css.slice(css.indexOf(`${selector} {`)).split('}')[0];
  for (const [file, selectors] of Object.entries(rules)) {
    for (const selector of selectors) assert.match(body(read(file), selector), /[^-]color: var\(--urd-error\);/, `${file} ${selector}`);
  }
  assert.match(body(BASE, '.urd-form-status.error'), /[^-]color: var\(--urd-error\);/);
  assert.match(body(read('blocks/product.css'), '.urd-product-missing .urd-product-chip'), /border-color: var\(--urd-error\);/);
  const sheets = [...Object.keys(rules).map((file) => [file, read(file)]), ['base.css', BASE.replace(/--urd-error: [^;]+;/, '')]];
  for (const [file, css] of sheets) assert.doesNotMatch(css, /#e5383b|#d6382f|#c0392b|#e5484d/i, `${file} writes no red of its own`);
});

test('the card\'s and PayPal\'s buttons hold their words at 4.5:1, and Vipps\'s keeps the brand\'s white on orange', () => {
  /** A button's background and words, as its rule writes them. */
  const pair = (selector) => {
    const [, body] = new RegExp(`\\${selector} \\{([^}]*)\\}`).exec(CHECKOUT);
    return ['background', 'color'].map((prop) => new RegExp(`(?:^|[\\s;])${prop}: ([^;]+);`).exec(body)[1]);
  };
  const paypal = contrastRatio(...pair('.urd-checkout-pay-paypal'));
  assert.ok(paypal >= 4.5, `PayPal: ${paypal}`);
  // Vipps's own pair is 3.1:1, the one exception (docs/STYLES.md).
  assert.deepEqual(pair('.urd-checkout-pay-wallet'), ['#ff5b24', '#ffffff']);
});

test('the form\'s, the order\'s and the card\'s button are the site\'s own, the theme\'s accent under its accent text, at 4.5:1 or more', () => {
  const rules = { form: /\.urd-form-submit \{([^}]*)\}/.exec(read('blocks/form.css')), checkout: /\.urd-checkout-send,\n\.urd-checkout-pay \{([^}]*)\}/.exec(CHECKOUT) };
  for (const [name, rule] of Object.entries(rules)) {
    assert.match(rule[1], /\bbackground: var\(--urd-color-accent\);/, name);
    assert.match(rule[1], /[^-]color: var\(--urd-color-accent-text, var\(--urd-color-bg\)\);/, name);
  }
  for (const name of ['the template, light', 'the template, dark']) {
    const ratio = contrastRatio(LOOKS[name].accent, LOOKS[name]['accent-text']);
    assert.ok(ratio >= 4.5, `${name}: ${ratio.toFixed(2)}:1`);
  }
});

test('a form\'s dropdown and date field take the site\'s light or dark look from the page, never the device\'s (ADR-0009)', () => {
  assert.doesNotMatch(read('blocks/form.css'), /color-scheme/);
  assert.doesNotMatch(read('blocks/form.js'), /colorScheme|color-scheme/);
});

test('in a calendar with colours of the owner\'s, every box that stands in the theme\'s surface has the section\'s own theme', () => {
  const files = ['calendar', 'calendar-list', 'calendar-cards', 'calendar-time', 'calendar-next', 'calendar-more', 'calendar-retro'];
  const sheets = files.map((name) => read(`blocks/${name}.css`).replace(/\/\*[\s\S]*?\*\//g, ''));
  const [, list] = /\.urd-cal-own :is\(\n([^{}]*?)\n {2}\)\n\) \{/.exec(sheets[0]);
  const named = new Set(list.split(',').map((line) => line.trim()));
  assert.ok(read('blocks/calendar.js').includes('urd-cal-own'));
  const missed = new Set();
  for (const sheet of sheets) {
    for (const [, selector, body] of sheet.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      if (!/(?<![\w-])background: [^;]*var\(--urd-cal-surface\)/.test(body)) continue;
      for (const one of selector.split(',').map((part) => part.trim())) if (![...named].some((box) => one.includes(box))) missed.add(one);
    }
  }
  // These are drawn inside a box that is named, and a rule after it gives each the ink of a colour of its own.
  assert.deepEqual([...missed].sort(), ['.urd-cal-nbento-link', '.urd-cal-plan-event', '.urd-cal-wstrip-today']);
  const inks = Object.fromEntries([...sheets[0].matchAll(/\.urd-cal-own (?:\.([\w -]+)|:is\(([^()]*)\))\) \{\n {2}(?:color|--urd-cal-accent-text): var\(--urd-cal-s-(\w+)-ink, /g)].map((m) => [m[3], (m[1] ?? m[2]).replaceAll('.', '').split(', ')]));
  assert.deepEqual(inks, {
    tile: ['urd-cal-bento-tile', 'urd-cal-nbento-tile'], soft: ['urd-cal-bento-event', 'urd-cal-bento-subscribe', 'urd-cal-nbento-link'], panel: ['urd-cal-side-panel', 'urd-cal-heat-readout'],
    event: ['urd-cal-plan-event'], todayBg: ['urd-cal-wstrip-today', 'urd-cal-side-today'], selected: ['urd-cal-side-picked'], laterBg: ['urd-cal-split-later'], chip: ['urd-cal-chip', 'urd-cal-side-chip'],
    band: ['urd-cal-band'], head: ['urd-cal-table th'],
  });
});
