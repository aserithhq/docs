'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { MdSearch } from 'react-icons/md';
import { searchStaticIndex, type StaticSearchEntry } from '@/lib/search';

function highlightTerms(text: string, query: string): React.ReactNode {
  const terms = [...new Set(query.trim().toLowerCase().split(/\s+/).filter((t) => t.length >= 2))].slice(0, 5);
  if (!terms.length || !text) return text;
  const escaped = terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const rx = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(rx);
  return parts.map((part, i) =>
    i % 2 === 1 ? (
      <mark key={i} className="ds-search-mark">
        {part}
      </mark>
    ) : (
      part
    ),
  );
}

let cachedIndex: StaticSearchEntry[] | null = null;
let indexPromise: Promise<StaticSearchEntry[]> | null = null;

function loadSearchIndex(): Promise<StaticSearchEntry[]> {
  if (cachedIndex) return Promise.resolve(cachedIndex);
  if (indexPromise) return indexPromise;
  indexPromise = fetch('/search-index.json')
    .then((r) => (r.ok ? r.json() : []))
    .then((rows: StaticSearchEntry[]) => {
      cachedIndex = Array.isArray(rows) ? rows : [];
      return cachedIndex;
    })
    .catch(() => []);
  return indexPromise;
}

export default function DocsSearchModal({
  open,
  onClose,
  currentService,
  currentServiceName,
}: {
  open: boolean;
  onClose: () => void;
  currentService?: string;
  currentServiceName?: string;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<'current' | 'all'>(currentService ? 'current' : 'all');
  const [entries, setEntries] = useState<StaticSearchEntry[]>(cachedIndex ?? []);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    setScope(currentService ? 'current' : 'all');
  }, [currentService]);

  useEffect(() => {
    if (!open) return;
    queueMicrotask(() => inputRef.current?.focus());
    void loadSearchIndex().then(setEntries);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const filter = scope === 'current' && currentService ? currentService : 'all';
  const trimmedQuery = query.trim();
  const results = useMemo(
    () => (trimmedQuery ? searchStaticIndex(trimmedQuery, entries, filter, 12) : []),
    [trimmedQuery, entries, filter],
  );
  const suggested = useMemo(() => {
    const pool = filter === 'all' ? entries : entries.filter((e) => e.service === filter);
    return pool.slice(0, 6);
  }, [entries, filter]);

  if (!open) return null;
  const activeList = trimmedQuery ? results : suggested.map((s) => ({
    service: s.service,
    serviceName: s.serviceName,
    url: s.url,
    title: s.title,
    heading: null as string | null,
    snippet: s.description,
  }));
  const safeIdx = Math.min(activeIdx, Math.max(0, activeList.length - 1));

  const go = (url: string) => {
    onClose();
    setQuery('');
    router.push(url);
  };

  return (
    <>
      <div className="ds-backdrop" onClick={onClose} />
      <div className="ds-modal" role="dialog" aria-modal="true" aria-label="Search documentation">
        <div className="ds-modal-search">
          <MdSearch size={18} aria-hidden />
          <input
            ref={inputRef}
            type="search"
            value={query}
            maxLength={100}
            autoComplete="off"
            spellCheck={false}
            placeholder={
              filter === 'all'
                ? 'Search all Aserith docs...'
                : `Search ${currentServiceName || currentService} docs...`
            }
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIdx(0);
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown' && activeList.length) {
                e.preventDefault();
                setActiveIdx((i) => Math.min(activeList.length - 1, i + 1));
              } else if (e.key === 'ArrowUp' && activeList.length) {
                e.preventDefault();
                setActiveIdx((i) => Math.max(0, i - 1));
              } else if (e.key === 'Enter' && activeList[safeIdx]) {
                e.preventDefault();
                go(activeList[safeIdx].url);
              }
            }}
          />
          <kbd className="ds-kbd">Esc</kbd>
        </div>

        {currentService && (
          <div className="ds-search-scope" role="group" aria-label="Search scope">
            <button
              type="button"
              className={`ds-scope-pill${scope === 'current' ? ' active' : ''}`}
              onClick={() => { setScope('current'); setActiveIdx(0); }}
            >
              {currentServiceName || currentService}
            </button>
            <button
              type="button"
              className={`ds-scope-pill${scope === 'all' ? ' active' : ''}`}
              onClick={() => { setScope('all'); setActiveIdx(0); }}
            >
              All products
            </button>
          </div>
        )}

        <div className="ds-search-list" role="listbox">
          {!trimmedQuery && activeList.length > 0 && (
            <p className="ds-search-label">Quick jump</p>
          )}
          {!trimmedQuery && activeList.length === 0 && (
            <p className="ds-search-empty">Type to search guides, commands, and reference pages.</p>
          )}
          {trimmedQuery && results.length === 0 && (
            <p className="ds-search-empty">
              No matches for &ldquo;{trimmedQuery}&rdquo;
              {scope === 'current' && currentService ? ' in this product. Try "All products".' : '.'}
            </p>
          )}
          {activeList.map((hit, i) => (
            <button
              key={`${hit.service}:${hit.url}`}
              type="button"
              role="option"
              aria-selected={i === safeIdx}
              className={`ds-search-item${i === safeIdx ? ' active' : ''}`}
              onMouseMove={() => setActiveIdx(i)}
              onClick={() => go(hit.url)}
            >
              <div className="ds-search-item-top">
                <b>{highlightTerms(hit.title, trimmedQuery)}</b>
                {filter === 'all' && <span className="ds-badge">{hit.serviceName}</span>}
              </div>
              {hit.heading && <small className="ds-search-heading">{highlightTerms(hit.heading, trimmedQuery)}</small>}
              {hit.snippet && <small className="ds-search-snippet">{highlightTerms(hit.snippet, trimmedQuery)}</small>}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
