import type { APIRoute } from 'astro';
import { COOKIE, MAX_AGE, adminEnabled, checkPassword, isAdmin, sessionToken } from '../../lib/admin';
import { redis, redisEnv, clientIp, json } from '../../lib/redis';

// Owner sign-in for moderation.
//   GET    /api/admin              → { admin: boolean }
//   POST   /api/admin {password}   → sets the session cookie
//   DELETE /api/admin              → signs out
export const prerender = false;

const TRIES_PER_15_MIN = 5;

export const GET: APIRoute = async ({ cookies }) => json({ admin: await isAdmin(cookies) });

export const POST: APIRoute = async ({ request, cookies, clientAddress }) => {
  if (!adminEnabled()) return json({ error: 'Moderation is not set up (ADMIN_PASSWORD is missing).' }, 503);

  // slow down password guessing
  if (redisEnv()) {
    try {
      const rl = `rl:admin:${clientIp(request, clientAddress)}`;
      const [count] = await redis([
        ['INCR', rl],
        ['EXPIRE', rl, 900, 'NX'],
      ]);
      if (Number(count.result) > TRIES_PER_15_MIN) return json({ error: 'Too many tries. Wait 15 minutes.' }, 429);
    } catch {
      return json({ error: 'Could not check right now. Try again soon.' }, 502);
    }
  }

  let password = '';
  try {
    password = String((await request.json()).password ?? '');
  } catch {}
  if (!(await checkPassword(password))) return json({ error: 'Wrong password.' }, 401);

  cookies.set(COOKIE, await sessionToken(), {
    path: '/',
    httpOnly: true,
    secure: !import.meta.env.DEV,
    sameSite: 'strict',
    maxAge: MAX_AGE,
  });
  return json({ admin: true });
};

export const DELETE: APIRoute = async ({ cookies }) => {
  cookies.delete(COOKIE, { path: '/' });
  return json({ admin: false });
};
