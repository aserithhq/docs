---
description: "Configure personal and organization Atlas workspaces with Google OIDC and Microsoft Entra ID authentication."
---

# Workspaces & Auth

Atlas supports both personal workspaces for solo writers and organization workspaces for teams.

## Identity providers

- **Google OIDC:** Open to any user (personal Gmail or Google Workspace domains).
- **Microsoft Entra ID:** Reserved for configured organization tenants. Atlas checks both `email_verified` and the Entra Tenant ID (`ENTRA_TENANT_ID`) rather than trusting email domain strings alone. See [Setting up Microsoft Entra ID](/docs/hosting/self-hosting#setting-up-microsoft-entra-id-oidc) for the step-by-step registration guide.
- **Email + OTP:** Optional passwordless login via SMTP when `OTP_ENABLED=true`.

Accounts are keyed by `(provider, external_subject)`. Atlas does not merge accounts silently by email across different providers.

## Personal workspaces

Every user automatically gets a personal workspace (`is_personal = true`) on first sign-in where they are `owner`. Personal workspaces are isolated unless you explicitly invite someone.

## Organization workspaces & DNS verification

When you sign in with a verified custom-domain email (not a free provider like `gmail.com` or `outlook.com`) and no workspace owns that domain yet, you can claim an organization workspace for it:

1. Atlas generates a time-limited verification token for your user and domain.
2. You add a DNS TXT record at `_atlas-verify.<your-domain>` with the value `atlas-verification=<token>`.
3. The backend checks DNS directly before binding `verified_domain`.

Once verified, you become `owner`, and future teammates signing in with a verified email on that domain automatically join with the workspace's default role (`viewer` by default).
