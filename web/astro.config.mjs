import { defineConfig } from 'astro/config';
export default defineConfig({
  site: 'https://passportofficefinder.com',
  outDir: '../dist',
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'never' },
  compressHTML: true,
  devToolbar: { enabled: false },
});
