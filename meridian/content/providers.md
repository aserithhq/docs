---
description: "Connect OpenAI, Anthropic, Gemini, AWS Bedrock, Google Vertex, Azure OpenAI, and local routers; handle stream_mode, quirks, and meridian probe."
---

# Providers & Compatibility

Meridian decouples what your app sends from what your upstream provider expects. Any client speaking OpenAI, Anthropic, or Gemini can route to any supported upstream kind.

## Inbound endpoints & SDK usage

Point your existing SDK or HTTP client at your Meridian host (`http://127.0.0.1:8787` locally) and pass a configured **Route Alias** as the `model`:

| Inbound protocol | Endpoint | Auth header | Model field |
|---|---|---|---|
| OpenAI Chat / Responses | `POST /v1/chat/completions`, `/v1/responses` | `Authorization: Bearer $MERIDIAN_VIRTUAL_KEY` | `"model": "<alias>"` |
| Anthropic Messages | `POST /v1/messages` | `x-api-key: $MERIDIAN_VIRTUAL_KEY` | `"model": "<alias>"` |
| Gemini GenerateContent | `POST /v1beta/models/<alias>:generateContent` (or `:streamGenerateContent`) | `x-goog-api-key: $MERIDIAN_VIRTUAL_KEY` | `<alias>` in URL path |
| OpenAI Modalities | `/v1/embeddings`, `/v1/audio/*`, `/v1/images/generations`, `/v1/rerank`, `/v1/moderations` | `Authorization: Bearer $MERIDIAN_VIRTUAL_KEY` | `"model": "<alias>"` |

Optional attribution headers work on every endpoint:

- `X-Meridian-App`: overrides the key's default app name for budgets and metrics.
- `X-Meridian-Feature`: groups requests in Cache Lab (for example `chat`, `summarize`, `agent`).
- `X-Meridian-Session`: stitches multi-turn calls into one trace in **Requests**.
- `X-Meridian-User`: applies per-user budgets.
- `X-Meridian-Bypass-Cache`: set to `1` to skip the non-streaming response cache.

---

## Supported upstream kinds

| Upstream kind | Notes | Verification |
|---|---|---|
| `open_ai_compat`, `ollama`, `vllm` | OpenAI-compatible routers (`9router`, vLLM, Ollama, LiteLLM) | Live-tested (text, vision, SSE, tool calls) |
| `open_ai` | Official OpenAI Chat / Responses + `reasoning_content` + `cached_tokens` | Spec + mock/unit-tested |
| `anthropic` | Messages API + `cache_control` breakpoints + `thinking` deltas | Spec + mock/unit-tested |
| `gemini` | `generateContent` / `streamGenerateContent` + `thought` parts + `cachedContentTokenCount` | Spec + mock/unit-tested |
| `bedrock` | AWS SigV4 signing + Converse JSON + `vnd.amazon.eventstream` binary framing | Spec + mock/unit-tested |
| `vertex` | Google Vertex AI publisher endpoints + bearer/exec auth | Spec + mock/unit-tested |
| `azure` | Azure OpenAI deployments + `api-key` or bearer auth | Spec + mock/unit-tested |

:::warning
Direct paid cloud accounts (`open_ai`, `anthropic`, `gemini`, `bedrock`, `vertex`, `azure`) were built against official specifications and pass in-process mock tests, but have not been run against live paid accounts. Run `meridian probe` when adding one and open an issue if a provider rejects a field.
:::

---

## Stream compatibility (`stream_mode`)

Different clients and backends disagree on `stream: true` vs `stream: false`. Each upstream's `QuirkProfile` includes `stream_mode`:

- **`auto` (default):** sends the client's `stream` flag upstream. If a `stream: true` request receives plain `application/json` instead of SSE, Meridian decodes it and converts it to SSE chunks automatically.
- **`force_stream`:** always sends `stream: true` upstream. When a client asks for `stream: false`, Meridian buffers the SSE chunks (`TextDelta`, `ReasoningDelta`, `ToolCallDelta`, `Usage`, `Finish`) and returns a single JSON response. Needed for stream-only backends like Codex.
- **`force_non_stream`:** always sends `stream: false` upstream. When a client asks for `stream: true`, Meridian converts the buffered JSON reply into SSE chunks.

---

## Probing quirks (`meridian probe`)

Some models and routers silently drop a second system message, omit `usage` in streams, fail on unsupported OpenAI fields (`seed`, `prompt_cache_key`), or reject `stream: false`. Run `meridian probe` from the CLI or click **Probe** in **Upstreams**:

```bash
meridian probe http://127.0.0.1:20128/v1 --model cx/gpt-6-luna(medium) --kind open_ai_compat
```

`meridian probe` runs six non-destructive checks (`connectivity_and_speed`, `multi_system_retention`, `stream_usage_reporting`, `tool_call_support`, `prompt_cache_reporting`, and `non_stream_support`) and outputs a recommended `QuirkProfile`:

| Quirk field | What it does |
|---|---|
| `stream_mode` | `auto`, `force_stream`, or `force_non_stream` bridging between client and upstream |
| `merge_leading_system` | Combines multiple leading system blocks into one before dispatch |
| `inject_stream_usage` | Adds `stream_options.include_usage: true` on OpenAI-compatible streams |
| `normalize_tool_ids` | Maps tool call IDs to `[a-zA-Z0-9_-]{1,64}` and restores originals on return |
| `fallback_tokenizer` | Estimates token counts locally when the upstream omits `usage` |
| `reports_cached_tokens` | Marks whether the upstream reports `cached_tokens` in usage |
| `cache_min_tokens` | Minimum prompt size before expecting upstream prefix cache hits |
| `strip_fields` | Comma-separated top-level request keys removed before sending upstream |

Built-in presets are available in the UI and config: `openai`, `anthropic`, `gemini`, `ollama`, `vllm`, `9router-codex` (defaults `stream_mode = force_stream`), and `9router-antigravity`.

---

## Dynamic upstream credentials (`exec_cmd`)

For short-lived OAuth or CLI-issued tokens (Vertex `gcloud`, AWS STS, or custom auth helpers), set an upstream's `auth_mode` to `exec_cmd` and set `MERIDIAN_ALLOW_EXEC_AUTH=true`.

Meridian runs the configured command with sensitive environment variables cleared, a 5-second timeout, and a 256 KiB stdout cap. Stdout is never logged and tokens are cached in memory until `expires_at - 30s`:

```json
{
  "headers": { "Authorization": "Bearer ya29..." },
  "expires_at": "2026-12-22T01:00:00Z"
}
```
