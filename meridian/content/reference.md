---
description: "Complete Meridian reference: CLI commands, proxy and admin HTTP endpoints, environment variables, architecture overview, verification status, and troubleshooting."
---

# Reference & Troubleshooting

## CLI commands

| Command | Flags | Purpose |
|---|---|---|
| `meridian serve` *(default)* | `--no-ui`, `--listen <addr>`, `--config <toml>` | Start proxy + admin API + embedded UI |
| `meridian probe <target>` | `--model <id>`, `--kind <kind>`, `--api-key-env <VAR>` | Run 6 capability/quirk checks against a configured upstream name or URL |
| `meridian top` | `--url <url>`, `--token <token>` | Launch the live terminal monitor (`crossterm` TUI) |
| `meridian keygen` | | Generate a `mrd_live_...` key (prints plaintext once + SHA-256 hash) |
| `meridian health` | `--url <url>` | Check `/health` (returns exit code 0 when healthy) |

---

## Environment variables

| Variable | Default | Purpose |
|---|---|---|
| `MERIDIAN_LISTEN_ADDR` | `127.0.0.1:8787` | HTTP bind address |
| `MERIDIAN_DB_PATH` | `./meridian.db` | SQLite database file (WAL mode) |
| `MERIDIAN_ADMIN_TOKEN` | random on boot | Admin API and browser UI login secret (set explicitly in production) |
| `MERIDIAN_MASTER_KEY` | empty | 32-byte key encrypting upstream/webhook secrets in SQLite (`ChaCha20-Poly1305`) |
| `MERIDIAN_ZERO_LOG` | `true` | Global zero-log default (no prompt/completion storage) |
| `MERIDIAN_CORS_ORIGINS` | empty | Comma-separated allowed CORS origins (empty = same-origin) |
| `MERIDIAN_ALLOW_EXEC_AUTH` | `false` | Enables `exec_cmd` dynamic credential helpers |
| `MERIDIAN_ALLOW_PRIVATE_UPSTREAMS` | `true` | Allows LAN/localhost upstreams (cloud metadata IPs always blocked) |
| `MERIDIAN_ALLOW_PRIVATE_WEBHOOKS` | `false` | Blocks LAN/localhost alert webhooks by default |
| `MERIDIAN_METRICS_PUBLIC` | `false` | Allows unauthenticated `GET /metrics` when `true` |
| `MERIDIAN_METRICS_TOKEN` | empty | Optional bearer token for `GET /metrics` |
| `MERIDIAN_SHUTDOWN_DRAIN_SECS` | `15` | Graceful drain window for in-flight streams on `SIGTERM` |
| `MERIDIAN_LOG_LEVEL` | `info` | Tracing filter (`error`, `warn`, `info`, `debug`) |

---

## HTTP endpoints

### Proxy & observability
- `POST /v1/chat/completions`, `POST /v1/responses` (OpenAI)
- `POST /v1/messages` (Anthropic)
- `POST /v1beta/models/{model}:{action}` (Gemini `generateContent` / `streamGenerateContent`)
- `GET /v1/models` (lists configured aliases visible to the caller's virtual key)
- `POST /v1/embeddings`, `/v1/audio/speech`, `/v1/audio/transcriptions`, `/v1/images/generations`, `/v1/rerank`, `/v1/moderations`
- `GET /health` (unauthenticated health check)
- `GET /metrics` (Prometheus metrics; admin auth or `MERIDIAN_METRICS_TOKEN` unless `MERIDIAN_METRICS_PUBLIC=true`)
- `GET /ws/telemetry` (WebSocket stream authenticated by single-use ticket from `POST /api/v1/auth/ws-ticket`)

### Admin REST (`/api/v1/*`)
Authenticated via admin session cookie + `X-Meridian-Csrf` (browser UI) or `Authorization: Bearer $MERIDIAN_ADMIN_TOKEN`:
- `/api/v1/auth/{login,logout,session,ws-ticket}`
- `/api/v1/overview`, `/api/v1/topology`, `/api/v1/events`, `/api/v1/replay`
- `/api/v1/cache/{patterns,wipe-dev,response/flush}`
- `/api/v1/upstreams`, `/api/v1/upstreams/{id}/probe`, `/api/v1/quirks/presets`
- `/api/v1/aliases`, `/api/v1/keys`, `/api/v1/budgets`, `/api/v1/budgets/{id}/reset`
- `/api/v1/pricing`, `/api/v1/pricing/sync`, `/api/v1/guardrails`, `/api/v1/alerts/webhooks`
- `/api/v1/faults`, `/api/v1/settings/{schema,export.toml,import.toml}`, `/api/v1/revisions`, `/api/v1/audit`

---

## Request pipeline & architecture

```text
Client (/v1/*, /v1beta/*)
  -> Virtual key auth + RPM limit
  -> Guardrails (token caps, blocklists, JSON requirement)
  -> Hierarchical budget reservation (workspace -> app -> feature -> user)
  -> Response cache lookup (non-streaming only, disabled under zero-log/PII)
  -> Cache Lab (auto-heal tools/breakpoints + blake3 prefix fingerprint)
  -> Router (rules, context/vision filter, circuit breaker, admission caps, sticky HRW)
  -> Quirk normalizer + protocol encoder -> Upstream
```

---

## Verification status

| Component / upstream | Status | Notes |
|---|---|---|
| Core Rust proxy, Cache Lab, budgets, crypto | Unit & soak tested | 237 Rust unit/integration tests + 500-req failover soak |
| SolidJS embedded UI | Typechecked & E2E checked | `tsc -b`, `eslint --max-warnings 0`, `vite build`, live walkthrough |
| `open_ai_compat`, `ollama`, `vllm` | Live-tested | Verified with real `9router` traffic (text, vision, SSE, tools) |
| `open_ai`, `anthropic`, `gemini`, `bedrock`, `vertex`, `azure` | Spec + mock tested | Follow official protocol specs; not yet run against live paid accounts |

---

## Troubleshooting

For practical runbooks (rotating `MERIDIAN_ADMIN_TOKEN` and `MERIDIAN_MASTER_KEY`, virtual key rotation, WAL-safe backups, upgrades, and uninstalling), see **[FAQ & Day-2 Operations](/docs/faq)**.

- **Admin login cookie rejected behind reverse proxy:** Ensure your proxy sends `X-Forwarded-Proto: https` when terminating TLS, and set `MERIDIAN_CORS_ORIGINS` if accessing from another origin.
- **Upstream rejects `stream: false` (e.g. Codex backends):** Set the upstream's **Stream Mode** to `force_stream` in **Upstreams** (or select the `9router-codex` quirk preset, or run `meridian probe`).
- **Prompt cache hit rate stays at 0%:** Check **Cache Lab** for the diverging `json_path` and `token_offset`, enable `auto_heal_tools` and `sticky_cache` on the alias, and verify `cache_min_tokens` on the upstream.
- **Encrypted secrets unreadable after container recreate:** `MERIDIAN_MASTER_KEY` changed or was left blank between boots. Restore the original `MERIDIAN_MASTER_KEY` or re-enter the affected upstream/webhook secrets.
- **Streaming responses arrive all at once behind Nginx/Caddy/Apache:** Disable response buffering (`proxy_buffering off` in Nginx, `flush_interval -1` in Caddy, `flushpackets=on` in Apache).
