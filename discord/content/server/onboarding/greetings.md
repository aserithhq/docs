---
description: "Configure personalized Discord welcome and farewell messages, embeds, and Canvas cards using /configure or Dashboard Greetings."
---

# Welcome & Farewell Greetings

Greet arriving members and log departures in [`/configure`](/docs/reference/commands) (`welcome`, `farewell`) or **Dashboard → Onboarding & XP → Greetings** (`/dashboard/<id>/onboarding`).

![Welcome and farewell message with Canvas card](/images/feature_greet_farewell.png)

## Options

- **Independent Channels & Messages:** Configure Welcome and Farewell channels and message text separately.
- **Interactive Template Editor:** Type `{` in the dashboard message box for inline variable autocomplete, clickable variable chips, unknown-token checks, and live sample previews.
- **Image Mode:** Send text only, attach a custom HTTPS image URL, or render a generated **[Canvas Card](/docs/server/onboarding/canvas)**.
- **Live Preview:** Preview the rendered greeting in [`/configure`](/docs/reference/commands) or the dashboard before saving.

## Supported Placeholders

| Placeholder | Inserts |
|---|---|
| `{username}`, `{user}`, `{mention}` | Member username / display / `@mention` |
| `{userId}`, `{discriminator}` | Discord user ID / discriminator |
| `{server}` | Server name |
| `{memberCount}`, `{memberCountOrdinal}` | Member count (`142` / `142nd`) |
| `{joinDate}`, `{creationDate}` | Server join date / account creation date |
| `{highestRole}` | Member's highest role |
