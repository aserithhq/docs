# Self-Hosting Atlas

Atlas ships prebuilt GHCR container images (`ghcr.io/aserithhq/atlas/server` and `ghcr.io/aserithhq/atlas/web`) with four Docker Compose variants in `deploy/`:

- `compose.full.yml`: `web` + `server` + `caddy` + `postgres`
- `compose.no-caddy.yml`: `web` + `server` + `postgres` (for external Nginx/Traefik)
- `compose.no-db.yml`: `web` + `server` + `caddy` (external PostgreSQL)
- `compose.app-only.yml`: `web` + `server` (external PostgreSQL + external proxy)

Copy `deploy/.env.example` to `deploy/.env`, fill in `PUBLIC_ORIGIN`, `POSTGRES_PASSWORD`, `ASSET_SIGNING_KEY`, OIDC, and S3/R2 keys, then run `docker compose -f <file>.yml pull && docker compose -f <file>.yml up -d`.
