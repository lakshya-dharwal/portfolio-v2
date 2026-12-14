// Projects for the Stuff grid, newest first. "Newest" is the latest commit on the project's
// GitHub repo, read at build time without a token; if GitHub can't be reached (or rate-limits
// the build), the `updated` date in src/data/site.ts is used instead.
import { projects, type Project } from '../data/site';

async function lastCommit(repo: string): Promise<string | null> {
  const slug = repo.replace(/^https:\/\/github\.com\//, '').replace(/\/$/, '');
  try {
    const res = await fetch(`https://api.github.com/repos/${slug}/commits?per_page=1`, {
      headers: { 'User-Agent': 'portfolio-build', Accept: 'application/vnd.github+json' },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const [c] = await res.json();
    return c?.commit?.committer?.date?.slice(0, 10) ?? null;
  } catch {
    return null;
  }
}

let cache: Promise<Project[]> | undefined;

export function getProjects(): Promise<Project[]> {
  cache ??= Promise.all(
    projects.map(async (p) => {
      const live = p.repo ? await lastCommit(p.repo) : null;
      return { ...p, updated: live && live > p.updated ? live : p.updated };
    }),
  ).then((list) => list.sort((a, b) => b.updated.localeCompare(a.updated)));
  return cache;
}
