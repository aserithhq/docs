---
description: "Create, schedule, edit, and reroll Discord giveaways directly from /giveaway or the Aserith dashboard Giveaway manager."
---

# Creating & Managing Giveaways

Run giveaways in Discord and on the web with [`/giveaway`](/docs/reference/commands) or **Dashboard → Giveaways** (`/dashboard/<id>/giveaway`).

## Creating a Giveaway

Use [`/giveaway`](/docs/reference/commands) (`create`) or the dashboard form to configure:

- **Prize & Winners:** Prize title, description, optional automatic [reward bundle](/docs/server/community/economy) (coins, XP, shop item, or role), and number of winners.
- **Schedule:** Start immediately or schedule a future start time, plus an end time.
- **Channel:** Target Discord channel where the interactive giveaway card is posted.
- **Requirements & Winner Mode:** Gate entries with [Entry Requirements](/docs/server/community/giveaways-requirements) and pick a mode from [Winner Modes & Lucky Draw](/docs/server/community/giveaways-lucky-draw).

## Managing Active Giveaways

From [`/giveaway`](/docs/reference/commands) (`list`, `logs`) or `/dashboard/<id>/giveaway`:

| Action | What it does |
|---|---|
| **Force End** | Ends the giveaway immediately and draws winners (or opens Lucky Draw step 1) |
| **Reroll** | Picks replacement winner(s) after a giveaway ends |
| **Cancel** | Cancels the giveaway without picking winners |
| **Public Page** | Every giveaway has a shareable page at `/giveaway/<id>/<giveawayId>` showing live countdown, requirements, and entry status |

If Aserith is removed from a server while giveaways are active, those active giveaways are automatically cancelled and kept in history so stale runs never linger.
