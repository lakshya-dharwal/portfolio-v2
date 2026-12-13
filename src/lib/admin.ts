import type { AstroCookies } from 'astro';

// Owner-only moderation. The password lives in the ADMIN_PASSWORD env var (set in Vercel, never in the repo).
// Logging in at /admin sets an HttpOnly cookie holding HMAC(password, …): the password itself never sits in the
// browser, and changing ADMIN_PASSWORD signs every old session out.
// In `npm run dev` without ADMIN_PASSWORD, the password is "dev" so moderation can be tried locally.
export const COOKIE = 'ld_admin';
export const MAX_AGE = 60 * 60 * 24 * 30; // 30 days

const password = () => import.meta.env.ADMIN_PASSWORD || (import.meta.env.DEV ? 'dev' : '');

const hex = (buf: ArrayBuffer) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');

async function hmac(key: string, msg: string) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(msg)));
}

// compares two strings without leaking where they differ through timing
async function same(a: string, b: string) {
  const [x, y] = await Promise.all([hmac('cmp', a), hmac('cmp', b)]);
  let d = 0;
  for (let i = 0; i < x.length; i++) d |= x.charCodeAt(i) ^ y.charCodeAt(i);
  return d === 0;
}

export const adminEnabled = () => password().length > 0;

export async function checkPassword(given: string) {
  return adminEnabled() && (await same(given, password()));
}

export const sessionToken = () => hmac(password(), 'ld-admin-session-v1');

export async function isAdmin(cookies: AstroCookies) {
  const v = cookies.get(COOKIE)?.value;
  return !!v && adminEnabled() && (await same(v, await sessionToken()));
}
