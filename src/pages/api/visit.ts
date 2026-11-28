import type { APIRoute } from 'astro';
import { redis, redisEnv, json } from '../../lib/redis';

// Visitor counter backed by Upstash Redis.
// "here now" = browsers that pinged in the last LIVE_MS; "visitors" = unique browsers ever (HyperLogLog).
// Without Redis it falls back to Abacus (abacus.jasoncameron.dev, a free no-signup counter) for the
// visitor total only: a browser counts once, the first time it ever pings. "Here now" needs Redis.
// The call goes from this server, so visitors' browsers never talk to Abacus.
// `npm run dev` keeps counts in memory.
export const prerender = false;

const LIVE_MS = 60_000;
const ABACUS = 'https://abacus.jasoncameron.dev';
const ABACUS_KEY = 'ldp-7f6a8e85/visitors';
const devLive = new Map<string, number>();
const devAll = new Set<string>();

export const POST: APIRoute = async ({ request }) => {
  let id = '';
  let first = false;
  try {
    const b = await request.json();
    id = String(b.id ?? '');
    first = b.first === true;
  } catch {}
  if (!/^[a-z0-9-]{8,64}$/i.test(id)) return json({ error: 'bad id' }, 400);
  const now = Date.now();

  if (!redisEnv()) {
    if (!import.meta.env.DEV) {
      try {
        const r = await fetch(`${ABACUS}/${first ? 'hit' : 'get'}/${ABACUS_KEY}`, { signal: AbortSignal.timeout(4000) });
        const out = (await r.json()) as { value?: number };
        if (typeof out.value !== 'number') return r.status === 404 ? json({ live: null, total: 0 }) : new Response(null, { status: 204 });
        return json({ live: null, total: out.value });
      } catch {
        return new Response(null, { status: 204 });
      }
    }
    devLive.set(id, now);
    devAll.add(id);
    for (const [k, t] of devLive) if (t < now - LIVE_MS) devLive.delete(k);
    return json({ live: devLive.size, total: devAll.size });
  }

  try {
    const out = await redis([
      ['ZADD', 'site:live', now, id],
      ['ZREMRANGEBYSCORE', 'site:live', '-inf', now - LIVE_MS],
      ['ZCARD', 'site:live'],
      ['PFADD', 'site:visitors', id],
      ['PFCOUNT', 'site:visitors'],
    ]);
    return json({ live: out[2].result, total: out[4].result });
  } catch {
    return json({ error: 'store unavailable' }, 502);
  }
};
