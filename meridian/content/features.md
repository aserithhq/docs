---
description: "Prompt-cache diffing with blake3, cache auto-healing, live failover topology, scoped chaos faults, hierarchical budgets, PII redaction, and zero-log security."
---

# Features & Privacy

## Prompt-Cache Lab & auto-healing

Prompt caching silently drops to 0% whenever a timestamp, shuffled tool list, or changing JSON key appears early in the prefix.

1. **Zero-log `blake3` prefix windows:** Meridian walks `system`, `tools`, and `messages` in wire order and hashes cumulative 64-token windows with `blake3`. When `cached_tokens` drops, it compares against recent hashes on the same route (`app:feature:alias`) and pinpoints the exact `json_path` and `token_offset` that diverged, without saving prompt text.
2. **Ephemeral dev snippet capture (opt-in):** Only when `MERIDIAN_ZERO_LOG=false` and the virtual key has `lab_text_diff_enabled=true` (and `zero_log_locked=false`) does Meridian keep bounded in-memory chunk previews so you can inspect the exact diffing text during debugging.
3. **Cache auto-healing (per alias):**
   - `auto_heal_tools`: sorts `tools` deterministically by `(name, description)` and recursively canonicalizes JSON parameter object keys before fingerprinting and forwarding.
   - `auto_heal_anthropic_cache`: inserts `{"type": "ephemeral"}` `cache_control` breakpoints on the last system block, last tool, and second-to-last message when missing.
   - `sticky_cache`: uses Rendezvous / HRW hashing over the leading prompt fingerprint to keep matching prefixes pinned to the same healthy upstream in a tier.

---

## Live failover topology & chaos testing

- **Pre-first-token stream failover:** On streaming requests, Meridian waits up to `ttft_timeout_ms` for the first valid `CanonicalChunk` before committing HTTP `200`. Connection errors, `429`, `5xx`, or TTFT timeouts roll to the next tier transparently.
- **Circuit breakers & admission spillover:** Per-upstream 60-second RPM/TPM windows and `max_concurrency` caps route around hot or degraded nodes before hitting provider rate limits.
- **Speculative hedging & shadow mirroring:** Configure `hedge_delay_ms` on an alias to race a backup tier after a tail-latency threshold, or `shadow_upstream_id` + sample rate to mirror traffic asynchronously without affecting client latency.
- **Scoped chaos injection:** Right-click any upstream node on **Topology** to inject artificial latency or HTTP status codes (`429`, `500`, `503`) scoped to one test virtual key, keeping production keys unaffected.

---

## Budgets, guardrails, and response cache

- **Hierarchical budgets:** Enforce USD spend caps across `workspace -> app -> feature -> user` with `daily`, `monthly`, or `total` UTC rollover windows. When a cap is reached, choose either `block` (HTTP `429`) or `downgrade` (automatically reroute to a cheaper fallback alias).
- **Guardrails:** Enforce max input tokens, max output tokens (block or clamp), blocked terms across system/user/tool inputs, and JSON output validation/repair on non-streaming replies.
- **3-step pricing catalog:** Costs resolve per upstream model override -> global `model_pricing` catalog (35 seeded models plus LiteLLM/OpenRouter sync) -> upstream fallback pricing.
- **Non-streaming response cache:** Opt-in exact/normalized cache per alias for `stream: false` requests, strictly tenant-scoped (`workspace:app:key`) and automatically disabled whenever zero-log or PII scrubbing is enabled.

---

## Zero-log & security architecture

| Control | How it works |
|---|---|
| **Zero-log default** | `MERIDIAN_ZERO_LOG=true` by default: prompt text, system instructions, completions, tool payloads, images, and raw PII stay only in RAM during the request and are never written to SQLite. |
| **Encrypted secrets at rest** | Set `MERIDIAN_MASTER_KEY` (32-byte hex/string) to encrypt upstream API keys and alert webhook secrets in SQLite with `ChaCha20-Poly1305` (random per-row nonces). |
| **PII & secret scrubber** | Opt-in per virtual key: redacts API keys, GitHub PATs, JWTs, PEM blocks, emails, SSNs, phone numbers, and Luhn-valid payment cards before dispatch, and restores placeholders stream-safely on return. |
| **Admin UI auth** | Exchanges `MERIDIAN_ADMIN_TOKEN` for an `HttpOnly; SameSite=Strict` session cookie (`; Secure` behind TLS) plus `X-Meridian-Csrf` header and single-use `/ws/telemetry` tickets. |
| **SSRF protection** | Disables outbound HTTP redirects (`redirect::Policy::none()`) and blocks cloud metadata (`169.254.169.254`, `100.100.100.200`) and link-local addresses. Private/LAN alert webhooks are blocked unless `MERIDIAN_ALLOW_PRIVATE_WEBHOOKS=true`. |
| **Model name scrubbing** | Per-alias `scrub_model_name` strips upstream provider names, URLs, and model IDs from error strings and response model fields. |
