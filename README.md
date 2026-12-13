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
| Post page extras: contents rail, listen player, comments | `src/components/Toc.astro`, `Listen.astro`, `Comments.astro` |
| Theme colours and layout | `src/styles/global.css` |
| World plate grid for Fig. 1 (regenerate with `npm run plate`) | `scripts/make-plate-map.mjs` → `src/data/plate-map.json` |

The GitHub activity plate reads the public contribution calendar at build time, so it refreshes on every deploy.

## Visitor counter

`src/pages/api/visit.ts` counts live and total visitors in Upstash Redis. It stays hidden until
`UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` (or Vercel's `KV_REST_API_URL` / `KV_REST_API_TOKEN`) are set.

## Comments

`src/pages/api/comments.ts` stores post comments in the same Upstash Redis (`comments:<slug>` lists, 5 posts per IP per
10 min, honeypot against bots). Without the env vars the section says comments are off; in `npm run dev` it keeps them in
memory so you can try it. The guestbook (`src/pages/api/guestbook.ts`, `/guestbook`) works the same way.

## Moderation

Sign in at `/admin` (not linked anywhere) with the `ADMIN_PASSWORD` env var set in Vercel. Once signed in, a Delete
button shows on every guestbook note and post comment; only that browser sees it, and the API refuses deletes from
anyone else. Sessions last 30 days; changing `ADMIN_PASSWORD` (then redeploying) signs every session out. Locally,
without the env var, the password is `dev`.

## Listen to this post

Narration is made once per post with [Kokoro](https://github.com/thewh1teagle/kokoro-onnx), an open-source voice model
that runs on your Mac (no account, no cost). After writing or editing a post:

```bash
npm run audio:setup                          # first time only: venv + ~115 MB model
npm run audio -- <slug>                      # default voice am_michael
npm run audio -- <slug> bm_george 0.95       # other voice / speed
```

It writes `public/audio/<slug>.m4a` and `src/data/audio/<slug>.json` (paragraph timings + waveform). Posts without
audio simply don't show the player. Fix mispronounced words in the `SAY` table in `scripts/tts/render.py`.
