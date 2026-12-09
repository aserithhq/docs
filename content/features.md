---
description: "Complete Aserith feature list: Eiryn AI, Server Knowledge, Support Desk, AutoMod, Music, Web DJ, Canvas Studio, Forms, and Aserith Finance."
---

# Master Feature List

Every live feature in Aserith. Highlights: [Top Features](/docs/top-features) · Dynamic lists and caps: [Commands](/docs/reference/commands) · [Permissions](/docs/reference/permissions) · [Pricing](/docs/reference/pricing).

## 1. AI & Knowledge Base

| Feature | What it does | How to access |
|---|---|---|
| [**AI Chat, Custom Characters & Public Research**](/docs/ai/overview) | Conversational assistant with server tools, custom characters, SearXNG web search, URL reader, GitHub/YouTube lookup, personal tools, and images | [`/ask`](/docs/reference/commands), `/chat`, `/dashboard/<id>/chat` |
| [**AI Tools Control**](/docs/ai/overview) | Per-feature toggles for web search, URL reader, GitHub, YouTube, activity stats, personal tools, and ticket closing | `/dashboard/<id>/ai-tools`, `/me/settings` |
| [**Server Knowledge & Memory Graph**](/docs/ai/knowledge) | Grounded Q&A from web docs (up to 50 pages), channels, pins, forums (1-min live post sync), and Memories with `[[WikiLink]]` 1-hop retrieval and interactive graph | [`/ask-server`](/docs/reference/commands), `/dashboard/<id>/knowledge`, `/chat/<slug>` |
| [**Channel Catch Up**](/docs/ai/overview) | Ephemeral summary of missed channel messages with citations | [`/catchup`](/docs/reference/commands), `/dashboard/<id>/chat` |
| [**AI Server Setup**](/docs/ai/overview) | Inspects server state and proposes channel/role change plans for approval | [`/setup`](/docs/reference/commands), `/dashboard/<id>/chat` |
| [**AI Automation & Form Drafting**](/docs/server/engagement/automation) | Drafts workflow rules and multi-page forms/Decor themes from plain English for admin review | [`/automate`](/docs/reference/commands) (`draft`), `/dashboard/<id>/automation`, `forms` |
| [**Guest Chat & Public Knowledge Links**](/docs/ai/access-guests) | Random, rotatable `/chat/<slug>` links protected by Turnstile for public Server Knowledge Q&A | `/chat`, `/chat/<slug>`, `/dashboard/<id>/ai-access` |
| [**Interactive Docs Assistant**](/docs/ai/overview) | Built-in `/docs` helper (Ask Eiryn) that reads docs, navigates to accessible settings, and highlights UI controls | `/docs` |

## 2. Support Desk

| Feature | What it does | How to access |
|---|---|---|
| [**Multi-Desk Ticket Panels**](/docs/server/support/desks) | Publish button or select-menu panels that open private support threads with custom types, greetings, and notification overrides | [`/configure`](/docs/reference/commands) (`support`), `/dashboard/<id>/support/desks` |
| [**AI Triage, Escalation & Live Queue**](/docs/server/support/triage) | Eiryn triages from Server Knowledge and Memories, escalates automatically when needed, streams live transcripts, and auto-closes/purges on schedule | Private ticket threads, `/dashboard/<id>/support/queue`, `settings` |
| [**Ticket-to-Memory Promotion**](/docs/server/support/triage) | One-click Discord and web promotion of resolved tickets into anonymized, reviewed Memories | Closed tickets, `/dashboard/<id>/support/queue`, `/dashboard/<id>/knowledge` |

## 3. Aserith Finance

| Feature | What it does | How to access |
|---|---|---|
| [**Trading Terminal & Navigation**](/docs/finance/terminal-navigation) | Free real-time crypto, equity, and macro terminal with command console, multi-chart grids, DEX pools, and embedded Bloomberg/CNBC Live TV | `/finance` |
| [**Quant Charts & Overlays**](/docs/finance/charts-and-quant) | AI View with auto S/R pivots, Volume Profile POC/VAH/VAL, Fair Value Gaps, 25x/50x liquidation levels, L2 walls, and Whale CVD + OI | `/finance` |
| [**Eiryn AI Desk & Chart Analysis**](/docs/finance/eiryn-ai) | Market regime synthesis, 15m Why Is It Moving (WYIM) summaries, trade audits, and on-chart Entry/Invalidation/TP1/TP2 generation | `/finance` |
| [**Live Wire & Importance Scoring**](/docs/finance/news-wire-and-scoring) | Real-time SSE wire aggregating Fed, SEC EDGAR, GDELT, crypto, and macro feeds with rule-based + Eiryn scoring | `/finance` |
| [**Price & Macro Discord Alerts**](/docs/finance/alerts-and-discord) | Threshold, percentage-move, and breaking-news alerts delivered to Discord channels or DMs, plus `/crypto` live quote cards | `/finance`, `/dashboard/<id>/finance`, `/me/finance`, [`/crypto`](/docs/reference/commands) |
| [**Order Book, Perps Funding & Risk**](/docs/finance/risk-and-perps) | Live Hyperliquid L2 depth, burst-grouped market trades, cross-venue funding spreads, position sizer, and trade journal | `/finance` |

