'use client';

import React, { useEffect, useState } from 'react';
import { MdSearch } from 'react-icons/md';
import DocsSearchModal from './DocsSearchModal';

export default function HubSearchTrigger() {
  const [open, setOpen] = useState(false);
  const [shortcutLabel, setShortcutLabel] = useState('Ctrl K');

  useEffect(() => {
    if (/Mac|iPhone|iPad|iPod/i.test(navigator.platform || navigator.userAgent)) {
      setShortcutLabel('⌘K');
    }
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <button type="button" className="ds-hub-search" onClick={() => setOpen(true)}>
        <MdSearch size={18} aria-hidden />
        <span>Search across all Aserith documentation...</span>
        <kbd className="ds-kbd">{shortcutLabel}</kbd>
      </button>
      <DocsSearchModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}
