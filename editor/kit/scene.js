/** What a scene's page starts from: the look and the scene its address asks for, the page's own store, and its word that it is drawn. */
import { THEMES, deriveTokens } from '../src/lib/admin-themes.js';
import { lookFrom } from './look.js';
import './scene.css';

/** What the address asks for: `scene`, and what that scene shows. */
export const asked = new URLSearchParams(location.search);
export const look = lookFrom(location.search);
export const tokens = deriveTokens(THEMES[look.theme][look.scheme]);
export const phone = asked.get('view') === 'phone';

// The page's own store in place of the browser's: what a scene chooses, such as a bar's form, reaches no other scene and not the kit's page.
const kept = new Map();
Object.defineProperty(window, 'localStorage', {
  value: { getItem: (key) => kept.get(key) ?? null, setItem: (key, value) => kept.set(key, String(value)), removeItem: (key) => kept.delete(key) },
});

/** The scene the address asks for among a page's own, by its name; one that is not there is told. */
export function askedScene(scenes) {
  const name = asked.get('scene');
  const scene = new Map(Object.entries(scenes)).get(name);
  if (typeof scene !== 'function') throw new Error(`There is no scene «${name}»`);
  return scene;
}

/** Marks the page as drawn, which a picture of the kit's page waits for. */
export const drawn = () => requestAnimationFrame(() => requestAnimationFrame(() => { document.documentElement.dataset.drawn = ''; }));
