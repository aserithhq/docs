'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { MdCheck, MdGridView, MdUnfoldMore } from 'react-icons/md';
import type { ServiceManifestEntry } from '@/lib/types';

export default function ServiceSwitcher({
  services,
  current,
  onNavigate,
}: {
  services: ServiceManifestEntry[];
  current: ServiceManifestEntry;
  onNavigate?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="ds-switcher" ref={rootRef}>
      <button
        type="button"
        className="ds-switcher-btn"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="ds-switcher-meta">
          <small>Product docs</small>
          <b>{current.shortName}</b>
        </span>
        <MdUnfoldMore size={16} className="ds-switcher-icon" aria-hidden />
      </button>

      {open && (
        <div className="ds-switcher-menu" role="menu" aria-label="Switch documentation product">
          <Link href="/" role="menuitem" className="ds-switcher-item" onClick={() => { setOpen(false); onNavigate?.(); }}>
            <MdGridView size={15} aria-hidden />
            <span className="ds-switcher-item-text">
              <b>All products</b>
              <small>Browse the documentation hub</small>
            </span>
          </Link>
          <div className="ds-switcher-sep" role="separator" />
          {services.map((svc) => {
            const active = svc.slug === current.slug;
            return (
              <Link
                key={svc.slug}
                href={`/${svc.slug}`}
                role="menuitem"
                className={`ds-switcher-item${active ? ' active' : ''}`}
                onClick={() => { setOpen(false); onNavigate?.(); }}
              >
                <span className="ds-switcher-item-text">
                  <b>{svc.name}</b>
                  <small>{svc.tagline}</small>
                </span>
                {active && <MdCheck size={15} aria-hidden />}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
