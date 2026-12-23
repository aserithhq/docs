---
description: "Deploy Atlas with Docker Compose using prebuilt GHCR container images for server, web, or standalone self-hosted setups."
---

# Self-Hosting Atlas

Atlas ships prebuilt container images on GHCR (`ghcr.io/aserithhq/atlas/server`, `ghcr.io/aserithhq/atlas/web`, and `ghcr.io/aserithhq/atlas/standalone`). The `deploy/` folder includes two Docker Compose files.

## Compose files

| File | Included services | Best for |
|---|---|---|
| `compose.yml` | `postgres`, `server`, `web`, `caddy` | Full stack with SSR (`/docs` and SEO) and automatic HTTPS |
| `compose.standalone.yml` | `postgres`, `atlas` | Single-container static web + API on `127.0.0.1:4000` behind your own proxy |

:::info
If you use `compose.yml` behind an existing proxy (Nginx, Traefik, or Cloudflare Tunnel), remove the `caddy` service and uncomment `ports` on `server` (`4000`) and `web` (`3000`). To use an external PostgreSQL database, set `DATABASE_URL` and remove `postgres`.
:::

## Quick setup

:::steps
1. **Copy the environment template:** Copy `deploy/.env.example` to `deploy/.env`.
2. **Fill in required values:** Set `PUBLIC_ORIGIN`, `ATLAS_DOMAIN` (for Caddy), `POSTGRES_PASSWORD` (or `DATABASE_URL`), `ASSET_SIGNING_KEY`, your OIDC provider keys, and your S3/R2 bucket settings.
3. **Start the stack:**
   ```bash
   docker compose -f compose.yml pull
   docker compose -f compose.yml up -d
   ```
   Or for the single-container build:
   ```bash
   docker compose -f compose.standalone.yml pull
   docker compose -f compose.standalone.yml up -d
   ```
4. **Verify sign-in:** Open `https://<your-domain>` and confirm your OIDC callback URL is set to `https://<your-domain>/api/v1/auth/oidc/<provider>/callback`.
:::

## Key environment variables

:::tabs
=== Core & Database
| Variable | Purpose |
|---|---|
| `ATLAS_VERSION` | Image tag to pull (`latest` or a release tag) |
| `ATLAS_DOMAIN` | Domain used by Caddy for TLS certificates (`compose.yml`) |
| `PUBLIC_ORIGIN` | Public `https://` origin used for OIDC callbacks, SEO, and MCP discovery |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | Credentials for bundled Postgres |
| `DATABASE_URL` | Optional override for an external Postgres instance |
| `BIND_HOST`, `SERVER_PORT`, `WEB_PORT` | Host bind/ports when exposing `server` or `web` directly |

=== Auth (OIDC & OTP)
| Variable | Purpose |
|---|---|
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google OIDC login |
| `ENTRA_TENANT_ID`, `ENTRA_CLIENT_ID`, `ENTRA_CLIENT_SECRET` | Microsoft Entra ID OIDC login |
| `ASERITH_WORKSPACE_SLUG` | Default organization slug for Entra tenant members (default `aserith`) |
| `OTP_ENABLED`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | Optional email + OTP login |

=== Storage (S3 / R2)
| Variable | Purpose |
|---|---|
| `S3_ENDPOINT`, `S3_BUCKET`, `S3_REGION` | S3-compatible object storage endpoint and bucket |
| `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` | Bucket credentials |
| `S3_PATH_STYLE` | Set `true` for R2 / MinIO path-style URLs |
| `S3_PUBLIC_URL` | Optional public CDN/asset base URL for `public`-visibility assets. When set, Atlas serves public assets directly via this URL; if unset or unreachable, Atlas automatically falls back to streaming them privately through the API (`?private=1`). |
| `ASSET_SIGNING_KEY` | Random hex secret used to sign private asset URLs |

=== Quotas
| Variable | Purpose |
|---|---|
| `QUOTA_ENABLED` | Set `true` to turn on workspace limits (default `false`, so self-hosted installs are unlimited by default) |
| `QUOTA_STORAGE_MIB` | Max S3 storage per workspace in MiB (default `30`, `0` = unlimited) |
| `QUOTA_MAX_RECORDS` | Max lore records per workspace (default `1500`, `0` = unlimited) |
| `QUOTA_MAX_WORKSPACES` | Max non-internal workspaces an account can own (default `3`, `0` = unlimited) |
| `INTERNAL_WORKSPACES` | Semicolon- or comma-separated list of internal domains or workspace slugs that skip quotas (for example `aserith.com;my-team`). Only put domains or slugs you own here. Never add public email domains like `gmail.com` or `icloud.com`, because anyone can sign up with them. |

:::info
Quotas do not depend on which login provider someone uses. Any workspace whose verified domain or slug matches `INTERNAL_WORKSPACES` is exempt, and everything else follows the quota rules when `QUOTA_ENABLED=true`.
:::

:::

## Setting up Microsoft Entra ID (OIDC)

If your team uses Microsoft 365 / Entra ID, register a single-tenant app so only verified members of your directory can sign in through it.

