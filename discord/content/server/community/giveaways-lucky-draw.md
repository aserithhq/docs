---
description: "Compare Random and Lucky Draw winner selection modes for Discord giveaways created via /giveaway or the Aserith dashboard."
---

# Winner Modes & Lucky Draw

Choose how winners are selected when creating a giveaway in [`/giveaway`](/docs/reference/commands) or `/dashboard/<id>/giveaway`.

## Winner Modes

| Mode | How winners are chosen |
|---|---|
| **Random** | Aserith draws random winner(s) automatically when the giveaway ends |
| **Manual** | Staff selects the winner(s) manually from the list of eligible entrants |
| **Lucky Draw** | Entrants claim numbers on an interactive web board, and the host draws the winning numbers |

## How Lucky Draw Works

Lucky Draw runs **after** the giveaway closes, in three steps:

1. **Entrants pick a number (6 hours):** A **Lucky Draw** button appears on the giveaway card linking to `/giveaway/<id>/<giveawayId>/games/lucky-draw`. Each entrant picks **one** available number from **1 to (entries + 10)**. Numbers are first come, first served and locked once chosen.
2. **Host picks winning numbers:** Once step 1 closes, Aserith announces that picking has ended. On the same page, the **giveaway host or an Administrator** picks as many distinct numbers as there are winners (only claimed numbers can be picked). The holders win, and Aserith posts the announcement in Discord.
3. **Done:** Final winners appear on `/giveaway/<id>/<giveawayId>` and receive any configured automatic rewards.

### Host Controls & Fallbacks

- **End Picking Early:** Close step 1 before the 6-hour timer finishes.
- **Extend Window:** Add between **5 minutes** and **6 hours** to step 1.
- **Host Timeout Fallback:** If the host does not pick within **12 hours** after step 1 closes, Aserith selects winners at random automatically.
- **Reroll:** The host or an admin can reroll winners anytime via [`/giveaway`](/docs/reference/commands).

### Not Enough Players

- **Fewer entries than winners** when the giveaway ends: ends without winners (reroll once enough entries exist).
- **Fewer claimed numbers than winners** when step 1 closes: ends without winners (extend step 1 to give entrants more time).
