/**
 * The update notice (editor/src/lib/update-notice.js): the yellow mark while a new Urd or the security headers wait, a stored pill read as the mark, and none where the site turned it off.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { UPDATE_NOTICES, updateNoticeForm } from '../editor/src/lib/update-notice.js';

test('the mark shows while a new Urd is out, a stored pill among the forms that show it, and nothing without an update', () => {
  assert.deepEqual(UPDATE_NOTICES, ['dot', 'none']);
  assert.equal(updateNoticeForm(false, 'dot'), null);
  for (const pref of [undefined, 'dot', 'pill', 'nonsense']) assert.equal(updateNoticeForm(true, pref), 'dot', String(pref));
});

test('security headers that can be brought up to date, with no new Urd out, show the mark too', () => {
  assert.equal(updateNoticeForm(false, 'pill', true), 'dot');
  assert.equal(updateNoticeForm(false, undefined, true), 'dot');
  assert.equal(updateNoticeForm(false, 'pill', false), null);
});

test('«No mark» draws none, for a new Urd and for the headers alike', () => {
  assert.equal(updateNoticeForm(true, 'none'), null);
  assert.equal(updateNoticeForm(false, 'none', true), null);
});
