---
description: "Connect Claude, Cursor, ChatGPT, or Antigravity to your Atlas workspace via the remote Streamable HTTP MCP server with OAuth 2.1."
---

# MCP & OAuth 2.1

Atlas exposes a remote MCP server at `https://<your-domain>/mcp` using Streamable HTTP JSON-RPC 2.0. You can connect Claude, Cursor, ChatGPT, or Antigravity directly to your workspace.

## OAuth 2.1 discovery & consent

Atlas implements OAuth 2.1 with PKCE and Dynamic Client Registration:

- `/.well-known/oauth-protected-resource`
- `/.well-known/oauth-authorization-server`
- `/api/v1/oauth/register`

During authorization, you pick **one workspace** and choose which scopes to grant:

- `lore:read`: Read and search canon (and allowed drafts/scopes).
- `lore:propose`: Create and edit draft change sets and submit them for review.
- `media:write`: Upload reference images or assets.

Restricted spoiler scopes are unchecked by default and must be granted explicitly.

## Personal Access Tokens

If your MCP client does not support OAuth 2.1, you can create and revoke scoped Personal Access Tokens (`atlas_pat_*`) in **Settings -> Connected MCP Apps & Tokens**.

## Human-only canon

MCP tools never expose `approve`, `reject`, `revert`, `publish`, `delete_workspace`, `invite_member`, or `manage_roles`. AI clients can stage proposals, link references, upload media, and submit drafts, but approving changes into canon always stays human-only.
