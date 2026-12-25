---
description: "Official Meridian documentation: single-binary Rust AI gateway with prompt-cache diffing, live failover topology, and zero-log budgets."
---

# Meridian

Meridian is a single-binary Rust AI gateway with an embedded SolidJS UI, SQLite WAL storage, and a terminal monitor (`meridian top`). It translates across OpenAI, Anthropic, and Gemini APIs while tracking prompt-cache misses and spend limits without storing prompt text.

:::flow
- Your app | OpenAI, Anthropic, or Gemini SDK
- Meridian (`:8787`) | Translation, Cache Lab, budgets
- Upstreams | Failover & zero-log routing
:::

## Start here

If this is your first time here, open **[Getting Started](/docs/getting-started)**. It takes you from installing Meridian (Docker Compose or prebuilt binary), to a two-minute primer on upstreams, aliases, and virtual keys, to sending your first request.

:::cards
- [Getting Started](/docs/getting-started) Install with Docker Compose or a prebuilt binary, learn the core terms, and send your first API call.
- [Providers & Compatibility](/docs/providers) Connect OpenAI, Anthropic, Gemini, Bedrock, Vertex, Azure, and local/compat routers, plus `stream_mode` and `meridian probe`.
- [Features & Privacy](/docs/features) Prompt-cache diffing (`blake3`), auto-healing, live failover topology, budgets, PII redaction, and zero-log defaults.
:::

**Other pages:** [Deploying in Production](/docs/deploy) (Compose, systemd, Caddy, Nginx, Apache, Traefik) · [Reference](/docs/reference) (CLI commands, HTTP routes, env vars, testing status) · [FAQ & Day-2 Operations](/docs/faq) (rotate keys/tokens, WAL backups, upgrades, gotchas).

## How it works

1. **One endpoint for your apps:** Clients call `/v1/chat/completions`, `/v1/responses`, `/v1/messages`, or `/v1beta/models/<alias>` using a virtual key (`mrd_live_...`) and pass a **route alias** as the `model`.
2. **Bidirectional stream adaptation:** Set `stream_mode` per upstream (`auto`, `force_stream`, or `force_non_stream`) so `stream: true` and `stream: false` clients work even against stream-only or JSON-only backends.
3. **Zero-log cache diagnostics:** Instead of storing prompts, Cache Lab hashes 64-token windows with `blake3` to flag the exact field and token offset that broke prefix caching.
4. **In-memory hot path:** Routing rules, aliases, pricing, guardrails, and virtual keys stay in an in-memory snapshot refreshed on admin edits, avoiding SQLite reads per proxy request.

## Status

| Item | Details |
|---|---|
| **Repository** | [github.com/aserithhq/meridian](https://github.com/aserithhq/meridian) |
| **Releases** | [GitHub Releases](https://github.com/aserithhq/meridian/releases) (prebuilt binaries) |
| **Container image** | `ghcr.io/aserithhq/meridian:latest` |
| **License** | Apache-2.0 |
| **Verification** | OpenAI-compatible routers (`9router`, `vLLM`, `Ollama`) verified live; direct OpenAI, Anthropic, Gemini, Bedrock, Vertex AI, and Azure OpenAI adapters pass spec/mock/unit tests only |
