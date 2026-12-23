'use client';

import React, { useEffect, useState } from 'react';
import { MdClose } from 'react-icons/md';

export default function DocImage({
  src,
  alt = '',
  className,
}: {
  src: string;
  alt?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        className="docs-img-btn"
        onClick={() => setOpen(true)}
        aria-label={alt ? `Zoom image: ${alt}` : 'Zoom image'}
      >
        <img src={src} alt={alt} loading="lazy" decoding="async" className={className} />
      </button>

      {open && (
        <div
          className="docs-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={alt || 'Expanded image'}
          onClick={() => setOpen(false)}
        >
          <button
            type="button"
            className="docs-lightbox-close"
            aria-label="Close expanded image"
            onClick={() => setOpen(false)}
          >
            <MdClose size={22} />
          </button>
          <figure className="docs-lightbox-fig" onClick={(e) => e.stopPropagation()}>
            <img src={src} alt={alt} />
            {alt && <figcaption>{alt}</figcaption>}
          </figure>
        </div>
      )}
    </>
  );
}
