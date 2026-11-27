import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';

export default defineConfig({
  site: 'https://lakshyadharwal.vercel.app',
  // Pages stay static; only /api/visit runs as a function (it sets prerender = false).
  adapter: vercel(),
  markdown: {
    shikiConfig: {
      themes: { light: 'github-light', dark: 'vitesse-dark' },
      defaultColor: 'light',
    },
  },
});
