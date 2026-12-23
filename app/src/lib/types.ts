export interface QuickLink {
  label: string;
  path: string;
}

export interface DynamicSourceConfig {
  envKey: string;
  tokenEnvKey?: string;
  kind: string;
  ttlSeconds?: number;
  mergeFolder?: string;
  dataEndpoints?: string[];
}

export interface ServiceManifestEntry {
  slug: string;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  contentPath: string;
  default?: boolean;
  appUrl?: string;
  repoUrl?: string;
  keywords?: string[];
  quickLinks?: QuickLink[];
  dynamicSource?: DynamicSourceConfig;
}

export interface ServicesManifest {
  version: number;
  brand: string;
  docsOrigin: string;
  services: ServiceManifestEntry[];
}

export type DocsNode =
  | { type: 'page'; name: string; url: string }
  | { type: 'folder'; name: string; children: DocsNode[] }
  | { type: 'separator'; name?: string };

export interface DocsTree {
  name: string;
  children: DocsNode[];
}

export interface DocsPageRef {
  slug: string;
  title: string;
  url: string;
}

export interface ParsedFrontmatter {
  title?: string;
  description?: string;
  keywords?: string[];
  noindex?: boolean;
  canonical?: string;
}

export interface LoadedDocPage {
  service: string;
  slug: string;
  title: string;
  description: string;
  frontmatter: ParsedFrontmatter;
  body: string;
  source: 'static' | 'dynamic';
  lastModified?: string;
}
