'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { MdClose, MdSend } from 'react-icons/md';

const CORE_API_URL = (process.env.NEXT_PUBLIC_CORE_API_URL || 'https://api.aserith.com/core').replace(/\/+$/, '');

interface Message {
  role: 'user' | 'assistant';
  text: string;
  citations?: { title: string; url: string }[];
  error?: boolean;
}

export default function DocsAskDrawer({
  open,
  onClose,
  service,
  serviceName,
  currentPath,
}: {
  open: boolean;
  onClose: () => void;
  service: string;
  serviceName: string;
  currentPath: string;
}) {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  if (!open) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = input.trim();
    if (!q || busy) return;
    setInput('');
    setBusy(true);
    setStatus('Searching docs...');
    setMessages((prev) => [...prev, { role: 'user', text: q }]);

    const ctl = new AbortController();
    abortRef.current = ctl;

    try {
      const res = await fetch(`${CORE_API_URL}/v1/docs/ask`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ service, question: q, currentPath }),
        signal: ctl.signal,
      });

      if (!res.ok || !res.body) {
        let msg = 'Docs AI assistant is temporarily unavailable. Try search (Cmd+K).';
        try {
          const data = (await res.json()) as { error?: { message?: string } };
          if (data?.error?.message) msg = data.error.message;
        } catch {
          /* ignore */
        }
        setMessages((prev) => [...prev, { role: 'assistant', text: msg, error: true }]);
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buf = '';
      let answer = '';
      let citations: { title: string; url: string }[] = [];

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        const lines = buf.split('\n');
        buf = lines.pop() ?? '';
        for (const raw of lines) {
          const line = raw.trim();
          if (!line.startsWith('data:')) continue;
          try {
            const evt = JSON.parse(line.slice(5).trim()) as {
              type?: string;
              text?: string;
              tool?: string;
              citations?: { title: string; url: string }[];
              message?: string;
            };
            if (evt.type === 'tool') {
              setStatus(evt.tool === 'docs_read' ? 'Reading page...' : 'Searching docs...');
            } else if (evt.type === 'delta' && evt.text) {
              answer += evt.text;
            } else if (evt.type === 'done') {
              citations = evt.citations ?? [];
            } else if (evt.type === 'error' && evt.message) {
              answer = evt.message;
            }
          } catch {
            /* ignore malformed SSE chunk */
          }
        }
      }

      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: answer || 'No answer returned.', citations },
      ]);
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', text: 'Could not reach the docs AI service right now.', error: true },
        ]);
      }
    } finally {
      setBusy(false);
      setStatus(null);
      abortRef.current = null;
    }
  };

  return (
    <aside className="ds-ask" aria-label={`Ask ${serviceName} docs assistant`}>
      <div className="ds-ask-head">
        <div>
          <b>Ask AI</b>
          <small>Scoped to {serviceName}</small>
        </div>
        <button type="button" className="ds-icon-btn" aria-label="Close assistant" onClick={onClose}>
          <MdClose size={18} />
        </button>
      </div>

      <div className="ds-ask-body">
        {messages.length === 0 && (
          <p className="ds-ask-empty">
            Ask how something works in {serviceName}. Answers are grounded in the public docs and link to exact pages.
          </p>
        )}
        {messages.map((m, i) => (
          <div key={i} className={`ds-msg ds-msg-${m.role}${m.error ? ' ds-msg-error' : ''}`}>
            <p>{m.text}</p>
            {m.citations && m.citations.length > 0 && (
              <div className="ds-citations">
                {m.citations.slice(0, 4).map((c) => (
                  <Link key={c.url} href={c.url} className="ds-cite-link">
                    {c.title}
                  </Link>
                ))}
              </div>
            )}
          </div>
        ))}
        {busy && status && <p className="ds-ask-status">{status}</p>}
      </div>

      <form className="ds-ask-form" onSubmit={(e) => void submit(e)}>
        <input
          type="text"
          value={input}
          maxLength={500}
          placeholder={`Ask about ${serviceName}...`}
          onChange={(e) => setInput(e.target.value)}
          disabled={busy}
        />
        <button type="submit" className="ds-send-btn" disabled={busy || !input.trim()} aria-label="Send question">
          <MdSend size={16} />
        </button>
      </form>
    </aside>
  );
}
