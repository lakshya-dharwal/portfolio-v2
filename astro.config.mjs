import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';
import mdx from '@astrojs/mdx';

export default defineConfig({
  site: 'https://lakshyadharwal.vercel.app',
  // Pages stay static; only /api/visit runs as a function (it sets prerender = false).
  adapter: vercel(),
  // .mdx posts can drop interactive figures between paragraphs
  integrations: [mdx()],
  redirects: { '/blog': '/writing', '/blog/[...slug]': '/writing/[...slug]' },
  markdown: {
    shikiConfig: {
      themes: { light: 'github-light', dark: 'vitesse-dark' },
      defaultColor: 'light',
    },
  },
});
