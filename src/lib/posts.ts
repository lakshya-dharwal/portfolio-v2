import { getCollection } from 'astro:content';

// Drafts show up while you run `npm run dev`, never on the live site.
export async function getPosts() {
  const posts = await getCollection('blog', (p) => import.meta.env.DEV || !p.data.draft);
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

// The exact publish date for post lists, e.g. "Dec 12, 2026".
export const fmtShort = (d: Date) =>
  d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

export const fmtLong = (d: Date) =>
  d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });

export const readMins = (body = '') => Math.max(1, Math.round(body.split(/\s+/).length / 230));
