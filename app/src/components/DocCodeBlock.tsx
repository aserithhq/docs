'use client';

import React, { useRef, useState } from 'react';

export default function DocCodeBlock({ children, ...rest }: React.ComponentProps<'pre'>) {
  const preRef = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const text = preRef.current?.textContent ?? '';
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <div className="docs-code-wrap">
      <button type="button" onClick={() => void handleCopy()} className="docs-code-copy" aria-label="Copy code">
        {copied ? 'Copied' : 'Copy'}
      </button>
      <pre ref={preRef} {...rest}>
        {children}
      </pre>
    </div>
  );
}
