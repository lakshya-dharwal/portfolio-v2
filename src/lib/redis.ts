// Shared Upstash Redis access over REST (no SDK). Used by comments, the guestbook and the visitor counter.
// Works with either env naming: UPSTASH_REDIS_REST_* or the Vercel Marketplace KV_REST_API_*.
export const redisEnv = () => {
  const url = import.meta.env.UPSTASH_REDIS_REST_URL ?? import.meta.env.KV_REST_API_URL;
  const token = import.meta.env.UPSTASH_REDIS_REST_TOKEN ?? import.meta.env.KV_REST_API_TOKEN;
  return url && token ? { url, token } : null;
};

export async function redis(cmds: (string | number)[][]) {
  const s = redisEnv();
  if (!s) throw new Error('redis not configured');
  const res = await fetch(`${s.url}/pipeline`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${s.token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(cmds),
  });
  if (!res.ok) throw new Error(`redis ${res.status}`);
  return (await res.json()) as { result: unknown }[];
}

// Remove the entry with this id from a list of JSON lines. Returns how many were removed (0 if not found).
export async function removeById(key: string, id: string) {
  const [r] = await redis([['LRANGE', key, 0, -1]]);
  const line = (r.result as string[]).find((l) => {
    try {
      return (JSON.parse(l) as { id?: string }).id === id;
    } catch {
      return false;
    }
  });
  if (!line) return 0;
  const [rm] = await redis([['LREM', key, 1, line]]);
  return Number(rm.result);
}

// Strip control / bidi characters, squash blank runs, trim, cap length.
export const clean = (s: unknown, max: number) =>
  String(s ?? '')
    .replace(/[\u0000-\u0009\u000B-\u001F\u007F​-‏‪-‮]/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, max);

export const clientIp = (request: Request, fallback?: string) =>
  (request.headers.get('x-forwarded-for')?.split(',')[0] ?? fallback ?? 'unknown').trim();

export const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
