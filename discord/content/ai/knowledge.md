---
description: "Index approved docs, channels, and notes into Server Knowledge so Eiryn answers Discord questions strictly from your sources with citations."
---

# Server Knowledge & /ask-server

Server Knowledge lets admins index approved content so Eiryn answers member (or public) questions strictly from your sources with citations, and says it is not sure when evidence is weak.

## How Search Works

- **Always Grounded:** Every Server Knowledge question runs a search first before answering, matching both passage content and source titles (for example, a channel named `rules` answers *"what are the rules?"* even if its messages never repeat the word).
- **Small Knowledge Bases:** If no word matches and your server's visible knowledge base is small (at most **6 passages** and **6,000 characters**), Eiryn reviews it in full to judge relevance. Larger knowledge bases are never dumped in full.
- **1-Hop Linked Memory Retrieval:** When a matching [Memory](#support-desk-memories--second-brain-graph) links to related memories, those directly linked entries are pulled in automatically so multi-part policies stay complete.

## Supported Sources

Configure sources in [`/configure`](/docs/reference/commands) (`knowledge`) or **Dashboard → Knowledge Base** (`/dashboard/<id>/knowledge`):

| Source type | What it indexes | Default audience |
|---|---|---|
| **Pasted Text** | Custom text, policies, or FAQ entries | Anyone who can ask |
| **Web Page (URL)** | Public web page or documentation site (up to **50 subpages**, converted to Markdown) | Anyone who can ask |
| **Channel** | Up to the **500 most recent messages** | Members who can read that channel |
| **Pinned Messages** | Pinned messages in a channel | Members who can read that channel |
| **Forum Channel** | Up to **300 open** + **200 recent archived** public posts (title, tags, first message, first **20 replies** per post) | Members who can read that forum |
| **Memories** *(built-in)* | Reviewed Q&A entries written by staff or promoted from closed [Support Desk](/docs/server/support/triage) tickets | Members (or Everyone with `Manage Server`) |

## Support Desk Memories & Second-Brain Graph

Every server has a built-in **Memories** source in **Dashboard → Knowledge Base** (`/dashboard/<id>/knowledge`) for reviewed staff knowledge:

- **Manual Entries & Ticket Promotion:** Write memories directly, or promote any closed [Support Desk](/docs/server/support/triage) ticket that has a human staff reply. Closed tickets include a **Save to Memories** button right in Discord, and the web queue shows `In Memories` badges plus a `Not in Memories` filter.
- **Smart AI Drafting:** Ticket promotion can draft a generalized title, tags, question, and resolution from the full transcript while anonymizing names, mentions, emails, phone numbers, and IDs. Drafts are cached per transcript, support instant skip (or fall back automatically after 18 seconds), skip AI if any participant opted out, and flag similar existing memories so you can update instead of duplicating.
- **Scope & Audience:** Set each memory's scope to `support` (default for Support Desk triage) or `general` (both Server Knowledge and Support Desk), and audience to `members` (default) or `everyone` (`Manage Server` required, audited).
- **Tags & `[[WikiLink]]` Connections:** Organize entries with up to **12 tags** and link related memories manually or by typing `[[Memory Title]]` in the body. Linked memories feed into 1-hop search retrieval.
- **Interactive Memory Graph:** Switch to the force-directed **Memory Graph** in **Knowledge Base** to explore how memories (`general` and `support`) connect through links and shared tags, filter by search, and click any node to edit.
- **Revision History, Compaction & Recovery:** Edits keep revision history, archived memories can be restored anytime, and **AI Compaction** merges two or more active memories into one concise entry with a preview step (archiving the originals instead of deleting them).
- **Capacity:** Up to **100,000 active characters** and **200 active passages** per server.

## Web & Documentation Crawling

When you add a **Web Page (URL)** source pointing to a single page or documentation root, Aserith automatically reads your site's pages so `/ask-server` can cite the exact subpage where each answer lives.

:::details For website owners (crawler limits & User-Agent)

- **Sitemap & Link Discovery:** Checks `/sitemap.xml` first to find URLs under your base path; otherwise follows same-site links up to **8 hops deep**, **50 pages**, **100 fetch attempts**, **15 seconds per request**, and a **4-minute** total budget (redirects are not followed).
- **Clean Extraction:** Converts HTML into structured Markdown while stripping navbars, footers, search boxes, and scripts.
- **Bot Identity:** If your docs site sits behind Cloudflare WAF or custom bot rules, allowlist:
  ```text
  User-Agent: AserithBot/4.0 (+https://aserith.com/docs/ai/knowledge)
  ```
- **Crawl Inspector:** Expand any Web Page source on the dashboard to see how pages were discovered, duration, character count, and every indexed subpage.

:::

## Audience & Privacy Rules

- **Members vs. Everyone:** Channel, forum, pinned, and memory sources default to **Members** (channel, forum, and pinned sources also require channel read access). Opening any source or memory to **Everyone (including guests)** requires `Manage Server`, shows a warning if a channel is not visible to `@everyone`, and is written to the audit log.
- **Ephemeral Replies:** [`/ask-server`](/docs/reference/commands) replies are always ephemeral so channel-restricted answers never leak into public channels.
- **Opt-Out Respect:** Messages and forum posts from users who opted out of AI are never indexed or quoted (an opt-out takes effect immediately). Bot posts and bot replies are never indexed.
- **Attachments:** Files and images in indexed messages are noted only as `(attached file: name)` and are never downloaded, read, or linked.

## Limits & Freshness

| Rule | Limit |
|---|---|
| Max sources per server | **25** |
| Question length ([`/ask-server`](/docs/reference/commands)) | **3 to 300** characters |
| Standard source cap | **500,000** characters / **200** passages (~1,000 chars each) |
| Memories source cap | **100,000** active characters / **200** active passages |
| Forum source cap | **1,500,000** characters / **2,000** passages (post-level citations) |
| Crawled web source cap | **1,500,000** characters / **1,000** passages (page-level citations) |
| Scheduled auto-refresh | Every **24 hours** (every **1 hour** for sources open to everyone) |
| Forum live post refresh | Single post refreshes ~1 minute after creation, edit, close, delete, or early reply |
| Manual re-sync cooldown | **1 minute** (**10 minutes** for forums and crawled web sources; none for pasted text) |
