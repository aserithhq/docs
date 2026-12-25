// Static + client BM25 search powered by MiniSearch (prefix, fuzzy, field boosts).
// Output shape matches aserith-core-gateway SearchHit for compatibility.

import MiniSearch, { type SearchResult } from 'minisearch';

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

interface SearchDoc {
  id: number;
  service: string;
  serviceName: string;
  slug: string;
  slugText: string;
  pageUrl: string;
  title: string;
  heading: string;
  anchor: string;
  body: string;
  snippetSource: string;
}

const fold = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '');

const tokenize = (text: string): string[] =>
  fold(text)
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

const fuzzyLimit = (term: string): number | boolean => {
  if (term.length >= 7) return 2;
  if (term.length >= 4) return 1;
  return false;
};

interface CachedIndex {
  engine: MiniSearch<SearchDoc>;
  docs: SearchDoc[];
}

const indexCache = new WeakMap<StaticSearchEntry[], CachedIndex>();

function getIndex(entries: StaticSearchEntry[]): CachedIndex {
  const cached = indexCache.get(entries);
  if (cached) return cached;

  const docs: SearchDoc[] = [];
  let id = 0;

  for (const page of entries) {
    const sections = page.sections.length
      ? page.sections
      : [{ heading: null, anchor: null, body: page.description }];
    const slugText = page.slug.replace(/[/_-]+/g, ' ');

    for (const sec of sections) {
      docs.push({
        id: id++,
        service: page.service,
        serviceName: page.serviceName,
        slug: page.slug,
        slugText,
        pageUrl: page.url,
        title: page.title,
        heading: sec.heading ?? '',
        anchor: sec.anchor ?? '',
        body: sec.body,
        snippetSource: sec.body || page.description,
      });
    }
  }

  const engine = new MiniSearch<SearchDoc>({
    fields: ['title', 'heading', 'slugText', 'body'],
    storeFields: ['service'],
    tokenize,
    processTerm: (term) => term,
    searchOptions: {
      boost: { title: 4, heading: 3, slugText: 2, body: 1 },
      prefix: true,
      fuzzy: fuzzyLimit,
      bm25: { k: 1.2, b: 0.7, d: 0.5 },
    },
  });

  engine.addAll(docs);
  const built = { engine, docs };
  indexCache.set(entries, built);
  return built;
}

function makeSnippet(body: string, terms: string[], maxLen = 160): string {
  const clean = body.replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  if (clean.length <= maxLen) return clean;

  const low = fold(clean);
  let hitIdx = -1;
  for (const term of terms) {
    const idx = low.indexOf(term);
    if (idx >= 0 && (hitIdx < 0 || idx < hitIdx)) hitIdx = idx;
  }
  if (hitIdx < 0) {
    const end = clean.lastIndexOf(' ', maxLen);
    return `${clean.slice(0, end > 40 ? end : maxLen).trim()}…`;
  }

  let start = Math.max(0, hitIdx - 48);
  if (start > 0) {
    const nextSpace = clean.indexOf(' ', start);
    if (nextSpace >= 0 && nextSpace < hitIdx) start = nextSpace + 1;
  }
  let end = Math.min(clean.length, start + maxLen);
  if (end < clean.length) {
    const prevSpace = clean.lastIndexOf(' ', end);
    if (prevSpace > start + 40) end = prevSpace;
  }

  return `${start > 0 ? '…' : ''}${clean.slice(start, end).trim()}${end < clean.length ? '…' : ''}`;
}

export function searchStaticIndex(
  query: string,
  entries: StaticSearchEntry[],
  serviceFilter: string | null,
  limit = 12,
): SearchHit[] {
  const queryTerms = tokenize(query).slice(0, 8);
  if (!queryTerms.length || !entries.length) return [];

  const { engine, docs } = getIndex(entries);
  const filter =
    serviceFilter && serviceFilter !== 'all'
      ? (result: SearchResult) => result.service === serviceFilter
      : undefined;

  const seenPages = new Set<string>();
  const hits: SearchHit[] = [];

  const collect = (raw: ReturnType<MiniSearch<SearchDoc>['search']>) => {
    for (const r of raw) {
      const doc = docs[r.id as number];
      if (!doc || seenPages.has(doc.pageUrl)) continue;
      seenPages.add(doc.pageUrl);
      const matchTerms = [...new Set([...r.terms.map(fold), ...queryTerms])];
      hits.push({
        service: doc.service,
        serviceName: doc.serviceName,
        slug: doc.slug,
        url: doc.anchor ? `${doc.pageUrl}#${doc.anchor}` : doc.pageUrl,
        title: doc.title,
        heading: doc.heading || null,
        anchor: doc.anchor || null,
        snippet: makeSnippet(doc.snippetSource, matchTerms),
      });
      if (hits.length >= limit) break;
    }
  };

  // Pass 1: exact + prefix AND (all terms in section, zero fuzzy noise).
  collect(engine.search(query, { combineWith: 'AND', fuzzy: false, filter }));

  // Pass 2: tight 1-edit fuzzy AND (catches single-char typos like "approl").
  if (hits.length < limit) {
    collect(
      engine.search(query, {
        combineWith: 'AND',
        fuzzy: (term) => (term.length >= 4 ? 1 : false),
        filter,
      }),
    );
  }

  // Pass 3: exact + prefix OR (keeps real exact hits like "AutoMod" above fuzzy near-misses).
  if (hits.length < limit && queryTerms.length > 1) {
    collect(engine.search(query, { combineWith: 'OR', fuzzy: false, filter }));
  }

  // Pass 4: broader fuzzy fallback (catches transpositions like "openboa" -> "openbao").
  if (hits.length < limit) {
    collect(engine.search(query, { combineWith: 'OR', fuzzy: fuzzyLimit, filter }));
  }

  return hits;
}
