import fs from 'node:fs/promises';
import path from 'node:path';
import type {
  DocsNode,
  DocsTree,
  LoadedDocPage,
  ServiceManifestEntry,
  ServicesManifest,
} from './types';
import { extractDescription, extractH1, parseFrontmatter } from './frontmatter';
import { flattenPages, rewriteTreeUrls, serviceUrlOf } from './tree';
import { commandAnchorId, type CommandMeta } from './command-links';

const LOCAL_DIR = path.resolve(process.cwd(), process.env.DOCS_LOCAL_DIR || '..');
const CORE_API_BUILD_URL = (process.env.CORE_API_BUILD_URL || '').trim().replace(/\/+$/, '');

let manifestCache: ServicesManifest | null = null;
let lastModCache: Record<string, string> | null = null;
const treeCache = new Map<string, DocsTree>();
const pagesCache = new Map<string, Map<string, LoadedDocPage>>();
const commandCache = new Map<string, Record<string, CommandMeta>>();

export async function getLastModifiedMap(): Promise<Record<string, string>> {
  if (lastModCache) return lastModCache;
  try {
    const raw = await fs.readFile(path.join(process.cwd(), 'public', 'lastmod.json'), 'utf8');
    const parsed = JSON.parse(raw) as Record<string, string>;
    lastModCache = parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    lastModCache = {};
  }
  return lastModCache;
}

export async function getManifest(): Promise<ServicesManifest> {
  if (manifestCache) return manifestCache;
  const raw = await fs.readFile(path.join(LOCAL_DIR, 'services.json'), 'utf8');
  manifestCache = JSON.parse(raw) as ServicesManifest;
  return manifestCache;
}

export async function getServices(): Promise<ServiceManifestEntry[]> {
  return (await getManifest()).services;
}

export async function getService(slug: string): Promise<ServiceManifestEntry | null> {
  const services = await getServices();
  return services.find((s) => s.slug === slug) ?? null;
}