## 4. Moderation, AutoMod & Server Safety

| Feature | What it does | How to access |
|---|---|---|
| [**AutoMod Engine & Visual Rule Graph**](/docs/server/moderation/automod) | 14 real-time rules (incl. 41 ad types, anti-ghost-ping, honeypot), 4 presets, 7 actions, and dry-run tester | [`/mod`](/docs/reference/commands) (`automod`), `/dashboard/<id>/automod` |
| [**Moderation Commands, Warnings & Timeouts**](/docs/server/moderation/commands) | Permanent or timed auto-unban, kick, purge (up to 1,000), slowmode, warning cases, timeouts (up to 28d), and AFK clearing | [`/mod`](/docs/reference/commands), [`/ban`](/docs/reference/commands), [`/kick`](/docs/reference/commands), [`/purge`](/docs/reference/commands), [`/warn`](/docs/reference/commands), `/dashboard/<id>/moderation`, `warnings` |
| [**Member Reports & Audit Logs**](/docs/server/moderation/reports-logs) | Right-click message/member reporting into a staff queue, moderator logs, server event logs, and dashboard audit log | Right-click *Report*, [`/mod`](/docs/reference/commands) (`reports`, `adminlogs`, `eventlogs`), `/dashboard/<id>/reports`, `modlogs` |
| [**Public Ban Appeal Portal**](/docs/server/moderation/ban-appeals) | Public appeal form with custom questions, anti-enumeration protection, 7-day denial cooldown, and atomic unban-before-accept | `/dashboard/<id>/appeals`, `/appeal/<id>` |
| [**Snapshots & Opt-In Anti-Nuke**](/docs/server/moderation/snapshots) | 10 manual + 7 daily role/channel backups, live diff, selective restore, and 60s sliding-window anti-nuke protection | `/dashboard/<id>/snapshots` |

## 5. Automation, Monitoring, Alerts & Forms

| Feature | What it does | How to access |
|---|---|---|
| [**Forms & Surveys**](/docs/server/engagement/forms) | Multi-page forms (up to 30 questions, 10 pages, 20 field types), `showIf` branching, Decor themes, anonymous/public `/f/<id>` delivery, review cards, and AI Form Helper | `/dashboard/<id>/forms`, `/f/<id>` |
| [**Multi-Platform Social Alerts & Twitch Hub**](/docs/server/engagement/social-alerts) | YouTube (`video`, `short`, `live`, `upcoming`), Twitch EventSub (+ `/me/twitch` cheer approval), Bluesky, and GitHub with per-event templates and role-ping toggles | [`/configure`](/docs/reference/commands) (`socialalerts`), `/dashboard/<id>/socialalerts`, `/me/twitch` |
| [**Game Server Monitor**](/docs/server/engagement/game-server-monitor) | Polls Minecraft Java/Bedrock (with MOTD banners), Source, and FiveM, plus custom push API keys (`mtr_...`), threshold alerts, and live metric charts | `/dashboard/<id>/game-server-monitor` |
| [**Visual Workflows (Server Automation)**](/docs/server/engagement/automation) | Node canvas & mobile step editor with 16 triggers, 13 condition fields, 10 actions, 30-day persistent delays, simulator, diffs, and AI drafting | [`/automate`](/docs/reference/commands), `/dashboard/<id>/automation` |
| [**Analytics, Cohort Retention & AI Digests**](/docs/server/engagement/analytics) | Time-series charts, 7-day/30-day join cohorts, quiet-member tracking, and scheduled reports with anonymized AI summaries | [`/analytics`](/docs/reference/commands), `/dashboard/<id>/analytics`, `analytics-settings` |
| [**Keyword Alerts**](/docs/server/engagement/keyword-alerts) | Member DM alerts with snippet and jump link when watched words appear in visible channels, with rate caps and admin scopes | [`/keywords`](/docs/reference/commands), `/dashboard/<id>/keyword-alerts` |
| [**Auto Response, Starboard, Counters & Announcements**](/docs/server/engagement/tools) | Keyword auto-replies, live starboard with rewards, 14+ live stat voice counters, and scheduled announcements | [`/configure`](/docs/reference/commands), `/dashboard/<id>/auto-response`, `engagement`, `counters`, `announcements` |

