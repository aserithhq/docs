---
description: "Run instant-runoff ranked-choice voting inside Aserith Together plans, collect RSVPs, and hand groups straight into voice."
---

# Voting, Sessions & Voice Handoff

## Instant-Runoff Ranked-Choice Voting

Inside any **Aserith Together** plan ([`/together`](/docs/reference/commands) `schedule` or `/together/<id>`):

- Participants propose options (games, movies, activities, or times) and rank them in order of preference.
- Aserith resolves the winner using **Instant-Runoff ranked-choice voting** (eliminating lowest-ranked choices round by round until one option exceeds a `50%` majority) and shows the full round-by-round breakdown.

## Sessions, RSVPs, Share Cards & Voice Handoff

- **Sessions & RSVPs:** Plan creators can create, start, complete, or cancel scheduled sessions. Members RSVP with `going`, `maybe`, or `no`.
- **Voice Handoff:** Launch a Discord voice room in a shared server straight from the plan (either using your current voice channel or creating a temporary room for a configurable number of hours, with an optional music query queued automatically). Expired handoffs clean up cleanly even when reusing a channel.
- **SVG Share Cards:** Download or share a clean member-only SVG summary card of the plan from `/together` (never embeds invite codes or member Discord IDs).
