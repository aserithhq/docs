'use client';

import React, { useEffect, useState } from 'react';
import { scrollToDocHeading } from '@/lib/hash';

export interface TocHeading {
  url: string;
  title: React.ReactNode;
  depth: number;
}

export default function DocsToc({ headings }: { headings: TocHeading[] }) {
  const [activeId, setActiveId] = useState<string>(() => headings[0]?.url.slice(1) ?? '');

  useEffect(() => {
    if (!headings.length) return;
    const ids = headings.map((h) => h.url.slice(1)).filter(Boolean);
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (!elements.length) return;

    const scrollRoot = document.querySelector('.ds-content');
    const visible = new Map<string, number>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            visible.set(entry.target.id, entry.boundingClientRect.top);
          } else {
            visible.delete(entry.target.id);
          }
        }
        if (visible.size > 0) {
          const topMost = [...visible.entries()].sort((a, b) => a[1] - b[1])[0];
          setActiveId(topMost[0]);
        } else {
          const rootTop = scrollRoot?.getBoundingClientRect().top ?? 0;
          let candidate = ids[0];
          for (const el of elements) {
            if (el.getBoundingClientRect().top <= rootTop + 120) candidate = el.id;
            else break;
          }
          setActiveId(candidate);
        }
      },
      {
        root: scrollRoot,
        rootMargin: '-20px 0px -65% 0px',
        threshold: [0, 1],
      },
    );

    for (const el of elements) observer.observe(el);
    return () => observer.disconnect();
  }, [headings]);

  if (headings.length < 2) return null;

  const onJump = (e: React.MouseEvent<HTMLAnchorElement>, url: string) => {
    const id = url.slice(1);
    if (!id) return;
    e.preventDefault();
    setActiveId(id);
    window.history.replaceState(null, '', `#${id}`);
    scrollToDocHeading(id, 'smooth');
  };

  return (
    <>
      <details className="docs-toc-mobile">
        <summary>On this page</summary>
        <ul>
          {headings.map((t) => (
            <li key={t.url} className={t.depth === 3 ? 'sub' : undefined}>
              <a href={t.url} onClick={(e) => onJump(e, t.url)}>
                {t.title}
              </a>
            </li>
          ))}
        </ul>
      </details>

      <aside className="docs-toc" aria-label="On this page">
        <p>On this page</p>
        <ul>
          {headings.map((t) => {
            const id = t.url.slice(1);
            const active = id === activeId;
            return (
              <li key={t.url} className={t.depth === 3 ? 'sub' : undefined}>
                <a
                  href={t.url}
                  className={active ? 'active' : undefined}
                  aria-current={active ? 'location' : undefined}
                  onClick={(e) => onJump(e, t.url)}
                >
                  {t.title}
                </a>
              </li>
            );
          })}
        </ul>
      </aside>
    </>
  );
}
