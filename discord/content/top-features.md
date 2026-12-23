---
description: "Overview of standout Aserith features across AI chat, Support Desk, AutoMod, Music, Canvas Studio, Economy, and Finance."
---

# Top Features

The standout capabilities in Aserith. Jump straight to a section below, or open [Master Feature List](/docs/features) · [Commands](/docs/reference/commands) · [Permissions](/docs/reference/permissions) · [Pricing](/docs/reference/pricing).

## At a Glance

| # | Feature | Summary | Jump |
|---|---|---|---|
| 1 | **AI & Knowledge Base** | 8 scoped AI modes, Memory Graph, SearXNG web search, GitHub/YouTube lookup, AI Tools | [Read](#1-ai-and-knowledge-base) |
| 2 | **AI Support Desk** | Private ticket threads, AI triage from Knowledge/Memories, fail-closed staff handoff | [Read](#2-ai-support-desk) |
| 3 | **Aserith Finance** | Live crypto/macro terminal (`/finance`), quant S/R + FVG + POC charts, L2 book, Eiryn AI, Discord alerts | [Read](#3-aserith-finance) |
| 4 | **Moderation & Safety** | 14-rule visual AutoMod, Ban Appeals with auto-unban, Snapshots & Anti-Nuke | [Read](#4-moderation-and-server-safety) |
| 5 | **Customizable Forms** | 30-question/10-page forms, `showIf` branching, Decor Studio, AI Helper, `/f/<id>` | [Read](#5-customizable-forms) |
| 6 | **Social Alerts** | YouTube (`video`, `short`, `live`, `upcoming`), Twitch EventSub + cheers, Bluesky, GitHub | [Read](#6-social-alerts) |
| 7 | **Game Server Monitoring** | Polls Minecraft Java/Bedrock, Source, FiveM + custom push API (`mtr_...`) & charts | [Read](#7-game-server-monitoring) |
| 8 | **Everything Else** | Web DJ & syllable lyrics, Voice Recording, Workflows, Canvas Studio, Together, RBAC | [Read](#8-everything-else) |

## 1. AI and Knowledge Base

- **8 Scoped Modes:** Chat, Server Knowledge, Catch Up, Support AI, Automation Draft, Server Setup, Form Helper, and Docs Help.
- **Knowledge Base & Memory Graph:** Indexes web docs (up to 50 pages), channels, pins, forums (1-min live post sync), and reviewed **Memories** with `[[WikiLink]]` 1-hop retrieval and an interactive force-directed graph.
- **AI Tools & Public Research:** Per-feature toggles (`/dashboard/<id>/ai-tools`) for SearXNG web search, URL reader, GitHub repo/PR inspection, YouTube metadata, and personal reminder/plan tools.
- **Safe by Default:** Custom personal/server characters change tone only; Server Setup, Automation, and Form Helper always show preview/approval cards first.

Guide: [AI Chat & Modes](/docs/ai/overview) · [Server Knowledge](/docs/ai/knowledge)

## 2. AI Support Desk

- **Private Ticket Threads:** Multi-desk button/select panels open private threads with per-type greetings, AI instructions, and notification overrides.
- **Fail-Closed Staff Handoff:** Eiryn triages using Server Knowledge and Memories, and switches to **Waiting for staff** whenever human help is requested or AI is unavailable.
- **Live Queue & Ticket Memories:** Reply to threads from `/dashboard/<id>/support/queue` and promote resolved tickets into anonymized Memories in one click.

Guide: [Support Desks](/docs/server/support/desks) · [AI Triage & Queue](/docs/server/support/triage)

## 3. Aserith Finance

- **Real-Time Trading Terminal (`/finance`):** Multi-chart layouts (`1x1`, `2x1`, `2x2`), TradingView + custom AI View with auto S/R pivots, Volume POC, Fair Value Gaps, 25x/50x liquidation estimates, resting L2 order-book walls, and Whale CVD + OI.
- **Eiryn AI Desk & WYIM:** Synthesizes 26+ live macro/crypto feeds with 15m outlier movers to explain *Why Is It Moving*, track risk-on/risk-off regime, audit trades, and draw chart Entry/Invalidation/TP1/TP2 levels.
- **Live News Wire & Live TV:** Importance-scored feeds across Fed, SEC EDGAR, GDELT, crypto, and macro wires with embedded Bloomberg and CNBC Live TV.
- **Perps Funding, Risk & Discord Alerts:** Cross-exchange funding spreads (Hyperliquid, Binance, Bybit, OKX), position sizing & trade journal, `/crypto` quotes, and Discord price/news alerts (`/dashboard/<id>/finance`, `/me/finance`).

Guide: [Finance Overview](/docs/finance/overview) · [Charts & Quant](/docs/finance/charts-and-quant) · [Eiryn AI Desk](/docs/finance/eiryn-ai) · [Risk & Perps](/docs/finance/risk-and-perps)

## 4. Moderation and Server Safety

- **Visual AutoMod:** 14 real-time rule types (incl. 41 ad types, anti-ghost-ping, honeypot traps), 4 presets, 7 actions, and a dry-run tester.
- **Mod Hub, Warnings & Reports:** Timed auto-bans, bulk purge (up to 1,000), 8-char warning cases, right-click message/member reporting, and event logs.
- **Public Ban Appeals (`/appeal/<id>`):** Custom questions, anti-enumeration protection, 7-day denial cooldowns, and atomic unban-before-accept.
- **Snapshots & Anti-Nuke:** 10 manual + 7 daily role/channel backups, live diff, selective restore, and 60s sliding-window role stripping.

Guide: [AutoMod](/docs/server/moderation/automod) · [Ban Appeals](/docs/server/moderation/ban-appeals) · [Snapshots & Anti-Nuke](/docs/server/moderation/snapshots)

## 5. Customizable Forms

- **Up to 30 Questions & 10 Pages:** 20 field types (choices, scales, ratings, dates, Discord user/role/channel pickers) with `showIf` conditional branching.
- **Smart Delivery & Public Links:** Simple 1-5 field forms open as native Discord modals; complex or public forms route to `/f/<id>` with Turnstile protection.
- **3 Audience Modes:** Server members, anonymous member surveys (no Discord ID stored), or public web links.
- **Decor Studio & AI Form Helper:** Custom colors, glass/gradient surfaces, banner presets, formula-safe CSV/JSON exports, and AI drafting/theming.

Guide: [Forms & Staff Applications](/docs/server/engagement/forms)

## 6. Social Alerts

- **4 Platforms, Per-Event Controls:** YouTube (`video`, `short`, `live`, `upcoming`), Twitch EventSub (`stream.online`, `stream.offline`, `channel.update`, `channel.cheer`), Bluesky (`post`), and GitHub (`release`, `issue_opened`, `pr_opened`, `pr_merged`, `push`).
- **Custom Per-Event Templates:** Independent message wording and role-ping toggles per event type, plus paced offline backlog draining.
- **Twitch Creator Hub (`/me/twitch`):** Streamers connect Twitch accounts and approve, decline, or revoke cheer access per server.

Guide: [Social Alerts](/docs/server/engagement/social-alerts)

## 7. Game Server Monitoring

- **Built-In Probes & Push API:** Polls Minecraft Java (with SRV), Minecraft Bedrock, Source Engine, and FiveM, or ingests custom metrics via SHA-256 `mtr_...` API keys.
- **Live Discord Status & MOTD Banners:** Auto-updating channel embeds with 24h metric charts or rendered Minecraft MOTD banners.
- **Threshold Alerts & Analytics:** Down/recovery alerts, player bounds, up to 20 per-metric rules (`change`, `gte`, `lte`), and zoomable history charts (retention in [Pricing and Limits](/docs/reference/pricing)).

Guide: [Game Server Monitor](/docs/server/engagement/game-server-monitor)

## 8. Everything Else

- **Per-Speaker Voice Recording (`/record`):** Visible opt-out notice, per-speaker timelines/solo/mute/skip-silence/merge, 7-day auto-deletion, zero AI transcription. ([Voice Recordings](/docs/server/engagement/recordings))
- **Visual Workflows & Canvas Studio:** 16-trigger automation builder with 30-day delays and AI drafting, plus a 2000x2000px frosted-glass Canvas Studio with `/me/canvas` personal overrides. ([Automation](/docs/server/engagement/automation) · [Custom Canvas](/docs/server/onboarding/canvas))
- **Aserith Together (`/together`):** 7-day 30-min availability grids, Instant-Runoff ranked voting, RSVPs, SVG cards, and one-click voice handoff. ([Plans](/docs/together/plans) · [Sessions](/docs/together/sessions))
- **RBAC, Revisions & Community:** 3-level web/Discord RBAC, View As diagnostics, 50-revision config rollback, leveling, economy/shop/quests, Lucky Draw giveaways, and managed voice rooms. ([Permissions](/docs/admin/permissions) · [Master Feature List](/docs/features))
- **Music & Web DJ (`/music`):** Browser Web DJ, 1,000-track JIT Spotify loading, SoundCloud fallback, `1-12s` crossfade, automix, AI/Spotify autoplay, word-synced lyrics, DSP effects, and 50 personal playlists. ([Web DJ](/docs/music/web-dj) · [Advanced Music](/docs/music/advanced))
