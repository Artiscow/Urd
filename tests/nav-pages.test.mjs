/**
 * The menu as pages come, go and take a new name (editor/src/lib/nav-pages.js), and a new page at an address a redirect leads from (editor/src/state/site.svelte.js).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { begin, markNow, opened } from './_two-tabs.mjs';
import { renameItems, unhideOn, withoutPage } from '../editor/src/lib/nav-pages.js';

const to = (page, label = page, children = undefined) => ({ label, page, ...(children && { children }) });

test('a page taken out of the menu takes only its own items, at every level', () => {
  const items = [
    to('kaker'),
    { label: 'Spot', target: 'priser' },
    { label: 'Not linked yet' },
    { label: 'More', children: [to('om-oss'), { label: 'Deeper', children: [to('kaker'), to('hjem')] }] },
    { label: 'Only cakes', children: [to('kaker')] },
    { label: 'Cakes and a link', href: 'https://x.example', children: [to('kaker')] },
    to('kaker', 'Cakes', [to('om-oss')]),
    { label: 'In', children: [{ ...to('kaker', 'Cakes', [to('hjem')]), target: 'priser' }] },
  ];
  assert.deepEqual(withoutPage(items, 'kaker'), [
    { label: 'Spot', target: 'priser' },
    { label: 'Not linked yet' },
    { label: 'More', children: [to('om-oss'), { label: 'Deeper', children: [to('hjem')] }] },
    { label: 'Cakes and a link', href: 'https://x.example' },
    { label: 'Cakes', children: [to('om-oss')] },
    { label: 'In', children: [{ label: 'Cakes', children: [to('hjem')] }] },
  ]);
});

test('a page\'s new name reaches its items at every level, and a name of their own stays', () => {
  const items = [to('kaker', 'Kaker'), { label: 'More', children: [to('kaker', 'Kaker'), to('kaker', 'Sweets'), to('hjem', 'Kaker')] }];
  renameItems(items, 'kaker', 'Kaker', 'Cakes');
  assert.deepEqual(items, [to('kaker', 'Cakes'), { label: 'More', children: [to('kaker', 'Cakes'), to('kaker', 'Sweets'), to('hjem', 'Kaker')] }]);
});

test('a page taken out of a hide list, which goes when it is empty', () => {
  const part = { hideOn: ['a', 'b'] };
  unhideOn(part, 'a');
  assert.deepEqual(part, { hideOn: ['b'] });
  unhideOn(part, 'b');
  assert.deepEqual(part, {});
  unhideOn(undefined, 'a');
});

async function tab() {
  begin();
  await opened('hjem');
  const load = (path) => import(`../editor/src/state/${path}.svelte.js${markNow()}`);
  const { siteState } = await load('site');
  const { redirectsState } = await load('redirects');
  const { historyState } = await load('history');
  const { pageState } = await load('page');
  const { shellState } = await load('shell');
  await redirectsState.initRedirects();
  return { siteState, redirectsState, historyState, pageState, shellState };
}

test('a page deleted leaves no list it was hidden on, and one undo brings it all back', async () => {
  const { siteState, historyState, shellState } = await tab();
  siteState.siteDraft.nav.hideOn = ['om-oss'];
  siteState.siteDraft.nav.announcement = { show: true, text: 'Hi', hideOn: ['om-oss', 'hjem'] };
  const nav = JSON.stringify(siteState.siteDraft.nav);
  shellState.askDestination = async () => ({ to: null });
  await siteState.deletePage(siteState.siteDraft.pages.find((p) => p.id === 'om-oss'));
  assert.equal(siteState.siteDraft.nav.hideOn, undefined);
  assert.deepEqual([...siteState.siteDraft.nav.announcement.hideOn], ['hjem']);
  await historyState.undo();
  assert.equal(JSON.stringify(siteState.siteDraft.nav), nav);
});

test('a new page and a copy are not hidden behind a redirect from their address, and the redirect comes back with an undo', async () => {
  const { siteState, redirectsState, historyState, pageState } = await tab();
  const rules = [{ from: '/vinter', to: '/', status: 301 }, { from: '/om-oss-2', to: '/', status: 301 }, { from: '/annet', to: '/', status: 301 }];
  redirectsState.mutateRedirects(() => rules);
  const from = () => redirectsState.redirectRules.map((r) => r.from);
  const steps = () => historyState.steps.undo.length;
  const before = steps();
  siteState.newPageTitle = 'Vinter';
  assert.equal(await siteState.addPage(), null);
  assert.deepEqual(from(), ['/om-oss-2', '/annet']);
  assert.equal(steps(), before + 1, 'one step with the page');
  await pageState.pageLoading;
  await siteState.duplicatePage(siteState.siteDraft.pages.find((p) => p.id === 'om-oss'));
  assert.deepEqual(from(), ['/annet']);
  await historyState.undo();
  await historyState.undo();
  assert.deepEqual(from(), ['/vinter', '/om-oss-2', '/annet']);
});
