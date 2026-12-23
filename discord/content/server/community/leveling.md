---
description: "Reward active Discord members with message and voice XP, custom Canvas rank cards, leaderboards, and automatic level role rewards."
---

# Leveling & XP

Reward active members with message and voice XP, ranks, Canvas rank cards, and automatic role rewards.

![Leveling and rank card](/images/feature_level_rank.webm)

## Member Commands

| Command | What it does |
|---|---|
| [`/rank`](/docs/reference/commands) `[user]` | Renders an image rank card with your (or another member's) XP, level, and server rank using the user's personal card (from `/me/canvas` when allowed by the server), the server's default [Canvas rank card](/docs/server/onboarding/canvas), or the built-in rank card |
| [`/leaderboard`](/docs/reference/commands) | Paginated server XP leaderboard |

## Staff Commands

| Command | What it does |
|---|---|
| [`/xp give`](/docs/reference/commands) `<member> <amount>` | Add XP to a member |
| [`/xp take`](/docs/reference/commands) `<member> <amount>` | Subtract XP from a member |
| [`/xp set-level`](/docs/reference/commands) `<member> <level>` | Place a member at the start of a target level |
| [`/xp reset`](/docs/reference/commands) `<member>` | Reset a member's XP and level to zero |

Staff commands require `Manage Server` by default or `Write` access to the **Leveling** [module](/docs/admin/permissions). Every adjustment is logged in the audit log and updates role rewards to match the new level without sending level-up announcements or paying level-up coins.

## Configuration

Configure in [`/configure`](/docs/reference/commands) (`leveling`, `rewards`) or **Dashboard → Leveling** (`/dashboard/<id>/leveling` or `/dashboard/<id>/xp`):

- **General & Announcements:** Enable/disable leveling, tune XP rates, edit the level-up message template (with `{` placeholder autocomplete), and choose where level-ups post: a dedicated channel (nothing posts until a channel is picked), the channel where the member leveled up (voice channel chat for voice XP), a DM, or silent.
- **Level-Up Coins:** Automatically award a configured amount of Aserith Coins (`0` to `10,000`) on each level-up.
- **Multipliers & Ignored Lists:** Boost XP in specific channels or for specific roles, and exclude channels or roles (e.g. bot-spam) from earning XP.
- **Role Rewards:** Automatically grant roles (plus optional coins, XP, or shop items) at milestone levels (see [Pricing and Limits](/docs/reference/pricing) for caps). Choose whether members stack every unlocked role or keep only the highest earned reward role (replacing the previous one).
- **XP Boost Items:** Active XP boost items from the [server shop](/docs/server/community/economy) boost both message and voice XP while active.
- **Web Leaderboard:** Search and browse the full server leaderboard in the dashboard.
