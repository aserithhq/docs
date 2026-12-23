---
description: "Celebrate member birthdays automatically and run lightweight Discord mini-games configured through /configure or the web dashboard."
---

# Birthdays & Mini-Games

## Birthdays

Celebrate member birthdays automatically with [`/birthday`](/docs/reference/commands) (`mine`, `upcoming`, `settings`), [`/configure`](/docs/reference/commands) (`birthday`), or **Dashboard → Birthdays** (`/dashboard/<id>/birthdays`):

- **For Members:** Save your birthday (with an optional birth year) and timezone in [`/birthday`](/docs/reference/commands) (`mine`), and view upcoming server birthdays (`upcoming`).
- **For Admins:** Choose the announcement channel, optional birthday role ping, optional annual [reward](/docs/server/community/economy) (coins, XP, shop item, or role), and custom message template using `{users}` (with `{` autocomplete in the dashboard). Birthday entries can also be managed by admins from the dashboard.

## Mini-Games & AFK

| Feature | How it works |
|---|---|
| **Quiz** ([`/game quiz`](/docs/reference/commands)) | Trivia by category with a 20-second timer and multiple-choice buttons; pays Aserith Coins and counts toward daily quests |
| **TypeRacer** ([`/game typeracer`](/docs/reference/commands)) | Multiplayer typing speed race (`start`, `join`, `leave`, `discard`) tracking words per minute (WPM); counts toward daily quests |
| **AFK** ([`/afk`](/docs/reference/commands)) | Sets an AFK status with optional reason and notifies members who ping you; clears when you talk again (admins can clear AFKs in [`/mod`](/docs/reference/commands)) |

Admins can toggle Quiz and TypeRacer individually, restrict them to chosen channels, and configure cooldowns in [`/configure`](/docs/reference/commands) (`minigames`) or **Dashboard → Mini-games** (`/dashboard/<id>/community`).
