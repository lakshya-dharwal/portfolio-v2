import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import { redis, redisEnv as env, clean, clientIp, json, removeById } from '../../lib/redis';
import { isAdmin } from '../../lib/admin';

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

let slugs: Set<string> | null = null;
async function isPost(slug: string) {
  if (!/^[a-z0-9][a-z0-9-]{0,99}$/.test(slug)) return false;
  slugs ??= new Set((await getCollection('blog', (p) => import.meta.env.DEV || !p.data.draft)).map((p) => p.id));
  return slugs.has(slug);
}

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

  const ip = clientIp(request, clientAddress);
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

// DELETE /api/comments?slug=…&id=…  (owner only; see /admin)
export const DELETE: APIRoute = async ({ url, cookies }) => {
  if (!(await isAdmin(cookies))) return json({ error: 'Not allowed.' }, 403);
  const slug = url.searchParams.get('slug') ?? '';
  const id = url.searchParams.get('id') ?? '';
  if (!(await isPost(slug))) return json({ error: 'unknown post' }, 404);
  if (!id) return json({ error: 'Missing id.' }, 400);

  if (!env()) {
    if (!import.meta.env.DEV) return new Response(null, { status: 204 });
    const before = dev.get(slug) ?? [];
    const after = before.filter((c) => c.id !== id);
    dev.set(slug, after);
    return json({ removed: before.length - after.length });
  }
  try {
    return json({ removed: await removeById(`comments:${slug}`, id) });
  } catch {
    return json({ error: 'Could not delete right now.' }, 502);
  }
};
