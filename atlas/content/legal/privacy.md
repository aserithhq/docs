---
description: "Privacy Policy explaining what data Aserith collects, stores, and lets you control when using the hosted Atlas service."
---

# Privacy Policy

Last updated: December 15, 2026

This Privacy Policy explains what information **Aserith** collects when you use the hosted **Atlas** service (`atlas.aserith.com`), how we use it, and what choices you have.

:::info
If you run a self-hosted Atlas instance, the operator of that instance controls its database, object storage, and identity providers. This policy applies only to the hosted Aserith deployment.
:::

## Information we collect

### Account and sign-in data
When you sign in, Atlas stores only the account details needed to identify you and keep your session active:

- **OIDC providers (Google or Microsoft Entra ID):** Your provider name, external subject ID (`sub`), verified email address, and display name. For Microsoft Entra ID, Atlas also checks the directory tenant ID (`tid`).
- **Email + OTP (when enabled):** Your email address and a temporary one-time verification code hash.
- **Session cookies:** An HTTP-only session cookie and CSRF cookie used to authenticate requests between your browser and the Atlas server.

Atlas does not silently merge accounts across different login providers by email address.

### Workspaces and lore content
Everything you create in Atlas (entities, facts, relationships, events, stories, beats, questions, beliefs, revelations, draft change sets, comments, and uploaded images or source files) is stored in our PostgreSQL database and S3-compatible object storage (Cloudflare R2).

If you claim an organization workspace using a custom domain, Atlas stores that domain name and checks a temporary DNS TXT record (`_atlas-verify.<your-domain>`) to confirm ownership.

### Connected MCP apps and tokens
When you connect an AI client through [MCP & OAuth 2.1](/docs/system/mcp-oauth) or create a Personal Access Token (`atlas_pat_*`), Atlas stores the client metadata, the single workspace you authorized, the granted scopes (`lore:read`, `lore:propose`, `media:write`), any restricted spoiler scope IDs you opted into, and token hashes.

## How we use your information

We use your information strictly to run Atlas:

- Authenticate your session and enforce workspace roles (`owner`, `reviewer`, `editor`, `viewer`) and spoiler-scope permissions.
- Store, version, diff, and serve your worldbuilding records and media assets.
- Deliver sign-in codes or workspace notifications when enabled.
- Maintain service security, rate limits, and audit logs of canon approvals and workspace changes.

We do **not** sell your personal data, and we do **not** use your private workspace lore to train AI models.

## What is public vs. private

- **Personal and `internal` records:** Visible only to authorized members of that workspace.
- **`restricted` records:** Visible only to members (or OAuth tokens) explicitly granted that spoiler scope.
- **`public` canon (`/p/<slug>`):** Records marked both `canon` and `public` are intentionally published and readable by anyone on the web without signing in.
- **Drafts and proposals:** Never exposed on public reader pages.

## Third-party AI clients (MCP)

If you authorize a third-party AI client (such as Claude, Cursor, ChatGPT, or Antigravity) to connect to your workspace via MCP, that client will receive the records permitted by the scopes you granted. Your use of that third-party AI client is governed by its own privacy policy. You can revoke OAuth connections and Personal Access Tokens at any time in **Settings -> Connected MCP Apps & Tokens**.

## Data retention and deletion

- Revision history in Atlas is immutable by design so teams can trace canon changes, unless you delete the workspace or request account deletion.
- You can revoke tokens, delete media assets, or request workspace/account deletion at any time.

## Contact

- **Account help, exports, and deletion requests:** `support@aserith.com`
- **Privacy questions and legal notices:** `legal@aserith.com`
