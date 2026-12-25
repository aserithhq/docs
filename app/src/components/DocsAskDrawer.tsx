'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { MdAdd, MdArrowForward, MdClose, MdSend, MdStop } from 'react-icons/md';
import { scrollToDocHeading } from '@/lib/hash';

const CORE_API_URL = (process.env.NEXT_PUBLIC_CORE_API_URL || 'https://api.aserith.com/core').replace(/\/+$/, '');
const TURNSTILE_SITE_KEY = (process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || '').trim();
const SESSION_KEY = 'aserith-docs-ai-chat-v1';

declare global {
  interface Window {
    turnstile?: {
      render: (
        el: HTMLElement,
        opts: {
          sitekey: string;
          theme?: 'dark' | 'light' | 'auto';
          callback: (token: string) => void;
          'expired-callback'?: () => void;
          'error-callback'?: () => void;
        },
      ) => string;
      reset: (id?: string) => void;
      remove: (id?: string) => void;
    };
  }
}

interface Citation {
  title: string;
  url: string;
  heading?: string;
  service: string;
}

interface ActionChip {
  label: string;
  url: string;
  kind: 'docs' | 'app' | 'feedback';
}

interface NavSuggestion {
  url: string;
  title: string;
  reason: string;
  anchor?: string;
}

interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
  steps?: string[];
  nav?: NavSuggestion[];
  actions?: ActionChip[];
  citations?: Citation[];
  followUps?: string[];
  error?: boolean;
  streaming?: boolean;
}

interface AiConfig {
  enabled: boolean;
  requireTurnstile: boolean;
  maxInputChars: number;
  assistantName: string;
}

const STARTERS: Record<string, string[]> = {
  discord: [
    'How do I set up AutoMod?',
    'Where can I see all commands and permissions?',
    'How does Server Knowledge work?',
  ],
  atlas: [
    'How do canon and drafts work?',
    'Explain the lore model',
    'How do I self-host Atlas?',
  ],
  'docker-bao': [
    'How do I install docker-bao?',
    'How do diff and push work with CAS?',
    'How do I mount secret_files in /dev/shm?',
  ],
  meridian: [
    'How do I configure an upstream, alias, and virtual key?',
    'How does blake3 prompt-cache diffing work without storing prompts?',
    'How do I bridge stream-only upstreams with stream_mode?',
  ],
};

function isInternalDocUrl(url: string): boolean {
  return url.startsWith('/') && !url.startsWith('//');
}

function renderInline(text: string, onInternalNav?: (url: string) => void): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  const rx = /(\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*|`([^`]+)`)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = rx.exec(text)) !== null) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    if (m[2] !== undefined && m[3] !== undefined) {
      const label = m[2];
      const href = m[3];
      if (href.startsWith('#')) {
        parts.push(
          <a
            key={k++}
            href={href}
            className="ds-md-link"
            onClick={(e) => {
              e.preventDefault();
              scrollToDocHeading(href.slice(1), 'smooth');
            }}
          >
            {label}
          </a>,
        );
      } else if (isInternalDocUrl(href)) {
        parts.push(
          <Link
            key={k++}
            href={href}
            className="ds-md-link"
            onClick={() => onInternalNav?.(href)}
          >
            {label}
          </Link>,
        );
      } else if (/^https?:\/\//i.test(href)) {
        parts.push(
          <a key={k++} href={href} target="_blank" rel="noopener noreferrer" className="ds-md-link">
            {label}
          </a>,
        );
      } else {
        parts.push(label);
      }
    } else if (m[4] !== undefined) {
      parts.push(<strong key={k++}>{m[4]}</strong>);
    } else if (m[5] !== undefined) {
      parts.push(<code key={k++} className="ds-md-code">{m[5]}</code>);
    }
    last = rx.lastIndex;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

function SafeMarkdown({ text, onInternalNav }: { text: string; onInternalNav?: (url: string) => void }) {
  const lines = text.replace(/\r\n/g, '\n').split('\n');
  const blocks: React.ReactNode[] = [];
  let i = 0;
  let k = 0;

  while (i < lines.length) {
    const raw = lines[i];
    if (!raw.trim()) {
      i++;
      continue;
    }
    if (/^\s*```/.test(raw)) {
      const lang = raw.trim().slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !/^\s*```/.test(lines[i])) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++;
      blocks.push(
        <pre key={k++} className="ds-md-pre" data-lang={lang || undefined}>
          <code>{codeLines.join('\n')}</code>
        </pre>,
      );
      continue;
    }
    if (/^\s*[-*]\s+/.test(raw)) {
      const items: React.ReactNode[] = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        items.push(<li key={items.length}>{renderInline(lines[i].replace(/^\s*[-*]\s+/, ''), onInternalNav)}</li>);
        i++;
      }
      blocks.push(<ul key={k++} className="ds-md-list">{items}</ul>);
      continue;
    }
    if (/^\s*\d+\.\s+/.test(raw)) {
      const items: React.ReactNode[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(<li key={items.length}>{renderInline(lines[i].replace(/^\s*\d+\.\s+/, ''), onInternalNav)}</li>);
        i++;
      }
      blocks.push(<ol key={k++} className="ds-md-olist">{items}</ol>);
      continue;
    }
    const para: string[] = [];
    while (i < lines.length && lines[i].trim() && !/^\s*(?:```|[-*]|\d+\.)\s*/.test(lines[i])) {
      para.push(lines[i]);
      i++;
    }
    blocks.push(<p key={k++} className="ds-md-p">{renderInline(para.join('\n'), onInternalNav)}</p>);
  }

  return <div className="ds-md">{blocks}</div>;
}

