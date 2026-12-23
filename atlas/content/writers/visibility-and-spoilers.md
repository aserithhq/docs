---
description: "Separate canon authority from spoiler visibility levels in Atlas so drafts, secrets, and public lore stay cleanly scoped."
---

# Visibility & Spoilers

Not everything in a workspace should be visible to everyone at the same time. Atlas separates **authority** (is it canon?) from **visibility** (who is allowed to see it?).

## Visibility levels

- `internal`: Visible to workspace members based on their role.
- `restricted`: Locked behind a named spoiler scope. Even workspace members cannot see restricted records unless they have been granted that specific spoiler scope.
- `public`: Visible on the workspace's public reader page (`/p/<slug>`) once published as canon.

## Spoiler scopes

Restricted scopes are useful when different writers or readers are at different points in a project, or when you want to keep endgame twists hidden from general contributors and AI tools.

:::warning
When connecting an external AI tool via [MCP & OAuth 2.1](/docs/system/mcp-oauth), restricted spoiler scopes are unchecked by default. You have to opt in per scope during authorization.
:::

## Public pages (`/p/<slug>`)

Records marked `public` and approved into `canon` can be read without signing in at `/p/<slug>`. Drafts, proposals, and `internal` or `restricted` records never appear on public routes.
