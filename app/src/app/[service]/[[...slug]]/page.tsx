import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { compiler } from '@/lib/compiler';
import { getCommandIndex, getService, getServicePage, getServices, getServiceTree } from '@/lib/source';
import { buildPageMetaMap, flattenPages, neighbours, serviceUrlOf, trailTo } from '@/lib/tree';
import { breadcrumbJsonLd, buildMetadata, techArticleJsonLd } from '@/lib/seo';
import { getMDXComponents } from '@/components/mdx';
import JsonLd from '@/components/JsonLd';
import PageFeedback from '@/components/PageFeedback';

type PageProps = {
  params: Promise<{ service: string; slug?: string[] }>;
};

export const dynamicParams = false;

export async function generateStaticParams() {
  const services = await getServices();
  const out: { service: string; slug: string[] }[] = [];
  for (const svc of services) {
    const tree = await getServiceTree(svc.slug);
    if (!tree) continue;
    const refs = flattenPages(svc.slug, tree);
    for (const ref of refs) {
      out.push({
        service: svc.slug,
        slug: ref.slug === 'index' ? [] : ref.slug.split('/'),
      });
    }
  }
  return out;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { service: serviceSlug, slug } = await params;
  const docSlug = slug?.length ? slug.join('/') : 'index';
  const [svc, page, tree] = await Promise.all([
    getService(serviceSlug),
    getServicePage(serviceSlug, docSlug),
    getServiceTree(serviceSlug),
  ]);
  if (!svc || !page) {
    return buildMetadata({ path: `/${serviceSlug}`, title: 'Not Found', description: 'Documentation page not found.', noindex: true });
  }
  const path = serviceUrlOf(svc.slug, docSlug);
  const trail = tree ? trailTo(svc.slug, tree, path) : null;
  const section = trail?.folders.join(' / ') || svc.shortName;
  const title = docSlug === 'index' ? `${svc.name} Documentation` : `${page.title} · ${svc.shortName}`;

  return buildMetadata({
    path,
    title,
    description: page.description,
    keywords: page.frontmatter.keywords ?? svc.keywords,
    section,
    type: docSlug === 'index' ? 'website' : 'article',
    noindex: page.frontmatter.noindex,
  });
}

export default async function ServiceDocPage({ params }: PageProps) {
  const { service: serviceSlug, slug } = await params;
  const docSlug = slug?.length ? slug.join('/') : 'index';
  const [svc, page, tree, commands] = await Promise.all([
    getService(serviceSlug),
    getServicePage(serviceSlug, docSlug),
    getServiceTree(serviceSlug),
    getCommandIndex(serviceSlug),
  ]);
  if (!svc || !page || !tree) notFound();

  const path = serviceUrlOf(svc.slug, docSlug);
  const { body: Content, toc } = await compiler.compile({ source: page.body });
  const pages = buildPageMetaMap(tree, svc.shortName);
  const { prev, next } = neighbours(svc.slug, tree, path);
  const trail = trailTo(svc.slug, tree, path);
  const headings = toc.filter((t) => t.depth >= 2 && t.depth <= 3);

  const crumbs = [
    { name: 'Docs', path: '/' },
    { name: svc.shortName, path: `/${svc.slug}` },
    ...(docSlug !== 'index' ? [{ name: page.title, path }] : []),
  ];

  return (
    <>
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <JsonLd
        data={techArticleJsonLd({
          title: page.title,
          description: page.description,
          path,
          service: svc,
          section: trail?.folders.join(' / '),
        })}
      />
      <div className="docs-page">
        <article className="docs-prose">
          {page.source === 'dynamic' && (
            <span className="docs-source-badge">Generated reference</span>
          )}
          <Content
            components={getMDXComponents({
              service: svc.slug,
              appUrl: svc.appUrl,
              currentPath: path,
              pages,
              commands,
            })}
          />
        </article>

        {headings.length > 1 && (
          <aside className="docs-toc" aria-label="On this page">
            <p>On this page</p>
            <ul>
              {headings.map((t) => (
                <li key={t.url} className={t.depth === 3 ? 'sub' : undefined}>
                  <a href={t.url}>{t.title}</a>
                </li>
              ))}
            </ul>
          </aside>
        )}

        {(prev || next) && (
          <nav className="docs-pager" aria-label="Previous and next page">
            {prev ? (
              <Link href={prev.url} className="prev">
                <small>Previous</small>
                <span>{prev.title}</span>
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link href={next.url} className="next">
                <small>Next</small>
                <span>{next.title}</span>
              </Link>
            ) : (
              <span />
            )}
          </nav>
        )}

        <PageFeedback service={svc.slug} title={page.title} />
      </div>
    </>
  );
}
