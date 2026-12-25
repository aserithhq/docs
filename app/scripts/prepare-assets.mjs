import fs from 'node:fs/promises';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(import.meta.dirname, '..');
const LOCAL_DIR = path.resolve(ROOT, process.env.DOCS_LOCAL_DIR || '..');
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://docs.aserith.com').replace(/\/+$/, '');
const CORE_API_BUILD_URL = (process.env.CORE_API_BUILD_URL || '').trim().replace(/\/+$/, '');
const PUBLIC_DIR = path.join(ROOT, 'public');

function stripFrontmatter(md) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?/.exec(md);
  if (!m) return { meta: {}, body: md };
  const meta = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = /^([a-zA-Z0-9_-]+)\s*:\s*(.*)$/.exec(line.trim());
    if (!kv) continue;
    meta[kv[1].toLowerCase()] = kv[2].trim().replace(/^["']|["']$/g, '');
  }
  return { meta, body: md.slice(m[0].length) };
}

function plainText(md) {
  return md
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/^\s*:{3,}[a-z]*[^\n]*$/gm, ' ')
    .replace(/^\s*={3,}[^\n]*$/gm, ' ')
    .replace(/^\s*\|[\s\-:|]+\|\s*$/gm, ' ')
    .replace(/^\s*>\s?/gm, '')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[`*_#|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractTitle(body, fallback) {
  let fenced = false;
  for (const line of body.split(/\r?\n/)) {
    if (/^\s*(```|~~~)/.test(line)) fenced = !fenced;
    if (fenced) continue;
    const m = /^#\s+(.+?)\s*$/.exec(line.trim());
    if (m) return m[1].trim();
  }
  return fallback;
}

function clampDescription(text) {
  const clean = text.replace(/\s+/g, ' ').trim();
  if (clean.length <= 160) return clean;
  const cut = clean.slice(0, 157);
  const space = cut.lastIndexOf(' ');
  return `${(space > 90 ? cut.slice(0, space) : cut).replace(/[,:;.\-\s]+$/, '')}...`;
}

function extractDescription(meta, body) {
  if (meta.description) return clampDescription(meta.description);
  const p = body
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/^\s*:{3,}[a-z]*[^\n]*$/gm, ' ')
    .replace(/^\s*={3,}[^\n]*$/gm, ' ')
    .replace(/^\s*\|.*\|\s*$/gm, ' ')
    .replace(/^\s*[-*_]{3,}\s*$/gm, ' ')
    .replace(/^\s*#{1,6}\s+.+$/gm, ' ')
    .replace(/^\s*>\s?/gm, '')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[`*_#]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  if (p.length <= 160) return p;
  const cut = p.slice(0, 157);
  const space = cut.lastIndexOf(' ');
  return `${(space > 90 ? cut.slice(0, space) : cut).replace(/[,:;.\-\s]+$/, '')}...`;
}

function buildGitDateMap(repoDir) {
  const map = new Map();
  try {
    const out = execFileSync(
      'git',
      ['-C', repoDir, 'log', '--format=DATE:%cs', '--name-only', '--diff-filter=AM'],
      { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 },
    );
    let currentDate = null;
    for (const line of out.split(/\r?\n/)) {
      if (line.startsWith('DATE:')) {
        currentDate = line.slice(5).trim();
      } else if (currentDate && line.trim()) {
        const key = line.trim().replace(/\\/g, '/');
        if (!map.has(key)) map.set(key, currentDate);
      }
    }
  } catch {
    /* non-git fallback */
  }
  return map;
}

function slugFromNavUrl(url) {
  if (url === '/docs' || url === '/docs/') return 'index';
  if (url.startsWith('/docs/')) return url.slice('/docs/'.length).replace(/\/+$/, '');
  return null;
}

function serviceUrlFor(service, slug) {
  return slug === 'index' ? `/${service}` : `/${service}/${slug}`;
}

function headingAnchor(heading) {
  return heading
    .toLowerCase()
    .replace(/[^a-z0-9 _-]/g, '')
    .replace(/ /g, '-');
}

function sectionsOf(body) {
  const out = [{ heading: null, anchor: null, lines: [] }];
  let fenced = false;
  for (const line of body.split(/\r?\n/)) {
    if (/^\s*(```|~~~)/.test(line)) fenced = !fenced;
    if (!fenced) {
      const m = /^#{2,4}\s+(.+?)\s*#*\s*$/.exec(line);
      if (m) {
        const h = plainText(m[1]);
        out.push({ heading: h, anchor: headingAnchor(h) || null, lines: [] });
        continue;
      }
    }
    out[out.length - 1].lines.push(line);
  }
  return out
    .map((s) => ({ heading: s.heading, anchor: s.anchor, body: plainText(s.lines.join('\n')).slice(0, 2400) }))
    .filter((s) => s.heading || s.body);
}

