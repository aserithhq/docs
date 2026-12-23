import type { Metadata } from 'next';
import type { ServiceManifestEntry } from './types.ts';

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://docs.aserith.com').replace(/\/+$/, '');
export const SITE_NAME = 'Aserith Docs';

export function buildMetadata(opts: {
  path: string;
  title: string;
  description: string;
  keywords?: string[];
  section?: string;
  type?: 'website' | 'article';
  noindex?: boolean;
}): Metadata {
  const url = `${SITE_URL}${opts.path === '/' ? '' : opts.path}`;
  return {
    title: opts.title,
    description: opts.description,
    keywords: opts.keywords?.length ? opts.keywords : undefined,
    alternates: { canonical: url },
    robots: opts.noindex ? { index: false, follow: false } : { index: true, follow: true, googleBot: { index: true, follow: true, 'max-snippet': -1, 'max-image-preview': 'large' } },
    openGraph: {
      type: opts.type ?? 'article',
      siteName: SITE_NAME,
      title: opts.title,
      description: opts.description,
      url,
      locale: 'en_US',
      section: opts.section,
    },
    twitter: {
      card: 'summary_large_image',
      title: opts.title,
      description: opts.description,
    },
  };
}

export function hubJsonLd(services: ServiceManifestEntry[]) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': `${SITE_URL}/#organization`,
        name: 'Aserith',
        url: 'https://aserith.com',
        sameAs: ['https://github.com/aserithhq'],
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        name: SITE_NAME,
        url: SITE_URL,
        publisher: { '@id': `${SITE_URL}/#organization` },
        potentialAction: {
          '@type': 'SearchAction',
          target: `${SITE_URL}/?q={search_term_string}`,
          'query-input': 'required name=search_term_string',
        },
      },
      {
        '@type': 'ItemList',
        name: 'Aserith Documentation Products',
        itemListElement: services.map((s, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: s.name,
          description: s.tagline,
          url: `${SITE_URL}/${s.slug}`,
        })),
      },
    ],
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: `${SITE_URL}${item.path === '/' ? '' : item.path}`,
    })),
  };
}

export function techArticleJsonLd(opts: {
  title: string;
  description: string;
  path: string;
  service: ServiceManifestEntry;
  section?: string;
}) {
  const url = `${SITE_URL}${opts.path}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: opts.title,
    description: opts.description,
    url,
    mainEntityOfPage: url,
    articleSection: opts.section || opts.service.name,
    about: {
      '@type': 'SoftwareApplication',
      name: opts.service.name,
      applicationCategory: 'UtilitiesApplication',
      url: opts.service.appUrl || `${SITE_URL}/${opts.service.slug}`,
    },
    publisher: {
      '@type': 'Organization',
      name: 'Aserith',
      url: 'https://aserith.com',
    },
    isPartOf: {
      '@type': 'WebSite',
      name: SITE_NAME,
      url: SITE_URL,
    },
  };
}
