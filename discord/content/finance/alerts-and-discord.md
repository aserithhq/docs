---
description: "Set up real-time price and signal alerts delivered by Discord DM or server channel using /finance or the web terminal."
---

# Alerts, Server Feeds & Discord Commands

## Price & Signal Alerts (DMs & Server Channels)

:::tabs
=== Web Terminal (`/finance`)
Create alerts from the **Alerts** tab (**ME** for personal DMs, or a server for server channels), the active symbol bar (`+ Alert`), or the command bar (`ALERT BTC > 100000`).

=== Inside Discord
Run `/finance alerts` in any server or DM to create, pause, edit, or delete alerts using interactive buttons.
:::

:::discord Price Alert Reached: BTC
**BTC** crossed above **\$100,000** (`$100,142.50`) · Triggered just now.
:::

### Alert Types

| Alert Type | What it watches |
|---|---|
| **Price Above / Below** | Triggers when price crosses your target (`$`) |
| **Percent Move** | Triggers on a rolling percentage move (1-hour default, configurable from 5 minutes to 24 hours) |
| **RSI Oversold / Overbought** | Triggers when 15-minute RSI(14) drops to or climbs above your target (`1` to `99`) |
| **Whale Inflow / Outflow** | Triggers when 15-minute net whale buying or selling crosses your dollar threshold |
| **Funding Rate Above / Below** | Triggers when perpetual annualized funding APR crosses your threshold |
| **Volume Spike** | Triggers when 15-minute volume hits a multiple of its recent average |

### How Alert Delivery Works

- **One-shot vs. recurring:** Price Above and Price Below alerts fire once and automatically pause so they don't spam you. Percent move and signal alerts stay active with a configurable cooldown (1 minute to 24 hours).
- **Exact timestamps:** Every Discord alert shows the exact time the target was hit, plus a live relative timer (for example, `2 minutes ago`).
- **No duplicate fires:** Alerts are tracked cleanly so a single price crossing won't trigger duplicate messages.
- **Exact token addresses:** Case-sensitive DEX token addresses (such as Solana contracts) are preserved exactly as entered.

---

## Server News Subscriptions (`Subs` Tab)

Admins with the **Finance** [permission](/docs/reference/permissions) can subscribe Discord channels to live news feeds:

- **Delivery modes:** **Breaking** (posts right away for high-impact news, grouping sudden bursts) or **Digest** (15-minute or 1-hour summary batches).
- **Filters:** Pick specific news sources, categories, minimum impact level, or tickers, plus an optional role ping.
- **Safe test button:** **Test** sends a preview message to the channel (30-second cooldown) without actually pinging any roles.

---

## Discord Commands

| Command | Where | What it does |
|---|---|---|
| **`/finance`** (`alerts`, `movers`) | Servers & DMs | Interactive panel to list, create, pause, edit, or delete price alerts and view top market movers |
| **`/price`** & **`/crypto`** | Servers & DMs | Shows a live quote with a chart image (`1H`, `5H`, `1D`, `1M`, `1Y`), RSI, MACD, and support/resistance levels |
| **`/configure`** (`Finance`) | Servers (Admins) | Manage server news subscriptions and the default alert channel directly in Discord |
