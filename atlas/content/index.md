---
description: "Official Atlas documentation: open-source worldbuilding, narrative chronology, lore model, MCP OAuth 2.1 integration, and self-hosting."
---

# Atlas Documentation

Atlas is an open-source worldbuilding, chronology, and lore engine. It helps story writers keep track of what is true in a world, what characters believe, and when the audience finds out.

:::cards
- [Getting Started](/docs/writers/getting-started) Sign in, set up a workspace, and stage your first canon edit.
- [Story Example](/docs/writers/story-example) Follow a full short-story walkthrough from entities to canon approval.
- [Lore Model](/docs/writers/lore-model) How entities, facts, beliefs, and revelations fit together.
- [Editorial Flow](/docs/writers/editorial-flow) How drafts, change sets, and canon review keep history safe.
- [Self-Hosting](/docs/hosting/self-hosting) Run Atlas on your own server with Docker Compose.
:::

## How Atlas is organized

Most lore tools mix finished canon with rough notes, character rumors, and story outlines. Atlas keeps them separate so a twist or a draft never accidentally overwrites what the world actually is:

1. **Canon vs. Drafts:** Approved canon is read-only. Every edit happens inside a draft change set and only becomes canon after review.
2. **History vs. Story Order:** Historical events live on a timeline graph. Story beats have their own presentation order, so flashbacks and non-linear chapters do not break the timeline.
3. **Truth vs. Belief:** A fact says what is true. A belief says what a character thinks is true. A revelation says when the reader learns about it.

## Status

| Item | Details |
|---|---|
| **Live app** | [atlas.aserith.com](https://atlas.aserith.com) |
| **Repository** | [github.com/aserithhq/atlas](https://github.com/aserithhq/atlas) |
| **Releases** | [GitHub Releases](https://github.com/aserithhq/atlas/releases) |
| **Container images** | `ghcr.io/aserithhq/atlas/server`, `web`, and `standalone` (`:latest`) |
| **License** | Open source (see repository) |
| **Integrations** | PostgreSQL, OIDC (Google / Entra ID), S3/R2 storage, remote MCP (OAuth 2.1) |
