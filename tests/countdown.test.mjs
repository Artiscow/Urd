/**
 * Contract tests for the countdown's pure logic (countdownParts/parseTarget).
 * What the block draws is read from a stub document; the ticking is tested manually (the test rounds).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { engineImport } from './_engine.mjs';
import { StubElement, stubDocument, holdGlobals } from './_dom.mjs';

const { countdownParts, parseTarget, countdownBlock } = await engineImport('blocks/countdown.js');

test('countdownParts: splits the time into days/hours/minutes/seconds', () => {
  const now = Date.UTC(2026, 7, 14, 12, 0, 0);
  const target = now + ((2 * 24 + 3) * 3600 + 4 * 60 + 5) * 1000;
  assert.deepEqual(countdownParts(target, now), { done: false, days: 2, hours: 3, minutes: 4, seconds: 5 });
});

test('countdownParts: a passed or invalid target is done', () => {
  const now = Date.UTC(2026, 7, 14, 12, 0, 0);
  assert.equal(countdownParts(now - 1000, now).done, true);
  assert.equal(countdownParts(now, now).done, true);
  assert.equal(countdownParts(Number.NaN, now).done, true);
});

test('parseTarget: the datetime-local form is parsed, garbage gives null', () => {
  assert.ok(Number.isFinite(parseTarget('2026-12-24T18:00')));
  // 'i morgen' is deliberate non-date input ("tomorrow").
  assert.equal(parseTarget('i morgen'), null);
  assert.equal(parseTarget(''), null);
  assert.equal(parseTarget('2026-12-24'), null);
});

test('defaults: the target is seeded ahead in time in datetime-local form', () => {
  const d = countdownBlock.defaults();
  assert.equal(countdownBlock.version, 1);
  assert.match(d.target, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/);
  assert.ok(parseTarget(d.target) > Date.now());
});

/** What the block draws for a visitor, or in the editor, at a target. */
function draw(target, preview = false) {
  const release = holdGlobals({ document: stubDocument(), setInterval: () => 0 });
  try {
    const el = new StubElement('div');
    countdownBlock.render(el, { target, doneText: 'Vi er i gang!' }, { preview, viewport: 'mobile', section: { id: 's' } });
    return el;
  } finally {
    release();
  }
}

test('a block with no date draws nothing for a visitor, and says so in the editor', () => {
  for (const target of ['', undefined, 'i morgen']) {
    assert.equal(draw(target).children.length, 0, String(target));
    assert.deepEqual(draw(target, true).children.map((c) => c.className), ['urd-countdown-empty'], String(target));
  }
  assert.equal(draw('2020-01-01T12:00').textContent, 'Vi er i gang!', 'a time that has passed shows the end text');
  assert.equal(draw('2999-01-01T12:00').querySelectorAll('.urd-countdown-unit').length, 4);
});
