---
description: "Protect Discord servers in real time with Aserith AutoMod rules for messages, spam, links, and nicknames with visual rule graphs."
---

# AutoMod

Aserith's AutoMod evaluates messages and nickname updates in real time. Configure it in [`/mod`](/docs/reference/commands) (`automod`) or **Dashboard → AutoMod** (`/dashboard/<id>/automod`).

![AutoMod rule graph and editor](/images/feature_automod.webm)

## Presets, Visual Rule Graph & Message Tester

- **4 Built-in Presets:** Start fast with **Basics**, **Anti-Spam**, **Links**, or **Clean Chat**.
- **Visual Rule Graph:** Wire any rule directly to one or more actions in `/dashboard/<id>/automod`.
- **Message Tester:** Test sample messages against your active rules in the dashboard or [`/mod`](/docs/reference/commands) before turning them on live.

## All 14 Rule Types

| Rule | What it detects | Key settings |
|---|---|---|
| **Caps Lock Spam** | Excessive uppercase letters | Min `%` uppercase (`5-100`), min message length (`5-1000`) |
| **Message Flood** | Rapid message bursts | `3-10` messages within `1-10s` |
| **Duplicate Message** | Repeated identical or similar messages (including cross-channel spam) | `3-10` messages within `1-60s`, min length (`5-50`) |
| **Excessive Mentions** | Mass-ping spam | Max mentions (`2-50`) |
| **Excessive Links** | Link floods | Max links (`2-20`), whitelisted URLs |
| **Bad Words** | Exact or fuzzy banned terms | Custom word list |
| **Mass Emoji** | Emoji floods | Max emojis (`2-200`) |
| **Zalgo Text** | Glitchy stacked-character spam | Glitch density threshold |
| **Nickname Bad Words** | Banned words in member nicknames | Action: Reset Nickname |
| **Ads Detection** | Unwanted promos and invites | **41 ad types** (Discord invites, YouTube, TikTok, Twitch, X, Telegram, Patreon, and more) |
| **Anti Ghost Ping** | Mentions removed via deleted or edited messages | Action: Notify |
| **Spoiler Abuse** | Excessive spoiler tags | Max spoilers (`2-20`), max spoiler length (`50-2000`) |
| **Block Text Spam** | Wall-of-text or ASCII floods | Max special char `%`, max lines, repeated chars, consecutive spaces |
| **Honeypot** | Posting in a designated trap channel (typically catches compromised spam accounts) | Trap channel |

## Actions & Custom Notices

- **7 Actions:** Delete, Warn, Timeout (`1m`-`28d`), Kick, Ban, Reset Nickname, and Notify.
- **Notice Placeholders:** `{user}`, `{mention}`, `{username}`, `{channel}`, `{server}` (with `{` autocomplete in the dashboard).
