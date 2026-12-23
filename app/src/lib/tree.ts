import type { DocsNode, DocsPageRef, DocsTree } from './types.ts';

export const normalizePath = (p: string): string => {
  const t = p.split(/[?#]/)[0].replace(/\/+$/, '');
  return t || '/';
};

export const slugFromNavUrl = (url: string): string | null => {
  if (url === '/docs' || url === '/docs/') return 'index';
  if (url.startsWith('/docs/')) return url.slice('/docs/'.length).replace(/\/+$/, '') || 'index';
  return null;
};

export const serviceUrlOf = (service: string, slug: string): string =>
  slug === 'index' || !slug ? `/${service}` : `/${service}/${slug}`;

export const slugFromServiceUrl = (service: string, url: string): string => {
  const prefix = `/${service}`;
  if (url === prefix || url === `${prefix}/`) return 'index';
  if (url.startsWith(`${prefix}/`)) return url.slice(prefix.length + 1).replace(/\/+$/, '') || 'index';
  return 'index';
};

/** Rewrites `/docs/...` URLs in navigation.json to `/<service>/...`. */
export function rewriteTreeUrls(service: string, tree: DocsTree): DocsTree {
  const walk = (nodes: DocsNode[]): DocsNode[] =>
    nodes.flatMap((n): DocsNode[] => {
      if (n.type === 'page') {
        if (n.url.startsWith(`/${service}`)) return [n];
        const slug = slugFromNavUrl(n.url);
        if (!slug) return [];
        return [{ ...n, url: serviceUrlOf(service, slug) }];
      }
      if (n.type === 'folder') {
        const children = walk(n.children);
        return children.length ? [{ ...n, children }] : [];
      }
      return [n];
    });
  return { name: tree.name, children: walk(tree.children) };
}

export function flattenPages(service: string, tree: DocsTree): DocsPageRef[] {
  const out: DocsPageRef[] = [];
  const walk = (nodes: DocsNode[]) => {
    for (const n of nodes) {
      if (n.type === 'page') {
        out.push({ slug: slugFromServiceUrl(service, n.url), title: n.name, url: n.url });
      } else if (n.type === 'folder') {
        walk(n.children);
      }
    }
  };
  walk(tree.children);
  return out;
}

export function trailTo(
  service: string,
  tree: DocsTree,
  path: string,
): { folders: string[]; folderItems: { name: string; url: string }[]; page: DocsPageRef } | null {
  const target = normalizePath(path);
  const firstUrl = (nodes: DocsNode[]): string | null => {
    for (const c of nodes) {
      if (c.type === 'page') return c.url;
      if (c.type === 'folder') {
        const found = firstUrl(c.children);
        if (found) return found;
      }
    }
    return null;
  };
  const walk = (
    nodes: DocsNode[],
    folderItems: { name: string; url: string }[],
  ): { folders: string[]; folderItems: { name: string; url: string }[]; page: DocsPageRef } | null => {
    for (const n of nodes) {
      if (n.type === 'page' && normalizePath(n.url) === target) {
        return {
          folders: folderItems.map((f) => f.name),
          folderItems,
          page: { slug: slugFromServiceUrl(service, n.url), title: n.name, url: n.url },
        };
      }
      if (n.type === 'folder') {
        const entryUrl = firstUrl(n.children);
        const nextItems = entryUrl ? [...folderItems, { name: n.name, url: entryUrl }] : folderItems;
        const hit = walk(n.children, nextItems);
        if (hit) return hit;
      }
    }
    return null;
  };
  return walk(tree.children, []);
}

export function buildPageMetaMap(tree: DocsTree, fallbackSection = 'Docs'): Record<string, { title: string; section: string }> {
  const out: Record<string, { title: string; section: string }> = {};
  const walk = (nodes: DocsNode[], folders: string[]) => {
    for (const n of nodes) {
      if (n.type === 'page') {
        out[normalizePath(n.url)] = {
          title: n.name,
          section: folders.join(' / ') || fallbackSection,
        };
      } else if (n.type === 'folder') {
        walk(n.children, [...folders, n.name]);
      }
    }
  };
  walk(tree.children, []);
  return out;
}

export function neighbours(service: string, tree: DocsTree, path: string): { prev: DocsPageRef | null; next: DocsPageRef | null } {
  const pages = flattenPages(service, tree);
  const target = normalizePath(path);
  const i = pages.findIndex((p) => normalizePath(p.url) === target);
  if (i < 0) return { prev: null, next: null };
  return { prev: pages[i - 1] ?? null, next: pages[i + 1] ?? null };
}

/** Rewrites internal `/docs/...` markdown hrefs to `/<service>/...` while keeping external/hash links safe. */
export function rewriteDocHref(href: string, service: string): { kind: 'internal' | 'external' | 'hash' | 'mailto' | 'invalid'; href: string } {
  const trimmed = href.trim();
  if (!trimmed) return { kind: 'invalid', href: '' };
  if (/^mailto:[^\s\u0000-\u001f\u007f]+$/i.test(trimmed)) return { kind: 'mailto', href: trimmed };
  if (trimmed.startsWith('#')) return { kind: 'hash', href: trimmed };
  if (trimmed === '/docs' || trimmed === '/docs/') return { kind: 'internal', href: `/${service}` };
  if (trimmed.startsWith('/docs/')) return { kind: 'internal', href: `/${service}/${trimmed.slice('/docs/'.length)}` };
  if (trimmed.startsWith('/docs#') || trimmed.startsWith('/docs?')) {
    return { kind: 'internal', href: `/${service}${trimmed.slice('/docs'.length)}` };
  }
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return { kind: 'internal', href: trimmed };
  try {
    const u = new URL(trimmed);
    if (u.protocol === 'https:' || u.protocol === 'http:') return { kind: 'external', href: u.toString() };
  } catch {
    return { kind: 'invalid', href: '' };
  }
  return { kind: 'invalid', href: '' };
}
