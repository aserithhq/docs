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
| `S3_PUBLIC_URL` | Public CDN/asset base URL if serving assets publicly |
| `ASSET_SIGNING_KEY` | Random hex secret used to sign private asset URLs |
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
