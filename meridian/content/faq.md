---
description: "Practical Meridian FAQ and Day-2 operations: rotate MERIDIAN_ADMIN_TOKEN and MERIDIAN_MASTER_KEY, manage virtual keys, back up SQLite WAL, upgrade, and fix common errors."
---

# FAQ & Day-2 Operations

Exact commands for rotating tokens, managing SQLite backups, upgrading, moving ports or domains, and fixing common errors after Meridian is already running.

---

## How do I change or rotate `MERIDIAN_ADMIN_TOKEN`? What if I get locked out?

`MERIDIAN_ADMIN_TOKEN` is read from your environment on startup (not stored in SQLite). If you lose it or want to rotate it, generate a new token in `.env` and restart Meridian. All existing browser cookie sessions are invalidated immediately.

:::tabs
=== Docker Compose
```bash
cd meridian/deploy
NEW_TOKEN=$(openssl rand -hex 32)
sed -i "s|^MERIDIAN_ADMIN_TOKEN=.*|MERIDIAN_ADMIN_TOKEN=$NEW_TOKEN|" .env
echo "New admin token: $NEW_TOKEN"
docker compose up -d --force-recreate meridian
```

=== Binary / systemd
```bash
NEW_TOKEN=$(openssl rand -hex 32)
sudo sed -i "s|^MERIDIAN_ADMIN_TOKEN=.*|MERIDIAN_ADMIN_TOKEN=$NEW_TOKEN|" /etc/meridian/meridian.env
echo "New admin token: $NEW_TOKEN"
sudo systemctl restart meridian
```
:::

---

## Can I rotate `MERIDIAN_MASTER_KEY` without losing encrypted upstream API keys?

Not automatically. Meridian uses one active `MERIDIAN_MASTER_KEY` (`ChaCha20-Poly1305`) at a time and does not keep a multi-key keyring or auto-re-encrypt existing rows on boot.

- **If you already have encrypted secrets (`MERIDIAN_MASTER_KEY` was set):** changing or clearing `MERIDIAN_MASTER_KEY` makes existing encrypted upstream API keys and alert webhook secrets unreadable (`encrypted secret requires MERIDIAN_MASTER_KEY` or decryption failure).
  1. Make sure you have a copy of your provider API keys and webhook secrets first.
  2. Update `MERIDIAN_MASTER_KEY` in `.env` (for example `sed -i "s|^MERIDIAN_MASTER_KEY=.*|MERIDIAN_MASTER_KEY=$(openssl rand -hex 32)|" .env`) and restart Meridian.
  3. Re-enter and save each upstream API key in **Upstreams** and each webhook secret in **Guardrails & Alerts**.
- **If `MERIDIAN_MASTER_KEY` was previously blank:** Meridian still reads existing plaintext rows and encrypts them with the new key the next time you edit and save them.

---

## How do I create, rotate, or revoke a virtual key (`mrd_live_...`)?

Meridian stores only a SHA-256 hash of each virtual key, so plaintext keys are shown once at creation time.

- **Create:** Open **Keys & Budgets -> Create Key** in the UI, or generate an offline keypair with `meridian keygen` (prints the plaintext `mrd_live_...` token and its SHA-256 hash).
- **Rotate without downtime:** Create a new virtual key in **Keys & Budgets**, update your client app's `apiKey` / `MERIDIAN_VIRTUAL_KEY`, verify traffic on **Requests**, then delete the old key.
- **Revoke immediately:** Click **Delete** on the key in **Keys & Budgets** (or `DELETE /api/v1/keys/{id}` with admin auth). Requests using that key immediately return HTTP `401`.

---

## Where are the SQLite database, config, and logs stored? How do I back up and restore?

- **Database:** `MERIDIAN_DB_PATH` (`/data/meridian.db` inside the `meridian-data` Docker volume, `/var/lib/meridian/meridian.db` for systemd, or `./meridian.db` by default). SQLite runs in WAL mode, so `-wal` and `-shm` files sit beside `.db`.
- **Config:** Environment variables live in `deploy/.env` (or `/etc/meridian/meridian.env`). Upstreams, aliases, virtual keys, budgets, guardrails, and settings live inside SQLite. Export non-secret config anytime with:
  ```bash
  curl -fsS -H "Authorization: Bearer $MERIDIAN_ADMIN_TOKEN" \
    http://127.0.0.1:8787/api/v1/settings/export.toml > meridian-config.toml
  ```
- **Logs:** Written to stdout/stderr (`docker compose logs -f meridian` or `sudo journalctl -u meridian -f`). Prompt text and completions are never logged under `MERIDIAN_ZERO_LOG=true`.

:::warning
Never copy `meridian.db` alone while Meridian is writing to it, because recent changes may still be in `meridian.db-wal`. Stop the container first (Docker) or use `sqlite3 .backup` (bare metal).
:::

:::tabs
=== Docker Compose (backup & restore)
```bash
# Backup (briefly pause writes so .db + -wal are consistent)
cd meridian/deploy
docker compose stop meridian
docker run --rm -v deploy_meridian-data:/data -v "$PWD":/backup alpine \
  tar -czf /backup/meridian-data-backup.tar.gz -C /data .
cp .env meridian-env.backup
docker compose start meridian

# Restore onto a clean volume
docker compose stop meridian
docker run --rm -v deploy_meridian-data:/data -v "$PWD":/backup alpine \
  sh -c 'rm -rf /data/* && tar -xzf /backup/meridian-data-backup.tar.gz -C /data'
docker compose start meridian
```

