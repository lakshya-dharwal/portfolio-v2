import type { APIRoute } from 'astro';

// Visitor counter backed by Upstash Redis (REST, no SDK).
// Works with either env naming: UPSTASH_REDIS_REST_* or the Vercel Marketplace KV_REST_API_*.
// "here now" = browsers that pinged in the last LIVE_MS; "visitors" = unique browsers ever (HyperLogLog).
export const prerender = false;

const LIVE_MS = 60_000;

export const POST: APIRoute = async ({ request }) => {
  const url = import.meta.env.UPSTASH_REDIS_REST_URL ?? import.meta.env.KV_REST_API_URL;
  const token = import.meta.env.UPSTASH_REDIS_REST_TOKEN ?? import.meta.env.KV_REST_API_TOKEN;
  // not set up yet: answer quietly so the page just hides the pill
  if (!url || !token) return new Response(null, { status: 204 });

  let id = '';
  try {
    id = String((await request.json()).id ?? '');
  } catch {}
  if (!/^[a-z0-9-]{8,64}$/i.test(id)) return json({ error: 'bad id' }, 400);

  const now = Date.now();
  const res = await fetch(`${url}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify([
      ['ZADD', 'site:live', now, id],
      ['ZREMRANGEBYSCORE', 'site:live', '-inf', now - LIVE_MS],
      ['ZCARD', 'site:live'],
      ['PFADD', 'site:visitors', id],
      ['PFCOUNT', 'site:visitors'],
    ]),
  });
  if (!res.ok) return json({ error: 'store unavailable' }, 502);
  const out = (await res.json()) as { result: number }[];
  return json({ live: out[2].result, total: out[4].result });
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
