---
description: "Build an engaging Discord economy with Aserith Coins, customizable item shops, rotating quests, and unified server reward actions."
---

# Economy, Shop & Quests

Run a server currency (**Aserith Coins**) with a usable item shop, rotating **Aserith Quests**, and unified rewards across your server.

![Economy shop and daily quests](/images/feature_economy_shop_quest.webm)

## Member Commands

| Command | What it does |
|---|---|
| [`/daily`](/docs/reference/commands) | Claim your daily Aserith Coins reward |
| [`/work`](/docs/reference/commands) | Work a shift to earn Aserith Coins (cooldown applies) |
| [`/pay`](/docs/reference/commands) `<user> <amount>` | Send Aserith Coins to another member |
| [`/rob`](/docs/reference/commands) `<user>` | Attempt to steal Aserith Coins (risks a penalty if caught; blocked by Rob Shield) |
| [`/profile`](/docs/reference/commands) `[user]` | Renders a complete profile image card combining economy and leveling stats (balance, level, XP, quest progress, and badges), customizable per server in [Canvas Templates](/docs/server/onboarding/canvas) and per user via `/me/canvas` |
| [`/inventory`](/docs/reference/commands) `[user]` | Inspect owned shop items, their effects, and currently running boosts |
| [`/use`](/docs/reference/commands) `<item>` | Activate an inventory item (boosts, loot boxes, shields, temporary roles, redeemables) |
| [`/quests`](/docs/reference/commands) | View today's active server quests and your progress |
| [`/economy`](/docs/reference/commands) | All-in-one panel (`wallet`, `inventory`, `shop`, `settings`) |

## Staff Item Commands

| Command | What it does |
|---|---|
| [`/item give`](/docs/reference/commands) `<member> <item> [amount]` | Grant a shop item directly to a member's inventory |
| [`/item take`](/docs/reference/commands) `<member> <item> [amount]` | Remove a shop item from a member's inventory |

## Shop & Quests Admin

Configure in [`/economy`](/docs/reference/commands) (`settings`) or **Dashboard → Economy / Shop / Quests** (`/dashboard/<id>/economy`, `/dashboard/<id>/shop`, `/dashboard/<id>/quests`):

- **Rates:** Starting balance, per-message coin rate, daily reward amount, and quest reward amount.
- **Shop Items:** Define items with prices, stock limits, per-user inventory caps, and an item type (see [Pricing and Limits](/docs/reference/pricing) for caps).
- **Daily Quests (Aserith Quests):** Rotating daily tasks from the built-in pool and custom server quests. Custom quests can be created, edited in place, paused, or deleted from `/dashboard/<id>/quests`, and triggers can stack multiple AND-combined conditions (up to 5 per quest, such as sending a message in a specific channel that contains a word and meets a minimum length, reacting in a channel with a standard or custom server emote, or joining a specific voice channel while streaming with a minimum member count).
- **Member Admin (`/dashboard/<id>/economy-admin`):** Inspect or adjust member balances and inventories from the dashboard, or use `/item give` and `/item take`.

## Rewards Everywhere

Aserith uses one unified multi-reward bundle (up to 5 entries) across the server, combining any mix of **Aserith Coins**, **XP**, **shop items** (multiple distinct items supported), **permanent roles**, **temporary roles** (`1` to `720` hours), **coin boosts** (`10` to `300%`, `1` to `168` hours), **XP boosts** (`10` to `300%`, `1` to `168` hours), and **rob shields** (`1` to `168` hours). You can attach rewards to:

- **Quests** (completion rewards)
- **Leveling** (milestone rewards)
- **Giveaways** (automatic winner prizes)
- **Birthdays** (annual birthday gifts)
- **Forms & Staff Applications** (granted when accepted)
- **Starboard** (granted when a message makes the board)
- **Automation Workflows** (via the `give_reward` action; see [Server Automation](/docs/server/engagement/automation))

Timed reward effects follow safe stacking rules:
- If a member already holds an active boost, shield, or temporary role of the same kind, earning another reward extends the remaining duration (up to `720` hours for temporary roles, `168` hours for boosts and shields) and keeps the higher boost percentage.
- If a member already holds a role permanently, earning that role as a temporary reward skips attaching an expiry timer so the bot never strips a permanent role.

## Item Types

**Role** and **XP** items apply immediately upon purchase. All other types go to the member's inventory and activate when they run [`/use`](/docs/reference/commands).

| Type | What `/use` does | Settings |
|---|---|---|
| **Ordinary** | Collectible item with no active effect | None |
| **Role** | Grants a permanent role on purchase | Role |
| **XP** | Grants XP on purchase | `1` to `500` XP |
| **Temporary role** | Grants a role and removes it automatically when time expires | Role, `1` to `720` hours |
| **Coin boost** | Increases Aserith Coins earned from messages, `/daily`, and `/work` | `10` to `300%`, `1` to `168` hours |
| **XP boost** | Increases XP earned from both messages and voice | `10` to `300%`, `1` to `168` hours |
| **Loot box** | Pays a random amount of Aserith Coins | Min and max, up to `100,000` |
| **Rob shield** | Blocks other members from using `/rob` on you | `1` to `168` hours |
| **Redeemable** | Posts a fulfillment card in a staff channel for manual rewards (custom emojis, shout-outs, etc.) | Staff channel |

- Only one boost, shield, or temporary role of the same type can run at once; trying to activate a second one is refused and keeps the item in inventory.
- Using a temporary role item for a role the member already holds is refused so expiry never strips an existing permanent role.
- If Discord rejects the role grant or staff channel post, the item is refunded to the member's inventory automatically.
