# MCP & OAuth 2.1

Connect any remote MCP client using `https://<your-domain>/mcp`.

Atlas implements OAuth 2.1 + PKCE + Dynamic Client Registration (`/.well-known/oauth-protected-resource` and `/.well-known/oauth-authorization-server`). During sign-in, you choose **one workspace**, toggle `lore:read`, `lore:propose`, and `media:write`, and optionally grant specific restricted spoiler scopes.

AI clients can read, search, upload media, and stage/submit drafts, while approving, rejecting, or reverting canon remains strictly human-only. You can also create and revoke Personal Access Tokens in **Settings -> Connected MCP Apps & Tokens**.
