// Static + client search index matching aserith-core-gateway SearchHit shape.

export interface StaticSearchSection {
  heading: string | null;
  anchor: string | null;
  body: string;
}

export interface StaticSearchEntry {
  service: string;
  serviceName: string;
  slug: string;
  url: string;
  title: string;
  description: string;
  sections: StaticSearchSection[];
}

export interface SearchHit {
  service: string;
  serviceName: string;
  slug: string;
  url: string;
  title: string;
  heading: string | null;
  anchor: string | null;
  snippet: string;
}

const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '');

function makeSnippet(body: string, words: string[]): string {
  if (!body) return '';
  const low = norm(body);
  const at = words.map((w) => low.indexOf(w)).filter((i) => i >= 0).sort((a, b) => a - b)[0] ?? 0;
  const start = Math.max(0, at - 40);
  const cut = body.slice(start, start + 160).trim();
  return `${start > 0 ? '…' : ''}${cut}${start + 160 < body.length ? '…' : ''}`;
}

export function searchStaticIndex(
  query: string,
  entries: StaticSearchEntry[],
  serviceFilter: string | null,
  limit = 12,
): SearchHit[] {
  const words = norm(query).split(/\s+/).filter(Boolean).slice(0, 8);
  if (!words.length) return [];
  const full = words.join(' ');
  const scored: { score: number; hit: SearchHit }[] = [];

  for (const page of entries) {
    if (serviceFilter && serviceFilter !== 'all' && page.service !== serviceFilter) continue;
    const titleNorm = norm(page.title);
    const all = norm(`${page.title} ${page.slug} ${page.sections.map((s) => `${s.heading ?? ''} ${s.body}`).join(' ')}`);
    if (!words.every((w) => all.includes(w))) continue;

    let score = titleNorm === full ? 100 : titleNorm.startsWith(full) ? 80 : words.every((w) => titleNorm.includes(w)) ? 50 : 0;
    score += words.filter((w) => titleNorm.includes(w)).length * 15;

    let best: StaticSearchSection | null = page.sections[0] ?? null;
    let bestScore = -1;
    for (const sec of page.sections) {
      const h = norm(sec.heading ?? '');
      const b = norm(sec.body);
      const s = words.reduce((n, w) => n + (h.includes(w) ? 10 : 0) + (b.includes(w) ? 2 : 0), 0);
      if (s > bestScore) {
        bestScore = s;
        best = sec;
      }
    }
    score += Math.max(0, bestScore);
    const url = best?.anchor ? `${page.url}#${best.anchor}` : page.url;

    scored.push({
      score,
      hit: {
        service: page.service,
        serviceName: page.serviceName,
        slug: page.slug,
        url,
        title: page.title,
        heading: best?.heading ?? null,
        anchor: best?.anchor ?? null,
        snippet: makeSnippet(best?.body ?? page.description, words),
      },
    });
  }

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.hit);
}
