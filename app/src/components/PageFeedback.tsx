'use client';

import React, { useEffect, useState } from 'react';

const CORE_API_URL = (process.env.NEXT_PUBLIC_CORE_API_URL || 'https://api.aserith.com/core').replace(/\/+$/, '');

interface Challenge {
  nonce: string;
  issuedAt: number;
  sig: string;
}

export default function PageFeedback({ service, title }: { service: string; title: string }) {
  const [open, setOpen] = useState(false);
  const [sentiment, setSentiment] = useState<'yes' | 'no' | null>(null);
  const [message, setMessage] = useState('');
  const [contact, setContact] = useState('');
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [refId, setRefId] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    if (!open || challenge) return;
    fetch(`${CORE_API_URL}/v1/feedback/challenge`)
      .then((r) => r.json())
      .then((j: { data?: Challenge }) => {
        if (j?.data) setChallenge(j.data);
      })
      .catch(() => {
        /* user can still see fallback */
      });
  }, [open, challenge]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || !challenge) return;
    setState('sending');
    setErr(null);
    try {
      const res = await fetch(`${CORE_API_URL}/v1/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product: service,
          category: sentiment === 'no' ? 'bug' : 'feedback',
          title: `Docs: ${title}`.slice(0, 140),
          message: message.trim(),
          contact: contact.trim() || undefined,
          pageUrl: window.location.href,
          website: '',
          challengeNonce: challenge.nonce,
          challengeTs: challenge.issuedAt,
          challengeSig: challenge.sig,
        }),
      });
      const json = (await res.json()) as { ok?: boolean; data?: { reference?: string }; error?: { message?: string } };
      if (!res.ok || !json?.ok) {
        setState('error');
        setErr(json?.error?.message || 'Could not send feedback right now.');
        return;
      }
      setState('sent');
      setRefId(json.data?.reference ?? null);
    } catch {
      setState('error');
      setErr('Could not reach the feedback service.');
    }
  };

  if (state === 'sent') {
    return (
      <div className="ds-feedback">
        <p className="ds-feedback-thanks">
          Thanks for the feedback.{refId ? ` Reference: ${refId}.` : ''}
        </p>
      </div>
    );
  }

  return (
    <div className="ds-feedback">
      <div className="ds-feedback-row">
        <span>
          {sentiment === 'yes' && !open
            ? 'Glad this page helped.'
            : 'Was this page helpful?'}
        </span>
        <div className="ds-feedback-actions">
          <button
            type="button"
            className={`ds-fb-btn${sentiment === 'yes' ? ' active' : ''}`}
            aria-pressed={sentiment === 'yes'}
            onClick={() => { setSentiment('yes'); setOpen(false); }}
          >
            Yes
          </button>
          <button
            type="button"
            className={`ds-fb-btn${sentiment === 'no' ? ' active' : ''}`}
            aria-pressed={sentiment === 'no'}
            onClick={() => { setSentiment('no'); setOpen(true); }}
          >
            No
          </button>
          <button type="button" className="ds-fb-link" onClick={() => setOpen((v) => !v)}>
            {open ? 'Hide form' : sentiment === 'yes' ? 'Add a note' : 'Report an issue'}
          </button>
        </div>
      </div>

      {open && (
        <form className="ds-feedback-form" onSubmit={(e) => void submit(e)}>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            minLength={10}
            maxLength={2000}
            required
            placeholder={
              sentiment === 'no'
                ? 'What was confusing, missing, or outdated on this page?'
                : 'Share what helped or suggest an improvement...'
            }
            rows={3}
          />
          <div className="ds-feedback-foot">
            <input
              type="text"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              maxLength={160}
              placeholder="Optional email or Discord handle"
            />
            <button type="submit" className="ds-fb-submit" disabled={state === 'sending' || !challenge || message.trim().length < 10}>
              {state === 'sending' ? 'Sending...' : 'Send feedback'}
            </button>
          </div>
          {err && <p className="ds-feedback-err">{err}</p>}
        </form>
      )}
    </div>
  );
}
