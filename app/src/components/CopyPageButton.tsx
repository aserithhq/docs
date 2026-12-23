'use client';

import React, { useState } from 'react';
import { MdCheck, MdContentCopy } from 'react-icons/md';

export default function CopyPageButton({ markdown }: { markdown: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(markdown);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <button
      type="button"
      className="docs-copy-page"
      onClick={() => void handleCopy()}
      aria-label="Copy page as Markdown"
    >
      {copied ? <MdCheck size={14} aria-hidden /> : <MdContentCopy size={14} aria-hidden />}
      <span>{copied ? 'Copied Markdown' : 'Copy page'}</span>
    </button>
  );
}
