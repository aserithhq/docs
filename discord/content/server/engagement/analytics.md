---
description: "Track Discord server growth, member retention, and activity trends with scheduled report digests in Dashboard Analytics."
---

# Analytics & Scheduled Reports

Track server activity, member retention, and scheduled digests in [`/configure`](/docs/reference/commands) (`analytics`), [`/analytics`](/docs/reference/commands), or **Dashboard → Analytics** (`/dashboard/<id>/analytics` and `/dashboard/<id>/analytics-settings`).

## Activity Charts & Cohort Retention

- **Time-Series Activity:** Explore activity charts over custom windows (5 minutes up to 400 days, max 1,500 points) covering members, messages, reactions, attachments, links, peak online count, voice activity, boosts, and busiest day.
- **Member Retention:** Track daily joins and leaves, **7-day** and **30-day** weekly join cohorts, quiet members, and which channels new members post in first.
- **History Window:** Data retention length follows your server's plan (see [Pricing and Limits](/docs/reference/pricing)).

## Scheduled Reports & Anonymized AI Summary

Configure delivery channel, cadence (daily or weekly), schedule, and IANA timezone in **Analytics → Settings** (`/dashboard/<id>/analytics-settings`), or generate a report on demand with [`/analytics`](/docs/reference/commands).

- **AI Conversation Summary (Off by Default):** Optionally summarizes recent activity in your chosen channels into one short line per channel (plus up to 2 links to the most-reacted messages). This channel list is separate from the channels Eiryn reads in AI chat.
- **Strict Privacy:** Messages are read in memory without author names, links, or mentions (skipping bots, webhooks, and private threads), summarized as untrusted data, and immediately discarded. Channels whose audience differs from the report channel are skipped before reading.
- **Server Background Allowance:** Summarization uses the server's background AI allowance, never a member's quota, and failed calls are refunded. Plan limits in [Pricing and Limits](/docs/reference/pricing) set how many channels and messages per channel are summarized. Scheduled runs include a small fixed per-server offset so reports deliver reliably without spikes.
