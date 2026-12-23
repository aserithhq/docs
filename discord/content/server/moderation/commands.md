---
description: "Run role-hierarchy-safe Discord moderation commands and manage cases from slash commands or the ephemeral /mod panel."
---

# Moderation Commands & Cases

Moderators can take action via slash commands or the ephemeral [`/mod`](/docs/reference/commands) panel. Every command enforces Discord's role hierarchy (bot vs. target, moderator vs. target, and server owner protection).

![Moderation panel and warnings](/images/feature_mod.webm)

## Slash Commands

| Command | What it does | Key rules & limits |
|---|---|---|
| [`/ban`](/docs/reference/commands) | Permanent or timed ban (auto-unbans automatically when `duration` expires) | Message delete window: `0-7` days |
| [`/unban`](/docs/reference/commands) | Unban a user by Discord ID | Logged to admin log |
| [`/kick`](/docs/reference/commands) | Kick a member | Logged to admin log |
| [`/purge`](/docs/reference/commands) | Bulk delete messages (optionally filtered by user or time range) | Up to `1,000` messages; respects Discord's 14-day bulk-delete limit |
| [`/slowmode`](/docs/reference/commands) | Set channel slowmode in seconds (`0` to disable) | Text, Announcement, and Stage channels |
| [`/warn`](/docs/reference/commands) | Issue a warning with an 8-character case ID | Saved to server warning history |

## The `/mod` Panel

Run [`/mod`](/docs/reference/commands) (requires `Kick Members`, `Ban Members`, `Moderate Members`, `Manage Messages`, or a delegated [module](/docs/reference/permissions)):

| Section | What it manages |
|---|---|
| **Warnings** (`warnings`) | Browse all or per-member warnings, edit reasons, delete single warnings, or clear a member's history |
| **Timeouts** (`timeouts`) | View active timeouts, apply timeouts (`1m`-`1d` presets or custom up to `28d`), or remove them |
| **Member Reports** (`reports`) | Triage open member reports and resolve or dismiss them with staff notes |
| **AutoMod** (`automod`) | Toggle [AutoMod](/docs/server/moderation/automod), apply presets, run dry-run tests, and edit rules |
| **Admin Logs** (`adminlogs`) | Browse moderator actions and set the admin log channel |
| **Event Logs** (`eventlogs`) | Toggle and route server event audit logging |
| **AFKs** (`afks`) | View or clear members' AFK statuses |