## 6. Voice Rooms & Voice Recording

| Feature | What it does | How to access |
|---|---|---|
| [**Per-Speaker Voice Recording**](/docs/server/engagement/recordings) | Records voice meetings with a visible opt-out notice, per-speaker tracks, timelines, skip-silence, audio merge, live view, and 7-day auto-deletion | [`/record`](/docs/reference/commands), `/dashboard/<id>/recordings` |
| [**Managed Voice Rooms (Join-to-Create)**](/docs/server/engagement/voice) | Auto-created temporary rooms with owner controls, lock/hide/bitrate, passkey join codes, blacklists, and auto-cleanup | [`/voice`](/docs/reference/commands), [`/configure`](/docs/reference/commands) (`voice`), `/dashboard/<id>/voice-channels` |

## 7. Onboarding, Roles & Canvas Studio

| Feature | What it does | How to access |
|---|---|---|
| [**Custom Canvas Card Studio**](/docs/server/onboarding/canvas) | Native PNG designer (up to 2000x2000px, 60 layers) with frosted glass, 20 custom fonts, 50 templates, 4 slots (Welcome, Farewell, Rank, Profile), and `/me/canvas` personal overrides | `/dashboard/<id>/canvas`, `/me/canvas` |
| [**Welcome & Farewell Greetings**](/docs/server/onboarding/greetings) | Join/leave messages with `{` placeholder autocomplete, live preview, image URLs, or Canvas cards | [`/configure`](/docs/reference/commands) (`welcome`, `farewell`), `/dashboard/<id>/onboarding` |
| [**Autoroles & Role Menus**](/docs/server/onboarding/roles) | Join roles plus reaction and button self-role menus with allow/block lists and hierarchy safety checks | [`/configure`](/docs/reference/commands) (`roles`, `joinroles`), `/dashboard/<id>/roles` |

## 8. Leveling, Economy, Quests & Giveaways

| Feature | What it does | How to access |
|---|---|---|
| [**Leveling & XP**](/docs/server/community/leveling) | Message/voice XP, multipliers, ignored lists, role rewards, level-up coins, Canvas `/rank` cards, and web leaderboards | [`/rank`](/docs/reference/commands), [`/leaderboard`](/docs/reference/commands), [`/xp`](/docs/reference/commands), `/dashboard/<id>/leveling` |
| [**Economy, Usable Shop & Rewards**](/docs/server/community/economy) | Aserith Coins, daily/work/pay/rob, Canvas `/profile` cards, 9 shop item types, and unified rewards across 7 features | [`/economy`](/docs/reference/commands), [`/daily`](/docs/reference/commands), [`/work`](/docs/reference/commands), [`/use`](/docs/reference/commands), [`/profile`](/docs/reference/commands), `/dashboard/<id>/economy`, `shop` |
| [**Aserith Quests**](/docs/server/community/economy) | Rotating daily server quests (including mini-game triggers) with automatic coin, XP, item, or role rewards | [`/quests`](/docs/reference/commands), `/dashboard/<id>/quests` |
| [**Giveaways & Lucky Draw**](/docs/server/community/giveaways) | [Requirement-gated](/docs/server/community/giveaways-requirements) giveaways with Random, Manual, or interactive web [Lucky Draw](/docs/server/community/giveaways-lucky-draw) and public pages | [`/giveaway`](/docs/reference/commands), `/dashboard/<id>/giveaway`, `/giveaway/<id>/<giveawayId>` |
| [**Birthdays, Mini-Games & AFK**](/docs/server/community/birthdays-games) | Automated birthday announcements/gifts, trivia Quiz, multiplayer TypeRacer (WPM), and AFK notices | [`/birthday`](/docs/reference/commands), [`/game`](/docs/reference/commands) (`quiz`, `typeracer`), [`/afk`](/docs/reference/commands), `/dashboard/<id>/birthdays`, `community` |

## 9. Aserith Together

| Feature | What it does | How to access |
|---|---|---|
| [**Group Plans & Availability Grids**](/docs/together/plans) | Game, study, and watch plans with templates, invite codes, 7-day 30-min availability grids, and overlap ranking | [`/together`](/docs/reference/commands), `/together` |
| [**Ranked Voting, Sessions & Voice Handoff**](/docs/together/sessions) | Instant-Runoff ranked-choice voting, RSVPs, SVG share cards, and one-click Discord voice room handoff | [`/together`](/docs/reference/commands), `/together/<id>` |

