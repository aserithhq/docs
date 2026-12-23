---
description: "Set up multi-desk Discord support ticket panels with private threads, intake forms, and optional Eiryn AI first-response triage."
---

# Support Desks & Ticket Types

Support Desk lets members open private support threads from a Discord panel, with optional AI triage from Eiryn before handing off to staff.

![Support Desk panel in Discord](/images/feature_supportdesk_desk.png)

## Setting Up a Desk

Configure desks in [`/configure`](/docs/reference/commands) (`support`) or **Dashboard → Support Desk → Desks & Types** (`/dashboard/<id>/support/desks`):

1. **Create a Desk:** Pick the host text channel and a default staff notification channel.
2. **Add Ticket Types:** Configure up to **5 buttons per row** or **25 select menu options**. Each type supports:
   - **Name & Description** (up to 50 / 200 characters) plus **Emoji / Button Style**.
   - **Greeting Message** posted inside the new private thread.
   - **AI Triage Toggle & Instructions:** Enable Eiryn triage for that type and optionally supply type-specific support guidelines (fenced safely so they cannot override core rules).
   - **Notification Override:** `inherit` from the desk/server, route to a `custom` channel and role pings, or turn pings `off`.
3. **Publish Panel:** Post or refresh the interactive ticket panel in the host channel from [`/configure`](/docs/reference/commands) or the dashboard.

## Private Threads & Privacy Notice

When a member clicks a ticket type, Aserith creates a private Discord thread named `{type} · {username} ({last4digits})` and posts a clear privacy notice stating that only the member, Eiryn, and moderators who can manage threads can view the conversation.
