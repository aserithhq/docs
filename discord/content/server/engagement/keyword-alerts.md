---
description: "Let Discord members subscribe to watched words and receive private DM alerts when matches appear in channels they can view."
---

# Keyword Alerts

Let members watch specific words in your server and receive a Discord DM whenever someone posts a match in a channel they can see. Keyword Alerts start **off by default** until an admin turns them on.

## For Members ([`/keywords`](/docs/reference/commands))

- **Watch List:** Save up to **10 words or phrases** per server (`3-32` characters; whole-word, case-insensitive matching). Common stopwords and built-in or server-blocked words cannot be added.
- **DM Alerts:** When a watched word appears in an allowed channel you can view, Aserith DMs you a centered context snippet and a jump link to the message.
- **Noise Controls:** Capped at **5 alerts per hour** per member per server. Alerts are skipped if you posted in that channel within the last **5 minutes**, or if the message came from a bot or contains Discord invite/gift links.
- **Personal Opt-Out:** Pause or opt out of keyword alerts for yourself anytime via [`/keywords`](/docs/reference/commands).
- **Transparency:** Staff with Keyword Alerts access can view and remove your watched words for that server in the dashboard.

## For Admins (`/dashboard/<id>/keyword-alerts`)

Configure in **Dashboard → Keyword Alerts** (`/dashboard/<id>/keyword-alerts`):

- **Enable / Disable:** Turn Keyword Alerts on or off for the server.
- **Channel Scope:** Watch `all` channels (with optional exclusions) or restrict watching to an `allowlist` of up to **50 channels**. Threads inherit their parent channel's scope automatically.
- **Blocked Words:** Add custom server blocked words on top of built-in blocked terms (e.g. `nitro`). Newly blocked terms stop triggering immediately.
- **Watchers Directory:** View which members watch which terms and remove single words or clear a member's list (audit log entries record only the removal count, never the watched words themselves).
- **Permissions:** Managed via the delegable **Keyword alerts** [dashboard module](/docs/reference/permissions).
