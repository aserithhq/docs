import Link from 'next/link';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { compiler } from '@/lib/compiler';
import { getCommandIndex, getService, getServicePage, getServices, getServiceTree } from '@/lib/source';
import { buildPageMetaMap, flattenPages, neighbours, serviceUrlOf, trailTo } from '@/lib/tree';
import { breadcrumbJsonLd, buildMetadata, ogImageForService, techArticleJsonLd } from '@/lib/seo';
import { getMDXComponents } from '@/components/mdx';
import JsonLd from '@/components/JsonLd';
import PageFeedback from '@/components/PageFeedback';
import DocsToc from '@/components/DocsToc';
import CopyPageButton from '@/components/CopyPageButton';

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
    canonical: page.frontmatter.canonical,
    title,
    description: page.description,
    keywords: page.frontmatter.keywords ?? svc.keywords,
    section,
    type: docSlug === 'index' ? 'website' : 'article',
    image: ogImageForService(svc.slug),
    imageAlt: `${page.title} | ${svc.name} Documentation`,
    modifiedTime: page.lastModified,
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
    ...(trail?.folderItems ?? [])
      .filter((f) => f.url !== path && f.url !== `/${svc.slug}`)
      .map((f) => ({ name: f.name, path: f.url })),
    ...(docSlug !== 'index' ? [{ name: page.title, path }] : []),
  ];

  const editUrl =
    page.source === 'static' && svc.repoUrl
      ? `${svc.repoUrl.replace(/\/tree\//, '/blob/')}/content/${docSlug}.md`
      : null;

  return (
    <>
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <JsonLd
        data={techArticleJsonLd({
          title: page.title,
          description: page.description,
          path,
          canonical: page.frontmatter.canonical,
          service: svc,
          section: trail?.folders.join(' / '),
          image: ogImageForService(svc.slug),
          lastModified: page.lastModified,
        })}
      />
      <div className="docs-page">
        <DocsToc headings={headings} />

        <article className="docs-prose">
          <div className="docs-article-bar">
            {page.source === 'dynamic' ? (
              <span className="docs-source-badge">Generated reference</span>
            ) : (
              <span />
            )}
            <CopyPageButton markdown={page.body} />
          </div>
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

        {(page.lastModified || editUrl) && (
          <div className="docs-meta-row">
            {page.lastModified ? <span>Last updated {page.lastModified}</span> : <span />}
            {editUrl && (
              <a href={editUrl} target="_blank" rel="noopener noreferrer">
                Edit this page on GitHub
              </a>
            )}
          </div>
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
