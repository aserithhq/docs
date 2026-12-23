'use client';

import React, { useRef, useState } from 'react';

export default function DocVideo({ src, alt }: { src: string; alt?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [paused, setPaused] = useState(false);

  const toggle = () => {
    const el = ref.current;
    if (!el || !ready || failed) return;
    if (el.paused) {
      void el.play();
      setPaused(false);
    } else {
      el.pause();
      setPaused(true);
    }
  };

  return (
    <div className={`doc-media relative my-4 select-none rounded-xl overflow-hidden bg-white/[0.04] ${ready ? '' : 'aspect-video'}`}>
      {!ready && !failed && (
        <div aria-hidden className="absolute inset-0 animate-pulse bg-white/[0.06]" />
      )}
      {failed ? (
        <div role="status" className="absolute inset-0 flex items-center justify-center px-4 text-center text-xs text-[hsl(var(--c-faint))]">
          Preview video unavailable.
        </div>
      ) : (
        <>
          <video
            ref={ref}
            src={src}
            autoPlay
            loop
            muted
            playsInline
            preload="metadata"
            onLoadedData={() => setReady(true)}
            onError={() => {
              setFailed(true);
              setReady(false);
            }}
            className={`block w-full transition-opacity duration-300 ${ready ? 'opacity-100' : 'opacity-0'}`}
          />
          <button
            type="button"
            aria-label={alt || (paused ? 'Play video' : 'Pause video')}
            onClick={toggle}
            className="absolute inset-0 flex items-center justify-center border-0 bg-transparent p-0 cursor-pointer"
          >
            {ready && paused && (
              <span className="pointer-events-none flex h-full w-full items-center justify-center bg-black/30 text-xs font-medium text-white">
                Paused · Click to play
              </span>
            )}
          </button>
        </>
      )}
    </div>
  );
}
