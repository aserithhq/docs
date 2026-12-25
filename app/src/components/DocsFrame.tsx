'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MdChevronRight, MdClose, MdKeyboardDoubleArrowLeft, MdMenu, MdSearch } from 'react-icons/md';
import ServiceSwitcher from './ServiceSwitcher';
import DocsSearchModal from './DocsSearchModal';
import DocsAskDrawer from './DocsAskDrawer';
import ThemeToggle from './ThemeToggle';
import { normalizePath, trailTo } from '@/lib/tree';
import { scrollToDocHeading } from '@/lib/hash';
import type { DocsNode, DocsTree, ServiceManifestEntry } from '@/lib/types';

export default function DocsFrame({
  services,
  currentService,
  tree,
  children,
}: {
  services: ServiceManifestEntry[];
  currentService: ServiceManifestEntry;
  tree: DocsTree;
  children: React.ReactNode;
}) {
  const pathname = normalizePath(usePathname() ?? `/${currentService.slug}`);
  const [navOpen, setNavOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [shortcutLabel, setShortcutLabel] = useState('Ctrl K');
  const [askOpen, setAskOpen] = useState(() => {
    if (typeof window === 'undefined') return false;
    try { return window.sessionStorage.getItem('aserith-docs-ai-open') === '1'; } catch { return false; }
  });

  useEffect(() => {
    if (/Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent)) {
      setShortcutLabel('⌘K');
    }
  }, []);

  useEffect(() => {
    const active = document.querySelector('.ds-tree .ds-nav-link.active');
    if (active instanceof HTMLElement) {
      active.scrollIntoView({ block: 'nearest' });
    }
  }, [pathname]);

  useEffect(() => {
    try { window.sessionStorage.setItem('aserith-docs-ai-open', askOpen ? '1' : '0'); } catch { /* ignore */ }
  }, [askOpen]);

  const trail = trailTo(currentService.slug, tree, pathname);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) scrollToDocHeading(id, 'auto');
    const onHash = () => scrollToDocHeading(window.location.hash.slice(1), 'smooth');
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [pathname]);

  return (
    <div className="ds-root">
      <div className={`ds-nav-wrap${navOpen ? ' open' : ''}`}>
        <aside className={`ds-side${collapsed ? ' collapsed' : ''}`} aria-label={`${currentService.shortName} documentation sidebar`}>
          <div className="ds-side-inner">
            <div className="ds-brand-row">
              <Link href="/" className="ds-brand">
                <img src="/brand/aserith-mark.svg" alt="" width={18} height={18} className="ds-brand-svg" />
                <span>Aserith Docs</span>
              </Link>
              <button type="button" className="ds-icon-btn ds-mobile-only" aria-label="Close menu" onClick={() => setNavOpen(false)}>
                <MdClose size={18} />
              </button>
              <button type="button" className="ds-icon-btn ds-desktop-only" aria-label="Collapse sidebar" onClick={() => setCollapsed(true)}>
                <MdKeyboardDoubleArrowLeft size={18} />
              </button>
            </div>

            <ServiceSwitcher services={services} current={currentService} onNavigate={() => setNavOpen(false)} />

            <nav className="ds-tree" aria-label="Documentation pages">
              <NavNodes nodes={tree.children} pathname={pathname} onNavigate={() => setNavOpen(false)} />
            </nav>

            <div className="ds-side-foot">
              {currentService.appUrl && (
                <a href={currentService.appUrl} target="_blank" rel="noopener noreferrer" className="ds-foot-link">
                  Open {currentService.shortName}
                </a>
              )}
              <a href="https://aserith.com/contact" target="_blank" rel="noopener noreferrer" className="ds-foot-link">
                Feedback
              </a>
            </div>
          </div>
        </aside>
      </div>

      {navOpen && <div className="ds-backdrop ds-mobile-only" onClick={() => setNavOpen(false)} />}

      <div className="ds-main-wrap">
        <header className="ds-topbar">
          <button
            type="button"
            className={`ds-icon-btn${collapsed ? '' : ' ds-mobile-only'}`}
            aria-label="Open menu"
            onClick={() => (window.matchMedia('(min-width: 821px)').matches ? setCollapsed(false) : setNavOpen(true))}
          >
            <MdMenu size={20} />
          </button>

          <nav className="ds-crumbs" aria-label="Breadcrumb">
            <Link href="/">Docs</Link>
            <MdChevronRight size={14} aria-hidden />
            <Link href={`/${currentService.slug}`}>{currentService.shortName}</Link>
            {trail?.folders.map((f) => (
              <React.Fragment key={f}>
                <MdChevronRight size={14} className="ds-crumb-folder" aria-hidden />
                <span className="ds-crumb-folder">{f}</span>
              </React.Fragment>
            ))}
            {trail && pathname !== `/${currentService.slug}` && (
              <>
                <MdChevronRight size={14} aria-hidden />
                <span aria-current="page">{trail.page.title}</span>
              </>
            )}
          </nav>

          <div className="ds-top-actions">
            <button type="button" className="ds-search-trigger" onClick={() => setSearchOpen(true)}>
              <MdSearch size={15} aria-hidden />
              <span>Search docs...</span>
              <kbd className="ds-kbd">{shortcutLabel}</kbd>
            </button>
            <button
              type="button"
              className={`ds-ask-trigger${askOpen ? ' active' : ''}`}
              onClick={() => setAskOpen((v) => !v)}
            >
              Ask AI
            </button>
            <ThemeToggle />
          </div>
        </header>

        <div className="ds-body">
          <main className="ds-content">
            {children}
          </main>
          <DocsAskDrawer
            open={askOpen}
            onClose={() => setAskOpen(false)}
            service={currentService.slug}
            serviceName={currentService.shortName}
            currentPath={pathname}
            currentTitle={trail?.page.title}
          />
        </div>
      </div>

      <DocsSearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        currentService={currentService.slug}
        currentServiceName={currentService.shortName}
      />
    </div>
  );
}