:::steps
1. **Open App registrations:** In the [Microsoft Entra admin center](https://entra.microsoft.com), go to **App registrations** in the left menu.

   ![Microsoft Entra App registrations menu](images/entra/1-app-registrations.png)

2. **Create a new registration:** Click **+ New registration**.

   ![New app registration button](images/entra/2-new-registration.png)

3. **Fill in the registration form:**
   - **Name:** Give it a clear name like `Atlas` or `Aserith Atlas`.
   - **Supported account types:** Choose **Single tenant only** (Accounts in this organizational directory only). This prevents personal Microsoft accounts from bypassing your tenant check.
   - **Redirect URI:** Select **Web** and enter `https://<your-domain>/api/v1/auth/oidc/microsoft_entra/callback` (replace `<your-domain>` with your `PUBLIC_ORIGIN` host; for local dev use `http://localhost:4100/api/v1/auth/oidc/microsoft_entra/callback`).

   ![Register an application form](images/entra/3-register-form.png)

4. **Copy the Client ID, Tenant ID, and open Certificates & secrets:** On the app's **Overview** page:
   - Copy **Application (client) ID** (`1`) into `ENTRA_CLIENT_ID`.
   - Copy **Directory (tenant) ID** (`2`) into `ENTRA_TENANT_ID`.
   - Click **Certificates & secrets** (`3`) under **Manage** in the left sidebar.

   ![Overview IDs and Certificates & secrets menu](images/entra/4-essentials-ids.png)

5. **Create a client secret:** Click **+ New client secret**, set an expiry, and copy the **Value** column (not the Secret ID) into `ENTRA_CLIENT_SECRET`.

   ![New client secret](images/entra/5-new-client-secret.png)
:::

:::info
The first verified user to sign in through Entra ID bootstraps the organization workspace named by `ASERITH_WORKSPACE_SLUG` (default `aserith`) as `owner`. Subsequent verified users in that tenant join automatically with the workspace's default role (`viewer` by default).
:::

## Using your own reverse proxy

If you remove `caddy` from `compose.yml` and uncomment `ports` on `server` (`127.0.0.1:4000`) and `web` (`127.0.0.1:3000`), your reverse proxy must split traffic by path:

- **To `server` (`4000`):** `/api/v1/*`, `/.well-known/oauth-*`, and `/mcp`
- **To `web` (`3000`):** everything else (including `/docs` and `/api/search` for docs search)

:::warning
Do not proxy all of `/api/*` to `server:4000`. Docs search runs on `web:3000` at `/api/search`, so only `/api/v1/*` should go to `server:4000`.
:::

:::tabs
=== Nginx
```nginx
server {
    listen 443 ssl http2;
    server_name atlas.example.com;

    # Backend API, OAuth discovery, and MCP
    location ^~ /api/v1/ {
        proxy_pass http://127.0.0.1:4000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location ^~ /.well-known/oauth- {
        proxy_pass http://127.0.0.1:4000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location = /mcp {
        proxy_pass http://127.0.0.1:4000;
        proxy_http_version 1.1;
        proxy_buffering off;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # SvelteKit web app & SSR /docs
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

=== Traefik
Add labels to `server` and `web` in `compose.yml` (assuming an external `proxy` network and `websecure` entrypoint):

```yaml
services:
  server:
    labels:
      - "traefik.enable=true"
      - "traefik.http.routers.atlas-api.rule=Host(`atlas.example.com`) && (PathPrefix(`/api/v1`) || PathPrefix(`/.well-known/oauth-`) || Path(`/mcp`))"
      - "traefik.http.routers.atlas-api.entrypoints=websecure"
      - "traefik.http.routers.atlas-api.tls=true"
      - "traefik.http.routers.atlas-api.priority=20"
      - "traefik.http.services.atlas-api.loadbalancer.server.port=4000"

  web:
    labels:
      - "traefik.enable=true"
      - "traefik.http.routers.atlas-web.rule=Host(`atlas.example.com`)"
      - "traefik.http.routers.atlas-web.entrypoints=websecure"
      - "traefik.http.routers.atlas-web.tls=true"
      - "traefik.http.routers.atlas-web.priority=10"
      - "traefik.http.services.atlas-web.loadbalancer.server.port=3000"
```

=== Caddy
```caddy
atlas.example.com {
    encode gzip zstd

    handle /api/v1/* {
        reverse_proxy 127.0.0.1:4000
    }

    handle /.well-known/oauth-* {
        reverse_proxy 127.0.0.1:4000
    }

    handle /mcp {
        reverse_proxy 127.0.0.1:4000
    }

    handle {
        reverse_proxy 127.0.0.1:3000
    }
}
```

=== Cloudflare Tunnel
In your tunnel's **Published application routes**, put the specific backend paths above the catch-all route (order matters in `cloudflared` ingress):

```yaml
ingress:
  - hostname: atlas.example.com
    path: /api/v1/*
    service: http://127.0.0.1:4000
  - hostname: atlas.example.com
    path: /.well-known/oauth-*
    service: http://127.0.0.1:4000
  - hostname: atlas.example.com
    path: /mcp
    service: http://127.0.0.1:4000
  - hostname: atlas.example.com
    service: http://127.0.0.1:3000
  - service: http_status:404
```
:::