function loadSavedMessages(): ChatMessage[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.sessionStorage.getItem(SESSION_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ChatMessage[];
    return Array.isArray(parsed) ? parsed.slice(-16).map((m) => ({ ...m, streaming: false })) : [];
  } catch {
    return [];
  }
}

export default function DocsAskDrawer({
  open,
  onClose,
  service,
  serviceName,
  currentPath,
  currentTitle,
}: {
  open: boolean;
  onClose: () => void;
  service: string;
  serviceName: string;
  currentPath: string;
  currentTitle?: string;
}) {
  const router = useRouter();
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>(() => loadSavedMessages());
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<string | null>(null);
  const [autoFollow, setAutoFollow] = useState(true);
  const [config, setConfig] = useState<AiConfig>({
    enabled: true,
    requireTurnstile: Boolean(TURNSTILE_SITE_KEY),
    maxInputChars: 500,
    assistantName: 'Eiryn',
  });
  const [configLoaded, setConfigLoaded] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileReady, setTurnstileReady] = useState(false);

  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const turnstileRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);

  useEffect(() => {
    try {
      window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(messages.slice(-16)));
    } catch {
      /* ignore storage errors */
    }
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  useEffect(() => {
    if (!open || configLoaded) return;
    fetch(`${CORE_API_URL}/v1/docs/ai/config`)
      .then((r) => (r.ok ? r.json() : null))
      .then((json: { data?: Partial<AiConfig> } | null) => {
        if (json?.data) {
          setConfig((prev) => ({
            enabled: typeof json.data!.enabled === 'boolean' ? json.data!.enabled : prev.enabled,
            requireTurnstile:
              typeof json.data!.requireTurnstile === 'boolean'
                ? json.data!.requireTurnstile
                : prev.requireTurnstile,
            maxInputChars:
              typeof json.data!.maxInputChars === 'number'
                ? json.data!.maxInputChars
                : prev.maxInputChars,
            assistantName:
              typeof json.data!.assistantName === 'string' && json.data!.assistantName
                ? json.data!.assistantName
                : prev.assistantName,
          }));
        }
      })
      .catch(() => {
        /* fallback gracefully */
      })
      .finally(() => setConfigLoaded(true));
  }, [open, configLoaded]);

  const needsTurnstile = config.enabled && config.requireTurnstile && Boolean(TURNSTILE_SITE_KEY);

  useEffect(() => {
    if (!open || !needsTurnstile) return;
    const render = () => {
      if (!turnstileRef.current || !window.turnstile || widgetIdRef.current) return;
      widgetIdRef.current = window.turnstile.render(turnstileRef.current, {
        sitekey: TURNSTILE_SITE_KEY,
        theme: 'dark',
        callback: (tok) => {
          setTurnstileToken(tok);
          setTurnstileReady(true);
        },
        'expired-callback': () => {
          setTurnstileToken('');
          setTurnstileReady(false);
        },
        'error-callback': () => {
          setTurnstileToken('');
          setTurnstileReady(false);
        },
      });
    };

    if (window.turnstile) {
      render();
      return;
    }

    const existing = document.getElementById('cf-turnstile-script');
    if (existing) {
      existing.addEventListener('load', render, { once: true });
      return;
    }
    const script = document.createElement('script');
    script.id = 'cf-turnstile-script';
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    script.defer = true;
    script.onload = render;
    document.head.appendChild(script);
  }, [open, needsTurnstile]);

  const resetTurnstile = useCallback(() => {
    if (widgetIdRef.current && window.turnstile) {
      try {
        window.turnstile.reset(widgetIdRef.current);
      } catch {
        /* ignore */
      }
      setTurnstileToken('');
      setTurnstileReady(false);
    }
  }, []);

  const navigateTo = useCallback(
    (url: string) => {
      const [pathPart, hashPart] = url.split('#');
      if (pathPart && pathPart !== currentPath) {
        router.push(url);
      } else if (hashPart) {
        scrollToDocHeading(hashPart, 'smooth');
      }
    },
    [currentPath, router],
  );

  const stopStream = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setBusy(false);
    setStatus(null);
    setMessages((prev) =>
      prev.map((m, idx) => (idx === prev.length - 1 && m.streaming ? { ...m, streaming: false } : m)),
    );
  };

  const resetChat = () => {
    if (busy) stopStream();
    setMessages([]);
    try {
      window.sessionStorage.removeItem(SESSION_KEY);
    } catch {
      /* ignore */
    }
  };

  const ask = async (rawQuestion: string) => {
    const q = rawQuestion.trim();
    if (!q || busy || !config.enabled) return;
    if (needsTurnstile && !turnstileToken) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: 'Please complete the quick verification check below first.', error: true },
      ]);
      return;
    }

    const history = messages
      .filter((m) => !m.error && m.text.trim())
      .slice(-6)
      .map((m) => ({ role: m.role, content: m.text.slice(0, 1200) }));

    setInput('');
    setBusy(true);
    setStatus('Thinking...');
    setMessages((prev) => [
      ...prev,
      { role: 'user', text: q },
      { role: 'assistant', text: '', steps: [], nav: [], actions: [], citations: [], streaming: true },
    ]);

    const ctl = new AbortController();
    abortRef.current = ctl;

    const patchLast = (fn: (m: ChatMessage) => ChatMessage) => {
      setMessages((prev) => {
        if (!prev.length) return prev;
        const copy = prev.slice();
        copy[copy.length - 1] = fn(copy[copy.length - 1]);
        return copy;
      });
    };

    try {
      const res = await fetch(`${CORE_API_URL}/v1/docs/ask`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service,
          question: q,
          currentPath,
          history,
          turnstileToken: turnstileToken || undefined,
        }),
        signal: ctl.signal,
      });

      if (needsTurnstile) resetTurnstile();

      if (!res.ok || !res.body) {
        let msg = 'Docs assistant is temporarily unavailable. Try search (Ctrl+K).';
        try {
          const data = (await res.json()) as { error?: { message?: string } };
          if (data?.error?.message) msg = data.error.message;
        } catch {
          /* ignore */
        }
        patchLast((m) => ({ ...m, text: msg, error: true, streaming: false }));
        return;
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buf = '';
      let navigatedOnce = false;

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
              label?: string;
              url?: string;
              title?: string;
              reason?: string;
              anchor?: string;
              actions?: ActionChip[];
              followUps?: string[];
              citations?: Citation[];
              message?: string;
            };
            if (evt.type === 'status' && evt.text) {
              setStatus(evt.text);
            } else if (evt.type === 'tool' && evt.label) {
              setStatus(evt.label);
              patchLast((m) => ({ ...m, steps: [...(m.steps ?? []), evt.label!] }));
            } else if (evt.type === 'delta' && evt.text) {
              setStatus(null);
              patchLast((m) => ({ ...m, text: m.text + evt.text! }));
            } else if (evt.type === 'navigate' && evt.url && evt.title) {
              const suggestion: NavSuggestion = {
                url: evt.url,
                title: evt.title,
                reason: evt.reason || 'Relevant documentation page',
                anchor: evt.anchor,
              };
              patchLast((m) => ({ ...m, nav: [...(m.nav ?? []), suggestion] }));
              if (autoFollow && !navigatedOnce && isInternalDocUrl(evt.url)) {
                navigatedOnce = true;
                navigateTo(evt.url);
              }
            } else if (evt.type === 'highlight' && evt.anchor) {
              scrollToDocHeading(evt.anchor, 'smooth');
            } else if (evt.type === 'actions' && Array.isArray(evt.actions)) {
              patchLast((m) => ({ ...m, actions: evt.actions }));
            } else if (evt.type === 'done') {
              patchLast((m) => ({
                ...m,
                citations: evt.citations ?? [],
                followUps: evt.followUps ?? [],
                streaming: false,
              }));
            } else if (evt.type === 'error' && evt.message) {
              patchLast((m) => ({ ...m, text: evt.message!, error: true, streaming: false }));
            }
          } catch {
            /* ignore malformed SSE chunk */
          }
        }
      }

      patchLast((m) => ({
        ...m,
        text: m.text || 'No answer returned.',
        streaming: false,
      }));
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        patchLast((m) => ({
          ...m,
          text: 'Could not reach the docs assistant right now.',
          error: true,
          streaming: false,
        }));
      }
    } finally {
      setBusy(false);
      setStatus(null);
      abortRef.current = null;
    }
  };

  if (!open) return null;

  const starters = [
    ...(currentTitle ? [`Summarize "${currentTitle}"`] : []),
    ...(STARTERS[service] ?? ['What can I do here?', 'Where should I get started?']),
  ].slice(0, 4);

  return (
    <aside className="ds-ask" aria-label={`Ask ${config.assistantName}`}>
      <div className="ds-ask-head">
        <div className="ds-ask-title">
          <img src="/brand/aserith-mark.svg" alt="" width={16} height={16} className="ds-brand-svg" />
          <div>
            <b>Ask {config.assistantName}</b>
            <small>{serviceName} guide</small>
          </div>
        </div>
        <div className="ds-ask-head-actions">
          <button
            type="button"
            className={`ds-follow-toggle${autoFollow ? ' active' : ''}`}
            title="Automatically open pages the assistant guides you to"
            aria-pressed={autoFollow}
            onClick={() => setAutoFollow((v) => !v)}
          >
            Guide
          </button>
          {messages.length > 0 && (
            <button type="button" className="ds-icon-btn" aria-label="New conversation" title="New conversation" onClick={resetChat}>
              <MdAdd size={17} />
            </button>
          )}
          <button type="button" className="ds-icon-btn" aria-label="Close assistant" onClick={onClose}>
            <MdClose size={18} />
          </button>
        </div>
      </div>

      <div className="ds-ask-body" ref={scrollRef}>
        {!config.enabled && configLoaded && (
          <div className="ds-msg ds-msg-assistant">
            <p className="ds-md-p">
              {config.assistantName} is currently offline on this docs site. Use <strong>Search (Ctrl+K)</strong> to jump straight to any guide.
            </p>
          </div>
        )}

        {config.enabled && messages.length === 0 && (
          <div className="ds-ask-welcome">
            <p className="ds-ask-empty">
              Ask about commands, settings, workflows, or another Aserith product. I read the live docs and can guide you straight to the right section.
            </p>
            <div className="ds-starters">
              {starters.map((s) => (
                <button key={s} type="button" className="ds-starter" onClick={() => void ask(s)}>
                  <span>{s}</span>
                  <MdArrowForward size={13} aria-hidden />
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, i) => (
          <div key={i} className={`ds-msg ds-msg-${m.role}${m.error ? ' ds-msg-error' : ''}`}>
            {m.role === 'assistant' && m.steps && m.steps.length > 0 && (
              <details className="ds-steps-box">
                <summary>{m.steps.length} {m.steps.length === 1 ? 'lookup' : 'lookups'}</summary>
                <ul>
                  {m.steps.map((s, idx) => (
                    <li key={idx}>{s}</li>
                  ))}
                </ul>
              </details>
            )}

            {m.role === 'user' ? (
              <p className="ds-md-p">{m.text}</p>
            ) : (
              <div className={m.streaming && m.text ? 'ds-streaming-caret' : undefined}>
                {m.text ? <SafeMarkdown text={m.text} onInternalNav={navigateTo} /> : m.streaming ? <span className="ds-ask-status">{status || 'Thinking...'}</span> : null}
              </div>
            )}

            {m.nav && m.nav.length > 0 && (
              <div className="ds-nav-cards">
                {m.nav.map((n, idx) => (
                  <Link
                    key={`${n.url}-${idx}`}
                    href={n.url}
                    className="ds-nav-card"
                    onClick={(e) => {
                      if (isInternalDocUrl(n.url)) {
                        e.preventDefault();
                        navigateTo(n.url);
                      }
                    }}
                  >
                    <div>
                      <b>{n.title}</b>
                      <small>{n.reason}</small>
                    </div>
                    <MdArrowForward size={15} aria-hidden />
                  </Link>
                ))}
              </div>
            )}

            {m.actions && m.actions.length > 0 && (
              <div className="ds-actions">
                {m.actions.map((a, idx) =>
                  isInternalDocUrl(a.url) ? (
                    <Link key={`${a.url}-${idx}`} href={a.url} className={`ds-action-pill kind-${a.kind}`}>
                      {a.label}
                    </Link>
                  ) : (
                    <a
                      key={`${a.url}-${idx}`}
                      href={a.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`ds-action-pill kind-${a.kind}`}
                    >
                      {a.label}
                    </a>
                  ),
                )}
              </div>
            )}

            {m.citations && m.citations.length > 0 && (
              <div className="ds-citations">
                {m.citations.slice(0, 5).map((c) => (
                  <Link key={c.url} href={c.url} className="ds-cite-link">
                    {c.heading ? `${c.title} › ${c.heading}` : c.title}
                  </Link>
                ))}
              </div>
            )}

            {!m.streaming && m.followUps && m.followUps.length > 0 && i === messages.length - 1 && (
              <div className="ds-followups">
                {m.followUps.map((f) => (
                  <button key={f} type="button" className="ds-followup" onClick={() => void ask(f)}>
                    {f}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}

        {busy && status && messages[messages.length - 1]?.text && (
          <p className="ds-ask-status">{status}</p>
        )}
      </div>

      {needsTurnstile && (
        <div className="ds-turnstile-wrap">
          <div ref={turnstileRef} />
        </div>
      )}

      <form
        className="ds-ask-form"
        onSubmit={(e) => {
          e.preventDefault();
          void ask(input);
        }}
      >
        <textarea
          rows={1}
          value={input}
          maxLength={config.maxInputChars}
          placeholder={
            !config.enabled
              ? 'Assistant offline'
              : needsTurnstile && !turnstileReady
                ? 'Complete check above...'
                : `Ask ${config.assistantName} about ${serviceName}...`
          }
          onChange={(e) => {
            setInput(e.target.value);
            e.target.style.height = 'auto';
            e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px`;
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              void ask(input);
              e.currentTarget.style.height = 'auto';
            }
          }}
          disabled={busy || !config.enabled}
        />
        {busy ? (
          <button type="button" className="ds-send-btn" onClick={stopStream} aria-label="Stop generating">
            <MdStop size={16} />
          </button>
        ) : (
          <button
            type="submit"
            className="ds-send-btn"
            disabled={!config.enabled || !input.trim() || (needsTurnstile && !turnstileReady)}
            aria-label="Send question"
          >
            <MdSend size={16} />
          </button>
        )}
      </form>
    </aside>
  );
}
