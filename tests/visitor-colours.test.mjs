/**
 * The colours a visitor must be able to read whatever the theme: the red of an error, the words on the form's and the checkout's buttons, and a form's fields.
 * Each pair is read out of the stylesheets and measured on the light and the dark look, in the default theme and in the template's.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { engineImport, ENGINE_DIR } from './_engine.mjs';

const { applySectionTheme, contrastRatio, SECTION_THEMES } = await engineImport('theme.js');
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
