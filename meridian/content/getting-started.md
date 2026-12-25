---
description: "Install Meridian with Docker Compose or a prebuilt binary, learn upstreams, route aliases, and virtual keys, and send your first AI request."
---

# Getting Started

Go from zero to a running Meridian gateway and a real API response on one page.

1. [Install and start Meridian](#1-install-and-start-meridian)
2. [Core concepts (2-minute primer)](#2-core-concepts-2-minute-primer) *(skip if you already use AI gateways)*
3. [Configure and send your first request](#3-configure-and-send-your-first-request)

---

## 1. Install and start Meridian

Meridian runs as a Docker container (`ghcr.io/aserithhq/meridian:latest`) or a single standalone binary with the web UI embedded.

:::tabs
=== Docker Compose (recommended)
```bash
# 1. Clone the repository and enter deploy/
git clone https://github.com/aserithhq/meridian.git
cd meridian/deploy

# 2. Generate .env with an admin token and SQLite master key
ADMIN_TOKEN=$(openssl rand -hex 32)
sed -e "s|^MERIDIAN_ADMIN_TOKEN=.*|MERIDIAN_ADMIN_TOKEN=$ADMIN_TOKEN|" \
    -e "s|^MERIDIAN_MASTER_KEY=.*|MERIDIAN_MASTER_KEY=$(openssl rand -hex 32)|" \
    .env.example > .env
echo "Admin token: $ADMIN_TOKEN"

# 3. Pull and start Meridian on 127.0.0.1:8787
docker compose pull && docker compose up -d
```

=== Linux Binary
```bash
# 1. Download the latest x86_64 Linux binary
curl -fsSL https://github.com/aserithhq/meridian/releases/latest/download/meridian-x86_64-unknown-linux-gnu.tar.gz \
  | sudo tar -xz -C /usr/local/bin meridian

# 2. Generate an admin token and start Meridian
ADMIN_TOKEN=$(openssl rand -hex 32)
echo "Admin token: $ADMIN_TOKEN"
MERIDIAN_ADMIN_TOKEN=$ADMIN_TOKEN meridian serve
```

=== Windows (PowerShell)
```powershell
# 1. Download and extract the latest Windows binary
Invoke-WebRequest "https://github.com/aserithhq/meridian/releases/latest/download/meridian-x86_64-pc-windows-msvc.zip" -OutFile meridian.zip
Expand-Archive meridian.zip -DestinationPath . -Force
Remove-Item meridian.zip

# 2. Generate an admin token and start Meridian
$bytes = New-Object byte[] 32
[Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
$env:MERIDIAN_ADMIN_TOKEN = ($bytes | ForEach-Object { $_.ToString("x2") }) -join ""
Write-Host "Admin token: $env:MERIDIAN_ADMIN_TOKEN"
.\meridian.exe serve
```

=== Build from Source (macOS / any)
```bash
git clone https://github.com/aserithhq/meridian.git
cd meridian
cd web && pnpm install --frozen-lockfile && pnpm build && cd ..
cargo build --release --locked

ADMIN_TOKEN=$(openssl rand -hex 32)
echo "Admin token: $ADMIN_TOKEN"
MERIDIAN_ADMIN_TOKEN=$ADMIN_TOKEN ./target/release/meridian serve
```
:::

:::info
Open `http://127.0.0.1:8787` in your browser and sign in with the printed `Admin token`. Meridian binds to `127.0.0.1:8787` by default so the admin UI is not exposed publicly before you add TLS.
:::

---

## 2. Core concepts (2-minute primer)

- **Upstream:** A provider endpoint or local router you want to call (for example OpenAI, Anthropic, Ollama, vLLM, or `9router`), along with its credentials and compatibility quirks.
- **Route Alias:** The virtual model name your client apps request (for example `fast-chat`). One alias maps to one or more upstream tiers with automatic failover when a tier errors, throttles, or times out.
- **Virtual Key (`mrd_live_...`):** A scoped client API key issued in **Keys & Budgets**. Instead of giving every app your real provider keys, apps authenticate to Meridian with a virtual key that enforces allowed aliases, RPM caps, spend budgets, and privacy locks.
- **Prompt-Cache Diffing:** Providers give steep discounts when consecutive turns share an identical prompt prefix. Meridian hashes 64-token windows with `blake3` in RAM so you can see the exact token offset where a prefix diverged without storing your prompts.

---

## 3. Configure and send your first request

In the web UI at `http://127.0.0.1:8787`:

1. **Upstreams -> Add Upstream:** Enter your provider base URL, auth mode (`api_key`, `bearer_env`, `none`, or `exec_cmd`), and default model. Click **Probe** to auto-detect quirks.
2. **Routes -> New Alias:** Name the alias (for example `fast-chat`) and attach your upstream as Tier 1.
3. **Keys & Budgets -> Create Key:** Create a virtual key and copy the `mrd_live_...` token (shown once). The **Quick Integration** panel inside the modal gives copy-ready SDK snippets for your new key.

Now send a test request using your virtual key and alias name:

```bash
export MERIDIAN_VIRTUAL_KEY="mrd_live_..."

curl http://127.0.0.1:8787/v1/chat/completions \
  -H "Authorization: Bearer $MERIDIAN_VIRTUAL_KEY" \
  -H "X-Meridian-App: demo" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "fast-chat",
    "stream": false,
    "messages": [{"role": "user", "content": "Say hello in one sentence."}]
  }'
```

Your request appears immediately on **Topology** and in **Requests** (`JSON` or `SSE` badge, TTFT, token counts, cost, and cache hit status).

Next: configure multiple providers and quirks in [Providers & Compatibility](/docs/providers) or inspect caching and failover in [Features & Privacy](/docs/features).
