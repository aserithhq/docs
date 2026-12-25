import type { Metadata } from 'next';
import type { ServiceManifestEntry } from './types.ts';

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://docs.aserith.com').replace(/\/+$/, '');
export const SITE_NAME = 'Aserith Docs';
export const OG_IMAGE_DEFAULT = '/og/default.png';

const SERVICE_OG_IMAGES = new Set(['discord', 'atlas', 'docker-bao', 'meridian']);

export function ogImageForService(serviceSlug?: string): string {
  if (serviceSlug && SERVICE_OG_IMAGES.has(serviceSlug)) {
    return `/og/${serviceSlug}.png`;
  }
  return OG_IMAGE_DEFAULT;
}

function absoluteUrl(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const normalized = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
  return `${SITE_URL}${normalized === '/' ? '' : normalized}`;
}

export function buildMetadata(opts: {
  path: string;
  canonical?: string;
  title: string;
  description: string;
  keywords?: string[];
  section?: string;
  type?: 'website' | 'article';
  image?: string;
  imageAlt?: string;
  modifiedTime?: string;
  noindex?: boolean;
}): Metadata {
  const canonicalUrl = absoluteUrl(opts.canonical || opts.path);
  const imageUrl = absoluteUrl(opts.image || OG_IMAGE_DEFAULT);
  const imageAlt = opts.imageAlt || opts.title;

  return {
    title: opts.title,
    description: opts.description,
    keywords: opts.keywords?.length ? opts.keywords : undefined,
    alternates: { canonical: canonicalUrl },
    robots: opts.noindex
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-snippet': -1,
            'max-image-preview': 'large',
            'max-video-preview': -1,
          },
        },
    openGraph: {
      type: opts.type ?? 'article',
      siteName: SITE_NAME,
      title: opts.title,
      description: opts.description,
      url: canonicalUrl,
      locale: 'en_US',
      section: opts.section,
      modifiedTime: opts.modifiedTime,
      images: [
        {
          url: imageUrl,
          width: 1200,
          height: 630,
          alt: imageAlt,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: opts.title,
      description: opts.description,
      images: [imageUrl],
    },
  };
}

function organizationNode() {
  return {
    '@type': 'Organization',
    '@id': `${SITE_URL}/#organization`,
    name: 'Aserith',
    url: 'https://aserith.com',
    logo: {
      '@type': 'ImageObject',
      url: `${SITE_URL}/brand/aserith-icon.png`,
    },
    sameAs: ['https://github.com/aserithhq'],
  };
}

export function hubJsonLd(services: ServiceManifestEntry[]) {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      organizationNode(),
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        name: SITE_NAME,
        url: SITE_URL,
        inLanguage: 'en',
        publisher: { '@id': `${SITE_URL}/#organization` },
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
      item: absoluteUrl(item.path),
    })),
  };
}

export function techArticleJsonLd(opts: {
  title: string;
  description: string;
  path: string;
  canonical?: string;
  service: ServiceManifestEntry;
  section?: string;
  image?: string;
  lastModified?: string;
}) {
  const url = absoluteUrl(opts.canonical || opts.path);
  const imageUrl = absoluteUrl(opts.image || ogImageForService(opts.service.slug));

  return {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: opts.title,
    description: opts.description,
    url,
    mainEntityOfPage: url,
    inLanguage: 'en',
    image: imageUrl,
    ...(opts.lastModified ? { dateModified: opts.lastModified } : {}),
    articleSection: opts.section || opts.service.name,
    about: {
      '@type': 'SoftwareApplication',
      name: opts.service.name,
      applicationCategory: 'UtilitiesApplication',
      url: opts.service.appUrl || `${SITE_URL}/${opts.service.slug}`,
    },
    author: organizationNode(),
    publisher: organizationNode(),
    isPartOf: {
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      name: SITE_NAME,
      url: SITE_URL,
    },
  };
}
