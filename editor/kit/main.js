/** The UI kit's page: every shared piece of the admin, drawn by the admin's own components and stylesheet, with its tooltip and its answer to a press. */
import { flushSync, mount } from 'svelte';
import { initAdminLocale } from '$engine/i18n.js';
import { installTips } from '$engine/tip.js';
import Kit from './Kit.svelte';
import { installSegSlide } from '../src/lib/seg-slide.js';
import { rowTipShows } from '../src/lib/tip-scope.js';
import { feelPresses, pressFeelOf } from '../src/lib/press-feel.js';
// The admin's global stylesheet, after the components, as in src/main.js.
import '../src/app.css';

initAdminLocale('en-GB').then(() => {
  installSegSlide();
  installTips(document, { shows: rowTipShows });
  feelPresses(pressFeelOf(null));
  mount(Kit, { target: document.getElementById('urd-kit') });
  flushSync();
  // The page is drawn after the address is read, so a link to a piece goes there now.
  document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' });
});
