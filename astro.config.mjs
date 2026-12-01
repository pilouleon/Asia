// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// Site de projet GitHub Pages : https://pilouleon.github.io/Asia/
export default defineConfig({
  site: 'https://pilouleon.github.io',
  base: '/Asia',
  // compilé dans docs/ : GitHub Pages sert ce dossier (branche main, /docs)
  outDir: './docs',
  vite: { plugins: [tailwindcss()] },
});
