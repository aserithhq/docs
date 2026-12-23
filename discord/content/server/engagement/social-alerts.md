---
description: "Send automatic Discord alerts for new uploads, livestreams, posts, and code releases configured in Dashboard Social Alerts."
---

# Social Alerts

Post automatic Discord notifications when creators upload videos, go live, post updates, or ship code. Configure feeds in [`/configure`](/docs/reference/commands) (`socialalerts`) or **Dashboard → Social Alerts** (`/dashboard/<id>/socialalerts`).

## Supported Platforms & Events

Every feed uses **explicit event toggles** with **per-event message templates and role-ping toggles**. Content published before a feed is enabled is never backfilled. Up to **10 feeds** per server.

| Platform | How updates arrive | Supported events |
|---|---|---|
| **YouTube** | Instant push + periodic checks | New videos (default), Shorts (default), live streams and premieres (default), upcoming scheduled streams (opt-in) |
| **Twitch** | Instant live events + periodic checks | Stream live (default), stream offline, channel update, cheers/bits |
| **Bluesky** | Periodic checks | New posts (default) |
| **GitHub** | Periodic checks | Releases (default), issues opened, PRs opened, PRs merged, pushes |

## Twitch Cheers Approval & Creator Hub (`/me/twitch`)

Twitch cheer alerts start **off** and require explicit streamer approval:

1. Enabling cheers on a Twitch feed generates a streamer approval link.
2. The streamer opens the link, signs in with Discord, connects their matching Twitch account, and chooses **Approve** or **Decline**.
3. Streamers can manage connected Twitch accounts and revoke any server's cheer access anytime at **`/me/twitch`**. Raw cheer messages are never stored or exposed.

## Controls & Reliability

- **Per-Event Templates & Pings:** Set custom templates (`1-500` chars, `{` autocomplete) and role-ping behavior per event type.
- **Test, Pause & Resume:** Send a test post per event (`30s` cooldown, no role ping), or pause/resume feeds from Discord or the dashboard.
- **Gradual Catch-Up Posting:** Offline backlogs post in publish order at up to 1 message per Discord channel every 2 seconds so channels aren't flooded.
- **Permissions:** Managed via the delegable **Social alerts** [permission](/docs/reference/permissions).

## Delivery Health States

| Status | Meaning |
|---|---|
| **Healthy** | Feed checks and live notifications are active |
| **Starting** | Feed was just added or is waiting for its initial check/subscription |
| **Stale** | Last check is overdue compared to the platform interval |
| **Attention** | Last check or subscription returned an error or was revoked |
| **Paused** | Feed is paused by an admin |
| **Muted** | Feed is enabled with no events selected |
