---
description: "Control who can talk to Eiryn AI in your Discord server, including guest access, channel rules, and private /ask defaults."
---

# Access Levels & Guest Chat

Server AI starts **off** until enabled in **Dashboard → AI Settings** (`/dashboard/<id>/ai`). While off, mentions receive at most one short notice per 30 minutes, and [`/ask`](/docs/reference/commands) runs as a private personal chat.

Once enabled, manage who can use each feature in **Dashboard → AI Access & Links** (`/dashboard/<id>/ai-access`). Live permission rules are also listed in [Permissions Reference](/docs/reference/permissions).

## Per-Feature Access Levels

| Feature | Default (new servers) | Allowed levels |
|---|---|---|
| **Chat** | Members | *Admins only* (+ allow-list), *Members* |
| **Catch Up** | Members | *Admins only* (+ allow-list), *Members* |
| **Server Knowledge** | Members | *Admins only* (+ allow-list), *Members*, *Public* ([details](/docs/ai/knowledge)) |
| **Support AI** | Members | *Admins only* (+ allow-list), *Members* ([details](/docs/server/support/triage)) |
| **Automation** | Admins only | *Admins only* (locked) |
| **Server Setup** | Admins only | *Admins only* (locked) |
| **Form Helper** | Admins only | *Admins only* (locked; also requires Forms [module](/docs/reference/permissions)) |

- **Admins:** Server owner, `Administrator`, `Manage Server`, or anyone granted the **AI** [module](/docs/reference/permissions). Other modules do not grant AI admin status.
- **Allow-List:** Under *Admins only*, you can allow up to **50** specific roles or members.
- **Public:** Only **[Server Knowledge](/docs/ai/knowledge)** can be opened to guests. Requires `Manage Server` and writes to the audit log.

## Public Share Links & Guests

- **Share Link (`/chat/<slug>`):** Opening Server Knowledge to *Public* generates a random 12-character slug that hides your server ID from the URL. Admins can rotate or revoke it anytime.
- **Plain Guest Chat (`/chat`):** Visitors not signed in can chat outside servers with no server tools or server data.
- **Verification & Scoped Sessions:** Guests pass **Cloudflare Turnstile** for a signed, single-purpose session (**24 hours** for chat; **2 hours** for `/docs` help).
- **Guest Restrictions:** Shorter messages (see [Pricing and Limits](/docs/reference/pricing)), 1 active request per session, no images, no personal/research/server tools, and no saved history.
