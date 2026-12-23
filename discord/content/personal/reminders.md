---
description: "Create one-off and recurring reminders delivered via Discord DM from any server, DM, group DM, or the /me/reminders web workspace."
---

# Reminders

Create one-off or recurring reminders delivered by Discord DM, from any server, DM, group DM, or `/me/reminders`.

## Creating Reminders

- **In Discord ([`/remind`](/docs/reference/commands)):** Open the `create` tab with natural-language timing (`when` + `what` up to **1,500 characters**), your timezone, and an optional repeat rule.
- **Right-Click Message Action:** Right-click any message → **Apps → Remind me about this**, then enter when and an optional timezone. **Link-only:** Aserith stores only the message jump link, never the message text.
- **On the Web (`/me/reminders`):** Natural-language time input with a live parsed-time preview and recurrence presets (`1d`, `1w`, or custom `h`/`d`/`w` intervals).
- **Through Eiryn Chat:** Ask Eiryn in personal or server chat to list, create, snooze, or cancel your reminders directly.

## Managing, Snoozing & DST

- **DM Buttons:** When a reminder arrives in DMs, click to snooze (`10m` or `1h`) or mark it as done.
- **Panel & Web Lists:** Browse **Upcoming** (snooze `10m`, `1h`, `1d`, or cancel) and **History** (completed, cancelled, or failed deliveries).
- **DST Anchoring:** Day-based recurrences keep your local wall-clock time across Daylight Saving Time changes.