## 10. Personal Tools & Workspace

| Feature | What it does | How to access |
|---|---|---|
| [**Right-Click AI Actions**](/docs/personal/context-actions) | Ephemeral Ask Eiryn, Explain, Summarize, and Translate on any message across any server, DM, or group DM | Right-click *Apps* |
| [**Natural-Language & Link-Only Reminders**](/docs/personal/reminders) | One-off and DST-aware recurring DM reminders from Discord, web, AI chat, or link-only right-click capture | [`/remind`](/docs/reference/commands), Right-click *Remind me*, `/me/reminders` |
| [**Account, Languages, Character Modes & Workspace**](/docs/personal/account) | Dynamic languages (`en-US`, `ja-JP`, `id-ID`, or follow Discord), bot character modes (`Normal`, `Maid`), `/me/canvas`, `/explore`, starry theme, session manager, and AI Studio logs | [`/account`](/docs/reference/commands), `/me`, `/me/settings`, `/me/security`, `/me/studio`, `/me/canvas`, `/explore` |
| [**Utilities, Lookups & Fun**](/docs/personal/utilities) | Urban Dictionary, IP lookup, movie search, translation, anime/animal/booru images, `/server` inspector, `/user info`, and `/info` | [`/define`](/docs/reference/commands), [`/ip`](/docs/reference/commands), [`/movie`](/docs/reference/commands), [`/translate`](/docs/reference/commands), [`/anime`](/docs/reference/commands), [`/animal`](/docs/reference/commands), [`/booru`](/docs/reference/commands), [`/server`](/docs/reference/commands), [`/user info`](/docs/reference/commands) |

## 11. Permissions, Backups, Plans & Support

| Feature | What it does | How to access |
|---|---|---|
| [**3-Level Dashboard RBAC & Diagnostics**](/docs/admin/permissions) | `None`, `Read`, or `Write` grants per role or member across web and Discord panels, View As, and Why Can't I? traces | `/dashboard/<id>/permissions` |
| [**Settings Backup & Revision Rollback**](/docs/admin/backup-revisions) | Permission-checked JSON export/import with dry-run validation, plus draft/publish/diff/rollback history (up to 50 revisions) | `/dashboard/<id>/insights` |
| [**User-Owned Premium & Server Sponsorships**](/docs/admin/plans) | Account-owned subscriptions with prorated upgrades, server share slots, shareable sponsorship links, trials, and gifts | [`/account`](/docs/reference/commands) (`premium`), `/premium`, `/me/subscription` |
| [**Bug Reports & Feedback Tickets**](/docs/support/tickets) | Submit bug reports, feedback, or feature requests with optional Discord DM reply notifications | [`/report`](/docs/reference/commands), [`/tickets`](/docs/reference/commands), `/feedback`, `/tickets` |

## 12. Music & Web DJ

| Feature | What it does | How to access |
|---|---|---|
| [**Standalone Web DJ**](/docs/music/web-dj) | Browser player with live catalog search, official charts, Spotify Canvas visuals, idle auto-join, drag-and-drop queue, cross-server history, and real-time sync | `/music` |
| [**Discord Playback & Player Channel**](/docs/music/playback) | Instant JIT 1,000-track Spotify loading, SoundCloud fallback, always-on player channel with auto-cleanup and repair, DJ role, and safeguards | [`/play`](/docs/reference/commands), [`/music`](/docs/reference/commands), `/dashboard/<id>/music/settings` |
| [**Crossfade, Automix & Autoplay**](/docs/music/advanced) | 1-12s crossfade transitions, automix, and AI-curated or Spotify Radio autoplay | [`/crossfade`](/docs/reference/commands), [`/autoplay`](/docs/reference/commands), `/music` |
| [**Syllable-Synced Lyrics**](/docs/music/advanced) | Live public lyrics card with a 3,800-char sliding window and word/syllable timing | [`/lyrics`](/docs/reference/commands), `/music` |
| [**Audio Effects**](/docs/music/advanced) | Tone, Spatial/8D, Time & Pitch (Nightcore/Vaporwave), Modulation, and Distortion DSP filters | [`/music`](/docs/reference/commands) (`effects`) |
| [**Personal Playlists**](/docs/music/web-dj) | Save, edit, and play up to 50 personal playlists (500 tracks each) across any server | [`/music`](/docs/reference/commands) (`playlists`), `/music/playlists` |
