import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

/** The public address, for search engines and link previews. Change it if the site moves to its own domain. */
const SITE = 'https://bingohan-azure.vercel.app';

/** Fills in the address in index.html, and adds the files that search engines look for. */
const seo: Plugin = {
  name: 'seo',
  transformIndexHtml: (html) => html.replaceAll('%SITE%', SITE),
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n` });
    this.emitFile({
      type: 'asset',
      fileName: 'sitemap.xml',
      source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${SITE}/</loc></url>\n</urlset>\n`,
    });
  },
};

export default defineConfig({
  // Relative asset paths, so the build also works from a subfolder.
  base: './',
  plugins: [react(), tailwindcss(), seo],
});
