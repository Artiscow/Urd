/**
 * How long ago and when (editor/src/lib/time-ago.js): nothing under a minute, then minutes, hours and days, and a day with its clock, in the language asked for.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { timeAgo, dayAndTime, whenDone } from '../editor/src/lib/time-ago.js';

const now = Date.UTC(2026, 10, 8, 12, 0, 0);
const min = 60_000;

test('under a minute is nothing, then minutes, hours and days', () => {
  assert.equal(timeAgo(now - 30_000, 'en-GB', now), '');
  assert.match(timeAgo(now - 5 * min, 'en-GB', now), /5 ?min/);
  assert.match(timeAgo(now - 3 * 60 * min, 'en-GB', now), /3 ?hr/);
  assert.match(timeAgo(now - 30 * 60 * min, 'en-GB', now), /yesterday/);
  assert.match(timeAgo(now - 5 * 24 * 60 * min, 'en-GB', now), /5 ?days/);
});

test('the admin language shapes the words, and a code Intl rejects does not throw', () => {
  assert.match(timeAgo(now - 5 * min, 'nb', now), /min/);
  assert.ok(timeAgo(now - 5 * min, 'xx-not-a-code!', now).length > 0);
});

test('a day and its clock: today and yesterday by name, an earlier day by its date', () => {
  const at = (days, hours) => new Date(2026, 10, 8 - days, hours, 40).getTime();
  const local = new Date(2026, 10, 8, 18, 0).getTime();
  assert.match(dayAndTime(at(0, 12), 'en-GB', local), /^Today 12:40$/);
  assert.match(dayAndTime(at(1, 18), 'en-GB', local), /^Yesterday 18:40$/);
  assert.match(dayAndTime(at(3, 9), 'en-GB', local), /5 Nov.*09:40/);
  assert.match(dayAndTime(at(0, 12), 'nb', local), /^I dag 12[.:]40$/);
  assert.ok(dayAndTime(at(0, 12), 'xx-not-a-code!', local).length > 0);
});

test('whenDone: the clock alone today, «yesterday» as a word inside a line, else the date with the clock', () => {
  const now = new Date(2026, 5, 12, 20, 0).getTime();
  assert.equal(whenDone(new Date(2026, 5, 12, 14, 2).getTime(), 'en-GB', now), '14:02');
  assert.equal(whenDone(new Date(2026, 5, 11, 18, 40).getTime(), 'en-GB', now), 'yesterday 18:40');
  assert.match(whenDone(new Date(2026, 5, 11, 18, 40).getTime(), 'nb', now), /^i går 18[.:]40$/);
  assert.match(whenDone(new Date(2026, 4, 2, 9, 5).getTime(), 'en-GB', now), /2 May.*09:05/);
});