function flattenNav(node, acc = [], seen = new Set()) {
  for (const c of node.children || []) {
    if (c.type === 'page' && c.url) {
      const slug = slugFromNavUrl(c.url);
      if (slug && !seen.has(slug)) {
        seen.add(slug);
        acc.push({ slug, fallbackTitle: c.name || slug });
      }
    } else if (c.type === 'folder') {
      flattenNav(c, acc, seen);
    }
  }
  return acc;
}

function escapeXml(str) {
  return str
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

async function copyDir(src, dst) {
  await fs.mkdir(dst, { recursive: true });
  const entries = await fs.readdir(src, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;
    const from = path.join(src, entry.name);
    const to = path.join(dst, entry.name);
    if (entry.isDirectory()) {
      await copyDir(from, to);
    } else if (/\.(png|jpg|jpeg|webp|gif|svg|webm|mp4|avif)$/i.test(entry.name)) {
      await fs.copyFile(from, to);
    }
  }
}

async function fetchDynamicPages(serviceSlug) {
  if (!CORE_API_BUILD_URL) return [];
  try {
    const res = await fetch(`${CORE_API_BUILD_URL}/v1/docs/${serviceSlug}/tree`, {
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return [];
    const json = await res.json();
    const tree = json?.data;
    if (!tree?.children) return [];
    const refFolder = tree.children.find((c) => c.type === 'folder' && c.name === 'Reference');
    if (!refFolder?.children) return [];
    const pages = [];
    for (const item of refFolder.children) {
      if (item.type !== 'page' || !item.url?.startsWith(`/${serviceSlug}/`)) continue;
      const slug = item.url.slice(`/${serviceSlug}/`.length);
      const pRes = await fetch(`${CORE_API_BUILD_URL}/v1/docs/${serviceSlug}/page/${slug}`, {
        signal: AbortSignal.timeout(5000),
      });
      if (!pRes.ok) continue;
      const pJson = await pRes.json();
      if (pJson?.data?.markdown) {
        const rawDate = pJson.data.updatedAt || pJson.data.generatedAt || '';
        const dateMatch = /^(\d{4}-\d{2}-\d{2})/.exec(String(rawDate));
        pages.push({
          slug,
          title: pJson.data.title || item.name,
          markdown: pJson.data.markdown,
          source: 'dynamic',
          updatedAt: dateMatch ? dateMatch[1] : undefined,
        });
      }
    }
    return pages;
  } catch {
    return [];
  }
}

async function main() {
  const manifestRaw = await fs.readFile(path.join(LOCAL_DIR, 'services.json'), 'utf8');
  const manifest = JSON.parse(manifestRaw);
  const gitDates = buildGitDateMap(LOCAL_DIR);
  const today = new Date().toISOString().slice(0, 10);
  const lastModByUrl = {};
  const searchEntries = [];
  const sitemapUrls = [
    { loc: `${SITE_URL}`, lastmod: today, priority: '1.0', changefreq: 'weekly' },
  ];
  const llmsLines = [
    `# ${manifest.brand} Documentation`,
    '',
    `> Official multi-service documentation hub for Aserith products.`,
    '',
  ];
  const llmsFull = [
    `# ${manifest.brand} Complete Documentation`,
    '',
    `Source: ${SITE_URL}`,
    '',
  ];

  await fs.mkdir(PUBLIC_DIR, { recursive: true });
  const assetsRoot = path.join(PUBLIC_DIR, 'assets');
  await fs.rm(assetsRoot, { recursive: true, force: true });

  for (const svc of manifest.services) {
    const svcDir = path.join(LOCAL_DIR, svc.contentPath);
    const imagesDir = path.join(svcDir, 'images');
    try {
      await fs.access(imagesDir);
      await copyDir(imagesDir, path.join(assetsRoot, svc.slug, 'images'));
    } catch {
      /* no images dir */
    }

    const nav = JSON.parse(await fs.readFile(path.join(svcDir, 'navigation.json'), 'utf8'));
    const staticEntries = flattenNav(nav);
    const bySlug = new Map();

    for (const entry of staticEntries) {
      const mdPath = path.join(svcDir, 'content', `${entry.slug}.md`);
      try {
        const raw = await fs.readFile(mdPath, 'utf8');
        bySlug.set(entry.slug, { slug: entry.slug, title: entry.fallbackTitle, markdown: raw, source: 'static' });
      } catch {
        /* skip missing file */
      }
    }

    if (svc.dynamicSource) {
      const dynPages = await fetchDynamicPages(svc.slug);
      for (const dp of dynPages) {
        bySlug.set(dp.slug, dp);
      }
    }

    llmsLines.push(`## ${svc.name}`, '', svc.description || svc.tagline, '');
    llmsFull.push(`# ${svc.name}`, '', svc.description || svc.tagline, '');

    for (const page of bySlug.values()) {
      const { meta, body } = stripFrontmatter(page.markdown);
      if (meta.noindex === 'true') continue;
      const title = extractTitle(body, page.title);
      const description = extractDescription(meta, body);
      const urlPath = serviceUrlFor(svc.slug, page.slug);
      const fullUrl = `${SITE_URL}${urlPath}`;

      searchEntries.push({
        service: svc.slug,
        serviceName: svc.shortName,
        slug: page.slug,
        url: urlPath,
        title,
        description,
        sections: sectionsOf(body),
      });

      const relMd = `${svc.contentPath}/content/${page.slug}.md`.replace(/\\/g, '/');
      const lastmod =
        page.source === 'dynamic'
          ? (page.updatedAt || today)
          : (gitDates.get(relMd) || today);
      lastModByUrl[urlPath] = lastmod;

      sitemapUrls.push({
        loc: fullUrl,
        lastmod,
        priority: page.slug === 'index' ? '0.9' : page.slug.includes('/') ? '0.7' : '0.8',
        changefreq: page.source === 'dynamic' ? 'daily' : 'weekly',
      });

      llmsLines.push(`- [${title}](${fullUrl}): ${description}`);
      llmsFull.push(`## ${title} (${fullUrl})`, '', body.trim(), '', '---', '');
    }

    llmsLines.push('');
  }

  const latestMod = sitemapUrls
    .slice(1)
    .map((u) => u.lastmod)
    .filter(Boolean)
    .sort()
    .at(-1);
  if (latestMod) sitemapUrls[0].lastmod = latestMod;

  const sitemapXml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...sitemapUrls.map(
      (u) =>
        `  <url><loc>${escapeXml(u.loc)}</loc><lastmod>${u.lastmod}</lastmod><changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`,
    ),
    '</urlset>',
    '',
  ].join('\n');

  const robotsTxt = [
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${SITE_URL}/sitemap.xml`,
    `# AI documentation index: ${SITE_URL}/llms.txt`,
    '',
  ].join('\n');

  await Promise.all([
    fs.writeFile(path.join(PUBLIC_DIR, 'search-index.json'), JSON.stringify(searchEntries), 'utf8'),
    fs.writeFile(path.join(PUBLIC_DIR, 'lastmod.json'), JSON.stringify(lastModByUrl), 'utf8'),
    fs.writeFile(path.join(PUBLIC_DIR, 'sitemap.xml'), sitemapXml, 'utf8'),
    fs.writeFile(path.join(PUBLIC_DIR, 'robots.txt'), robotsTxt, 'utf8'),
    fs.writeFile(path.join(PUBLIC_DIR, 'llms.txt'), llmsLines.join('\n'), 'utf8'),
    fs.writeFile(path.join(PUBLIC_DIR, 'llms-full.txt'), llmsFull.join('\n'), 'utf8'),
  ]);

  console.log(`prepare-assets: ${searchEntries.length} page(s) indexed across ${manifest.services.length} service(s)`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
