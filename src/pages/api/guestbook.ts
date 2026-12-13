import type { APIRoute } from 'astro';
import { redis, redisEnv, clean, clientIp, json, removeById } from '../../lib/redis';
import { isAdmin } from '../../lib/admin';

// The guestbook: short notes from visitors, newest first.
//   GET  /api/guestbook                      → { notes: [...] }
//   POST /api/guestbook {name, note, stamp}  → { note }
// Same Redis as comments. Without it: 204 in production, in-memory in `npm run dev`.
// To remove a note: Upstash console → LREM guestbook 1 '<the JSON line>'.
export const prerender = false;

export const STAMPS = ['👋', '🩺', '🧠', '🧬', '🚀', '☕', '✨', '🔥'] as const;
type Note = { id: string; name: string; note: string; stamp: string; from: string; at: number };

const KEY = 'guestbook';
const MAX_STORED = 1000;
const PER_IP_PER_HOUR = 3;
let dev: Note[] = [];

export const GET: APIRoute = async () => {
  if (!redisEnv()) {
    if (!import.meta.env.DEV) return new Response(null, { status: 204 });
    return json({ notes: dev });
  }
  try {
    const [r] = await redis([['LRANGE', KEY, 0, 299]]);
    const notes = (r.result as string[]).flatMap((line) => {
      try {
        return [JSON.parse(line) as Note];
      } catch {
        return [];
      }
    });
    return json({ notes });
  } catch {
    return json({ error: 'store unavailable' }, 502);
  }
};

export const POST: APIRoute = async ({ request, clientAddress }) => {
  let data: Record<string, unknown> = {};
  try {
    data = await request.json();
  } catch {}

  if (data.website) return json({ note: null }); // honeypot

  const name = clean(data.name, 40).replace(/\s+/g, ' ');
  const note = clean(data.note, 280);
  const from = clean(data.from, 40).replace(/\s+/g, ' ');
  const stamp = (STAMPS as readonly string[]).includes(String(data.stamp)) ? String(data.stamp) : STAMPS[0];
  if (!name) return json({ error: 'Add your name.' }, 400);
  if (note.length < 2) return json({ error: 'Leave a few words.' }, 400);

  const entry: Note = { id: crypto.randomUUID(), name, note, stamp, from, at: Date.now() };

  if (!redisEnv()) {
    if (!import.meta.env.DEV) return new Response(null, { status: 204 });
    dev = [entry, ...dev];
    return json({ note: entry }, 201);
  }

  try {
    const rl = `rl:guestbook:${clientIp(request, clientAddress)}`;
    const [count] = await redis([
      ['INCR', rl],
      ['EXPIRE', rl, 3600, 'NX'],
    ]);
    if (Number(count.result) > PER_IP_PER_HOUR) return json({ error: "You've signed a few times already. Come back later!" }, 429);
    await redis([
      ['LPUSH', KEY, JSON.stringify(entry)],
      ['LTRIM', KEY, 0, MAX_STORED - 1],
    ]);
    return json({ note: entry }, 201);
  } catch {
    return json({ error: 'Could not save right now. Try again soon.' }, 502);
  }
};

// DELETE /api/guestbook?id=…  (owner only; see /admin)
export const DELETE: APIRoute = async ({ url, cookies }) => {
  if (!(await isAdmin(cookies))) return json({ error: 'Not allowed.' }, 403);
  const id = url.searchParams.get('id') ?? '';
  if (!id) return json({ error: 'Missing id.' }, 400);

  if (!redisEnv()) {
    if (!import.meta.env.DEV) return new Response(null, { status: 204 });
    const before = dev.length;
    dev = dev.filter((x) => x.id !== id);
    return json({ removed: before - dev.length });
  }
  try {
    return json({ removed: await removeById(KEY, id) });
  } catch {
    return json({ error: 'Could not delete right now.' }, 502);
  }
};
