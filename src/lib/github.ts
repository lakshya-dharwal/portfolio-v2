// Pulls the public GitHub contribution calendar at build time (no token needed).
// Returns the last `days` days, oldest first. Falls back to empty days if GitHub is unreachable.
export type Day = { date: string; level: number; label: string };

export async function getContributions(user: string, days = 96): Promise<{ days: Day[]; ok: boolean }> {
  try {
    const res = await fetch(`https://github.com/users/${user}/contributions`, {
      headers: { 'User-Agent': 'portfolio-build' },
    });
    if (!res.ok) throw new Error(String(res.status));
    const html = await res.text();
    const tips = new Map<string, string>();
    for (const m of html.matchAll(/<tool-tip[^>]*for="([^"]+)"[^>]*>([^<]*)</g)) tips.set(m[1], m[2].trim());
    const out: Day[] = [];
    for (const m of html.matchAll(/data-date="(\d{4}-\d{2}-\d{2})"\s+id="([^"]+)"\s+data-level="(\d)"/g)) {
      out.push({ date: m[1], level: Number(m[3]), label: tips.get(m[2]) ?? '' });
    }
    out.sort((a, b) => a.date.localeCompare(b.date));
    if (!out.length) throw new Error('no days');
    return { days: out.slice(-days), ok: true };
  } catch {
    const today = new Date();
    const blank = Array.from({ length: days }, (_, i) => {
      const d = new Date(today);
      d.setUTCDate(d.getUTCDate() - (days - 1 - i));
      return { date: d.toISOString().slice(0, 10), level: 0, label: '' };
    });
    return { days: blank, ok: false };
  }
}
