'use client';

import React, { useRef, useState } from 'react';

function detectLanguage(children: React.ReactNode, props: Record<string, unknown>): string | null {
  if (typeof props['data-language'] === 'string' && props['data-language']) {
    const lang = props['data-language'].toLowerCase();
    return lang === 'text' || lang === 'plaintext' ? null : lang;
  }
  const child = React.Children.toArray(children).find(React.isValidElement) as
    | React.ReactElement<{ className?: string }>
    | undefined;
  const cls = child?.props?.className ?? '';
  const m = /language-([a-z0-9_+-]+)/i.exec(cls);
  if (!m) return null;
  const lang = m[1].toLowerCase();
  return lang === 'text' || lang === 'plaintext' ? null : lang;
}

export default function DocCodeBlock({ children, ...rest }: React.ComponentProps<'pre'>) {
  const preRef = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);
  const lang = detectLanguage(children, rest as Record<string, unknown>);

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
      <div className="docs-code-tools">
        {lang && <span className="docs-code-lang">{lang}</span>}
        <button type="button" onClick={() => void handleCopy()} className="docs-code-copy" aria-label="Copy code">
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre ref={preRef} {...rest}>
        {children}
      </pre>
    </div>
  );
}
