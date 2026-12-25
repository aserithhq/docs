import Link from 'next/link';
import type { Metadata } from 'next';
import { MdArrowForward } from 'react-icons/md';
import { getServices, getServiceTree } from '@/lib/source';
import { flattenPages } from '@/lib/tree';
import { buildMetadata, hubJsonLd } from '@/lib/seo';
import JsonLd from '@/components/JsonLd';
import HubSearchTrigger from '@/components/HubSearchTrigger';
import ThemeToggle from '@/components/ThemeToggle';

export const metadata: Metadata = buildMetadata({
  path: '/',
  title: 'Aserith Docs · Multi-Service Documentation Hub',
  description: 'Official documentation, setup guides, command references, and self-hosting manuals for Aserith for Discord, Atlas, docker-bao, Meridian, and upcoming Aserith products.',
  keywords: ['Aserith documentation', 'Aserith Discord bot docs', 'Atlas worldbuilding docs', 'docker-bao OpenBao docs', 'Meridian AI gateway docs'],
  type: 'website',
  image: '/og/default.png',
  imageAlt: 'Aserith Docs: Guides and reference for everything Aserith builds',
});

const SERVICE_VISUALS: Record<string, { art: string; mark: string; role: string }> = {
  discord: {
    art: '/brand/discord-art.jpg',
    mark: '/brand/aserith-mark.svg',
    role: 'Bot & workspace',
  },
  atlas: {
    art: '/brand/atlas-art.webp',
    mark: '/brand/atlas-mark.svg',
    role: 'Worldbuilding engine',
  },
  'docker-bao': {
    art: '/brand/docker-bao-art.webp',
    mark: '/brand/docker-bao-mark.svg',
    role: 'Docker secrets plugin',
  },
  meridian: {
    art: '/brand/meridian-art.webp',
    mark: '/brand/meridian-mark.svg',
    role: 'AI gateway & cache lab',
  },
};

const POPULAR_SLUGS: { service: string; slug: string; note: string }[] = [
  { service: 'discord', slug: 'getting-started', note: 'Install Aserith and run your first setup in two minutes.' },
  { service: 'discord', slug: 'ai/overview', note: 'All eight AI modes, tools, and character settings.' },
  { service: 'discord', slug: 'server/moderation/automod', note: 'Real-time filters, escalation rules, and mod panels.' },
  { service: 'discord', slug: 'server/support/desks', note: 'Multi-desk tickets with AI triage and live transcripts.' },
  { service: 'atlas', slug: 'writers/getting-started', note: 'Create a workspace and stage your first canon edit.' },
  { service: 'atlas', slug: 'writers/lore-model', note: 'Separate canon facts, beliefs, and audience revelations.' },
  { service: 'atlas', slug: 'writers/editorial-flow', note: 'Draft change sets, review history, and canon locking.' },
  { service: 'atlas', slug: 'hosting/self-hosting', note: 'Deploy Atlas with Docker Compose on your own server.' },
  { service: 'docker-bao', slug: 'getting-started', note: 'Install, learn OpenBao basics, and run your first stack with zero .env files.' },
  { service: 'docker-bao', slug: 'configuration', note: 'Full x-openbao reference, rich paths, /dev/shm mounts, HA, and mTLS.' },
  { service: 'docker-bao', slug: 'auth-methods', note: 'AppRole, JWT, browser OIDC, userpass, LDAP, and OS keyring.' },
  { service: 'docker-bao', slug: 'diff-and-push', note: 'Compare local .env files and sync one-way with CAS.' },
  { service: 'meridian', slug: 'getting-started', note: 'Install with Compose or binary, configure an alias, and send your first call.' },
  { service: 'meridian', slug: 'providers', note: 'Translate OpenAI, Anthropic, Gemini, Bedrock, Vertex, Azure, and stream_mode.' },
  { service: 'meridian', slug: 'features', note: 'blake3 prompt-cache diffing, live failover topology, budgets, and zero-log.' },
  { service: 'meridian', slug: 'deploy', note: 'Production Compose, systemd, Caddy, Nginx, Apache, Traefik, and backups.' },
];

