---
description: "Let members report messages privately via right-click Apps and route moderation events into configurable Discord audit log channels."
---

# Member Reports & Mod Logs

## Member Reports

Members can flag rule-breaking messages or users privately to staff without pinging moderators in public channels:

- **Submitting a Report:** Right-click a message → **Apps → Report message**, or right-click a member → **Apps → Report member**, and enter a reason. Members cannot report themselves, bots, or webhooks.
- **Staff Triage:** Review open reports, inspect context, add resolution notes, and mark them as resolved or dismissed in [`/mod`](/docs/reference/commands) (`reports`) or **Dashboard → Reports** (`/dashboard/<id>/reports`).

## Mod Logs & Event Logs

Choose target log channels and toggle individual event types in [`/mod`](/docs/reference/commands) (`adminlogs`, `eventlogs`) or **Dashboard → Mod Logs** (`/dashboard/<id>/modlogs`):

- **Moderator Actions:** Bans, unbans, kicks, purges, slowmodes, timeouts, warnings, and [AutoMod](/docs/server/moderation/automod) actions.
- **Server Events:** Message edits and deletes, member joins and leaves, role and channel updates, and voice state changes.
- **Dashboard Audit Log:** Configuration changes made through the dashboard or panels are logged separately and viewable by `Manage Server` and above.

![Reports and moderation logs](/images/feature_report_modlog.webm)
