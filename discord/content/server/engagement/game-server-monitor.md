---
description: "Monitor live Minecraft, Source, FiveM, and custom game servers with player counts, status panels, and alerts in Discord."
---

# Game Server Monitor

Track live server status, player counts, and custom metrics from Discord and **Dashboard → Game Server Monitor** (`/dashboard/<id>/game-server-monitor`). Access is controlled by the **Game server monitor** [permission](/docs/reference/permissions).

## Supported Games

| Game | Default Port | What Aserith tracks automatically |
|---|---|---|
| **Minecraft Java** | `25565` | Online/offline status, players, max players, version, MOTD banner, latency (supports SRV domains) |
| **Minecraft Bedrock** | `19132` | Online/offline status, players, max players, version, MOTD banner, latency |
| **Source Engine** (CS2, TF2, GMod, Rust, etc.) | `27015` | Online/offline status, players, max players, version, server name, latency |
| **FiveM** | `30120` | Online/offline status, players, max players, server name, game mode, latency |
| **Custom / Other** | Push-based | Any custom metrics and uptime heartbeats sent using a metric key |

- **Public addresses only:** Private/local network addresses are blocked for security.
- **Check intervals & history:** Checks run every 30s (paid plans) or 60s (Free plan) up to 24h. Server limits and history retention follow your plan in [Pricing and Limits](/docs/reference/pricing).

## Discord Status Cards, Alerts & History

- **Live Status Channel:** Pick a channel for a single auto-updating status embed (or leave it empty for dashboard-only tracking), plus an optional alert channel.
- **Charts & MOTD Banner:** Attach a 24-hour player/latency/custom chart, or (for Minecraft Java & Bedrock) a rendered server MOTD banner with colors, player count, and icon.
- **Smart Alerts:** Set an offline grace period (60s to 24h) before marking a server down, plus up to **20 alert rules** per server (when a metric changes, rises at or above a threshold, or drops at or below a threshold), alongside low/high player and down/recovery alerts.
- **Public Status Page:** Optionally share live server cards on your server's public page (`/s/<slug>/monitor`).

## Custom Metrics & Minecraft Plugin

Want TPS, memory usage, or custom telemetry alongside player counts? Create a **Metric Key** on your monitor's details page (`/dashboard/<id>/game-server-monitor/<serverId>` → **Metric keys**):

:::warning Copy your metric key right away
Generated `mtr_...` keys are hashed immediately and cannot be viewed again. If you lose a key, revoke it and create a new one.
:::

:::tabs
=== Minecraft Plugin (Easiest)
1. Create an **Aserith plugin** key on `/dashboard/<id>/game-server-monitor/<serverId>` → **Metric keys**.
2. Download the JAR for Paper, Spigot, Folia, Fabric, Forge, NeoForge, Sponge, Velocity, BungeeCord, or Vanilla at [apps.aserith.com](https://apps.aserith.com).
3. Drop it into `plugins/` or `mods/`, start once, and paste your key into `config/aserith-metrics.toml`. Aserith registers up to **50 metrics** automatically.

=== Custom Push (Any Game / Script)
1. Create a **Post myself** key and define up to **20 custom fields** (number or text, with optional units and charts).
2. Send JSON updates to the Push Ingest API below from your server script or panel.
:::

:::details Minecraft plugin config (`config/aserith-metrics.toml`)

Place the JAR from [apps.aserith.com](https://apps.aserith.com) into your server's `plugins/` or `mods/` folder (or run `java -jar aserith-minecraft-metrics-vanilla-<version>.jar <server-root> <port>` for Vanilla), start the server once to generate the config, then paste your key:

```toml
enabled = true
interval_seconds = 15
heartbeat = true
api_keys = ["<mtr_token>"]
base_url = "https://api.aserith.com"
# Omit metric_allowlist for the default 18 metrics, or customize:
# metric_allowlist = ["minecraft.tick.observed_tps", "minecraft.players.*", "jvm.heap.*"]
```

:::

:::details Developer reference: Push Ingest API

**Endpoint:** `POST https://api.aserith.com/api/v1/monitor/ingest`
**Limits:** Up to 5 active keys and 50 custom metrics per server. Rate limit: 1 push per 15s per key (Free) or 1 per 10s (Paid), max 5 pushes per window per server, 32 KB max body. Raw samples keep for 48 hours and then roll up into 15-minute buckets.

| Header | Required | Description |
|---|---|---|
| `Authorization` | Yes | `Bearer <mtr_token>` |
| `Content-Type` | Yes | `application/json` |
| `Idempotency-Key` | No | `1-128` chars (`A-Za-z0-9-_.:`), cached 24 hours |

```bash
curl -X POST "https://api.aserith.com/api/v1/monitor/ingest" \
  -H "Authorization: Bearer <mtr_token>" \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: push-1732880000" \
  -d '{"metrics":{"tps":19.8,"memory_used_mb":2048},"heartbeat":true}'
```

| Status | Meaning |
|---|---|
| `204 No Content` | Accepted (or matching idempotent replay) |
| `400 Bad Request` | Invalid JSON, unknown manual field, or bad value type |
| `404 Not Found` | Missing, invalid, or revoked key |
| `409 Conflict` | Monitor is paused, or `Idempotency-Key` reused with a different body |
| `413 Payload Too Large` | Body exceeds `32 KB` |
| `429 Too Many Requests` | Rate limit exceeded (`Retry-After: 15` Free / `10` Paid) |

:::
