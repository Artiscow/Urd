import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import admin from '../vite.config.js';

const folder = (path) => fileURLToPath(new URL(path, import.meta.url));

/** What the pieces ask the site for as they run: the dictionaries and stylesheets, and the pictures of the designs. */
const FROM_SITE = { '/assets/': folder('../../template/assets/'), '/admin/designs/': folder('../../template/admin/designs/') };

/** Answers those addresses from template/, whose other files are never served. */
function siteFiles() {
  return {
    name: 'urd-kit-site-files',
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const from = Object.keys(FROM_SITE).find((path) => req.url?.startsWith(path));
        if (from) req.url = `/@fs/${FROM_SITE[from].replaceAll('\\', '/').replace(/^\//, '')}${req.url.slice(from.length)}`;
        next();
      });
    },
  };
}

// The server of the UI kit's page (ADR-0039 decision 3): `npm run kit` in editor/. The admin's build never reads this folder.
export default defineConfig({
  appType: 'mpa',
  publicDir: false,
  plugins: [...admin.plugins, siteFiles()],
  // The engine names its own files by that address in an import too.
  resolve: { alias: { ...admin.resolve.alias, '/assets/': FROM_SITE['/assets/'] } },
  server: { fs: { allow: [folder('..'), ...Object.values(FROM_SITE)] } },
});