=== Binary / systemd (backup & restore)
```bash
# Online WAL-safe backup (requires sqlite3 on host)
sudo sqlite3 /var/lib/meridian/meridian.db ".backup '/tmp/meridian-backup.db'"
sudo cp /etc/meridian/meridian.env /tmp/meridian-env.backup

# Restore
sudo systemctl stop meridian
sudo cp /tmp/meridian-backup.db /var/lib/meridian/meridian.db
sudo rm -f /var/lib/meridian/meridian.db-wal /var/lib/meridian/meridian.db-shm
sudo chown meridian:meridian /var/lib/meridian/meridian.db
sudo systemctl start meridian
```
:::

Keep `MERIDIAN_MASTER_KEY` from `.env` with your database backup, or encrypted secrets cannot be decrypted after restore.

---

## How do I upgrade Meridian and roll back?

SQLite migrations run automatically on startup. Active streams drain gracefully for up to `MERIDIAN_SHUTDOWN_DRAIN_SECS` (default `15` seconds).

:::tabs
=== Docker Compose
```bash
# Upgrade to latest
cd meridian/deploy
docker compose pull && docker compose up -d

# Roll back to a specific tag (example: v1.0.0-alpha.1)
sed -i 's|^MERIDIAN_VERSION=.*|MERIDIAN_VERSION=v1.0.0-alpha.1|' .env
docker compose pull && docker compose up -d
```

=== Binary / systemd
```bash
# Upgrade to latest x86_64 Linux binary
curl -fsSL https://github.com/aserithhq/meridian/releases/latest/download/meridian-x86_64-unknown-linux-gnu.tar.gz \
  | sudo tar -xz -C /usr/local/bin meridian
sudo systemctl restart meridian
```
:::

To roll back a bad **configuration edit** (aliases, upstreams, settings) without touching the binary, open **Settings -> Revisions** in the UI or call `POST /api/v1/revisions/{id}/rollback`. Live encrypted secrets and budget spend totals are preserved.

---

## How do I change the port, bind address, or domain?

:::tabs
=== Docker Compose
```bash
cd meridian/deploy
# Example: expose port 9090 on localhost, or update Caddy domain
sed -i 's|^MERIDIAN_PORT=.*|MERIDIAN_PORT=9090|' .env
# If using Caddy TLS:
sed -i 's|^MERIDIAN_DOMAIN=.*|MERIDIAN_DOMAIN=ai.example.com|' .env
docker compose up -d
```

=== Binary / systemd
```bash
sudo sed -i 's|^MERIDIAN_LISTEN_ADDR=.*|MERIDIAN_LISTEN_ADDR=127.0.0.1:9090|' /etc/meridian/meridian.env
sudo systemctl restart meridian
```
:::

If you move the UI to a different origin than the gateway URL, update `MERIDIAN_CORS_ORIGINS=https://ai.example.com` in `.env` and update your reverse proxy `proxy_pass` / `reverse_proxy` target port (see [Deploying in Production](/docs/deploy)).

---

## How do I check health, view logs, or run `meridian top` / `meridian probe`?

```bash
# Health check
curl -fsS http://127.0.0.1:8787/health
meridian health --url http://127.0.0.1:8787

# Live terminal monitor
MERIDIAN_ADMIN_TOKEN=your-token meridian top --url http://127.0.0.1:8787
# Or inside Docker Compose:
docker compose exec -it meridian meridian top --url http://127.0.0.1:8787

# Probe an upstream URL directly
meridian probe http://127.0.0.1:20128/v1 --model gpt-5-codex --kind open_ai_compat
```

For logs: `docker compose logs -f meridian` (Compose) or `sudo journalctl -u meridian -f` (systemd).

---

## How do I reset everything or uninstall cleanly?

:::tabs
=== Docker Compose
```bash
cd meridian/deploy
docker compose down -v
cd ../.. && rm -rf meridian
```

=== Binary / systemd
```bash
sudo systemctl disable --now meridian
sudo rm -f /etc/systemd/system/meridian.service /usr/local/bin/meridian
sudo rm -rf /etc/meridian /var/lib/meridian
sudo systemctl daemon-reload
sudo userdel meridian
```
:::

---

## Common gotchas

- **`401 Unauthorized` on API calls:** `/v1/*` and `/v1beta/*` require a **virtual key** (`mrd_live_...`), not `MERIDIAN_ADMIN_TOKEN`. Admin endpoints (`/api/v1/*`) require `MERIDIAN_ADMIN_TOKEN` (or the browser session cookie + `X-Meridian-Csrf`).
- **404 or HTML error from an OpenAI-compatible upstream:** Set the upstream's `base_url` to the base prefix (for example `http://127.0.0.1:20128/v1` or `https://api.openai.com/v1`), not the full `/v1/chat/completions` path.
- **Upstream rejects `stream: false` (e.g. Codex):** Set the upstream's **Stream Mode** to `force_stream` in **Upstreams** (or pick the `9router-codex` preset, or run `meridian probe`).
- **Dropped second system message or missing token counts:** Run `meridian probe` and apply its recommended `merge_leading_system` and `inject_stream_usage` / `fallback_tokenizer` flags.
- **Prompt cache hit rate stays at `0%`:** Open **Cache Lab** to see the exact `json_path` and `token_offset` that diverged, enable `auto_heal_tools` and `sticky_cache` on the alias, and check `cache_min_tokens` on the upstream.
- **`502`/`504` or buffered streams behind Nginx/Caddy/Apache:** Disable response buffering (`proxy_buffering off` in Nginx, `flush_interval -1` in Caddy, `flushpackets=on` in Apache), set `proxy_read_timeout 300s`, and keep `client_max_body_size 32m`.
