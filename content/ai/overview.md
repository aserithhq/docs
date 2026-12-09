---
description: "How Eiryn AI works in Discord and web chat: 8 AI modes, Server Knowledge, Catch Up, Support AI triage, Automation drafting, and custom characters."
---

# AI Chat & Modes

Aserith's AI character, **Eiryn**, answers questions, summarizes channels, triages support tickets, drafts workflows and forms, and plans server changes using only data the server and asker may access. Eiryn **never modifies a server by itself**.

## The Eight AI Features

| Feature | What it does | Where to use | Who can use it |
|---|---|---|---|
| **Chat** | Everyday conversation with server read tools, personal tools, and public research | [`/ask`](/docs/reference/commands), `/chat`, `/dashboard/<id>/chat` | Configurable (*Admins*, *Members*) |
| **Server Knowledge** | Grounded answers strictly from approved sources and Memories with citations | [`/ask-server`](/docs/reference/commands), `/chat/<slug>` | Configurable (*Admins*, *Members*, *Public*) ([details](/docs/ai/knowledge)) |
| **Catch Up** | Summarizes recent messages in one channel (up to 15 citations) | [`/catchup`](/docs/reference/commands), `/dashboard/<id>/chat` | Configurable (*Admins*, *Members*) |
| **Support AI** | Triages private Support Desk threads from knowledge and escalates to staff | Private ticket threads | Configurable (*Admins*, *Members*) ([details](/docs/server/support/triage)) |
| **Automation** | Drafts event-condition-action workflow rules for review | [`/automate`](/docs/reference/commands) (`draft`), `/dashboard/<id>/chat` | Admins only (always) ([workflows](/docs/server/engagement/automation)) |
| **Server Setup** | Plans channel and role changes for admin approval | [`/setup`](/docs/reference/commands), `/dashboard/<id>/chat` | Admins only (always) |
| **Form Helper** | Drafts multi-page forms, conditional logic, and custom themes inside Forms | `/dashboard/<id>/forms` | Admins only (always; requires Forms permission) |
| **Docs Help** | Answers documentation questions and highlights dashboard controls | `/docs` assistant (Ask Eiryn) | Everyone (guests included) |

## Models & Automatic Routing

Pick a model alias next to the send button, or leave it on **Auto**:

- **Auto Routing:** Matches model strength to the task within your plan. Harder tasks (*Server Setup*, *Automation*, *Form Helper*) receive stronger models; quick chat uses lighter ones.
- **Automatic Failover:** If a model slows down or has an outage, Aserith switches cleanly to another healthy model automatically.
- **Aliases Only:** Underlying model and provider names stay private. Allowances and limits are listed in [Pricing and Limits](/docs/reference/pricing).

## Custom AI Characters

Customize Eiryn's tone without altering safety rules, tools, or permissions:

- **Personal Character:** Set a custom name (up to **40 chars**) and description (**10-1,500 chars**) in [`/account`](/docs/reference/commands) (`ai`) or chat settings. Applies to your private chats.
- **Server Character:** Admins with the **AI** [module](/docs/reference/permissions) can set a server character in `/dashboard/<id>/ai` (availability shown in [Pricing and Limits](/docs/reference/pricing)). Overrides personal/default characters for server answers.
- **Safety Boundaries:** Descriptions are fenced as style guidance only and screened against rule-override attempts.

## AI Tools & Public Research

Manage per-feature tool categories in **Dashboard → AI Tools** (`/dashboard/<id>/ai-tools`) and your personal settings (`/me/settings` or [`/account`](/docs/reference/commands)):

- **How Toggles Work:** Core tools (server info, readable channels/forums, knowledge, drafting, staff handoff) stay on. Optional tools follow who owns them:
  - **Shared (User + Server, stricter OFF wins):** **Web Search** (public web search with cited source links), **Link Reader** (opens public web pages; when off, Eiryn can only open links returned by Web Search), **GitHub** (public repos, files, issues, and PRs), **YouTube** (public video details), and **Activity Stats** (aggregate server stats up to 93 days).
  - **User Only:** **Personal Tools** (manage your own [DM reminders](/docs/personal/reminders) and [Together plans](/docs/together/plans) in chat). Servers cannot turn this off for you.
  - **Server Only:** **Support Auto-Close** (lets Support AI close resolved tickets once the member confirms).
- **Privacy & Safety Caps:** Public web reads are limited to **4 pages** and **20,000 characters** on public sites only (private/internal addresses are blocked). External websites never receive your user ID, server ID, or chat history. Public web search is **never enabled** for guests, Server Knowledge, Support Desk, or scheduled reports.

## What Eiryn Can Read & Pictures

- **Channels & Forums:** Readable only when **both** enabled under **Chat & Catch Up** (`/dashboard/<id>/ai-chats`) **and** readable by the asker in Discord. Public channel replies never expose private threads.
- **Discord Replies & Opt-Outs:** Replying to a message while DMing or @mentioning Eiryn includes that single message (for that turn only) unless its author [opted out](/docs/privacy/overview). Opted-out users' messages and forum posts are always skipped.
- **Pictures:** Sent only when **your personal switch**, **the server's switch**, and **your plan** allow it (caps in [Pricing and Limits](/docs/reference/pricing#messages-and-pictures)). Guests cannot send images.

## Safe Server Changes & Interactive Docs Help

- **Server Setup ([`/setup`](/docs/reference/commands)):** Starts with *"What may Eiryn change?"* and outputs an approval card (`Manage Server` required). Nothing runs until **Approve** is clicked.
- **Automation & Form Drafts:** Output preview cards only; nothing saves until you click Create/Apply.
- **Interactive Docs Assistant (`/docs`):** Reads public docs and live `/docs/reference/...` pages. For signed-in managers, it can offer to open accessible settings pages and highlight controls without changing any setting.
