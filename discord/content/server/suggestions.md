---
description: "Collect community suggestions with Discord and web voting, duplicate merging, and a free public Kanban roadmap for up to 10 boards."
---

# Community Suggestions & Public Roadmap

Collect community ideas, let members vote with Discord buttons or on the web, merge duplicate posts without losing votes, and share a live Kanban roadmap.

:::tip 100% Free (Up to 10 Boards)
Community Suggestions and the Public Kanban Roadmap are free for every server. Configure boards at `/dashboard/<id>/suggestions`.
:::

## 1. Suggestion Boards & How Members Submit

Create up to 10 separate boards per server (such as `#server-ideas`, `#game-suggestions`, and `#bot-requests`):

:::tabs
=== Inside Discord
- **Submit Panel & `/suggest`:** Post a **Submit Suggestion** button in your channel, or let members submit anytime with `/suggest`.
- **Auto-Convert Messages (opt-in):** Turn regular messages typed in the board channel into formatted suggestion cards with vote buttons.
- **Discussion Threads:** Automatically open a public thread under each suggestion, and optionally lock and archive it when closed.
- **Pre-Approval Queue (opt-in):** Hold new ideas in a private staff review channel before publishing them.

=== Public Web Roadmap
- **Shareable URL:** Signed-in members can browse, vote, and submit ideas at `/s/<server-slug>/suggestions`.
- **Kanban Roadmap:** Automatically organizes approved ideas into `Under Review`, `Planned`, `In Progress`, and `Implemented`.
- **Live Sync:** Votes and status updates stay in sync between Discord buttons and the web roadmap.
:::

:::discord #42 Add weekend tournament nights
Status: `Planned` · Submitted by @Alex · Score: `+34`

`[ Upvote (34) ]` `[ Downvote (2) ]`
:::

## 2. Voting, Role Weights & Anti-Brigading

Votes are saved permanently and stay synced between Discord buttons and your web roadmap:

- **Upvote-Only Mode:** Hide the Downvote button on Discord and web.
- **Hide Vote Breakdown:** Show only the net score instead of separate upvote/downvote counts.
- **Block Self-Voting:** Prevent authors from voting on their own ideas.
- **Anti-Brigading Gates:** Require a minimum Discord account age or server level before voting.
- **Role Vote Weights (1x to 25x):** Give chosen roles extra voting weight (for example Boosters = 2x, Veterans = 3x). If someone has multiple weighted roles, their highest multiplier applies.

## 3. Duplicate Detection & One-Click Vote Merging

- **Local Duplicate Detection (free):** Automatically spots similarly worded ideas in the same board and warns submitters before posting (and highlights likely duplicates for staff).
- **Optional Eiryn AI Check (opt-in):** Catches reworded duplicates that use different phrasing.
- **One-Click Vote Merge:** Merge a duplicate into the main suggestion in one click. Unique voters are moved over cleanly without double-counting, and both Discord messages update automatically.

## 4. Public Roadmap Visibility & Rewards

Each board chooses its own web visibility at `/s/<server-slug>/suggestions`:

- **Discord Only:** Hidden from the web.
- **Server Members Only:** Only signed-in members of your server can view or vote.
- **Public Read + Member Vote:** Anyone can view the board and Kanban Roadmap (`Under Review`, `Planned`, `In Progress`, `Implemented`), while voting and submitting require Discord sign-in. Items waiting for staff pre-approval are never shown publicly.
- **Coin Rewards & Automation:** Optionally reward authors with Aserith Coins when their idea is implemented or reaches an upvote milestone, and trigger server Automation rules on new ideas, status changes, or milestones.

:::details Anonymity & AI duplicate-check privacy details

- **Anonymous posting:** When enabled on a board, members can choose to post anonymously. Publicly (in Discord and on the web roadmap), the author appears as `Anonymous Member`. Server moderators can still view the author inside `/dashboard/<id>/suggestions` to prevent spam or deliver rewards.
- **AI duplicate check:** Off by default. When enabled, Aserith sends only the new suggestion's title/body and up to 15 active titles from that same board (never Discord user IDs, private messages, or other servers' data). Prompts and replies are never logged or stored.

:::
