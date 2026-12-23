---
description: "Set up Discord auto responses, starboard highlights, and live server stat counters from /configure or the Aserith dashboard."
---

# Auto Response, Starboard & Counters

## Auto Response

Automatically send replies when messages match a trigger phrase, which can be configured in [`/configure`](/docs/reference/commands) (`autoresponse`) or **Dashboard → Auto Response** (`/dashboard/<id>/auto-response`):

- Configure up to **100** rules with trigger text, case sensitivity, plain text or embed responses, and channel or role blacklists.

## Starboard

Highlight popular messages in a dedicated channel. Configure in [`/configure`](/docs/reference/commands) (`starboard`) or **Dashboard → Starboard** (`/dashboard/<id>/engagement`):

- Tracks reaction thresholds in real time and updates star counts on the starboard embed automatically.
- Forwards attachments, respects channel visibility so private channel messages stay private, can attach optional [rewards](/docs/server/community/economy) (coins, XP, shop item, or role), and cleans up the board entry if the original message is deleted.

## Scheduled Announcements

Schedule up to **50** pending messages (up to **365 days** ahead) to any server channel in [`/configure`](/docs/reference/commands) (`announcements`) or **Dashboard → Announcements** (`/dashboard/<id>/announcements`).

## Live Channel Counters

Display live server statistics as voice channel names. Configure in [`/configure`](/docs/reference/commands) (`channelstats`) or **Dashboard → Counters** (`/dashboard/<id>/counters`):

- **14 Built-In Kinds:** Members, Humans, Bots, Boosts, Channels, Roles, Online, Idle, Do Not Disturb, Offline, Text channels, Voice channels, Members in voice, and Listening to music, plus per-role counters.
- **Template:** Use `{count}` and optional `{kind}` (up to 100 characters, e.g. `Members: {count}`, with `{` autocomplete in the dashboard).
- Refresh interval and maximum counters follow your server's plan (see [Pricing and Limits](/docs/reference/pricing)).
