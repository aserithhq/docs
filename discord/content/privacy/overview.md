---
description: "Plain-English privacy rules covering what Aserith collects, protects, and deletes across Discord, Eiryn AI, web chat, and recordings."
---

# Privacy & Data Rules

How Aserith collects, protects, and deletes your data across Discord, the web workspace, **Eiryn AI**, and voice recordings.

:::info Plain-English Privacy Promise
- **We never sell your data** or train AI models on your private messages.
- **Zero raw tracking:** Anti-alt verification and guest abuse checks only store one-way hashes, never raw IP addresses or raw browser fingerprints.
- **You stay in control:** Opt out of AI or voice recording anytime, revoke active web sessions at `/me/security`, or delete your server's stored data from the dashboard.
:::

## 1. Account & Sign-In Data

- **Discord Sign-In:** Signing in to the web workspace only asks Discord for your basic profile and server list (`identify` and `guilds`).
- **Session Security:** Your login cookie stays encrypted in your browser, and you can sign out of individual devices or everywhere at once from `/me/security`.
- **Abuse Protection:** Public forms, guest chat, feedback forms, and the Docs Assistant use human verification and short-lived IP hashes (never raw IPs) to stop spam.

## 2. What Data Is Stored & For How Long

| Feature | What is stored | How long it is kept |
|---|---|---|
| **Server Settings & Backups** | Server settings, staff permissions, up to 50 saved revisions, and the dashboard audit log | Kept while configured; updated or deleted when you change or reset settings |
| **Moderation & Appeals** | Warnings, active temporary bans, member reports, ban appeals, and mod logs | Kept per server; deleted/edited message logs are saved **only** if you turn event logging on |
| **Verification & Anti-Alt** | Settings, review queue, allowlist pairs, and one-way hashes of device/network checks (never raw IPs or fingerprints). See [Member Verification](/docs/server/verification) | Auto-deleted after your server's retention window (7 to 365 days, default 90); admins can purge all hashes anytime |
| **Community Suggestions** | Boards, ideas, votes, and staff notes. Anonymous posts hide the author publicly while keeping the ID visible to server staff for moderation. See [Suggestions & Roadmap](/docs/server/suggestions) | Kept while active; deleting a board or idea removes its votes |
| **Server Snapshots** | Role and channel structure only (never messages or member lists) | Up to 10 manual + 7 daily automatic snapshots per server |
| **Support Desk & Forms** | Ticket transcripts and form submissions (anonymous member forms omit submitter Discord IDs) | Support transcripts auto-delete after your server's retention setting (default 30 days) |
| **Community & Engagement** | XP/levels, economy balances, inventories, quests, giveaways, birthdays, voice rooms, auto-responses, starboard, counters, announcements, and workflows | Kept while active |
| **Keyword Alerts** | Up to 10 watch words per member in a server | Kept until removed; removals log only the count, never the words |
| **Social Alerts & Game Monitor** | Public creator IDs, encrypted Twitch tokens (revocable at `/me/twitch`), game server addresses, hashed metric keys, and uptime/metric history | Metric history follows your server plan in [Pricing and Limits](/docs/reference/pricing) |
| **Analytics** | Aggregate message/voice counts, retention stats, and optional anonymized swear-word counts | Auto-deleted past your server's retention window |
| **Personal & Together** | Timezone, language, AI style, About Me, reminders (right-click reminders save only the message link, never the text), personal playlists, Canvas cards, and Together plans/votes | Kept until you edit, cancel, or delete them |
| **Billing** | PayPal subscription IDs, plan tiers, dates, and billing receipts (never card or bank details) | Kept as required for billing records |
| **Feedback Tickets** | Bug reports, feature feedback, and optional DM status updates | Kept with issue tracking |

## 3. AI Processing (Eiryn)

When you talk to Eiryn, your message, recent turns of that conversation, and only the context Eiryn explicitly looks up are sent to our AI provider. Tokens, passwords, and data from other servers are never sent.

| AI Data | Stored? | Retention |
|---|---|---|
| **Saved chats** | Only if you turn on **Save chats** (and the server allows it for server chats) | Auto-deleted after 30 days of inactivity, or delete anytime |
| **Unsaved chats** | Short-lived memory only | Cleared after 30 minutes of inactivity |
| **Discord messages Eiryn reads to answer** | Never saved | Used only for that reply |
| **Images you send to Eiryn** | Never saved | Discarded right after the reply |
| **Server Knowledge & Memories** | Only channels, forums, docs, or memories an admin explicitly added | Deleted immediately when removed by an admin or if an author opts out |

- **Opt out of AI anytime:** Run `/account` in Discord, open **Privacy and AI**, and enable **Opt out of AI** (or toggle it under **AI Choices** in `/me/settings`). Once opted out, Eiryn skips your messages and forum posts everywhere.

## 4. Voice Recordings

- Recordings require clear channel notice and **everyone can opt out** per server from `/record` (**Settings** -> **Opt-Out of Recordings**) or during an active session (**Control** -> **Opt-Out**). Opted-out members are never captured.
- Audio files are stored privately in Cloudflare R2 (transcription is off) and auto-deleted after 7 days, or deleted earlier by an admin.

:::details Technical security & infrastructure overview

- **Layered isolation:** The web workspace never talks directly to the bot or database. Every request passes through an authenticated gateway that checks sessions, enforces rate limits, strips spoofed headers, and validates human-check tokens before forwarding.
- **Encryption & hashing:** Dashboard session tokens are stored as one-way SHA-256 hashes, OAuth and Twitch tokens are encrypted at rest with AES-256-GCM, and verification/anti-alt signals use server-scoped one-way HMAC-SHA256 hashes.
- **Outbound safety:** Features that fetch external URLs (Knowledge crawler, AI URL reader, Game Server Monitor) block private, loopback, link-local, and cloud metadata IP ranges before connecting.
- **Isolated audio storage:** Voice recording chunks and merged exports live in private object storage, and temporary local upload buffers are deleted immediately after upload.
- **Third-party services:** Discord (OAuth & bot platform), Cloudflare (human verification & private media/audio storage), PayPal (subscriptions), and our configured AI and web-search providers.

:::
