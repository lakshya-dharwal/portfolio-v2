# Lakshya Dharwal · portfolio v2

Personal site and blog, built with [Astro](https://astro.build) and deployed on Vercel.

## Run it

```bash
npm install
npm run dev        # http://localhost:4322
npm run build
```

## Where things live

| What | Where |
| --- | --- |
| Bio, places, work, projects, open-source list | `src/data/site.ts` |
| Blog posts (one markdown file each; `draft: true` hides it in production) | `src/content/blog/` |
| Pages: home, `/writing`, `/stuff` | `src/pages/` |
| Theme colours and layout | `src/styles/global.css` |
| Globe land dots (regenerate with `npm run dots`) | `scripts/make-globe-dots.mjs` → `src/data/globe-dots.json` |

The GitHub activity plate reads the public contribution calendar at build time, so it refreshes on every deploy.

## Visitor counter

`src/pages/api/visit.ts` counts live and total visitors in Upstash Redis. It stays hidden until
`UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` (or Vercel's `KV_REST_API_URL` / `KV_REST_API_TOKEN`) are set.
