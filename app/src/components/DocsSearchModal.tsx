'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { MdSearch } from 'react-icons/md';
import { searchStaticIndex, type StaticSearchEntry } from '@/lib/search';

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
  const results = useMemo(
    () => (query.trim() ? searchStaticIndex(query, entries, filter, 12) : []),
    [query, entries, filter],
  );

  if (!open) return null;
  const safeIdx = Math.min(activeIdx, Math.max(0, results.length - 1));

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
              if (e.key === 'ArrowDown' && results.length) {
                e.preventDefault();
                setActiveIdx((i) => Math.min(results.length - 1, i + 1));
              } else if (e.key === 'ArrowUp' && results.length) {
                e.preventDefault();
                setActiveIdx((i) => Math.max(0, i - 1));
              } else if (e.key === 'Enter' && results[safeIdx]) {
                e.preventDefault();
                go(results[safeIdx].url);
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
          {!query.trim() && (
            <p className="ds-search-empty">Type to search guides, commands, and reference pages.</p>
          )}
          {query.trim() && results.length === 0 && (
            <p className="ds-search-empty">
              No matches for &ldquo;{query.trim()}&rdquo;
              {scope === 'current' && currentService ? ' in this product. Try "All products".' : '.'}
            </p>
          )}
          {results.map((hit, i) => (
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
                <b>{hit.title}</b>
                {filter === 'all' && <span className="ds-badge">{hit.serviceName}</span>}
              </div>
              {hit.heading && <small className="ds-search-heading">{hit.heading}</small>}
              {hit.snippet && <small className="ds-search-snippet">{hit.snippet}</small>}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