function NavNodes({
  nodes,
  pathname,
  onNavigate,
}: {
  nodes: DocsNode[];
  pathname: string;
  onNavigate: () => void;
}) {
  return (
    <>
      {nodes.map((node, i) => {
        if (node.type === 'separator') {
          return (
            <div key={`sep-${i}-${node.name ?? ''}`} className="ds-nav-sep">
              {node.name}
            </div>
          );
        }
        if (node.type === 'page') {
          const active = normalizePath(node.url) === pathname;
          return (
            <Link
              key={node.url}
              href={node.url}
              className={`ds-nav-link${active ? ' active' : ''}`}
              aria-current={active ? 'page' : undefined}
              onClick={onNavigate}
            >
              {node.name}
            </Link>
          );
        }
        return <NavFolder key={`fld-${i}-${node.name}`} name={node.name} items={node.children} pathname={pathname} onNavigate={onNavigate} />;
      })}
    </>
  );
}

function NavFolder({
  name,
  items,
  pathname,
  onNavigate,
}: {
  name: string;
  items: DocsNode[];
  pathname: string;
  onNavigate: () => void;
}) {
  const hasActive = (list: DocsNode[]): boolean =>
    list.some((n) => (n.type === 'page' ? normalizePath(n.url) === pathname : n.type === 'folder' ? hasActive(n.children) : false));

  const activeInside = hasActive(items);
  const [open, setOpen] = useState(() => activeInside);

  useEffect(() => {
    if (activeInside) setOpen(true);
  }, [activeInside]);

  return (
    <div className="ds-nav-folder">
      <button type="button" className="ds-nav-folder-btn" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <span>{name}</span>
        <MdChevronRight size={15} className={`ds-chev${open ? ' open' : ''}`} aria-hidden />
      </button>
      {open && (
        <div className="ds-nav-folder-items">
          <NavNodes nodes={items} pathname={pathname} onNavigate={onNavigate} />
        </div>
      )}
    </div>
  );
}