async function fetchDynamicSnapshot(service: ServiceManifestEntry): Promise<{
  refs: { slug: string; title: string }[];
  pages: Map<string, LoadedDocPage>;
}> {
  const empty = { refs: [], pages: new Map<string, LoadedDocPage>() };
  if (!CORE_API_BUILD_URL || !service.dynamicSource) return empty;
  try {
    const res = await fetch(`${CORE_API_BUILD_URL}/v1/docs/${service.slug}/tree`, {
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return empty;
    const json = (await res.json()) as { data?: DocsTree };
    const folderName = service.dynamicSource.mergeFolder || 'Reference';
    const refFolder = json?.data?.children?.find(
      (c): c is Extract<DocsNode, { type: 'folder' }> => c.type === 'folder' && c.name === folderName,
    );
    if (!refFolder) return empty;

    const refs: { slug: string; title: string }[] = [];
    const pages = new Map<string, LoadedDocPage>();
    for (const item of refFolder.children) {
      if (item.type !== 'page' || !item.url.startsWith(`/${service.slug}/`)) continue;
      const slug = item.url.slice(`/${service.slug}/`.length);
      const pRes = await fetch(`${CORE_API_BUILD_URL}/v1/docs/${service.slug}/page/${slug}`, {
        signal: AbortSignal.timeout(5000),
      });
      if (!pRes.ok) continue;
      const pJson = (await pRes.json()) as { data?: { title?: string; markdown?: string } };
      if (!pJson?.data?.markdown) continue;
      const { meta, body } = parseFrontmatter(pJson.data.markdown);
      const title = pJson.data.title || extractH1(body, item.name);
      refs.push({ slug, title });
      pages.set(slug, {
        service: service.slug,
        slug,
        title,
        description: meta.description || extractDescription(body, service.tagline),
        frontmatter: meta,
        body,
        source: 'dynamic',
      });
    }
    return { refs, pages };
  } catch {
    return empty;
  }
}

const FALLBACK_REFERENCE_PAGES: Record<string, { slug: string; title: string; description: string; body: string }[]> = {
  discord: [
    {
      slug: 'reference/commands',
      title: 'Commands',
      description: 'Live command reference generated directly from Aserith for Discord.',
      body: '# Commands\n\nThis reference page is generated automatically from the live Discord bot.\n\nSet `CORE_API_BUILD_URL` during the static build to bake every live slash command, option, and panel page into this HTML file.\n\nIn the meantime, see [Moderation Commands](/discord/server/moderation/commands), [AI Chat & Modes](/discord/ai/overview), or [Master Feature List](/discord/features).',
    },
    {
      slug: 'reference/permissions',
      title: 'Permissions and access',
      description: 'Live dashboard module permissions and Discord role requirements.',
      body: '# Permissions and access\n\nThis reference page is generated automatically from the live Discord bot module registry.\n\nSet `CORE_API_BUILD_URL` during the static build to include the full live matrix of modules, panels, commands, and Discord permissions.\n\nIn the meantime, see [Access Levels & Guest Chat](/discord/ai/access-guests) and [Moderation Commands](/discord/server/moderation/commands).',
    },
    {
      slug: 'reference/pricing',
      title: 'Pricing and limits',
      description: 'Current plan tiers, allowances, and feature limits for Aserith for Discord.',
      body: '# Pricing and limits\n\nThis reference page is generated automatically from live plan settings configured in `/admin`.\n\nSet `CORE_API_BUILD_URL` during the static build to bake the latest plan limits into this page.\n\nIn the meantime, see [Usage Limits & Fair Use](/discord/ai/limits).',
    },
    {
      slug: 'reference/changelog',
      title: 'Changelog',
      description: 'Release notes and version history for Aserith for Discord.',
      body: '# Changelog\n\nRelease notes are loaded automatically from `core-gateway` when `CORE_API_BUILD_URL` is configured during build.',
    },
  ],
};

export async function getServiceTree(serviceSlug: string): Promise<DocsTree | null> {
  if (treeCache.has(serviceSlug)) return treeCache.get(serviceSlug)!;
  const service = await getService(serviceSlug);
  if (!service) return null;
  const navRaw = await fs.readFile(path.join(LOCAL_DIR, service.contentPath, 'navigation.json'), 'utf8');
  const rewritten = rewriteTreeUrls(service.slug, JSON.parse(navRaw) as DocsTree);
  const dyn = await fetchDynamicSnapshot(service);
  const fallbackRefs = dyn.refs.length === 0 ? (FALLBACK_REFERENCE_PAGES[service.slug] ?? []) : [];
  const effectiveRefs = dyn.refs.length > 0 ? dyn.refs : fallbackRefs.map((r) => ({ slug: r.slug, title: r.title }));

  if (effectiveRefs.length > 0) {
    const taken = new Set(effectiveRefs.map((r) => serviceUrlOf(service.slug, r.slug)));
    const strip = (nodes: DocsNode[]): DocsNode[] =>
      nodes.flatMap((n): DocsNode[] => {
        if (n.type === 'page') return taken.has(n.url) ? [] : [n];
        if (n.type === 'folder') {
          const children = strip(n.children);
          return children.length ? [{ ...n, children }] : [];
        }
        return [n];
      });
    const folderName = service.dynamicSource?.mergeFolder || 'Reference';
    const kept = strip(rewritten.children);
    const dynNodes: DocsNode[] = effectiveRefs.map((r) => ({
      type: 'page',
      name: r.title,
      url: serviceUrlOf(service.slug, r.slug),
    }));
    const idx = kept.findIndex((n) => n.type === 'folder' && n.name === folderName);
    if (idx >= 0) {
      const f = kept[idx] as Extract<DocsNode, { type: 'folder' }>;
      kept[idx] = { ...f, children: [...f.children, ...dynNodes] };
    } else {
      kept.push({ type: 'folder', name: folderName, children: dynNodes });
    }
    const merged: DocsTree = { name: rewritten.name, children: kept };
    treeCache.set(serviceSlug, merged);
    return merged;
  }

  treeCache.set(serviceSlug, rewritten);
  return rewritten;
}

export async function getServicePages(serviceSlug: string): Promise<Map<string, LoadedDocPage>> {
  if (pagesCache.has(serviceSlug)) return pagesCache.get(serviceSlug)!;
  const service = await getService(serviceSlug);
  const map = new Map<string, LoadedDocPage>();
  if (!service) return map;

  const tree = await getServiceTree(serviceSlug);
  if (!tree) return map;
  const lastModMap = await getLastModifiedMap();

  const refs = flattenPages(serviceSlug, tree);
  for (const ref of refs) {
    const mdPath = path.join(LOCAL_DIR, service.contentPath, 'content', `${ref.slug}.md`);
    try {
      const raw = await fs.readFile(mdPath, 'utf8');
      const { meta, body } = parseFrontmatter(raw);
      const title = meta.title || extractH1(body, ref.title);
      map.set(ref.slug, {
        service: service.slug,
        slug: ref.slug,
        title,
        description: meta.description || extractDescription(body, service.tagline),
        frontmatter: meta,
        body,
        source: 'static',
        lastModified: lastModMap[serviceUrlOf(service.slug, ref.slug)],
      });
    } catch {
      /* may come from dynamic source below */
    }
  }

  const dyn = await fetchDynamicSnapshot(service);
  if (dyn.pages.size > 0) {
    for (const [slug, page] of dyn.pages.entries()) {
      map.set(slug, {
        ...page,
        lastModified: page.lastModified ?? lastModMap[serviceUrlOf(service.slug, slug)],
      });
    }
  } else {
    for (const fb of FALLBACK_REFERENCE_PAGES[service.slug] ?? []) {
      if (!map.has(fb.slug)) {
        map.set(fb.slug, {
          service: service.slug,
          slug: fb.slug,
          title: fb.title,
          description: fb.description,
          frontmatter: { description: fb.description },
          body: fb.body,
          source: 'dynamic',
        });
      }
    }
  }

  pagesCache.set(serviceSlug, map);
  return map;
}

export async function getServicePage(serviceSlug: string, slug: string): Promise<LoadedDocPage | null> {
  const pages = await getServicePages(serviceSlug);
  return pages.get(slug) ?? null;
}

export async function getCommandIndex(serviceSlug: string): Promise<Record<string, CommandMeta>> {
  if (commandCache.has(serviceSlug)) return commandCache.get(serviceSlug)!;
  if (!CORE_API_BUILD_URL) return {};
  try {
    const res = await fetch(`${CORE_API_BUILD_URL}/v1/docs/${serviceSlug}/data/commands`, {
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return {};
    const json = (await res.json()) as {
      data?: { categories?: { name?: string; commands?: { name?: string; kind?: string; description?: string; needs?: string; options?: { name?: string; required?: boolean }[] }[] }[] };
    };
    const categories = json?.data?.categories;
    if (!Array.isArray(categories)) return {};
    const out: Record<string, CommandMeta> = {};
    for (const cat of categories) {
      const category = cat?.name || 'General';
      for (const cmd of cat?.commands || []) {
        if (!cmd?.name) continue;
        const name = cmd.name.trim().replace(/^\/+/, '').toLowerCase();
        out[name] = {
          name,
          anchor: commandAnchorId(name),
          category,
          description: (cmd.description || '').trim(),
          options: (cmd.options || []).map((o) => (o.required ? `${o.name}*` : o.name || '')).filter(Boolean).slice(0, 6),
          needs: cmd.needs?.trim() || null,
          kind: cmd.kind || 'slash',
        };
      }
    }
    commandCache.set(serviceSlug, out);
    return out;
  } catch {
    return {};
  }
}
