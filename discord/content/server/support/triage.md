---
description: "Understand Support Desk ticket lifecycles, Eiryn AI triage grounded in Server Knowledge, escalation rules, and the live staff queue."
---

# AI Triage, Escalation & Queue

## Ticket Lifecycle

| Status | What it means |
|---|---|
| **Active (AI)** | Eiryn answers inside the private thread using your approved [Server Knowledge](/docs/ai/knowledge), saved Memories, and enabled channels/forums |
| **Waiting for staff** | Handed off to moderators because the member asked for a human (in any language), Eiryn wasn't sure enough to answer, or AI was unavailable |
| **Staff replied** | A moderator replied from Discord or directly from the web queue |
| **Closed** | Closed by the member, staff, Eiryn (once resolved), or the inactivity timer |

## Automatic Staff Handoff

Support Desk never leaves a member stuck without help:

- If server AI is off, the member opted out of AI, or your AI allowance is used up, the ticket switches straight to **Waiting for staff**, lets the member know, and pings your staff channel.
- During AI triage, Eiryn automatically hands off to staff whenever someone asks for a human or the answer isn't in your server's knowledge, and can close the ticket once the member confirms the issue is solved.

## Turning Solved Tickets into Memories

Turn real staff answers into reusable knowledge so your team never answers the same question twice:

- **One-click save:** Closed tickets with a human staff reply show a **Save to Memories** button in Discord and in the web queue (`/dashboard/<id>/support/queue`), where you can filter by `In Memories` or `Not in Memories`.
- **Privacy-first drafting:** Eiryn drafts a clean title, tags, question, and solution while automatically removing personal names, mentions, emails, phone numbers, and IDs. It also flags similar existing memories to avoid duplicates.

:::details Memory scope, graph & advanced controls

- Promoted ticket memories start scoped to **Support Desk** and can be opened to **General** (so `/ask-server` and chat can use them too).
- Manage tags, linked notes (`[[WikiLink]]`), the visual **Memory Graph**, revision history, compaction, and archived memories in **Dashboard → Knowledge Base** (`/dashboard/<id>/knowledge`).
- If any participant in a ticket opted out of AI, drafting skips AI automatically so staff can write the memory manually.

:::

## Live Queue & Settings

- **Live Web Queue (`/dashboard/<id>/support/queue`):** Filter by status or memory state, watch live replies, respond to Discord threads from your browser, escalate, close, reopen, or save to Memories.
- **Settings (`/dashboard/<id>/support/settings`):**
  - **Open Tickets Cap:** Max open tickets per member (`0` = unlimited, up to your plan cap in [Support desks](/docs/reference/pricing#support-desks)).
  - **Inactivity Timeout:** Auto-close idle tickets after a set time (`0` to disable).
  - **Reopen Ping Cooldown:** Prevents repeated staff pings if a ticket is reopened back-to-back.
  - **Transcript Retention:** Closed transcripts auto-delete after your chosen retention window (30 days by default).

![Support Desk AI triage and escalation](/images/feature_supportdesk_ai_escalation.png)