export default async function HubPage() {
  const services = await getServices();

  const trees = await Promise.all(
    services.map(async (svc) => {
      const tree = await getServiceTree(svc.slug);
      const pages = tree ? flattenPages(svc.slug, tree) : [];
      return { svc, pages };
    }),
  );

  const totalPages = trees.reduce((n, item) => n + item.pages.length, 0);
  const pageLookup = new Map<string, { title: string; url: string; shortName: string }>();
  for (const { svc, pages } of trees) {
    for (const p of pages) {
      pageLookup.set(`${svc.slug}:${p.slug}`, { title: p.title, url: p.url, shortName: svc.shortName });
    }
  }

  const popular = POPULAR_SLUGS.map((entry) => {
    const found = pageLookup.get(`${entry.service}:${entry.slug}`);
    return found ? { ...found, note: entry.note } : null;
  }).filter((x): x is NonNullable<typeof x> => x !== null);

  return (
    <>
      <JsonLd data={hubJsonLd(services)} />
      <div className="ds-hub">
        <div className="ds-hub-backdrop" aria-hidden>
          <img src="/brand/hub-bg.jpg" alt="" width={1600} height={900} decoding="async" />
        </div>

        <div className="ds-hub-inner">
          <header className="ds-hub-nav">
            <Link href="/" className="ds-brand">
              <img src="/brand/aserith-mark.svg" alt="" width={20} height={20} className="ds-brand-svg" />
              <span>Aserith Docs</span>
            </Link>
            <nav className="ds-hub-links" aria-label="Aserith links">
              <a href="https://aserith.com">aserith.com</a>
              <a href="https://aserith.com/contact">Contact</a>
              <a href="https://github.com/aserithhq/docs" target="_blank" rel="noopener noreferrer">GitHub</a>
              <ThemeToggle />
            </nav>
          </header>

          <section className="ds-hub-hero">
            <p className="ds-hub-eyebrow">Aserith Documentation</p>
            <h1>Guides and reference for everything Aserith builds.</h1>
            <p>
              Choose a product to explore its dedicated guides, or search across every manual and reference page from one bar.
            </p>
            <div className="ds-hub-search-row">
              <HubSearchTrigger />
              <div className="ds-hub-meta">
                <span>{services.length} products</span>
                <span className="ds-hub-dot" aria-hidden />
                <span>{totalPages} pages</span>
                <span className="ds-hub-dot" aria-hidden />
                <a href="/llms.txt">AI index</a>
              </div>
            </div>
          </section>

          <section className="ds-hub-grid" aria-label="Products">
            {trees.map(({ svc, pages }) => {
              const visual = SERVICE_VISUALS[svc.slug];
              return (
                <article key={svc.slug} className="ds-hub-card">
                  <Link href={`/${svc.slug}`} className="ds-hub-card-art" tabIndex={-1} aria-hidden>
                    {visual && <img src={visual.art} alt="" width={640} height={360} decoding="async" />}
                    <div className="ds-hub-card-art-fade" />
                    <div className="ds-hub-card-art-meta">
                      <span>{visual?.role ?? 'Documentation'}</span>
                      <span>{pages.length} guides</span>
                    </div>
                  </Link>

                  <div className="ds-hub-card-body">
                    <div className="ds-hub-card-head">
                      <div className="ds-hub-card-title">
                        {visual && (
                          <img src={visual.mark} alt="" width={22} height={22} className="ds-hub-card-mark" data-mark={svc.slug} />
                        )}
                        <h2>
                          <Link href={`/${svc.slug}`}>{svc.name}</Link>
                        </h2>
                      </div>
                      <Link href={`/${svc.slug}`} className="ds-hub-cta">
                        Open <MdArrowForward size={14} aria-hidden />
                      </Link>
                    </div>
                    <p>{svc.tagline}</p>

                    {svc.quickLinks && svc.quickLinks.length > 0 && (
                      <div className="ds-hub-quick">
                        {svc.quickLinks.map((ql) => (
                          <Link key={ql.path} href={`/${svc.slug}${ql.path}`}>
                            {ql.label}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </section>

          {popular.length > 0 && (
            <section className="ds-hub-popular" aria-label="Popular guides">
              <div className="ds-hub-section-head">
                <h2>Start reading</h2>
                <p>Common starting points across Discord, Atlas, and docker-bao.</p>
              </div>
              <div className="ds-hub-ledger">
                {popular.map((item) => (
                  <Link key={item.url} href={item.url} className="ds-hub-ledger-item">
                    <div className="ds-hub-ledger-top">
                      <b>{item.title}</b>
                      <span>{item.shortName}</span>
                    </div>
                    <small>{item.note}</small>
                  </Link>
                ))}
              </div>
            </section>
          )}

          <footer className="ds-hub-foot">
            <div className="ds-hub-foot-left">
              <span>Aserith Documentation</span>
              <span>Need help? Open any doc and use Ask AI, or <a href="https://aserith.com/contact">send feedback</a>.</span>
            </div>
            <div className="ds-hub-foot-links">
              <a href="/llms.txt">llms.txt</a>
              <a href="/llms-full.txt">llms-full.txt</a>
              <a href="/sitemap.xml">sitemap.xml</a>
              <a href="https://aserith.com/legal/privacy">Privacy</a>
              <a href="https://aserith.com/legal/terms">Terms</a>
            </div>
          </footer>
        </div>
      </div>
    </>
  );
}
