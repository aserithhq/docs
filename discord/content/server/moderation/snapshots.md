---
description: "Snapshot Discord roles and channels, diff changes against the live server, restore deleted structure, and enable anti-nuke protection."
---

# Snapshots & Anti-Nuke

Back up your server's roles and channels, diff changes against the live server, restore deleted structure, and enable opt-in protection against mass deletions or bans in **Dashboard → Snapshots** (`/dashboard/<id>/snapshots`).

> **Access:** **Snapshots** requires **`Manage Server`** (or `Administrator` / Server Owner) and can **never be delegated** (see [Permissions Reference](/docs/reference/permissions)).

## Server Snapshots

- **Manual & Daily Backups:** Take a manual snapshot anytime (60-second cooldown), or enable **automatic daily snapshots** (off by default). Aserith keeps up to **10 manual snapshots** and **7 automatic daily snapshots**.
- **What Is Saved:** Roles (name, color, hoist, mentionable, permissions, position) and channels (categories, text, voice, announcement, stage, forum, topics, positions, permission overwrites). Message history and member lists are never stored.
- **Compare (Diff):** Compare any saved snapshot against your live server to see missing, modified, or newly added roles and channels.
- **Selective Safe Restore:** Pick deleted roles and channels (up to **50 items** per restore) to recreate in dependency order (roles by position, then categories, then child channels). Existing items, `@everyone`, and bot-managed roles are skipped, and permissions above Aserith's own are masked.

## Anti-Nuke Protection (Opt-In)

Anti-Nuke starts **off by default** and monitors destructive actions inside a **60-second** sliding window:

- **Configurable Thresholds (`1-50` per 60s):** Set independent limits for **channel deletions**, **role deletions**, and **member bans**.
- **Alert Channel:** Required when Anti-Nuke is enabled; receives immediate trip notifications.
- **Response:** Strips dangerous roles and permissions from the offending actor (up to 20 roles below Aserith's highest role) and alerts your staff channel (10-minute per-actor cooldown).
- **Auditing:** Every snapshot and Anti-Nuke configuration change is written to the dashboard audit log.
