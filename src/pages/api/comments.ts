import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

// Post comments, stored in the same Upstash Redis as the visitor counter (REST, no SDK).
//   GET  /api/comments?slug=…           → { comments: [...] } newest first
//   POST /api/comments {slug,name,body} → { comment }
// Without Redis env vars it answers 204 so the page shows "comments are off".
// In `npm run dev` it falls back to an in-memory store so you can try it locally.
// To remove a comment: Upstash console → LREM comments:<slug> 1 '<the JSON line>'.
export const prerender = false;

type Comment = { id: string; name: string; body: string; at: number };

const MAX_STORED = 500;
const PER_IP_PER_10_MIN = 5;
const dev = new Map<string, Comment[]>();

const env = () => {
  const url = import.meta.env.UPSTASH_REDIS_REST_URL ?? import.meta.env.KV_REST_API_URL;
  const token = import.meta.env.UPSTASH_REDIS_REST_TOKEN ?? import.meta.env.KV_REST_API_TOKEN;
  return url && token ? { url, token } : null;
};

async function redis(cmds: (string | number)[][]) {
  const s = env()!;
  const res = await fetch(`${s.url}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${s.token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmds),
  });
  if (!res.ok) throw new Error(`redis ${res.status}`);
  return (await res.json()) as { result: unknown }[];
}

let slugs: Set<string> | null = null;
async function isPost(slug: string) {
  if (!/^[a-z0-9][a-z0-9-]{0,99}$/.test(slug)) return false;
  slugs ??= new Set((await getCollection('blog', (p) => import.meta.env.DEV || !p.data.draft)).map((p) => p.id));
  return slugs.has(slug);
}

const clean = (s: unknown, max: number) =>
  String(s ?? '')
    .replace(/[\u0000-\u0009\u000B-\u001F\u007F​-‏‪-‮]/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, max);

export const GET: APIRoute = async ({ url }) => {
  const slug = url.searchParams.get('slug') ?? '';
  if (!(await isPost(slug))) return json({ error: 'unknown post' }, 404);

  if (!env()) {
    if (!import.meta.env.DEV) return new Response(null, { status: 204 });
    return json({ comments: dev.get(slug) ?? [] });
  }
  try {
    const [r] = await redis([['LRANGE', `comments:${slug}`, 0, 199]]);
    const comments = (r.result as string[]).flatMap((line) => {
      try {
        return [JSON.parse(line) as Comment];
      } catch {
        return [];
      }
    });
    return json({ comments });
  } catch {
    return json({ error: 'store unavailable' }, 502);
  }
};

export const POST: APIRoute = async ({ request, clientAddress }) => {
  let data: Record<string, unknown> = {};
  try {
    data = await request.json();
  } catch {}

  const slug = String(data.slug ?? '');
  if (!(await isPost(slug))) return json({ error: 'unknown post' }, 404);

  // bots fill the hidden field; pretend it worked
  if (data.website) return json({ comment: null });

  const name = clean(data.name, 60).replace(/\s+/g, ' ');
  const body = clean(data.body, 2000);
  if (!name) return json({ error: 'Add your name.' }, 400);
  if (body.length < 2) return json({ error: 'Write a little more.' }, 400);

  const comment: Comment = { id: crypto.randomUUID(), name, body, at: Date.now() };

  if (!env()) {
    if (!import.meta.env.DEV) return new Response(null, { status: 204 });
    dev.set(slug, [comment, ...(dev.get(slug) ?? [])]);
    return json({ comment }, 201);
  }

  const ip = (request.headers.get('x-forwarded-for')?.split(',')[0] ?? clientAddress ?? 'unknown').trim();
  try {
    const rl = `rl:comment:${ip}`;
    const [count] = await redis([
      ['INCR', rl],
      ['EXPIRE', rl, 600, 'NX'],
    ]);
    if (Number(count.result) > PER_IP_PER_10_MIN) return json({ error: 'Too many comments. Try again in a few minutes.' }, 429);

    await redis([
      ['LPUSH', `comments:${slug}`, JSON.stringify(comment)],
      ['LTRIM', `comments:${slug}`, 0, MAX_STORED - 1],
    ]);
    return json({ comment }, 201);
  } catch {
    return json({ error: 'Could not save right now. Try again soon.' }, 502);
  }
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
