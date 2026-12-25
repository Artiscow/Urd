/**
 * The place field's reading of what is typed (editor/src/menu/place.js): a point, words to look up, or a link no place can be read from.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import './_svelte-loader.mjs';

const { readPlace } = await import('../editor/src/menu/place.js');

test('coordinates and an OpenStreetMap link are points, the link with its zoom', () => {
  assert.deepEqual(readPlace('59.913, 10.739'), { kind: 'point', lat: 59.913, lon: 10.739, zoom: null });
  assert.deepEqual(readPlace('https://www.openstreetmap.org/#map=12/59.913/10.739'), { kind: 'point', lat: 59.913, lon: 10.739, zoom: 12 });
  assert.deepEqual(readPlace('www.openstreetmap.org/?mlat=59.913&mlon=10.739#map=9/59/10'), { kind: 'point', lat: 59.913, lon: 10.739, zoom: 9 });
});

test('a link from another map service, or one with no place in it, is a link and never words to look up', () => {
  for (const link of ['https://www.google.com/maps/place/Oslo/@59.9,10.7,12z', 'https://maps.app.goo.gl/abc123', 'google.com/maps/@59.9,10.7,12z', 'www.google.no/maps', 'https://www.openstreetmap.org/node/123']) {
    assert.deepEqual(readPlace(link), { kind: 'link' }, link);
  }
});

test('an address is words, a slash or a dot in it too, and an empty field is nothing', () => {
  for (const words of ['Storgata 1, 7011 Trondheim', 'St. Olavs gate 3/5', 'Kr. Augusts gate 7/9 Oslo', 'c/o Urd, Bergen']) assert.deepEqual(readPlace(words), { kind: 'words' }, words);
  assert.deepEqual(readPlace(''), { kind: 'none' });
});
