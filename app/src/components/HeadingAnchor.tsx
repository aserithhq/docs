'use client';

import React, { useEffect, useRef, useState } from 'react';
import { scrollToDocHeading } from '@/lib/hash';

export default function HeadingAnchor({ id, label }: { id: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => () => { if (timer.current !== null) window.clearTimeout(timer.current); }, []);

  const copy = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    const url = `${window.location.origin}${window.location.pathname}#${id}`;
    window.history.replaceState(null, '', `#${id}`);
    scrollToDocHeading(id, 'smooth');
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(url).then(() => {
        setCopied(true);
        if (timer.current !== null) window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setCopied(false), 1500);
      });
    }
  };

  return (
    <a
      href={`#${id}`}
      className="docs-anchor"
      data-copied={copied ? 'true' : undefined}
      aria-label={`Copy link to "${label}"`}
      title={copied ? 'Copied link' : 'Copy link to this section'}
      onClick={copy}
    />
  );
}
