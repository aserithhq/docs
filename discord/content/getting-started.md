---
description: "Add Aserith (formerly ChilledChino) to your Discord server or personal account in 2 minutes, configure panels, and enable Eiryn AI."
---

# Getting Started

## 1. Choose How to Add Aserith

| Install type | Where it works | How to add |
|---|---|---|
| **Server Install** | Inside a Discord server | Invite Aserith from `/dashboard` and grant requested permissions. Missing permissions disable only the features that need them. |
| **User Install (Personal)** | Any server, DMs, and group DMs | Authorize Aserith on your Discord account to use [`/account`](/docs/reference/commands), [`/remind`](/docs/reference/commands), [`/ask`](/docs/reference/commands), [`/together`](/docs/reference/commands), and right-click message actions anywhere. |

## 2. Manage a Server

Every server feature works from **Discord** or the **web dashboard**:

:::tabs
=== Web Dashboard
- **Server Control Center (`/dashboard/<id>`):** Shows live server vitals, a setup checklist, language/timezone settings, plan status, and all modules you can access.
- **Workspace Navigation:** Switch between **Chat**, **Manage**, and **Personal** scopes from the left rail, or browse everything at `/explore`.
- **Permissions:** Server owners, `Administrator`, and `Manage Server` have full access. Delegate per-module access in [Dashboard Permissions](/docs/admin/permissions).

=== Discord Panels
- Run [`/configure`](/docs/reference/commands), [`/mod`](/docs/reference/commands), [`/music`](/docs/reference/commands), [`/automate`](/docs/reference/commands), [`/economy`](/docs/reference/commands), [`/giveaway`](/docs/reference/commands), [`/voice`](/docs/reference/commands), or [`/record`](/docs/reference/commands).
- Every panel opens privately so staff can tweak settings right inside Discord.
:::

## 3. Turn On AI (Optional)

:::info Server AI starts off by default
Until an admin turns it on, Eiryn does not read your server or answer mentions, and `/ask` runs as a private personal chat.
:::

:::steps
1. Open **Dashboard → AI Settings** (`/dashboard/<id>/ai`) and enable AI.
2. Pick which features are on ([AI Chat & Modes](/docs/ai/overview)).
3. In **AI Tools** (`/dashboard/<id>/ai-tools`), toggle optional tools like web search, GitHub, YouTube, or activity stats.
4. In **Chat & Catch Up** (`/dashboard/<id>/ai-chats`), select channels Eiryn may read.
5. In **AI Access & Links** (`/dashboard/<id>/ai-access`), set who can use each feature.
:::

## 4. Need Help?

- Use **Ask Eiryn** on `/docs` to search docs or jump directly to dashboard settings.
- Submit bug reports or feature requests via [`/report`](/docs/reference/commands) or `/feedback` (see [Tickets](/docs/support/tickets)).

Quick recipes by task: [I want to...](/docs/goals).
